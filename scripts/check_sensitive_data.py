#!/usr/bin/env python3
"""Scan repository text files for common credential formats without printing matches."""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SCANNER = Path(__file__).resolve()
RULES = {
    "private-key": re.compile(rb"-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----"),
    "github-token": re.compile(rb"\b(?:gh[pousr]_[A-Za-z0-9_]{32,}|github_pat_[A-Za-z0-9_]{40,})\b"),
    "openai-key": re.compile(rb"\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{24,}\b"),
    "aws-access-key": re.compile(rb"\bAKIA[0-9A-Z]{16}\b"),
    "google-api-key": re.compile(rb"\bAIza[0-9A-Za-z_-]{35}\b"),
    "slack-token": re.compile(rb"\bxox[baprs]-[A-Za-z0-9-]{20,}\b"),
}
SKIP_SUFFIXES = {
    ".apk", ".aab", ".db", ".ico", ".jpg", ".jpeg", ".pdf", ".png", ".sqlite",
    ".sqlite-shm", ".sqlite-wal", ".webp", ".zip", ".jar", ".exe", ".dll", ".so", ".dylib",
}
SKIP_PARTS = {".git", ".cache", ".gradle", "DerivedData", "build", "node_modules", "target"}


def repository_files() -> list[Path]:
    result = subprocess.run(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
        cwd=ROOT,
        check=True,
        stdout=subprocess.PIPE,
    )
    return [ROOT / name.decode("utf-8", errors="surrogateescape") for name in result.stdout.split(b"\0") if name]


def main() -> int:
    findings: list[tuple[str, str]] = []
    for path in repository_files():
        if path.resolve() == SCANNER or any(part in SKIP_PARTS for part in path.parts) or path.suffix.lower() in SKIP_SUFFIXES:
            continue
        try:
            content = path.read_bytes()
        except OSError:
            continue
        if b"\0" in content:
            continue
        for rule, pattern in RULES.items():
            if pattern.search(content):
                findings.append((path.relative_to(ROOT).as_posix(), rule))

    if findings:
        for relative, rule in findings:
            print(f"FAIL {relative}: {rule}")
        print(f"Found {len(findings)} possible credential match(es); values are intentionally hidden.")
        return 1

    print("PASS sensitive-data scan: no recognized credentials or private keys found")
    return 0


if __name__ == "__main__":
    sys.exit(main())
