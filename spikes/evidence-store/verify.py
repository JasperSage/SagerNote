"""Exercise SagerNote's local run, evidence, and adoption contract with synthetic inputs."""
import json
from pathlib import Path
import re
import sqlite3
import unittest


SCHEMA = Path(__file__).with_name("schema.sql").read_text(encoding="utf-8")
PUBLIC_FIELDS = (
    "schema_version", "recipe_version", "name", "input_types", "steps",
    "output_fields", "capabilities",
)
RECIPE = {
    "schema_version": 1,
    "recipe_version": "1.0.0",
    "name": "访谈提炼",
    "input_types": ["audio", "image", "text"],
    "steps": ["read_selection", "propose_with_evidence", "review"],
    "output_fields": ["finding", "evidence_ids", "follow_up"],
    "capabilities": [],
}


def put_evidence(db, evidence_id, source_id, revision, locator):
    record = db.execute(
        "SELECT kind, extent FROM source_revision WHERE source_id=? AND revision=?",
        (source_id, revision),
    ).fetchone()
    if not record:
        raise ValueError("missing source revision")
    kind, extent = record
    if kind in {"audio", "text"}:
        if (len(locator) != 2 or any(type(value) is not int for value in locator)
                or not 0 <= locator[0] < locator[1] <= extent):
            raise ValueError("invalid source range")
    else:
        if len(locator) != 4 or any(type(value) not in {int, float} for value in locator):
            raise ValueError("invalid image coordinates")
        left, top, right, bottom = locator
        if not (0 <= left < right <= 1 and 0 <= top < bottom <= 1):
            raise ValueError("image coordinates are out of bounds")
    with db:
        db.execute(
            "INSERT INTO evidence VALUES (?, ?, ?, ?)",
            (evidence_id, source_id, revision, json.dumps(locator)),
        )


def create_run(db, run_id, source_ids):
    source_ids = tuple(dict.fromkeys(source_ids))
    if not source_ids:
        raise ValueError("empty selection")
    with db:
        db.execute("INSERT INTO run VALUES (?, '1.0.0', 1, 'running')", (run_id,))
        for source_id in source_ids:
            inserted = db.execute("""
                INSERT INTO run_source
                SELECT ?, source_id, current_revision FROM source
                WHERE source_id=? AND NOT is_deleted
            """, (run_id, source_id))
            if inserted.rowcount != 1:
                raise ValueError("source unavailable")
        db.execute("""
            INSERT INTO run_evidence
            SELECT rs.run_id, e.evidence_id, e.source_id, e.revision
            FROM run_source rs JOIN evidence e
              ON rs.source_id=e.source_id AND rs.revision=e.revision
            WHERE rs.run_id=?
        """, (run_id,))


def save_proposal(db, run_id, attempt, proposal_id, summary, evidence_ids):
    if not evidence_ids or len(evidence_ids) != len(set(evidence_ids)):
        raise ValueError("findings require distinct evidence")
    with db:
        accepted = db.execute("""
            UPDATE run SET state='reviewing'
            WHERE run_id=? AND attempt=? AND state='running'
        """, (run_id, attempt))
        if not accepted.rowcount:
            raise ValueError("response belongs to an inactive attempt")
        db.execute("INSERT INTO proposal VALUES (?, ?, ?)", (run_id, proposal_id, summary))
        db.executemany("""
            INSERT INTO proposal_evidence (run_id, proposal_id, evidence_id)
            VALUES (?, ?, ?)
        """, ((run_id, proposal_id, ident) for ident in evidence_ids))


def open_evidence(db, run_id, proposal_id, evidence_id):
    with db:
        record = db.execute("""
            SELECT e.locator_json FROM proposal_evidence pe
            JOIN evidence e USING (evidence_id) JOIN source s USING (source_id)
            WHERE pe.run_id=? AND pe.proposal_id=? AND pe.evidence_id=?
              AND NOT s.is_deleted AND s.current_revision=e.revision
        """, (run_id, proposal_id, evidence_id)).fetchone()
        if not record:
            raise ValueError("evidence unavailable")
        db.execute("""
            UPDATE proposal_evidence SET opened=1
            WHERE run_id=? AND proposal_id=? AND evidence_id=?
        """, (run_id, proposal_id, evidence_id))
        return json.loads(record[0])


def set_adoption(db, run_id, proposal_id, active):
    # Reserve the write transaction before reading evidence state.
    db.execute("BEGIN IMMEDIATE")
    with db:
        if active:
            valid = db.execute("""
                SELECT COUNT(*), COALESCE(SUM(pe.opened),0),
                       COALESCE(SUM(s.is_deleted OR s.current_revision!=e.revision),0)
                FROM proposal_evidence pe JOIN evidence e USING (evidence_id)
                JOIN source s USING (source_id) WHERE run_id=? AND proposal_id=?
            """, (run_id, proposal_id)).fetchone()
            if not valid[0] or not valid[1] or valid[2]:
                raise ValueError("adoption requires valid, opened evidence")
            changed = db.execute("""
                INSERT INTO adoption VALUES (?, ?, 1)
                ON CONFLICT (run_id, proposal_id)
                DO UPDATE SET active=1 WHERE adoption.active=0
            """, (run_id, proposal_id))
        else:
            changed = db.execute("""
                UPDATE adoption SET active=0
                WHERE run_id=? AND proposal_id=? AND active=1
            """, (run_id, proposal_id))
        if changed.rowcount:
            db.execute("""
                INSERT INTO canvas_journal (run_id, proposal_id, operation) VALUES (?, ?, ?)
            """, (run_id, proposal_id, "adopt" if active else "undo"))
        return bool(changed.rowcount)


def public_recipe(state):
    """Project local state to the version 1 portable recipe. Preview its name in the UI."""
    public = {field: state[field] for field in PUBLIC_FIELDS}
    if type(public["schema_version"]) is not int or public["schema_version"] != 1:
        raise ValueError("unsupported recipe schema")
    version = public["recipe_version"]
    if not isinstance(version, str) or not re.fullmatch(r"(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)", version):
        raise ValueError("invalid recipe version")
    if public["steps"] != RECIPE["steps"] or public["output_fields"] != RECIPE["output_fields"]:
        raise ValueError("unsupported step or output")
    inputs = public["input_types"]
    if not isinstance(inputs, list) or not inputs or any(kind not in RECIPE["input_types"] for kind in inputs):
        raise ValueError("unsupported material type")
    capabilities = public["capabilities"]
    if capabilities not in ([], ["reference-search"]):
        raise ValueError("unsupported capability")
    if not isinstance(public["name"], str) or not 1 <= len(public["name"].strip()) <= 60:
        raise ValueError("invalid public recipe name")
    return public


class EvidenceContract(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.executescript(SCHEMA)
        with self.db:
            self.db.executemany("INSERT INTO source VALUES (?, 1, 0, 0, 0)", [("audio",), ("image",), ("other",)])
            self.db.executemany("INSERT INTO source_revision VALUES (?, 1, ?, ?)", [
                ("audio", "audio", 198_000), ("image", "image", 0), ("other", "text", 150),
            ])
        put_evidence(self.db, "clip", "audio", 1, [102_000, 106_000])
        put_evidence(self.db, "panel", "image", 1, [.04, .23, .7, .55])
        put_evidence(self.db, "elsewhere", "other", 1, [21, 44])
        create_run(self.db, "run-1", ["audio", "image"])

    def propose(self):
        save_proposal(self.db, "run-1", 1, "finding", "示例发现", ["clip", "panel"])

    def adopt(self):
        return set_adoption(self.db, "run-1", "finding", True)

    def test_snapshot_rejects_out_of_scope_evidence(self):
        with self.assertRaises(sqlite3.IntegrityError):
            save_proposal(self.db, "run-1", 1, "fabricated", "示例", ["elsewhere"])
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM proposal").fetchone(), (0,))
        self.assertEqual(self.db.execute("SELECT state FROM run").fetchone(), ("running",))

    def test_locators_are_bounded(self):
        for bad in ([0, 198_001], [-1, 100], [400, 20]):
            with self.assertRaises(ValueError):
                put_evidence(self.db, "invalid", "audio", 1, bad)
        with self.assertRaises(ValueError):
            put_evidence(self.db, "invalid", "image", 1, [0, 0, 1.1, .5])

    def test_adopt_is_idempotent_and_undoable(self):
        self.propose()
        with self.assertRaises(ValueError):
            self.adopt()
        self.assertEqual(open_evidence(self.db, "run-1", "finding", "clip"), [102_000, 106_000])
        self.assertTrue(self.adopt())
        self.assertFalse(self.adopt())
        self.assertTrue(set_adoption(self.db, "run-1", "finding", False))
        self.assertFalse(set_adoption(self.db, "run-1", "finding", False))
        self.assertTrue(self.adopt())
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM adoption").fetchone(), (1,))
        ops = self.db.execute("SELECT operation FROM canvas_journal ORDER BY sequence").fetchall()
        self.assertEqual(ops, [("adopt",), ("undo",), ("adopt",)])

    def test_move_keeps_locator_edit_invalidates_old_proposal(self):
        self.propose()
        with self.db:
            self.db.execute("UPDATE source SET x=655, y=-84 WHERE source_id='audio'")
        self.assertEqual(open_evidence(self.db, "run-1", "finding", "clip"), [102_000, 106_000])
        with self.db:
            self.db.execute("INSERT INTO source_revision VALUES ('image', 2, 'image', 0)")
            self.db.execute("UPDATE source SET current_revision=2 WHERE source_id='image'")
        with self.assertRaises(ValueError):
            self.adopt()

    def test_deleted_source_blocks_adoption(self):
        self.propose()
        open_evidence(self.db, "run-1", "finding", "clip")
        with self.db:
            self.db.execute("UPDATE source SET is_deleted=1 WHERE source_id='audio'")
        with self.assertRaises(ValueError):
            self.adopt()
        with self.assertRaises(ValueError):
            open_evidence(self.db, "run-1", "finding", "clip")

    def test_late_attempt_cannot_overwrite_new_attempt(self):
        with self.db:
            self.db.execute("UPDATE run SET attempt=2 WHERE run_id='run-1'")
        with self.assertRaises(ValueError):
            self.propose()
        save_proposal(self.db, "run-1", 2, "finding", "当前结果", ["clip"])
        self.assertEqual(self.db.execute("SELECT summary FROM proposal").fetchone(), ("当前结果",))

    def test_recipe_export_uses_explicit_fields(self):
        dirty = {**RECIPE, "source_ids": ["private-id"], "credential": "not-a-real-secret", "endpoint": "https://example.invalid"}
        self.assertEqual(public_recipe(dirty), RECIPE)
        for change in ({"steps": ["run_script"]}, {"capabilities": ["https://example.invalid"]},
                       {"recipe_version": "escaped-secret"}):
            with self.assertRaises(ValueError):
                public_recipe({**dirty, **change})


if __name__ == "__main__":
    unittest.main(verbosity=2)
