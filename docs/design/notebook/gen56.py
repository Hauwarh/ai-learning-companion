
from nbcommon import *

# ---------- 5 lesson ----------
css = NB + """
.hleft{display:flex;align-items:center;gap:8px}
.back{width:38px;height:38px;display:grid;place-items:center;color:#1C2033;margin-left:-6px}
.chip{display:flex;align-items:center;gap:6px;background:#FFF3C4;color:#5A4A0E;border:1px solid #F1E1A0;border-radius:999px;padding:5px 11px 5px 9px;font-size:13px;font-weight:650}
.chip .i{width:15px;height:15px}
.hright{width:38px;height:38px;display:grid;place-items:center;color:#3A4060}
.main{padding:14px 20px 0 36px}
.steps{display:flex;align-items:center;gap:10px}
.steps .meta{font-size:12px;font-weight:600;letter-spacing:1.1px;text-transform:uppercase;color:#5B6180;white-space:nowrap}
.prog{flex:1;display:flex;gap:4px}
.prog i{flex:1;height:5px;border-radius:3px;background:#E3E6EF}
.prog i.on{background:#F5CE3E}
h2{font-size:26px;font-weight:650;letter-spacing:-.5px;line-height:1.2;color:#171B2E;margin-top:10px}
p.ex{font-size:15px;line-height:1.55;color:#333852;margin-top:10px}
p.ex code{font-family:'JetBrains Mono',monospace;font-size:13px;background:#EEF0F6;border-radius:4px;padding:1px 4px}
.code{margin-top:16px}
.video{margin-top:18px}
.video h4{font-size:16px;font-weight:650;color:#171B2E;margin-bottom:10px}
.vcard{background:#fff;border:1px solid #E6E9F0;border-radius:14px;overflow:hidden;box-shadow:0 1px 2px rgba(30,34,60,.04)}
.thumb{position:relative;height:296px;background:#1E2A52;overflow:hidden}
.thumb .dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.10) 1px,transparent 1.3px);background-size:18px 18px}
.thumb .glyph{position:absolute;right:16px;bottom:14px;font-family:'JetBrains Mono';font-size:44px;font-weight:700;color:rgba(255,255,255,.08)}
.thumb .lines{position:absolute;left:18px;top:20px;font-family:'JetBrains Mono';font-size:12px;line-height:20px;color:rgba(255,255,255,.55)}
.thumb .lines .k{color:rgba(255,168,207,.7)}.thumb .lines .f{color:rgba(255,216,102,.75)}.thumb .lines .num{color:rgba(134,206,251,.7)}
.play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:58px;height:58px;border-radius:50%;background:#FFE27A;color:#1C2033;display:grid;place-items:center;box-shadow:0 0 0 7px rgba(255,226,122,.22)}
.play svg{width:24px;height:24px;margin-left:3px;fill:#1C2033}
.dur{position:absolute;right:10px;top:10px;background:rgba(10,16,36,.75);color:#fff;font-size:11.5px;font-weight:600;border-radius:6px;padding:2px 7px}
.vtitle{position:absolute;left:14px;bottom:12px;color:#fff;font-size:15px;font-weight:650}.vtitle span{display:block;font-size:12px;font-weight:500;color:rgba(255,255,255,.72);margin-top:2px}
.vrow{display:flex;align-items:stretch;border-top:1px solid #EEF0F5}
.vrow .a{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;height:44px;font-size:14px;font-weight:650;color:#232C6B}
.vrow .a .i{width:17px;height:17px}
.vrow .sep{width:1px;background:#EEF0F5;margin:9px 0}
"""
body = f"""<div class="screen"><div class="margin"></div>
<header class="header"><div class="hleft"><div class="back">{ix("back")}</div><div class="chip">{ic("terminal")}Programming</div></div><div class="hright">{ix("bookmark")}</div></header>
<main class="main">
 <div class="steps"><span class="meta">Lesson 3 · Step 2 of 5</span><div class="prog"><i class="on"></i><i class="on"></i><i></i><i></i><i></i></div></div>
 <h2>Python for data work</h2>
 <p class="ex">Lists keep several values together, like the fares of a week's trips. A <b>function</b> is a named recipe: give it a list and it hands back an answer.</p>
 <div class="code">
  <div class="bar"><div class="fn">{DOTS}fares.py</div><div class="acts"><div class="ib">{ix("copy")}Copy</div><div class="ib">{ix("term")}Open in Code</div></div></div>
  <pre class="lines">{code_lines()}</pre>
 </div>
 <section class="video"><h4>Watch</h4>
  <div class="vcard">
   <div class="thumb"><div class="dots"></div><div class="glyph">&gt;_</div>
    <div class="lines"><span class="k">def</span> <span class="f">average</span>(values):<br>&nbsp;&nbsp;&nbsp;&nbsp;<span class="k">return</span> <span class="num">sum</span>(values)</div>
    <div class="dur">12:40</div>
    <div class="play">{ix("play")}</div>
    <div class="vtitle">Python lists and functions<span>YouTube · with notes &amp; code along</span></div>
   </div>
   <div class="vrow"><div class="a">{ix("nbpen")}My notes</div><div class="sep"></div><div class="a">{ic("terminal")}Code along</div></div>
  </div>
 </section>
</main>
</div>"""
open("../5-notebook-lesson-code.html", "w").write(page("5 Notebook lesson code", css, body))

# ---------- 6 code tab ----------
css6 = NB + """
.header{padding:0 20px 0 36px}
.header h1{font-size:17.5px;font-weight:650;letter-spacing:-.2px;color:#1C2033}
.brand{display:flex;align-items:center;gap:10px}
.logo{width:30px;height:30px;border-radius:8px;background:#232C6B;color:#fff;display:grid;place-items:center}
.logo svg{width:17px;height:17px}
.main{padding:18px 20px 14px 36px;display:flex;flex-direction:column}
.titlerow{display:flex;align-items:center;justify-content:space-between}
.titlerow h2{font-size:26px;font-weight:650;letter-spacing:-.5px;color:#171B2E}
.status{display:flex;align-items:center;gap:6px;background:#DDF3DF;color:#1B6533;border:1px solid #BFE6C6;border-radius:999px;padding:4px 10px;font-size:12.5px;font-weight:650}
.status b{width:7px;height:7px;border-radius:50%;background:#2E9B4F;display:block}
.sub{font-size:13.5px;color:#4A5070;margin-top:3px}
.code{margin-top:14px;display:flex;flex-direction:column}
pre.lines{flex:1}
.runrow{display:flex;align-items:center;justify-content:space-between;margin-top:12px}
.scratch{font-size:13px;color:#4A5070;display:flex;align-items:center;gap:6px}
.scratch .fn{font-family:'JetBrains Mono';font-size:12.5px;color:#232C6B;background:#fff;border:1px solid #E1E4EE;border-radius:8px;padding:5px 9px;display:flex;align-items:center;gap:5px}
.scratch .fn .i{width:14px;height:14px}
.run{font-family:inherit;font-size:15px;font-weight:650;background:#232C6B;color:#fff;border:none;border-radius:11px;padding:11px 20px;display:flex;align-items:center;gap:7px}
.run .i{width:16px;height:16px;fill:#fff}
.out{margin-top:16px;background:#fff;border:1px solid #E6E3D6;border-radius:14px;overflow:hidden;box-shadow:0 1px 2px rgba(30,34,60,.05);position:relative}
.out .oh{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px dashed #D9DDEA}
.out .oh .l{font-size:12px;font-weight:650;letter-spacing:1.1px;text-transform:uppercase;color:#5B6180}
.out .oh .r{font-size:12px;font-weight:650;color:#1B6533;background:#DDF3DF;border-radius:999px;padding:2px 8px}
.out .ob{padding:12px 16px 14px;font-family:'JetBrains Mono';font-size:13.5px;line-height:26px;color:#1C2033;
 background-image:repeating-linear-gradient(transparent 0 25px,#E6EDF7 25px 26px);background-position:0 12px;min-height:118px}
.out .ob .pmt{color:#8A90AA;margin-right:8px}
.out .note{position:absolute;right:14px;bottom:10px;font-family:'Caveat';font-weight:600;font-size:20px;color:#2B3A8F;transform:rotate(-3deg)}
.keys{margin-top:auto;display:flex;gap:6px;justify-content:space-between;padding-top:14px}
.key{flex:1;height:36px;border-radius:9px;background:#fff;border:1px solid #E1E4EE;display:grid;place-items:center;font-family:'JetBrains Mono';font-size:14px;color:#232C6B;box-shadow:0 1px 0 #E1E4EE}
.key.tab{font-family:'Instrument Sans';font-size:13px;font-weight:650}
"""
book = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v16"/><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/></svg>'
keys = '<div class="key tab">Tab</div>' + "".join(f'<div class="key">{k}</div>' for k in [":", "(", ")", "[", "]", "{", "}"])
body6 = f"""<div class="screen"><div class="margin"></div>
<header class="header"><div class="brand"><div class="logo">{book}</div><h1>Learn Companion</h1></div><div class="gear" style="width:38px;height:38px;display:grid;place-items:center;color:#3A4060">{ic("settings")}</div></header>
<main class="main">
 <div class="titlerow"><h2>Code</h2><div class="status"><b></b>Python ready</div></div>
 <div class="sub">Your scratchpad. Try things out, nothing breaks.</div>
 <div class="code" style="height:262px">
  <div class="bar"><div class="fn">{DOTS}scratchpad.py</div><div class="acts"><div class="ib">{ix("copy")}Copy</div></div></div>
  <pre class="lines">{code_lines(3)}</pre>
 </div>
 <div class="runrow"><div class="scratch"><span class="fn">{ic("code")}Scratchpad {ix("down")}</span></div><button class="run">{ix("play")}Run</button></div>
 <section class="out"><div class="oh"><span class="l">Output</span><span class="r">Ran in 0.2s</span></div>
  <div class="ob"><span class="pmt">&gt;&gt;&gt;</span>Average: 3500.0</div>
  <div class="note">nice!</div></section>
 <div class="keys">{keys}</div>
</main>
<nav class="tabbar">{tabs("Code")}</nav>
</div>"""
open("../6-notebook-code-tab.html", "w").write(page("6 Notebook code tab", css6, body6))
print("ok")
