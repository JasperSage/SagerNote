"""Validate shared JSON contracts and the portable, integrity-checked bundle fixture."""

import copy
import hashlib
import json
from pathlib import Path
import stat
import subprocess
import tempfile
import zipfile

from jsonschema import Draft202012Validator
from jsonschema.exceptions import ValidationError
from referencing import Registry, Resource


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def validate_bundle_manifest(bundle):
    """Cross-check the manifest index against every sidecar reference in the library."""
    expected = {}
    for board_id, board in bundle["library"]["state"]["boards"].items():
        for asset_id, asset in board.get("assets", {}).items():
            if asset.get("storage") == "sidecar":
                expected[(board_id, asset_id)] = asset

    described = {}
    for entry in bundle["assets"]:
        key = (entry["boardId"], entry["assetId"])
        if key in described:
            raise ValueError(f"duplicate sidecar descriptor: {key}")
        asset = expected.get(key)
        if asset is None:
            raise ValueError(f"descriptor does not reference a sidecar asset: {key}")
        if entry["sha256"] != asset["sha256"] or entry["byteSize"] != asset["byteSize"]:
            raise ValueError(f"descriptor metadata differs from Canvas asset: {key}")
        if entry["path"] != f"assets/{entry['sha256']}":
            raise ValueError(f"sidecar path is not derived from its SHA-256: {key}")
        described[key] = entry

    if set(described) != set(expected):
        missing = sorted(set(expected) - set(described))
        raise ValueError(f"sidecar assets missing from bundle manifest: {missing}")


def validate_bundle_archive(path, bundle_validator):
    """Read a .sager.bundle without extracting files or trusting archive paths."""
    with zipfile.ZipFile(path) as archive:
        infos = archive.infolist()
        names = [info.filename for info in infos]
        if len(names) != len(set(names)):
            raise ValueError("bundle contains duplicate member names")

        for info in infos:
            name = info.filename
            parts = name.split("/")
            mode = (info.external_attr >> 16) & 0xFFFF
            if (not name or name.startswith(("/", "\\")) or "\\" in name or ":" in name
                    or any(part in ("", ".", "..") for part in parts)):
                raise ValueError(f"unsafe bundle member path: {name!r}")
            if info.is_dir() or stat.S_ISLNK(mode):
                raise ValueError(f"bundle member is not a regular file: {name!r}")
            if info.flag_bits & 0x1:
                raise ValueError("encrypted ZIP members are not supported")
            if info.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED):
                raise ValueError("unsupported ZIP compression method")

        if names.count("manifest.json") != 1:
            raise ValueError("bundle must contain exactly one root manifest.json")
        manifest_info = next(info for info in infos if info.filename == "manifest.json")
        if manifest_info.file_size > 4 * 1024 * 1024:
            raise ValueError("bundle manifest exceeds 4 MiB")
        bundle = json.loads(archive.read(manifest_info).decode("utf-8"))
        bundle_validator.validate(bundle)
        validate_bundle_manifest(bundle)

        expected_paths = {"manifest.json"}
        payloads = {}
        for entry in bundle["assets"]:
            path_name = entry["path"]
            expected_paths.add(path_name)
            payloads[path_name] = (entry["sha256"], entry["byteSize"])
        if set(names) != expected_paths:
            raise ValueError("bundle members do not exactly match the manifest")

        by_name = {info.filename: info for info in infos}
        for path_name, (expected_sha, expected_size) in payloads.items():
            info = by_name[path_name]
            if info.file_size != expected_size:
                raise ValueError(f"declared payload size differs from ZIP member: {path_name}")
            digest = hashlib.sha256()
            size = 0
            with archive.open(info) as stream:
                while chunk := stream.read(64 * 1024):
                    size += len(chunk)
                    if size > expected_size:
                        raise ValueError(f"payload exceeds declared byte size: {path_name}")
                    digest.update(chunk)
            if size != expected_size or digest.hexdigest() != expected_sha:
                raise ValueError(f"payload checksum or byte size mismatch: {path_name}")
    return bundle


def expect_rejected(action, message, errors=(ValueError,)):
    try:
        action()
    except errors:
        return
    raise AssertionError(message)


def main():
    schemas = {path.name: load(path) for path in HERE.glob("*.schema.json")}
    registry = Registry()
    for name, schema in schemas.items():
        Draft202012Validator.check_schema(schema)
        registry = registry.with_resource((HERE / name).as_uri(), Resource.from_contents(schema))

    def validator(name, fragment=""):
        return Draft202012Validator({"$ref": (HERE / name).as_uri() + fragment}, registry=registry)

    exported = json.loads(subprocess.check_output(["node", str(HERE / "verify.cjs"), "--fixtures"], encoding="utf-8"))
    validator("canvas.v2.schema.json").validate(exported["portable"])
    validator("library.v1.schema.json").validate(exported["libraryBackup"])
    for sample in ("insight", "paginatedInsight", "aggregateInsight"):
        validator("insight.v1.schema.json").validate(exported[sample])
    validator("selection-edit.v1.schema.json").validate(exported["selectionEdit"])
    selection_fixture = load(ROOT / "examples/selection-edit-roundtrip.v1.json")
    for patch in selection_fixture["patches"].values():
        validator("selection-edit.v1.schema.json").validate(patch)
    validator("library.v1.schema.json").validate(load(ROOT / "examples/sagernote-library.v1.json"))
    validator("element.v1.schema.json").validate(load(ROOT / "examples/decision-element.json"))
    validator("element.v1.schema.json", "#/$defs/cardType").validate(load(ROOT / "examples/site-visit-card.json"))
    editor_draft_validator = validator("editor-draft.v1.schema.json")
    editor_draft = load(ROOT / "examples/editor-draft.v1.json")
    editor_draft_validator.validate(editor_draft)
    editor_draft_validator.validate(load(ROOT / "examples/editor-draft-note.v1.json"))
    stale_draft = copy.deepcopy(editor_draft)
    stale_draft["base_rev"] = -1
    expect_rejected(lambda: editor_draft_validator.validate(stale_draft), "negative draft base revision was accepted", (ValidationError,))

    bundle_validator = validator("library-bundle.v1.schema.json")
    fixture_bundle = ROOT / "examples/sagernote.bundle"
    bundle = validate_bundle_archive(fixture_bundle, bundle_validator)

    malformed = copy.deepcopy(bundle)
    malformed["assets"][0]["path"] = "assets/../escape"
    expect_rejected(lambda: bundle_validator.validate(malformed), "schema accepted a traversal path", (ValidationError,))

    duplicate = copy.deepcopy(bundle)
    duplicate["assets"].append(copy.deepcopy(duplicate["assets"][0]))
    expect_rejected(lambda: validate_bundle_manifest(duplicate), "duplicate descriptor was accepted")

    missing = copy.deepcopy(bundle)
    missing["assets"].clear()
    expect_rejected(lambda: validate_bundle_manifest(missing), "missing sidecar descriptor was accepted")

    inline_conflict = copy.deepcopy(bundle)
    inline_conflict["library"]["state"]["boards"]["board-1"]["assets"]["asset-hello"]["dataUrl"] = "data:text/plain;base64,aGVsbG8="
    expect_rejected(lambda: bundle_validator.validate(inline_conflict), "sidecar asset also accepted inline payload", (ValidationError,))

    with tempfile.TemporaryDirectory(prefix="sagernote-bundle-check-") as directory:
        traversal = Path(directory) / "traversal.sager.bundle"
        with zipfile.ZipFile(fixture_bundle) as source, zipfile.ZipFile(traversal, "w", compression=zipfile.ZIP_DEFLATED) as target:
            for info in source.infolist():
                target.writestr(info.filename, source.read(info))
            target.writestr("../escape", b"x")
        expect_rejected(lambda: validate_bundle_archive(traversal, bundle_validator), "archive traversal member was accepted")

        extra = Path(directory) / "extra.sager.bundle"
        with zipfile.ZipFile(fixture_bundle) as source, zipfile.ZipFile(extra, "w", compression=zipfile.ZIP_DEFLATED) as target:
            for info in source.infolist():
                target.writestr(info.filename, source.read(info))
            target.writestr("notes.txt", b"unlisted")
        expect_rejected(lambda: validate_bundle_archive(extra, bundle_validator), "unlisted archive member was accepted")

        tampered = Path(directory) / "tampered.sager.bundle"
        asset_path = bundle["assets"][0]["path"]
        with zipfile.ZipFile(fixture_bundle) as source, zipfile.ZipFile(tampered, "w", compression=zipfile.ZIP_DEFLATED) as target:
            for info in source.infolist():
                content = b"jello" if info.filename == asset_path else source.read(info)
                target.writestr(info.filename, content)
        expect_rejected(lambda: validate_bundle_archive(tampered, bundle_validator), "tampered payload was accepted")

    print("PASS Draft 2020-12, legacy inline assets, sidecar bundle paths, archive checksums, extra-member and traversal rejection")


if __name__ == "__main__":
    main()
