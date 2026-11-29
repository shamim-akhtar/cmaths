import re, base64, os

# The Week 7 page (Derivatives) reuses the Week 2 stylesheet and navigation and the Week 3, 5 and 6 additions, and adds its own.
src = open('matrix-lab.html', encoding='utf8').read()
style = src[src.index('<style>'):src.index('</style>') + len('</style>')]

a3 = open('assemble-week03.py', encoding='utf8').read()
W3_CSS = re.search(r'W3_CSS = """(.*?)"""', a3, re.S).group(1)
WEEKNAV_CSS = re.search(r'WEEKNAV_CSS = """(.*?)"""', a3, re.S).group(1)

a6 = open('assemble-week06.py', encoding='utf8').read()
W5_CSS = re.search(r'W5_CSS = """(.*?)"""', a6, re.S).group(1)

W7_CSS = """
/* week 7 additions */
.xv{display:inline-flex;align-items:center}
.pw{align-self:flex-start;margin:-10px 6px 0 -4px}
.pw .vin{width:58px;font-size:.82rem;padding:4px}
.vrow label{display:inline-flex;gap:6px;align-items:center}
#sgRows .vq{margin-bottom:8px}
#tbD .wl{font-family:var(--body);font-size:.92rem;margin-bottom:4px}
.pw .xin{width:58px;font-size:.82rem;padding:4px}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tile{border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--surface-2);display:flex;flex-direction:column;gap:3px;min-width:0}
.tile .tl{font-family:var(--mono);font-size:.66rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.tile .tf{font-size:.9rem}
.tile .tv{font-family:var(--mono);font-size:1.5rem;font-weight:600;color:var(--accent);font-variant-numeric:tabular-nums}
#s3 .dtab{margin-bottom:4px}
#s9 .apps .cols{align-items:start}
#s3 .dtab td:first-child{width:auto;white-space:nowrap}
@media (max-width:560px){#s3 .dtab td:first-child{white-space:normal}}
"""


def fontface(fam, file, weight):
    b = base64.b64encode(open(os.path.join('fonts', file), 'rb').read()).decode()
    return ("@font-face{font-family:'%s';font-style:normal;font-weight:%d;font-display:swap;"
            "src:url(data:font/woff2;base64,%s) format('woff2')}\n") % (fam, weight, b)

FONTS = ''.join(fontface(f, '%s-latin-%d-normal.woff2' % (n, w), w)
                for f, n in [('IBM Plex Sans', 'ibm-plex-sans'), ('IBM Plex Mono', 'ibm-plex-mono'), ('Newsreader', 'newsreader')]
                for w in (400, 500, 600))

style = style.replace('<style>', '<style>\n' + FONTS, 1)
style = style.replace('</style>', WEEKNAV_CSS + W3_CSS + W5_CSS + W7_CSS + '</style>')

start = src.index('  /* ---------------- theme ---------------- */')
end = src.index('  /* ---------------- 1. recap ---------------- */')
shared = src[start:end]

body = open('w7-body.html', encoding='utf8').read()
app = ''.join(open('w7-app-%d.js' % i, encoding='utf8').read() for i in (1, 2, 3, 4)) + open('xp-app.js', encoding='utf8').read()

head = """<title>Week 7 Derivatives Lab</title>
<meta name="claude:viewport-fit-sides" content="cover">

"""
mj_start = src.index('window.MathJax')
mj_block_start = src.rindex('<script>', 0, mj_start)
mj_tag_end = src.index('</script>', src.index('cdnjs.cloudflare.com/ajax/libs/mathjax'))
mathjax = src[mj_block_start:mj_tag_end + len('</script>')]

out = head + style + "\n" + body + "\n" + mathjax + "\n<script>\n(function(){\n  \"use strict\";\n\n" \
      + shared + app + "\n})();\n</script>\n"
open('derivatives-lab.html', 'w', encoding='utf8').write(out)
print('derivatives-lab.html', len(out))
