from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
SIZE = 256
SCALE = 4
canvas = Image.new("RGBA", (SIZE * SCALE, SIZE * SCALE), (0, 0, 0, 0))
draw = ImageDraw.Draw(canvas)
scale = lambda points: [(round(x * SCALE), round(y * SCALE)) for x, y in points]

draw.rounded_rectangle((8 * SCALE, 8 * SCALE, 248 * SCALE, 248 * SCALE), radius=56 * SCALE, fill="#203c5a")
white = "#f5f7fb"
cyan = "#64d4d5"
draw.line(scale([(128, 42), (209, 163), (61, 204), (42, 146), (128, 42)]), fill=white, width=9 * SCALE, joint="curve")
draw.line(scale([(128, 42), (141, 139), (209, 163)]), fill=white, width=9 * SCALE, joint="curve")
draw.line(scale([(141, 139), (61, 204)]), fill=white, width=9 * SCALE, joint="curve")
draw.line(scale([(141, 139), (218, 104)]), fill=cyan, width=8 * SCALE, joint="curve")
draw.line(scale([(141, 139), (224, 144)]), fill=cyan, width=8 * SCALE, joint="curve")
draw.line(scale([(141, 139), (209, 190)]), fill=cyan, width=8 * SCALE, joint="curve")
icon = canvas.resize((SIZE, SIZE), Image.Resampling.LANCZOS)
output = ROOT / "assets" / "sagernote.ico"
output.parent.mkdir(parents=True, exist_ok=True)
icon.save(output, format="ICO", sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print(output)
