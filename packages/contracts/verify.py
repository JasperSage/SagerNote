"""Run shared behavior checks and validate the exported fixtures with Draft 2020-12."""

import json
from pathlib import Path
import subprocess

from jsonschema import Draft202012Validator
from referencing import Registry, Resource


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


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
    validator("library.v1.schema.json").validate(load(ROOT / "examples/sagernote-library.v1.json"))
    validator("element.v1.schema.json").validate(load(ROOT / "examples/decision-element.json"))
    validator("element.v1.schema.json", "#/$defs/cardType").validate(load(ROOT / "examples/site-visit-card.json"))
    print("PASS Draft 2020-12, card fixtures, Android seed backup, library backups, themes, analysis and selection edits")


if __name__ == "__main__":
    main()
