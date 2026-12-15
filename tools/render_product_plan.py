from pathlib import Path
import os
import re
from argparse import ArgumentParser
from math import atan2, cos, sin
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

parser = ArgumentParser(description="Render the SagerNote product-plan PDF.")
repo_root = Path(__file__).resolve().parents[1]
parser.add_argument("--output", type=Path, default=repo_root / "docs/product/SagerNote-Product-Plan.pdf")
default_font_dir = Path(os.environ["WINDIR"]) / "Fonts" if os.environ.get("WINDIR") else Path.home() / "Fonts"
parser.add_argument("--font-dir", type=Path, default=default_font_dir)
args = parser.parse_args()
out_file = args.output
out_file.parent.mkdir(parents=True, exist_ok=True)
W, H, M = 390, 680, 26
R = W - M
U = R - M
font_dir = args.font_dir
faces = {
    "Text": "msyh.ttc", "Bold": "msyhbd.ttc", "Song": "simsun.ttc",
    "Kai": "simkai.ttf", "Georgia": "georgia.ttf", "GeorgiaI": "georgiai.ttf",
}
for name, path in faces.items():
    font_path = font_dir / path
    if not font_path.is_file():
        parser.error(f"Missing font {font_path}. See tools/README.md or set --font-dir.")
    pdfmetrics.registerFont(TTFont(name, str(font_path), subfontIndex=0))

c = canvas.Canvas(str(out_file), pagesize=(W, H), pageCompression=1, invariant=1)
c.setTitle("SagerNote 移动端产品计划")
c.setSubject("手机画布、可溯源的 Agent 工作流、自定义 MCP 和首测计划")
c.setAuthor("SagerNote 产品研究")
c.setCreator("SagerNote 产品计划")
c.setPageCompression(1)
PAPER = "#FBFAF5"
INK = "#202E27"
DARK = "#284B3D"
GREEN = "#355E4D"
MUTED = "#536359"
SUBTLE = "#69776A"
RULE = "#CAD3C7"
FIELD = "#F0F3EB"
PALE = "#E4EDE1"
WARM = "#F5EADC"
BROWN = "#795539"
WHITE = "#FFFDF8"

def txt(x, t, value, font="Text", size=12.2, color=INK, align="left"):
    c.setFillColor(HexColor(color))
    c.setFont(font, size)
    if align == "right":
        c.drawRightString(x, H - t, value)
    elif align == "center":
        c.drawCentredString(x, H - t, value)
    else:
        c.drawString(x, H - t, value)

def width(value, font="Text", size=12.2):
    return pdfmetrics.stringWidth(value, font, size)

def seg(x1, t1, x2, t2, color=RULE, thick=0.6):
    c.setStrokeColor(HexColor(color))
    c.setLineWidth(thick)
    c.line(x1, H - t1, x2, H - t2)

def box(x, t, w, h, fill=None, border=None, radius=0, thick=0.65):
    if fill:
        c.setFillColor(HexColor(fill))
    if border:
        c.setStrokeColor(HexColor(border))
        c.setLineWidth(thick)
    if radius:
        c.roundRect(x, H - t - h, w, h, radius, fill=int(bool(fill)), stroke=int(bool(border)))
    else:
        c.rect(x, H - t - h, w, h, fill=int(bool(fill)), stroke=int(bool(border)))

def dot(x, t, radius=2.1, color=GREEN):
    c.setFillColor(HexColor(color))
    c.circle(x, H - t, radius, fill=1, stroke=0)

def pathline(points, color=GREEN, thick=1.05):
    path = c.beginPath()
    path.moveTo(points[0][0], H - points[0][1])
    for x, y in points[1:]:
        path.lineTo(x, H - y)
    c.setStrokeColor(HexColor(color))
    c.setLineWidth(thick)
    c.setLineJoin(1)
    c.setLineCap(1)
    c.drawPath(path, fill=0, stroke=1)

def arrow(points, color=GREEN, thick=1.05, size=4.0):
    pathline(points, color, thick)
    (ax, ay), (bx, by) = points[-2:]
    angle = atan2(by - ay, bx - ax)
    pathline([(bx - size * cos(angle - .60), by - size * sin(angle - .60)),
              (bx, by),
              (bx - size * cos(angle + .60), by - size * sin(angle + .60))], color, thick)

def open_icon(x, top, color=GREEN, scale=1):
    seg(x, top + 6*scale, x + 6*scale, top, color, .8)
    pathline([(x + 1.5*scale, top), (x + 6*scale, top), (x + 6*scale, top + 4.5*scale)], color, .8)

def link_area(url, x, top, end, bottom):
    c.linkURL(url, (x, H-bottom, end, H-top), relative=0, thickness=0)

def wrap(value, max_width, font="Text", size=12.2):
    tokens = re.findall(r"[A-Za-z0-9]+(?:[./:\-][A-Za-z0-9]+)*|[ \t]+|[^\n]", value)
    lines, current = [], []
    no_start = "，。！？：；、）》」』】”’％…"
    no_end = "（《「『【“‘"
    for tok in tokens:
        if not current and tok.isspace():
            continue
        if current and width("".join(current) + tok, font, size) > max_width:
            if tok.isspace():
                lines.append("".join(current).rstrip())
                current = []
                continue
            transfer = []
            while current and current[-1].isspace():
                current.pop()
            if tok in no_start and len(current) > 1:
                transfer.insert(0, current.pop())
            while current and current[-1] in no_end:
                transfer.insert(0, current.pop())
            if current:
                lines.append("".join(current).rstrip())
            current = transfer
        current.append(tok)
    if current and "".join(current).strip():
        lines.append("".join(current).rstrip())
    return lines

def para(x, base, value, max_width, font="Text", size=12.2, leading=18.5, color=INK):
    lines = wrap(value, max_width, font, size)
    for i, s in enumerate(lines):
        if width(s, font, size) > max_width + .5:
            raise ValueError(("line overflow", s, width(s, font,size), max_width))
        txt(x, base + i*leading, s, font, size, color)
    return base + (len(lines)-1)*leading if lines else base

def base_page(key, outline_title, header, info):
    box(0, 0, W, H, PAPER)
    c.bookmarkPage(key)
    c.addOutlineEntry(outline_title, key, 0, False)
    txt(M, 32, header, "Bold", 10, GREEN)
    txt(R, 32, info, "Text", 9.5, MUTED, "right")

def footer(page, title):
    seg(M, H-33, R, H-33, RULE, .65)
    txt(M, H-16, "SagerNote", "GeorgiaI", 11, DARK)
    txt(M+56, H-16, title, "Text", 9, MUTED)
    txt(R, H-16, str(page) + " / 3", "Georgia", 10, MUTED, "right")
    c.showPage()

def lasso_mark(cx, cy):
    c.saveState()
    c.translate(cx, H-cy)
    def card(x0, y0, angle, picture):
        c.saveState()
        c.translate(x0, y0)
        c.rotate(angle)
        c.setLineWidth(.95)
        c.setStrokeColor(HexColor("#65816A"))
        c.setFillColor(HexColor("#F2F4E9"))
        c.roundRect(-13, -10, 26, 20, 2, fill=1, stroke=1)
        if picture:
            c.setStrokeColor(HexColor(GREEN))
            p=c.beginPath()
            p.moveTo(-9,-5); p.lineTo(-4,1); p.lineTo(0,-3); p.lineTo(5,4); p.lineTo(10,-4)
            c.drawPath(p)
            c.setFillColor(HexColor(GREEN))
            c.circle(-5,4,1.25,fill=1,stroke=0)
        else:
            c.setStrokeColor(HexColor(GREEN)); c.setLineWidth(.95)
            for i, h in enumerate([3,6,10,5,12,6,3]):
                x=-9+i*3; c.line(x,-h/2,x,h/2)
        c.restoreState()
    card(-8, 6, 12, True)
    card(12, -3, -7, False)
    p=c.beginPath()
    p.moveTo(-22,-11)
    p.curveTo(-43,-6,-33,20,-5,24)
    p.curveTo(24,29,48,15,42,-2)
    p.curveTo(39,-17,14,-25,-13,-19)
    p.curveTo(-25,-17,-29,-13,-29,-11)
    p.curveTo(-28,-7,-16,-13,-20,-19)
    p.curveTo(-23,-25,-33,-28,-38,-27)
    c.setLineWidth(1.05); c.setStrokeColor(HexColor("#708B71")); c.drawPath(p)
    c.restoreState()

def flow_node(x, top, title, note, fill=WHITE, border="#B9C9B8", color=DARK):
    w,h=138,40
    box(x, top, w, h, fill, border, 5, .7)
    txt(x+w/2, top+16.5, title, "Bold", 12.4, color, "center")
    txt(x+w/2, top+31.5, note, "Text", 10.25, MUTED, "center")

def flow(top):
    x1, x2, w = M+11, R-11-138, 138
    left, right = x1+w/2, x2+w/2
    h = 40
    y1, y2, y3 = top+11, top+69, top+141
    box(M, top, U, 192, FIELD, None, 8)
    arrow([(x1+w+3, y1+h/2),(x2-3, y1+h/2)])
    arrow([(right, y1+h+2),(right, y2-3)])
    arrow([(x2-3, y2+h/2),(x1+w+3, y2+h/2)])
    mid = y2+h+11
    arrow([(left,y2+h+2),(left,y3-3)])
    arrow([(left,mid),(right,mid),(right,y3-3)], "#7E785F")
    dot(left, mid, 1.7, GREEN)
    flow_node(x1,y1,"收进画布","录音、截图、网页、短记")
    flow_node(x2,y1,"圈选，再点「提炼」","这次只选相关材料")
    flow_node(x2,y2,"Agent 生成建议卡","给每条结论附上出处")
    flow_node(x1,y2,"逐条核对出处","点回原话、原图或网页")
    flow_node(x1,y3,"有依据就采纳","把结论连回原卡",PALE,"#B4C9B4")
    flow_node(x2,y3,"证据不足先存疑","留下一条待追问的问题",WARM,"#DACBB6",BROWN)

def sample_card(t):
    box(M,t,U,113,WHITE,"#CBD4C8",5,.7)
    box(M+1.5,t+10,2.1,92,"#79917C",None,.9)
    x=M+13
    txt(x,t+17,"访谈结论卡示例","Bold",9.8,GREEN)
    txt(x,t+40,"提交后，受访者仍回列表确认。","Song",17.1,DARK)
    txt(x,t+61,"录音 01:42","Bold",10.5,GREEN)
    txt(x+68,t+61,"「我得回列表看有没有交上去。」","Text",11.5,INK)
    txt(x,t+82,"截图","Bold",10.5,GREEN)
    txt(x+68,t+82,"页面显示「已提交」。","Text",11.5,INK)
    txt(x,t+101,"存疑","Bold",10.5,BROWN)
    txt(x+68,t+101,"受访者看见那条提示了吗？","Text",11.5,INK)

# Product experience
base_page("experience","手机上的核心体验","移动端产品计划","2026.12.02")
txt(M-1, 89, "SagerNote", "Georgia", 48, DARK)
lasso_mark(R-48, 70)
txt(M, 123, "更贤明、更聪明、更像贤者的笔记", "Song", 19.5, INK)
intro="访谈结束，把录音、截图和随手记放上手机画布。用手指圈住它们，点「提炼」，旁边就多出一张结论卡。点卡上的时间戳，能听到受访者当时那句话。"
stop=para(M,149,intro,U,"Text",12.5,19,INK)
txt(M, 211, "从收集到核对", "Bold", 13.3, DARK)
flow(222)
sample_card(428)
txt(M, 566, "单手操作", "Bold", 12.4, DARK)
stop=para(M, 585, "拖动空白处平移，长按后画圈，松手后点卡可增减选区。双指缩放，也可以用底部「多选」逐张点选。", U, "Text", 12.1, 18, INK)
txt(M, 629, "空画布上写一句「贤者也会忘，先记下。」", "Kai", 13.4, GREEN)
footer(1, "核心体验")

# Research
base_page("projects","GitHub 参考项目","项目调研","仓库与官方示例")
txt(M, 82, "七个 GitHub 参考项目", "Song", 25, DARK)
txt(M, 108, "点项目名可打开仓库、示例或格式规范。", "Text", 12, MUTED)
name_x, evidence_x, design_x = M, 130, 246
max_e, max_d = design_x-evidence_x-10, R-design_x
top = 131
box(M,top-1,U,23,FIELD,None,2)
txt(name_x+4,top+14,"项目","Bold",10.5,GREEN)
txt(evidence_x,top+14,"项目已有的做法","Bold",10.5,GREEN)
txt(design_x,top+14,"在 SagerNote 里","Bold",10.5,GREEN)
projects=[
    ("ExcalidrawZ","chocoford","https://github.com/chocoford/ExcalidrawZ","iPhone 用紧凑栏，/Mac 用侧栏。","手机底部放常用动作，/Mac 侧栏用于复盘。"),
    ("AFFiNE","toeverything","https://github.com/toeverything/AFFiNE","便签、网页等内容块/可混排在无边画布。","图片、录音、链接和/文字都能一起圈选。"),
    ("tldraw Agent","tldraw","https://github.com/tldraw/tldraw/blob/main/templates/agent/README.md","Agent 能读选区，/再创建画布对象。","选中的卡作为输入，/建议卡放在原件旁。"),
    ("Cannoli","DeabLabs","https://github.com/DeabLabs/cannoli","在 Obsidian 画布上/连出可执行的流程。","把常用流程存成方子，/换组素材就能重跑。"),
    ("WhisperKit","argmaxinc","https://github.com/argmaxinc/argmax-oss-swift#whisperkit","在设备上转写语音，/可返回词级时间戳。","点结果卡里的时间戳，/回听那一句原话。"),
    ("MCP Swift SDK","modelcontextprotocol","https://github.com/modelcontextprotocol/swift-sdk#transports","列出服务器的工具，/按需调用。","给指定方子接入/自己的资料库检索。"),
    ("JSON Canvas","obsidianmd","https://github.com/obsidianmd/jsoncanvas/blob/main/spec/1.0.md","节点和边描述画布，/文件节点引用原件。","导出布局和连线，/另附原件与出处索引。")
]
t = top+23
for name, owner, url, fact, use in projects:
    fs=11.75
    fl=fact.split("/")
    ul=use.split("/")
    assert max(width(s,"Text",fs) for s in fl) <= max_e + .2, (name,fl)
    assert max(width(s,"Text",fs) for s in ul) <= max_d + .2, (name,ul)
    line_h=16.6
    row_h=57.4
    seg(M, t, R, t, "#CDD5C9", .53)
    # The whole first cell acts as a large touch target, including the repository owner.
    name_size = 11.4 if name=="MCP Swift SDK" else 12.25
    txt(name_x+1, t+20, name, "Bold", name_size, GREEN)
    name_width=width(name,"Bold",name_size)
    open_icon(name_x+name_width+5, t+11.5, GREEN, .78)
    txt(name_x+1,t+36,owner,"Text",8.3,MUTED)
    link_area(url,name_x,t+2,evidence_x-5,t+row_h-2)
    for index,line in enumerate(fl):
        txt(evidence_x,t+18+index*line_h,line,"Text",fs,INK)
    for index,line in enumerate(ul):
        txt(design_x,t+18+index*line_h,line,"Text",fs,INK)
    t+=row_h
seg(M,t,R,t,"#C3CEC0",.6)
title_base=t+25
txt(M,title_base,"移动卡片，出处也跟着走", "Bold",12.2,DARK)
stop=para(M,title_base+19,"每条引用保存素材 ID，再记下录音秒数、图片区域或网页原句与链接。移动卡片只改坐标。",U,"Text",11.9,17.2,INK)
assert stop<640, stop
footer(2,"GitHub 参考")

# Integration, roadmap and evaluation
base_page("pilot","首版计划与验证","首版实施","iPhone 先行")
txt(M, 82, "把「提炼」做成自己的方子", "Song", 23.4, DARK)
stop=para(M,111,"「访谈提炼」保存输入、工具和结果格式。把新素材拖到方子卡上，它就按上次的格式列出发现、出处和追问。换张「读书摘记」方子，书页照片和语音批注也能一起整理。",U,"Text",12.4,18.6,INK)
txt(M,stop+28,"让方子连上自己的资料库", "Bold",13.2,DARK)
stop=para(M,stop+48,"默认方子只读圈内素材。需要查旧稿时，可用 MCP 把 Agent 接到外部工具。填入自建服务的 HTTPS 地址，授权后勾选「查旧访谈」。运行前能看到发出的查询，返回的原文也带出处。",U,"Text",12.15,18.3,INK)
stop=para(M,stop+24,"素材可从系统分享菜单或应用内录音进入。后续可用快捷指令投到指定画布，也可改用自选模型的兼容接口。",U,"Text",12.0,18,INK)
head=stop+31
txt(M,head,"六周原型计划", "Song",19.5,DARK)
stages=[
    ("第 1 至 2 周", "采集和手势", "用 iPhone 验证单手圈选。断网时也能收录音、截图、链接和短记。"),
    ("第 3 至 4 周", "跑通一次提炼", "接入转写和模型，做出能回听、能核对原图的建议卡。采纳后可撤销。"),
    ("第 5 至 6 周", "复用方子", "接通一个远程只读 MCP 工具，用两组素材试同一方子，导出带原件的画布包。"),
]
y=head+24
for period,name,copy in stages:
    txt(M,y,period,"Bold",10.7,GREEN)
    txt(M+81,y,name,"Bold",12.1,DARK)
    end=para(M+81,y+17,copy,U-81,"Text",11.75,16.6,INK)
    y=end+21
seg(M,y-8,R,y-8,RULE,.6)
txt(M,y+10,"首测通过条件", "Bold",13,DARK)
end=para(M,y+29,"请 5 位访谈者试用已转写的录音、截图和短记。目标是至少 4 人无需提示，60 秒内圈选、提炼并点回正确原话。一周内至少 3 人主动用新材料再跑一次。",U,"Text",12.0,17.2,INK)
next_base=end+24
txt(M,next_base,"下一步做 macOS","Bold",12.6,DARK)
end=para(M,next_base+19,"两端共用 Swift 素材模型。手机把画布包隔空投送到 Mac，大屏并排查看原件和结论。Android 按首测用户的设备需求排期。",U,"Text",11.8,17,MUTED)
assert end<640, end
footer(3,"首版与验证")
c.save()
print("PDF",out_file)
