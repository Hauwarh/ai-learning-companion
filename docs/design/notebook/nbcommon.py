
from common import *

NB = """
@font-face{font-family:'Instrument Sans';src:url('fonts/InstrumentSans.ttf');font-weight:400 700}
@font-face{font-family:'JetBrains Mono';src:url('file:///usr/share/fonts/truetype/sand-box/google/JetBrains%20Mono/JetBrainsMono-VariableFont_wght.ttf');font-weight:100 800}
@font-face{font-family:'JetBrains Mono';src:url('file:///usr/share/fonts/truetype/sand-box/google/JetBrains%20Mono/JetBrainsMono-Italic-VariableFont_wght.ttf');font-weight:100 800;font-style:italic}
body{font-family:'Instrument Sans','Inter',sans-serif;color:#1C2033;
 background-color:#FCFCFA;
 background-image:radial-gradient(#DDE3EE 1px,transparent 1.2px);
 background-size:18px 18px;background-position:9px 9px}
.screen{position:relative}
.margin{position:absolute;top:0;bottom:0;left:22px;width:1px;background:rgba(226,120,140,.28);z-index:0}
.header,.main,.tabbar{position:relative;z-index:1}
.header{height:60px;padding:0 20px 0 30px;border-bottom:1px solid #E6E9F0;background:rgba(252,252,250,.6)}
.tabbar{background:#fff;border-top:1px solid #E6E9F0;padding-bottom:6px}
.tab{font-size:11px;font-weight:600;color:#626885;gap:3px}
.tab.on{color:#232C6B;font-weight:700}
.pill{width:50px;height:28px;display:grid;place-items:center;border-radius:14px;position:relative}
.tab.on .pill{background:linear-gradient(transparent 30%,rgba(255,222,80,.85) 30%,rgba(255,222,80,.85) 92%,transparent 92%)}
/* code theme */
.code{font-family:'JetBrains Mono',monospace;background:#14213D;color:#E6EAF2;border-radius:14px;overflow:hidden;
 box-shadow:0 1px 2px rgba(20,33,61,.12),0 8px 20px -10px rgba(20,33,61,.35)}
.code .bar{display:flex;align-items:center;justify-content:space-between;padding:8px 10px 8px 14px;background:#1B2A4A;border-bottom:1px solid #26375C}
.code .bar .fn{display:flex;align-items:center;gap:8px;font-size:12px;color:#B9C4DC}
.code .bar .fn .dot3{display:flex;gap:5px;margin-right:2px}
.code .bar .fn .dot3 b{width:8px;height:8px;border-radius:50%;display:block}
.code .acts{display:flex;gap:6px}
.code .ib{height:28px;border-radius:8px;background:#24365C;color:#DCE3F2;display:flex;align-items:center;gap:5px;padding:0 8px;font-family:'Instrument Sans';font-size:12px;font-weight:600}
.code .ib .i{width:15px;height:15px}
pre.lines{margin:0;padding:12px 0 14px;font-size:12.5px;line-height:22px}
.ln{display:flex;white-space:pre}
.ln .n{width:36px;flex:none;text-align:right;padding-right:12px;color:#7C8DB3;user-select:none}
.ln .c{flex:1;padding-right:12px;white-space:pre-wrap;overflow-wrap:anywhere}
.k{color:#FFA8CF}.f{color:#FFD866}.s{color:#9BE3A6}.num{color:#86CEFB}.cm{color:#93A3C6;font-style:italic}.b{color:#7FE3DC}.o{color:#C5CEE3}.p{color:#AEB9D3}.v{color:#E6EAF2}
"""

def span(cls, t):
    import html
    return f'<span class="{cls}">{html.escape(t)}</span>' if cls else html.escape(t)

CODE = [
 [("v","fares"),("o"," = "),("p","["),("num","3500"),("p",", "),("num","4200"),("p",", "),("num","2800"),("p","]")],
 [("cm","# average fare in naira")],
 [("k","def"),("v"," "),("f","average"),("p","("),("v","values"),("p","):")],
 [("k","    return"),("v"," "),("b","sum"),("p","("),("v","values"),("p",") "),("o","/"),("v"," "),("b","len"),("p","("),("v","values"),("p",")")],
 [("b","print"),("p","("),("s",'f"Average: {'),("f","average"),("p","("),("v","fares"),("p",")"),("s",'}"'),("p",")")],
]
def code_lines(extra=0):
    out = []
    for i, ln in enumerate(CODE):
        out.append(f'<div class="ln"><span class="n">{i+1}</span><span class="c">{"".join(span(c,t) for c,t in ln)}</span></div>')
    for j in range(extra):
        out.append(f'<div class="ln"><span class="n">{len(CODE)+j+1}</span><span class="c"></span></div>')
    return "".join(out)

def tabs(active):
    return "".join(f'<div class="tab {"on" if n == active else ""}"><div class="pill">{ic(i)}</div>{n}</div>' for i, n in TABS)

IX = {
 "back": '<path d="m12 19-7-7 7-7" /><path d="M19 12H5" />',
 "copy": '<rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />',
 "term": '<path d="m7 11 2-2-2-2" /><path d="M11 13h4" /><rect width="18" height="18" x="3" y="3" rx="2" ry="2" />',
 "play": '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />',
 "nbpen": '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" /><path d="M2 6h4" /><path d="M2 10h4" /><path d="M2 14h4" /><path d="M2 18h4" /><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" />',
 "bookmark": '<path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" />',
 "ext": '<path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />',
 "down": '<path d="m6 9 6 6 6-6" />',
}
def ix(n, cls="i"):
    return f'<svg class="{cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{IX[n]}</svg>'
DOTS = '<span class="dot3"><b style="background:#FFD866"></b><b style="background:#FFA8CF"></b><b style="background:#9BE3A6"></b></span>'
