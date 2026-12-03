"""Keep the existing build command working after moving the Web sources."""
from pathlib import Path
import runpy

runpy.run_path(str(Path(__file__).resolve().parents[2] / "apps/web/pack.py"), run_name="__main__")
