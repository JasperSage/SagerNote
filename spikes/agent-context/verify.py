"""Local reference for the SagerNote DSL, scoped writes, and incremental FTS5."""
import argparse
import base64
from dataclasses import dataclass
import hashlib
import hmac
import json
import math
from pathlib import Path
import re
import secrets
import sqlite3
import statistics
import tempfile
import time
import unicodedata
import unittest


ID_TEXT = r"[A-Za-z][A-Za-z0-9_-]{0,47}"
ID = re.compile(ID_TEXT)
WORDS = re.compile(r"[\u3400-\u9fff]+|[a-z0-9]+")
JSON = json.JSONDecoder()
READ = {"outline", "find", "open"}
SCHEMA = """
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    CREATE TABLE IF NOT EXISTS board (id TEXT PRIMARY KEY, seq INTEGER DEFAULT 0, item_count INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS grant_ (
        id TEXT PRIMARY KEY, board_id TEXT NOT NULL, can_add INTEGER NOT NULL,
        can_edit INTEGER NOT NULL, revoked INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS node (
        rid INTEGER PRIMARY KEY, board_id TEXT NOT NULL, id TEXT NOT NULL, kind TEXT NOT NULL,
        title TEXT NOT NULL, body TEXT NOT NULL, anchor TEXT NOT NULL, rev INTEGER DEFAULT 1,
        owner TEXT, refs TEXT DEFAULT '[]', UNIQUE (board_id, id)
    );
    CREATE INDEX IF NOT EXISTS node_outline ON node (board_id, kind, id);
    CREATE VIRTUAL TABLE IF NOT EXISTS lookup USING fts5(scope, terms);
    CREATE TABLE IF NOT EXISTS write_log (
        grant_id TEXT, board_id TEXT, request_id TEXT, payload TEXT NOT NULL, reply TEXT NOT NULL,
        PRIMARY KEY (grant_id, board_id, request_id)
    );
"""


class Rejected(ValueError):
    """Carries a stable reason for an adapter to map to its transport."""


@dataclass(frozen=True)
class Command:
    op: str
    text: str = ""
    ids: tuple[str, ...] = ()
    rev: int = 0
    limit: int = 8
    kind: str = ""
    refs: tuple[str, ...] | None = None


def limit_of(value):
    if not value:
        return 8
    if not re.fullmatch(r"[0-9]{1,2}", value) or not 1 <= int(value) <= 20:
        raise Rejected("invalid_limit")
    return int(value)


def quoted(tail):
    try:
        value, end = JSON.raw_decode(tail)
    except json.JSONDecodeError as exc:
        raise Rejected("invalid_text") from exc
    if not isinstance(value, str) or not value.strip() or (tail[end:] and not tail[end].isspace()):
        raise Rejected("invalid_text")
    try:
        value.encode("utf-8")
    except UnicodeEncodeError as exc:
        raise Rejected("invalid_text") from exc
    return value, tail[end:].strip()


def references(tail):
    if not tail:
        return None
    if tail == "refs=-":
        return ()
    if not tail.startswith("refs="):
        raise Rejected("invalid_refs")
    ids = tuple(tail[5:].split(","))
    if len(ids) > 8 or len(ids) != len(set(ids)) or not all(ID.fullmatch(k) for k in ids):
        raise Rejected("invalid_refs")
    return ids


def parse(line):
    if not isinstance(line, str) or "\n" in line or "\r" in line:
        raise Rejected("single_command_required")
    try:
        oversized = len(line.encode("utf-8")) > 8192
    except UnicodeError as exc:
        raise Rejected("invalid_text") from exc
    if oversized:
        raise Rejected("command_too_large")
    parts = line.strip().split(None, 1)
    if not parts:
        raise Rejected("unknown_command")
    verb, tail = parts[0], parts[1] if len(parts) > 1 else ""
    if verb == "outline":
        return Command(verb, limit=limit_of(tail))
    if verb == "find":
        value, rest = quoted(tail)
        if len(value) > 120:
            raise Rejected("query_too_large")
        return Command(verb, text=value, limit=limit_of(rest))
    if verb == "open":
        ids = tuple(tail.split())
        if not 1 <= len(ids) <= 5 or not all(ID.fullmatch(k) for k in ids):
            raise Rejected("invalid_ids")
        return Command(verb, ids=ids)
    if verb in {"add", "edit"}:
        target = tail.split(None, 1)
        if len(target) != 2:
            raise Rejected("missing_target")
        value, rest = quoted(target[1])
        refs = references(rest)
        if verb == "add":
            if target[0] not in {"note", "draft"}:
                raise Rejected("invalid_kind")
            return Command(verb, text=value, kind=target[0], refs=refs)
        m = re.fullmatch(f"({ID_TEXT})@([1-9][0-9]{{0,8}})", target[0])
        if not m:
            raise Rejected("revision_required")
        return Command(verb, text=value, ids=(m[1],), rev=int(m[2]), refs=refs)
    raise Rejected("unknown_command")


def han(word):
    return "\u3400" <= word[0] <= "\u9fff"


def grams(word):
    if not han(word):
        return ["w" + word]
    return [f"h{ord(a):04x}{ord(b):04x}" for a, b in zip(word, word[1:])]


def word_groups(text):
    return WORDS.findall(unicodedata.normalize("NFKC", text).casefold())


def index_text(text):
    # A separator prevents a query phrase from matching across punctuation.
    return " split ".join(" ".join(grams(word)) for word in word_groups(text))


def scope(board):
    return "b" + board.encode("ascii").hex()


def fts_query(board, text):
    groups = [grams(word) for word in word_groups(text)]
    if not groups or not all(groups):
        raise Rejected("enter_two_chinese_characters")
    terms = " AND ".join('terms:"' + " ".join(group) + '"' for group in groups)
    return "scope:" + scope(board) + " AND " + terms


def clip(text, budget):
    return text.encode("utf-8")[:max(0, budget)].decode("utf-8", errors="ignore")


def short(text, size):
    return " ".join(text.split())[:size]


def match_excerpt(row, query):
    body = row["body"]
    text = unicodedata.normalize("NFKC", body).casefold()
    positions = [offset for term in word_groups(query) if (offset := text.find(term)) >= 0]
    if not positions:
        return short(row["title"], 95)
    start = max(0, min(positions) - 27)
    return ("…" if start else "") + short(text[start:start + 100], 95)


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


class Store:
    def __init__(self, path):
        self.db = sqlite3.connect(path)
        self.db.row_factory = sqlite3.Row
        self.db.executescript(SCHEMA)
        self._cursor_key = secrets.token_bytes(32)

    def close(self):
        self.db.close()

    def _index_rows(self, rows):
        self.db.executemany("DELETE FROM lookup WHERE rowid=?", [(row["rid"],) for row in rows])
        self.db.executemany(
            "INSERT INTO lookup(rowid,scope,terms) VALUES(?,?,?)",
            [(row["rid"], scope(row["board_id"]), index_text(row["title"] + "\n" + row["body"])) for row in rows],
        )

    def _getitem(self, board, ident):
        row = self.db.execute("SELECT * FROM node WHERE board_id=? AND id=?", (board, ident)).fetchone()
        if row is None:
            raise Rejected("not_found")
        return row

    def _version(self, board):
        return self.db.execute("SELECT seq,item_count FROM board WHERE id=?", (board,)).fetchone()

    def _grant(self, connection, board):
        grant = self.db.execute(
            "SELECT * FROM grant_ WHERE id=? AND board_id=? AND NOT revoked", (connection, board)
        ).fetchone()
        if grant is None:
            raise Rejected("not_authorized")
        return grant

    def _cursor(self, state):
        raw = compact(state).encode("utf-8")
        tag = hmac.digest(self._cursor_key, raw, "sha256")
        return base64.urlsafe_b64encode(tag + raw).decode("ascii")

    def _position(self, token, binding):
        if not token:
            return 0, 0
        if len(token) > 1024:
            raise Rejected("invalid_cursor")
        try:
            data = base64.b64decode(token, altchars=b"-_", validate=True)
            tag, raw = data[:32], data[32:]
            if not hmac.compare_digest(tag, hmac.digest(self._cursor_key, raw, "sha256")):
                raise Rejected("invalid_cursor")
            state = json.loads(raw)
        except (ValueError, UnicodeError) as exc:
            raise Rejected("invalid_cursor") from exc
        if state[:len(binding)] != binding:
            raise Rejected("cursor_expired")
        return state[-2], state[-1]

    def _open(self, cmd, board, offset, starting_char, budget):
        items = [self._getitem(board, ident) for ident in cmd.ids]
        parts, used = [], 0
        for i in range(offset, len(items)):
            row = items[i]
            header = f"{row['id']}@{row['rev']} {row['anchor']} ".replace("  ", " ")
            body = row["body"][starting_char:]
            fixed = ("\n" if parts else "") + header
            room = budget - used - len(fixed.encode("utf-8"))
            if room < 0:
                return "\n".join(parts), (i, starting_char)
            snippet = clip(body, room)
            if not snippet and body:
                return "\n".join(parts), (i, starting_char)
            parts.append(header + snippet)
            used += len((fixed + snippet).encode("utf-8"))
            if len(snippet) < len(body):
                return "\n".join(parts), (i, starting_char + len(snippet))
            starting_char = 0
        return "\n".join(parts), None

    def _listing(self, cmd, board, offset, budget):
        if cmd.op == "find":
            records = self.db.execute("""
                SELECT n.* FROM lookup JOIN node n ON n.rid=lookup.rowid
                WHERE lookup MATCH ? AND n.board_id=?
                ORDER BY rank, lookup.rowid LIMIT ? OFFSET ?
            """, (fts_query(board, cmd.text), board, cmd.limit+1, offset)).fetchall()
        else:
            records = self.db.execute("""
                SELECT * FROM node WHERE board_id=? AND kind='frame'
                ORDER BY id LIMIT ? OFFSET ?
            """, (board, cmd.limit+1, offset)).fetchall()
        used, parts = 0, []
        for row in records[:cmd.limit]:
            header = f"{row['id']}@{row['rev']} {row['anchor']} ".replace("  ", " ")
            value = short(row["title"], 48)
            if cmd.op == "find":
                value = match_excerpt(row, cmd.text)
            output = header + value
            new_size = len(output.encode("utf-8")) + bool(parts)
            if used + new_size > budget:
                if not parts:
                    parts.append(clip(output, budget))
                break
            parts.append(output)
            used += new_size
        resume = (offset + len(parts), 0) if len(records) > len(parts) else None
        return "\n".join(parts), resume

    def _read(self, connection, board, line, cmd, token, budget):
        ceiling = 6000 if cmd.op == "open" else 1200
        budget = ceiling if budget is None else budget
        if type(budget) is not int or not 128 <= budget <= ceiling:
            raise Rejected("invalid_budget")
        self.db.execute("BEGIN")
        with self.db:
            self._grant(connection, board)
            version, count = self._version(board)
            signature = hashlib.sha256(line.encode("utf-8")).hexdigest()[:24]
            binding = [connection, board, version, signature, budget]
            offset, char = self._position(token, binding)
            if cmd.op == "open":
                value, resume = self._open(cmd, board, offset, char, budget)
            else:
                value, resume = self._listing(cmd, board, offset, budget)
            return {
                "board_seq": version, "index_seq": version, "count": count,
                "projection": value, "cursor": self._cursor(binding + list(resume)) if resume else None,
            }

    def _write(self, connection, board, line, cmd, request_id):
        if not isinstance(request_id, str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,64}", request_id):
            raise Rejected("request_id_required")
        self.db.execute("BEGIN IMMEDIATE")
        with self.db:
            grant = self._grant(connection, board)
            required = "can_add" if cmd.op == "add" else "can_edit"
            if not grant[required]:
                raise Rejected("read_only")
            prior = self.db.execute(
                "SELECT payload,reply FROM write_log WHERE grant_id=? AND board_id=? AND request_id=?",
                (connection, board, request_id),
            ).fetchone()
            if prior:
                if line != prior["payload"]:
                    raise Rejected("request_conflict")
                return json.loads(prior["reply"])

            refs = cmd.refs
            if cmd.op == "edit":
                ident = cmd.ids[0]
                row = self._getitem(board, ident)
                if row["owner"] != connection:
                    raise Rejected("cannot_edit_card")
                if row["rev"] != cmd.rev:
                    raise Rejected(f"revision_conflict:{row['rev']}")
                if refs is None:
                    refs = json.loads(row["refs"])
            for evidence in refs or ():
                if self._getitem(board, evidence)["kind"] != "evidence":
                    raise Rejected("not_evidence")
            if cmd.op == "add":
                ident = "n_" + secrets.token_hex(8)
                self.db.execute("""
                    INSERT INTO node(board_id,id,kind,title,body,anchor,owner,refs)
                    VALUES(?,?,?,?,?,'',?,?)
                """, (board, ident, cmd.kind, short(cmd.text, 48), cmd.text, connection, compact(refs or [])))
            else:
                self.db.execute(
                    "UPDATE node SET title=?,body=?,refs=?,rev=rev+1 WHERE board_id=? AND id=?",
                    (short(cmd.text, 48), cmd.text, compact(refs or []), board, ident),
                )
            row = self._getitem(board, ident)
            self._index_rows([row])
            self.db.execute("UPDATE board SET seq=seq+1,item_count=item_count+? WHERE id=?", (int(cmd.op=="add"), board))
            version, _ = self._version(board)
            reply = {
                "id": ident, "rev": row["rev"], "board_seq": version, "index_seq": version,
                "open_uri": f"sagernote://boards/{board}/nodes/{ident}",
            }
            self.db.execute("INSERT INTO write_log VALUES(?,?,?,?,?)", (connection, board, request_id, line, compact(reply)))
            return reply

    def execute(self, connection, board, line, *, request_id=None, cursor=None, budget=None):
        cmd = parse(line)
        if cmd.op in READ:
            return self._read(connection, board, line, cmd, cursor, budget)
        if cursor is not None or budget is not None:
            raise Rejected("invalid_write_options")
        return self._write(connection, board, line, cmd, request_id)

    def fixtures(self, board, rows):
        with self.db:
            self.db.execute("INSERT INTO board(id) VALUES(?)", (board,))
            self.db.executemany("""
                INSERT INTO node(board_id,id,kind,title,body,anchor)
                VALUES(?,?,?,?,?,?)
            """, ((board, *row) for row in rows))
            fetched = self.db.execute("SELECT * FROM node WHERE board_id=?", (board,)).fetchall()
            self._index_rows(fetched)
            self.db.execute("UPDATE board SET item_count=?,seq=1 WHERE id=?", (len(fetched), board))

    def grant(self, grant_id, board, add=False, edit=False):
        with self.db:
            self.db.execute("INSERT INTO grant_ (id,board_id,can_add,can_edit) VALUES(?,?,?,?)", (grant_id,board,add,edit))


SAMPLE = (
    ("f_01", "frame", "访谈 A · 提交流程", "", ""),
    ("e_12", "evidence", "用户访谈", "我得回列表看提交是否成功。", "01:42"),
    ("e_13", "evidence", "截图", "页面已提交。", "截图"),
    ("e_long", "evidence", "长笔记", "长稿件内容按需展开。" * 200 + "深处记录：待核对补贴政策。", ""),
)


def seeded(store):
    store.fixtures("b_demo", SAMPLE)
    store.fixtures("b_other", [("e_private", "evidence", "私有", "提交，内部材料。", "")])
    store.grant("read", "b_demo")
    store.grant("writer", "b_demo", True, True)
    store.grant("other", "b_demo", True, True)


class Contract(unittest.TestCase):
    def setUp(self):
        self.store = Store(":memory:")
        self.addCleanup(self.store.close)
        seeded(self.store)

    def run_command(self, command, connection="writer", **params):
        return self.store.execute(connection, "b_demo", command, **params)

    def test_parser_has_one_command_and_reversible_quoting(self):
        self.assertEqual(parse(r'add note "短记\n下一行"').text, "短记\n下一行")
        for invalid in ("outline 21", 'find "提交"oops', 'edit n_1 "x"', "outline\nopen e_1"):
            with self.assertRaises(Rejected):
                parse(invalid)

    def test_chinese_terms_and_authorized_projection(self):
        self.assertIn("e_12@1", self.run_command('find "提交" 5')["projection"])
        self.assertNotIn("e_private", self.run_command('find "提交" 5')["projection"])
        self.assertEqual(self.run_command('find "提交成功"')["projection"], "")
        self.assertIn("e_12@1", self.run_command('find "提交 成功"')["projection"])
        with self.assertRaisesRegex(Rejected, "enter_two"):
            self.run_command('find "交"')
        self.assertIn("f_01@1", self.run_command("outline")["projection"])

    def test_search_returns_excerpt_near_hit_in_long_content(self):
        output = self.run_command('find "补贴政策" 5')["projection"]
        self.assertIn("e_long@1", output)
        self.assertIn("待核对补贴政策", output)

    def test_board_id_and_evidence_scope(self):
        with self.assertRaisesRegex(Rejected, "not_authorized"):
            self.store.execute("writer", "b_other", "outline")
        with self.assertRaisesRegex(Rejected, "not_found"):
            self.run_command('open e_private')
        with self.assertRaisesRegex(Rejected, "not_found"):
            self.run_command('add draft "测试" refs=e_private', request_id="r1")

    def test_read_only_append_and_immediate_search(self):
        line = 'add draft "核对退款状态" refs=e_12'
        with self.assertRaisesRegex(Rejected, "read_only"):
            self.run_command(line, "read", request_id="r1")
        added = self.run_command(line, request_id="r1")
        self.assertIn(added["id"], self.run_command('find "退款"')["projection"])
        self.assertEqual(added["board_seq"], added["index_seq"])

    def test_idempotency_and_revocation(self):
        line = 'add note "访谈复盘"'
        reply = self.run_command(line, request_id="r1")
        self.assertEqual(reply, self.run_command(line, request_id="r1"))
        with self.assertRaisesRegex(Rejected, "request_conflict"):
            self.run_command('add note "另一份笔记"', request_id="r1")
        with self.store.db:
            self.store.db.execute("UPDATE grant_ SET revoked=1 WHERE id='writer'")
        with self.assertRaisesRegex(Rejected, "not_authorized"):
            self.run_command(line, request_id="r1")

    def test_edit_checks_ownership_revision_and_new_index(self):
        added = self.run_command('add note "首轮跟进" refs=e_12', request_id="r1")
        ident = added["id"]
        with self.assertRaisesRegex(Rejected, "cannot_edit"):
            self.run_command(f'edit {ident}@1 "他人编辑"', "other", request_id="r2")
        new = self.run_command(f'edit {ident}@1 "改为退款跟进"', request_id="r2")
        self.assertEqual(new["rev"], 2)
        with self.assertRaisesRegex(Rejected, "revision_conflict:2"):
            self.run_command(f'edit {ident}@1 "这是旧版本"', request_id="r3")
        self.assertEqual(self.run_command('find "首轮"')["projection"], "")
        self.assertIn(ident, self.run_command('find "退款"')["projection"])
        self.assertEqual(json.loads(self.store._getitem("b_demo", ident)["refs"]), ["e_12"])
        with self.store.db:
            self.store.db.execute("UPDATE node SET owner=NULL WHERE id=?", (ident,))
        with self.assertRaisesRegex(Rejected, "cannot_edit"):
            self.run_command(f'edit {ident}@2 "已由人接管"', request_id="r4")

    def test_byte_limit_and_cursor_reconstruct_long_content(self):
        cmd = "open e_long"
        token, parts = None, []
        for _ in range(100):
            res = self.run_command(cmd, budget=129, cursor=token)
            self.assertLessEqual(len(res["projection"].encode("utf-8")), 129)
            parts.append(res["projection"].removeprefix("e_long@1 "))
            token = res["cursor"]
            if not token:
                break
        self.assertIsNone(token)
        self.assertEqual("".join(parts), SAMPLE[-1][3])

    def test_cursor_follows_permission_and_snapshot(self):
        cmd = "open e_long"
        token = self.run_command(cmd, budget=128)["cursor"]
        with self.assertRaisesRegex(Rejected, "cursor_expired"):
            self.run_command(cmd, "other", cursor=token, budget=128)
        self.run_command('add draft "新增内容"', request_id="r1")
        with self.assertRaisesRegex(Rejected, "cursor_expired"):
            self.run_command(cmd, cursor=token, budget=128)

    def test_find_pagination_preserves_scope_and_limit(self):
        cmd = 'find "提交" 1'
        first = self.run_command(cmd)
        second = self.run_command(cmd, cursor=first["cursor"])
        third = self.run_command(cmd, cursor=second["cursor"])
        projections = {first["projection"], second["projection"], third["projection"]}
        self.assertEqual(len(projections), 3)
        self.assertTrue(any("提交流程" in entry for entry in projections))
        self.assertIsNone(third["cursor"])

    def test_index_and_retry_receipt_survive_restart(self):
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "notes.sqlite"
            disk = Store(target)
            try:
                seeded(disk)
                line = 'add note "续费确认"'
                result = disk.execute("writer", "b_demo", line, request_id="disk-1")
            finally:
                disk.close()
            restored = Store(target)
            try:
                self.assertIn(result["id"], restored.execute("writer", "b_demo", 'find "续费"')["projection"])
                self.assertEqual(result, restored.execute("writer", "b_demo", line, request_id="disk-1"))
            finally:
                restored.close()

    def test_unknown_ids_and_wrong_kind_are_rejected(self):
        with self.assertRaisesRegex(Rejected, "not_evidence"):
            self.run_command('add draft "不能把画框当证据" refs=f_01', request_id="r1")
        with self.assertRaisesRegex(Rejected, "request_id_required"):
            self.run_command('add draft "缺少重试标识"')


def demo():
    store = Store(":memory:")
    try:
        seeded(store)
        for line in ("outline 8", 'find "提交" 5', "open e_12 e_13"):
            print(f"> {line}\n{store.execute('writer', 'b_demo', line)['projection']}")
        print(compact(store.execute("writer", "b_demo", 'add draft "单独核对提交回执" refs=e_12,e_13', request_id="demo-1")))
        print(store.execute("writer", "b_demo", 'find "回执" 5')["projection"])
    finally:
        store.close()


def benchmark(size):
    if not 1000 <= size <= 100000:
        raise ValueError("choose a fixture size between 1,000 and 100,000")
    with tempfile.TemporaryDirectory(prefix="sagernote-bench-") as tmp:
        store = Store(Path(tmp) / "notes.sqlite")
        try:
            def rows():
                material = "提交后需要检查原始情况与反馈路径。材料整理完成后由同事核对原话。"
                for i in range(size):
                    category = "续费提醒" if i % 19 == 0 else "任务记录"
                    yield (f"e_{i:05}", "evidence", "合成访谈", (material + category + "。") * 2, "01:42")
                yield "f_01", "frame", "合成访谈", "", ""
            start = time.perf_counter()
            store.fixtures("b_bench", rows())
            init = (time.perf_counter()-start)*1000
            store.grant("bench", "b_bench", True, True)
            measurements, sizes = {}, {}
            for label, command in [
                ("outline", "outline 8"), ("find_common", 'find "提交" 8'),
                ("find_specific", 'find "续费提醒" 8'), ("open", "open e_00042 e_00099"),
            ]:
                elapsed, returned = [], []
                for _ in range(35):
                    start = time.perf_counter()
                    response = store.execute("bench", "b_bench", command)
                    elapsed.append((time.perf_counter()-start)*1000)
                    returned.append(len(response["projection"].encode("utf-8")))
                    assert response["projection"]
                samples = sorted(elapsed)
                measurements[label] = {
                    "p50_ms": round(statistics.median(samples), 2),
                    "p95_ms": round(samples[math.ceil(.95*len(samples))-1], 2),
                }
                sizes[label] = max(returned)
            added = store.execute("bench", "b_bench", 'add note "异常报销路径"', request_id="bench-write")
            assert added["id"] in store.execute("bench", "b_bench", 'find "异常报销" 8')["projection"]
            print(compact({"evidence_rows": size, "index_build_ms": round(init), "milliseconds": measurements, "max_result_bytes": sizes}))
        finally:
            store.close()


if __name__ == "__main__":
    argp = argparse.ArgumentParser()
    actions = argp.add_mutually_exclusive_group()
    actions.add_argument("--demo", action="store_true")
    actions.add_argument("--bench", type=int, nargs="?", const=30000)
    args = argp.parse_args()
    if args.demo:
        demo()
    elif args.bench is not None:
        benchmark(args.bench)
    else:
        unittest.main(argv=["verify.py"], verbosity=2)
