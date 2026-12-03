"""Refresh the ready-to-open HTML after editing the prototype sources."""
import argparse
import base64
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def packed_html():
    samples = {}
    for name in ("sample-a.wav", "sample-b.wav"):
        encoded = base64.b64encode((HERE / name).read_bytes()).decode("ascii")
        samples[name] = "data:audio/wav;base64," + encoded
    core = HERE.parent.parent / "core"
    parts = ["window.SagerSamples=" + json.dumps(samples, separators=(",", ":"))]
    for source in (core / "canvas.js", core / "flow.js", HERE / "model.js", HERE / "gestures.js", HERE / "prototype.js"):
        parts.append(source.read_text(encoding="utf-8").rstrip())
    script = ";\n".join(parts) + "\n"
    if "</script" in script.lower():
        raise ValueError("An inline script must not contain an HTML end tag.")
    sha = base64.b64encode(hashlib.sha256(script.encode("utf-8")).digest()).decode("ascii")
    template = (HERE / "shell.html").read_text(encoding="utf-8")
    css = (HERE / "style.css").read_text(encoding="utf-8")
    return template.replace("__SCRIPT_HASH__", sha).replace("__STYLES__", css).replace("__SCRIPT__", script)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    index = HERE / "index.html"
    result = packed_html().encode("utf-8")
    if args.check:
        if index.read_text(encoding="utf-8") != result.decode("utf-8"):
            raise SystemExit("index.html differs from its sources. Run pack.py to refresh it.")
        print("Standalone HTML matches its sources.")
    else:
        index.write_bytes(result)
        print(f"{index} ({len(result):,} bytes)")
