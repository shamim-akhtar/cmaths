import re, base64, os

# The Mock Test 1 page reuses the Week 2 stylesheet and navigation and the Week 3, 5, 6 and 7 additions, and adds its own.
# Run m1-body.py first if the questions or solutions have changed.
src = open('matrix-lab.html', encoding='utf8').read()
style = src[src.index('<style>'):src.index('</style>') + len('</style>')]

a3 = open('assemble-week03.py', encoding='utf8').read()
W3_CSS = re.search(r'W3_CSS = """(.*?)"""', a3, re.S).group(1)
WEEKNAV_CSS = re.search(r'WEEKNAV_CSS = """(.*?)"""', a3, re.S).group(1)

a6 = open('assemble-week06.py', encoding='utf8').read()
W5_CSS = re.search(r'W5_CSS = """(.*?)"""', a6, re.S).group(1)

a7 = open('assemble-week07.py', encoding='utf8').read()
W7_CSS = re.search(r'W7_CSS = """(.*?)"""', a7, re.S).group(1)

M1_CSS = """
/* mock test additions */
.pp{margin:0 0 10px}
.pp:last-child{margin-bottom:0}
.instr{margin:6px 0 0 20px;display:grid;gap:6px}
.abt{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
.keyt td:first-child{width:56px;vertical-align:top}
.fl td:first-child{white-space:nowrap;color:var(--muted);font-size:.9rem;vertical-align:middle}
.qpanel h3{margin-bottom:10px}
.qparts{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:12px}
.qparts li{display:grid;grid-template-columns:34px 1fr auto;gap:8px;align-items:baseline}
.qparts .ql{font-family:var(--mono);color:var(--accent);font-weight:600}
.qparts .qm{font-family:var(--mono);font-size:.9rem;color:var(--muted)}
.qparts li .ql:empty{display:none}
.qparts li:has(.ql:empty){grid-template-columns:1fr auto}
.mline{overflow-x:auto;overflow-y:hidden;padding:2px 0}
.mline mjx-container{margin:.4em 0!important}
.solp{border-color:var(--accent)}
.solhead{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.solhint{margin:8px 0 0;font-size:.9rem;color:var(--muted)}
.solbody{margin-top:14px}
.spart{border-top:1px solid var(--line);padding-top:14px;margin-top:14px}
.spart:first-child{border-top:0;margin-top:0;padding-top:0}
.sph{display:flex;align-items:baseline;gap:10px;margin-bottom:8px}
.spl{font-family:var(--mono);font-weight:600;color:var(--accent);font-size:1rem}
.spm{font-family:var(--mono);font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.steps{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.st{display:grid;grid-template-columns:1fr 48px;gap:10px;align-items:start;padding:8px 10px;border-radius:8px;background:var(--surface-2)}
.sm{min-width:0}
.sw{margin:4px 0 0;font-size:.88rem;color:var(--muted)}
.mk{display:inline-block;font-family:var(--mono);font-size:.78rem;font-weight:600;text-align:center;border-radius:6px;padding:3px 0;width:40px;border:1px solid}
.mk-m{color:var(--accent);border-color:var(--accent);background:var(--accent-soft)}
.mk-a{color:var(--good);border-color:var(--good);background:var(--good-soft)}
.mk-b{color:var(--hot);border-color:var(--hot)}
.mk-none{border:0}
.chk{margin:10px 0 0;font-size:.9rem;overflow-x:auto;overflow-y:hidden}
.watch{margin-top:10px;border-left:3px solid var(--hot);padding:4px 0 4px 12px;font-size:.9rem}
.watch ul{margin:4px 0 0 18px;display:grid;gap:4px}
details.xtra{border-style:dashed}
details.xtra summary{font-size:.86rem}
.xnote{font-size:.9rem;color:var(--muted);margin:8px 0 12px}
.ck{border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--surface-2);margin-bottom:10px}
.ckq{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.ckl{font-weight:500}
.cknote{margin:8px 0 0;font-size:.82rem;color:var(--muted)}
.ck input.ci{font-family:var(--mono);font-size:.92rem;width:74px;text-align:center;background:var(--surface);color:var(--fg);border:1px solid var(--line);border-radius:7px;padding:6px 4px}
.ck .vin3{display:inline-flex;gap:6px;align-items:center}
.ck .vin3::before{content:"(";color:var(--muted);font-size:1.2rem}
.ck .vin3::after{content:")";color:var(--muted);font-size:1.2rem}
.ck .gin td{padding:3px}
.ck .gin input.ci{width:64px}
.ck input.ci.ok{border-color:var(--good);background:var(--good-soft)}
.ck input.ci.no{border-color:var(--bad);background:var(--bad-soft)}
.ck .ckq > input.ci + input.ci{margin-left:0}
.slrow{display:flex;align-items:center;gap:12px;margin:6px 0}
.slrow label{display:flex;align-items:center;gap:10px;flex:1}
.slrow output{font-family:var(--mono);min-width:36px;text-align:right;color:var(--accent);font-weight:600}
.xout{margin-top:12px;overflow-x:auto}
.xl{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0}
.xlh{font-family:var(--mono);font-size:.9rem;color:var(--muted)}
.xlh:empty{display:none}
.xop{font-family:var(--mono);color:var(--muted)}
.xmsg{margin:6px 0;font-family:var(--mono);font-size:.86rem;line-height:1.6}
.xmsg.good{color:var(--good);font-family:var(--body);font-weight:500}
.xmsg.bad{color:var(--bad);font-family:var(--body);font-weight:500}
.xplot{width:100%;max-width:560px;height:auto;display:block;margin:10px 0;background:var(--surface-2);border-radius:10px}
.rat{max-width:320px;margin:8px 0}
.rat td{font-family:var(--mono);font-size:.88rem}
.rat .okc{color:var(--good);font-weight:600}
.rat .noc{color:var(--bad);font-weight:600}
.mxrow{display:flex;align-items:center;gap:10px;flex-wrap:wrap;overflow-x:auto;padding:4px 0}
.mxl{font-family:var(--mono);font-size:.85rem;color:var(--muted)}
.mx button.cb{font:inherit;color:inherit;background:none;border:1px dashed var(--line);border-radius:5px;padding:2px 6px;cursor:pointer;min-width:30px}
.mx button.cb:hover{border-color:var(--accent);color:var(--accent)}
.mx td.covered{text-decoration:line-through;opacity:.45}
.ptrow{display:flex;gap:12px;flex-wrap:wrap}
.pt{font-family:var(--mono);display:flex;align-items:center;gap:3px}
.ptn{font-weight:600;color:var(--accent);margin-right:4px}
.pt .vin.pin{width:52px;padding:5px 2px}
.ordgrid{display:grid;grid-template-columns:auto repeat(3,minmax(70px,110px));gap:8px;align-items:center}
.ordgrid .oh{font-size:.82rem;color:var(--muted)}
.ordgrid .vin{width:100%}
.tscroll{overflow-x:auto}
.cof{margin-top:8px}
.cof td{vertical-align:middle}
.sumt th,.sumt td{text-align:center}
.lost{margin:6px 0 0 18px;display:grid;gap:8px}
@media (max-width:560px){
  .qparts li{grid-template-columns:28px 1fr}
  .qparts .qm{grid-column:2}
  .st{grid-template-columns:1fr;gap:6px}
  .st .mk{justify-self:start}
  .ck input.ci{width:60px}
  .fl tr{display:grid}
  .fl td{border:0}
  .fl td:first-child{padding-bottom:0}
}
@media print{
  .clock,.hero-btns,.statnav,.backtop,details.xtra,.soltog,.solhint{display:none!important}
  section.station{display:block!important}
  .solbody{display:block!important}
}
"""


def fontface(fam, file, weight):
    b = base64.b64encode(open(os.path.join('fonts', file), 'rb').read()).decode()
    return ("@font-face{font-family:'%s';font-style:normal;font-weight:%d;font-display:swap;"
            "src:url(data:font/woff2;base64,%s) format('woff2')}\n") % (fam, weight, b)

FONTS = ''.join(fontface(f, '%s-latin-%d-normal.woff2' % (n, w), w)
                for f, n in [('IBM Plex Sans', 'ibm-plex-sans'), ('IBM Plex Mono', 'ibm-plex-mono'), ('Newsreader', 'newsreader')]
                for w in (400, 500, 600))

style = style.replace('<style>', '<style>\n' + FONTS, 1)
style = style.replace('</style>', WEEKNAV_CSS + W3_CSS + W5_CSS + W7_CSS + M1_CSS + '</style>')

start = src.index('  /* ---------------- theme ---------------- */')
end = src.index('  /* ---------------- 1. recap ---------------- */')
shared = src[start:end]
# this page is a paper, not a lesson: name its parts accordingly
shared = (shared.replace('"Station "+(i+1)+" of "', '"Page "+(i+1)+" of "')
                .replace('"End of the lesson"', '"End of the paper"')
                .replace('"Back to the top of the lesson"', '"Back to the top of the paper"')
                .replace('" \\u00b7 Station "', '" \\u00b7 Page "'))
assert '"Page "+(i+1)' in shared and 'End of the paper' in shared and 'u00b7 Page' in shared

body = open('m1-body.html', encoding='utf8').read()
app = open('m1-app.js', encoding='utf8').read()

head = """<title>Mock Test 1 Vectors and Matrices</title>
<meta name="claude:viewport-fit-sides" content="cover">

"""
mj_start = src.index('window.MathJax')
mj_block_start = src.rindex('<script>', 0, mj_start)
mj_tag_end = src.index('</script>', src.index('cdnjs.cloudflare.com/ajax/libs/mathjax'))
mathjax = src[mj_block_start:mj_tag_end + len('</script>')]

out = head + style + "\n" + body + "\n" + mathjax + "\n<script>\n(function(){\n  \"use strict\";\n\n" \
      + shared + app + "\n})();\n</script>\n"
open('mock-test-1.html', 'w', encoding='utf8').write(out)
print('mock-test-1.html', len(out))
