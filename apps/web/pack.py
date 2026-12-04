"""Refresh the ready-to-open HTML after editing the prototype sources."""
import argparse
import base64
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ARTIFACT = ROOT / "prototype" / "iphone"
CANVAS = ROOT / "packages" / "canvas"
CONTRACTS = ROOT / "packages" / "contracts"


def packed_html():
    samples = {}
    for name in ("sample-a.wav", "sample-b.wav"):
        encoded = base64.b64encode((ARTIFACT / name).read_bytes()).decode("ascii")
        samples[name] = "data:audio/wav;base64," + encoded
    contracts = {
        "element": json.loads((CONTRACTS / "element.v1.schema.json").read_text(encoding="utf-8")),
        "insight": json.loads((CONTRACTS / "insight.v1.schema.json").read_text(encoding="utf-8")),
    }
    parts = ["window.SagerSamples=" + json.dumps(samples, separators=(",", ":")),
             "window.SagerSchemas=" + json.dumps(contracts, separators=(",", ":"))]
    vendor = HERE / "vendor"
    license_text = (vendor / "markdown-it.LICENSE").read_text(encoding="utf-8").strip()
    markdown_dist = (vendor / "markdown-it.umd.min.js").read_text(encoding="utf-8")
    # The standalone file has no adjacent source map. Preserve the distribution and its notice.
    parts.append("/*\n" + license_text + "\n*/\n" + markdown_dist.split("\n//# sourceMappingURL=", 1)[0].rstrip())
    for source in (CANVAS / "canvas.js", CANVAS / "flow.js", CANVAS / "library.js", CANVAS / "model.js", CANVAS / "insight.js", CANVAS / "selection.js",
                   HERE / "storage.js", HERE / "gestures.js", HERE / "elements.js", HERE / "markdown.js", HERE / "writing.js", HERE / "library.js",
                   HERE / "export-pdf.js", HERE / "outline.js", HERE / "agent-selection.js", HERE / "prototype.js"):
        parts.append(source.read_text(encoding="utf-8").rstrip())
    script = ";\n".join(parts) + "\n"
    if "</script" in script.lower():
        raise ValueError("An inline script must not contain an HTML end tag.")
    sha = base64.b64encode(hashlib.sha256(script.encode("utf-8")).digest()).decode("ascii")
    template = (HERE / "shell.html").read_text(encoding="utf-8")
    colors = json.loads((ROOT / "packages/design-tokens/prism.json").read_text(encoding="utf-8"))["color"]
    declarations = "\n".join(f"  --{key}:{value};" for key, value in colors.items())
    css = ":root {\n" + declarations + "\n}\n" + (HERE / "style.css").read_text(encoding="utf-8")
    return (template.replace("__SCRIPT_HASH__", sha).replace("__THEME_COLOR__", colors["canvas"])
            .replace("__STYLES__", css).replace("__SCRIPT__", script))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    index = ARTIFACT / "index.html"
    result = packed_html().encode("utf-8")
    if args.check:
        if index.read_text(encoding="utf-8") != result.decode("utf-8"):
            raise SystemExit("index.html differs from its sources. Run pack.py to refresh it.")
        print("Standalone HTML matches its sources.")
    else:
        index.write_bytes(result)
        print(f"{index} ({len(result):,} bytes)")
