#!/usr/bin/env python3
"""Check that the cross-platform coverage matrix is complete and points to real evidence."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MATRIX = ROOT / "docs" / "platform-migration" / "coverage.json"
REQUIRED_PLATFORMS = {"web", "android", "ios", "macos", "windows"}
ALLOWED_STATUSES = {"verified", "partial", "planned", "platform_limited"}
ALLOWED_VERIFICATION_LEVELS = {
    "automated_e2e",
    "automated_partial",
    "source_review",
    "runner_not_started",
    "not_run",
    "platform_limit_review",
}
SHA_PATTERN = re.compile(r"^[0-9a-f]{40}$")
URL_PATTERN = re.compile(r"^https://")


def main() -> int:
    try:
        data = json.loads(MATRIX.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        print(f"FAIL platform coverage matrix: {error}")
        return 1

    platforms = set(data.get("platforms", []))
    if data.get("schema_version") != 1 or data.get("audit_schema_version") != 1 or platforms != REQUIRED_PLATFORMS:
        print("FAIL platform coverage matrix: schema or platform set does not match v1")
        return 1
    audit_context = data.get("audit_context")
    if not isinstance(audit_context, dict) or not SHA_PATTERN.fullmatch(str(audit_context.get("source_commit", ""))):
        print("FAIL platform coverage matrix: audit context must identify a 40-character source commit")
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
            audit = entry.get("audit")
            if not isinstance(audit, dict):
                errors.append(f"{feature_id}/{platform}: audit record is required")
                continue
            if not SHA_PATTERN.fullmatch(str(audit.get("source_commit", ""))):
                errors.append(f"{feature_id}/{platform}: audit source commit is invalid")
            if audit.get("verification_level") not in ALLOWED_VERIFICATION_LEVELS:
                errors.append(f"{feature_id}/{platform}: verification level is missing or unknown")
            if not isinstance(audit.get("platform_environment"), str) or not audit["platform_environment"].strip():
                errors.append(f"{feature_id}/{platform}: platform environment is required")
            links = audit.get("evidence_links")
            if not isinstance(links, list) or not links or any(not URL_PATTERN.match(str(link)) for link in links):
                errors.append(f"{feature_id}/{platform}: at least one HTTPS evidence link is required")
            if entry.get("status") == "verified":
                if audit.get("verification_level") != "automated_e2e":
                    errors.append(f"{feature_id}/{platform}: verified requires automated end-to-end evidence")
                if not SHA_PATTERN.fullmatch(str(audit.get("tested_commit", ""))):
                    errors.append(f"{feature_id}/{platform}: verified requires the tested commit SHA")
                if not any("github.com/JasperSage/SagerNote/actions/runs/" in str(link) for link in links):
                    errors.append(f"{feature_id}/{platform}: verified requires a successful GitHub Actions run link")
                if audit.get("tested_commit") != audit_context.get("test_commit"):
                    errors.append(f"{feature_id}/{platform}: tested commit must match the audited CI baseline")
            if audit.get("verification_level") == "runner_not_started" and entry.get("status") == "verified":
                errors.append(f"{feature_id}/{platform}: an unstarted runner cannot be verified")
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

