
from common import *

css = """
@font-face{font-family:'Instrument Sans';src:url('fonts/InstrumentSans.ttf');font-weight:400 700}
body{font-family:'Instrument Sans','Inter',sans-serif;color:#1C2033;
 background-color:#FCFCFA;
 background-image:radial-gradient(#DDE3EE 1px,transparent 1.2px);
 background-size:18px 18px;background-position:9px 9px}
.screen{position:relative}
.margin{position:absolute;top:0;bottom:0;left:22px;width:1px;background:rgba(226,120,140,.28);z-index:0}
.header,.main,.tabbar{position:relative;z-index:1}
.header{height:60px;padding:0 20px 0 36px;border-bottom:1px solid #E6E9F0;background:rgba(252,252,250,.6)}
.brand{display:flex;align-items:center;gap:10px}
.logo{width:30px;height:30px;border-radius:8px;background:#232C6B;color:#fff;display:grid;place-items:center}
.logo svg{width:17px;height:17px}
.header h1{font-size:17.5px;font-weight:650;letter-spacing:-.2px;color:#1C2033}
.header .gear{width:38px;height:38px;display:grid;place-items:center;color:#3A4060;border-radius:50%}
.main{padding:18px 20px 0 36px;display:flex;flex-direction:column}
.greet .date{font-size:12px;font-weight:600;letter-spacing:1.2px;text-transform:uppercase;color:#5B6180}
.greet h2{font-size:27px;font-weight:650;letter-spacing:-.5px;line-height:1.2;margin-top:5px;color:#171B2E}
.greet h2 .hl{background:linear-gradient(transparent 62%,rgba(255,222,80,.85) 62%,rgba(255,222,80,.85) 94%,transparent 94%);padding:0 2px}
.plan{position:relative;margin-top:16px;background:#FFFFFF;border:1px solid #E6E3D6;border-top:5px solid #FFE27A;border-radius:14px;padding:14px 16px 15px;
 box-shadow:0 1px 2px rgba(30,34,60,.05),0 6px 16px -8px rgba(30,34,60,.14)}
.plan .lbl{font-size:12px;font-weight:650;letter-spacing:1.1px;text-transform:uppercase;color:#6B5A12}
.plan h3{font-size:18px;font-weight:650;letter-spacing:-.2px;line-height:1.3;color:#171B2E;margin-top:5px}
.note{position:absolute;right:18px;top:15px;font-family:'Caveat';font-weight:600;font-size:20px;color:#2B3A8F;transform:rotate(-3deg);line-height:1}
.note svg{display:block;margin:1px auto 0;width:34px;height:12px}
.plan .row{display:flex;align-items:center;justify-content:space-between;margin-top:14px}
.tasks .t{font-size:13px;font-weight:600;color:#3D4260}
.segs{display:flex;gap:5px;margin-bottom:6px}
.segs i{display:block;width:36px;height:7px;border-radius:2px;background:#E7E9F0}
.segs i.on{background:#8FD99A}
.btn{font-family:inherit;font-size:14.5px;font-weight:650;background:#232C6B;color:#fff;border:none;border-radius:10px;padding:11px 16px;display:flex;align-items:center;gap:6px;box-shadow:0 1px 0 rgba(0,0,0,.08)}
.btn .i{width:17px;height:17px;stroke-width:2.4}
.card{background:#fff;border:1px solid #E6E9F0;border-radius:14px;box-shadow:0 1px 2px rgba(30,34,60,.04)}
.streak{margin-top:16px;padding:14px 16px 14px}
.top{display:flex;justify-content:space-between;align-items:baseline}
h4{font-size:16px;font-weight:650;letter-spacing:-.1px;color:#171B2E}
.streak .n{font-family:'Caveat';font-weight:600;font-size:21px;color:#9A3A62;line-height:1;background:linear-gradient(transparent 62%,rgba(255,176,202,.7) 62%,rgba(255,176,202,.7) 94%,transparent 94%);padding:0 3px}
.days{display:flex;justify-content:space-between;margin-top:12px}
.day{display:flex;flex-direction:column;align-items:center;gap:5px;font-size:11.5px;font-weight:600;color:#5B6180}
.st{width:34px;height:34px;border-radius:9px;display:grid;place-items:center}
.st.done{background:#DDF3DF;color:#1F7A3A;position:relative}
.st.done::after{content:"";position:absolute;left:3px;right:3px;bottom:4px;height:7px;background:rgba(120,214,134,.55);border-radius:2px;z-index:0}
.st.done .i{width:18px;height:18px;stroke-width:3;position:relative;z-index:1}
.st.today{border:2px solid #232C6B;background:#fff}
.st.today b{width:8px;height:8px;border-radius:50%;background:#232C6B;display:block}
.day.today span{color:#232C6B;font-weight:700}
.st.up{border:1.5px solid #D9DDE8;background:#FAFBFD}
.mods{margin-top:20px}
.mods .top{margin-bottom:10px;align-items:center}
.mods .all{font-size:13px;font-weight:650;color:#232C6B}
.mlist{padding:4px 16px}
.m{display:flex;align-items:center;gap:13px;padding:9px 0;border-bottom:1px solid #EEF0F5}
.m:last-child{border-bottom:none}
.mi{width:38px;height:38px;border-radius:10px;display:grid;place-items:center;color:#1C2033}
.mi .i{width:20px;height:20px}
.mb{flex:1}
.mb .r{display:flex;justify-content:space-between;align-items:baseline}
.mb .r b{font-size:15px;font-weight:600;color:#1C2033}
.mb .r span{font-size:13px;font-weight:650;color:#3D4260;font-variant-numeric:tabular-nums}
.bar{height:8px;margin-top:7px;position:relative;border-radius:2px;background:#EEF0F5;overflow:hidden}
.bar i{display:block;height:100%;border-radius:2px}
.next{margin-top:14px;display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px dashed #CFD5E3;border-radius:14px;background:rgba(255,255,255,.55)}
.next .ni{width:34px;height:34px;border-radius:9px;background:#FFF3C4;display:grid;place-items:center;color:#6B5A12}
.next .ni .i{width:18px;height:18px}
.next .tx{flex:1}
.next .tx small{display:block;font-size:11.5px;font-weight:650;letter-spacing:1px;text-transform:uppercase;color:#5B6180}
.next .tx b{display:block;font-size:14.5px;font-weight:600;color:#1C2033;margin-top:1px}
.next .go{color:#232C6B}
.next .go .i{width:18px;height:18px}
.tabbar{background:#fff;border-top:1px solid #E6E9F0;padding-bottom:6px}
.tab{font-size:11px;font-weight:600;color:#626885;gap:3px}
.tab.on{color:#232C6B;font-weight:700}
.pill{width:50px;height:28px;display:grid;place-items:center;border-radius:14px;position:relative}
.tab.on .pill{background:linear-gradient(transparent 30%,rgba(255,222,80,.85) 30%,rgba(255,222,80,.85) 92%,transparent 92%)}
"""

mi_bg = {"Programming":"#FFF3C4","Mathematics":"#FDE0EA","Data Analysis":"#DDF3DF","Classical ML":"#FFF3C4"}
bar_c = {"Programming":"#F5CE3E","Mathematics":"#F28CB0","Data Analysis":"#79D089","Classical ML":"#F5CE3E"}

days = [("M","done"),("T","done"),("W","done"),("T","done"),("F","today"),("S","up"),("S","up")]
dh = "".join(f'<div class="day {s}"><div class="st {s}">{ic("check") if s=="done" else ("<b></b>" if s=="today" else "")}</div><span>{d}</span></div>' for d, s in days)

mods = "".join(f'<div class="m"><div class="mi" style="background:{mi_bg[n]}">{ic(i)}</div><div class="mb"><div class="r"><b>{n}</b><span>{p}%</span></div><div class="bar"><i style="width:{p}%;background:{bar_c[n]}"></i></div></div></div>' for i, n, p in MODS)
tabs = "".join(f'<div class="tab {"on" if k == 0 else ""}"><div class="pill">{ic(i)}</div>{n}</div>' for k, (i, n) in enumerate(TABS))

book = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v16"/><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/></svg>'
chev = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>'

body = f"""<div class="screen"><div class="margin"></div>
<header class="header"><div class="brand"><div class="logo">{book}</div><h1>Learn Companion</h1></div><div class="gear">{ic("settings")}</div></header>
<main class="main">
 <div class="greet"><div class="date">Friday, 11 December</div><h2>Good evening, <span class="hl">Hauwa</span></h2></div>
 <section class="plan">
  
  <div class="lbl">Today's plan</div><div class="note">almost there!</div><h3>Continue: Python for data work</h3>
  <div class="row"><div class="tasks"><div class="segs"><i class="on"></i><i class="on"></i><i></i></div><div class="t">2 of 3 tasks done</div></div>
  <button class="btn">Continue {ic("arrow")}</button></div>
 </section>
 <section class="streak card"><div class="top"><h4>Streak</h4><div class="n">4 days in a row</div></div>
  <div class="days">{dh}</div></section>
 <section class="mods"><div class="top"><h4>Your modules</h4><span class="all">See all</span></div><div class="mlist card">{mods}</div></section>
 <div class="next"><div class="ni">{ic("sigma")}</div><div class="tx"><small>Next up</small><b>Mathematics · Vectors &amp; matrices</b></div><div class="go">{chev}</div></div>
</main>
<nav class="tabbar">{tabs}</nav>
</div>"""
open("../4-study-notebook-refined.html", "w").write(page("4 Study notebook refined", css, body))
print("ok")
