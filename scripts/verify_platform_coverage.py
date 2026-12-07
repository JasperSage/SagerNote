#!/usr/bin/env python3
"""Check that the cross-platform coverage matrix is complete and points to real evidence."""

from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MATRIX = ROOT / "docs" / "platform-migration" / "coverage.json"
REQUIRED_PLATFORMS = {"web", "android", "ios", "macos", "windows"}
ALLOWED_STATUSES = {"verified", "partial", "planned", "platform_limited"}


def main() -> int:
    try:
        data = json.loads(MATRIX.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        print(f"FAIL platform coverage matrix: {error}")
        return 1

    platforms = set(data.get("platforms", []))
    if data.get("schema_version") != 1 or platforms != REQUIRED_PLATFORMS:
        print("FAIL platform coverage matrix: schema or platform set does not match v1")
        return 1

    features = data.get("features")
    if not isinstance(features, list) or not features:
        print("FAIL platform coverage matrix: no feature rows")
        return 1

    seen: set[str] = set()
    errors: list[str] = []
    for feature in features:
        feature_id = feature.get("id", "<missing>")
        if feature_id in seen:
            errors.append(f"duplicate feature id: {feature_id}")
        seen.add(feature_id)
        for platform in sorted(REQUIRED_PLATFORMS):
            entry = feature.get(platform)
            if not isinstance(entry, dict) or entry.get("status") not in ALLOWED_STATUSES:
                errors.append(f"{feature_id}/{platform}: missing or unknown status")
                continue
            evidence = entry.get("evidence")
            if not isinstance(evidence, list) or not evidence:
                errors.append(f"{feature_id}/{platform}: evidence path is required")
                continue
            for relative in evidence:
                target = (ROOT / relative).resolve()
                if ROOT not in target.parents and target != ROOT:
                    errors.append(f"{feature_id}/{platform}: evidence escapes repository")
                elif not target.exists():
                    errors.append(f"{feature_id}/{platform}: evidence not found: {relative}")
            if entry.get("status") == "platform_limited" and not entry.get("reason"):
                errors.append(f"{feature_id}/{platform}: platform limit needs an explanation")

    if errors:
        for error in errors:
            print(f"FAIL {error}")
        return 1

    print(f"PASS platform coverage: {len(features)} features × {len(platforms)} platforms")
    return 0


if __name__ == "__main__":
    sys.exit(main())
