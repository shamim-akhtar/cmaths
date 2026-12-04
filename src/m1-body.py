# Writes m1-body.html, the markup for the Mock Test 1 page.
# Edit the questions and worked solutions here, then run:  python3 m1-body.py
# The working follows the 50-mark marking scheme for the paper.

def esc(s):
    return s.replace('&', '&amp;')

def pm(*v):
    return r'\begin{pmatrix} ' + r' \\ '.join(v) + r' \end{pmatrix}'

def bm(*rows):
    return r'\begin{bmatrix} ' + r' \\ '.join(' & '.join(r) for r in rows) + r' \end{bmatrix}'

def vm(*rows):
    return r'\begin{vmatrix} ' + r' \\ '.join(' & '.join(r) for r in rows) + r' \end{vmatrix}'

def m(t):        # inline maths
    return esc(r'\(' + t + r'\)')

def dm(t):       # display maths
    return '<div class="mline">' + esc(r'\[' + t + r'\]') + '</div>'

def step(mark, maths, words=''):
    """one line of working with its mark: mark is like 'M1', 'A1', 'B1' or '' for a line with no mark"""
    badge = ('<span class="mk mk-%s" title="%s">%s</span>' % (mark[0].lower(), KIND[mark[0]], mark)) if mark else '<span class="mk mk-none"></span>'
    w = ('<p class="sw">%s</p>' % words) if words else ''
    return '<li class="st"><div class="sm">%s%s</div>%s</li>' % (maths, w, badge)

KIND = {'M': 'Method mark', 'A': 'Accuracy mark', 'B': 'Independent mark'}

def part(label, marks, steps, watch=None, check=None):
    h = ['<div class="spart">',
         '<div class="sph"><span class="spl">%s</span><span class="spm">%d mark%s</span></div>' % (label, marks, '' if marks == 1 else 's'),
         '<ol class="steps">' + ''.join(steps) + '</ol>']
    if check:
        h.append('<p class="chk"><b>Check:</b> %s</p>' % check)
    if watch:
        h.append('<div class="watch"><b>Watch out</b><ul>' + ''.join('<li>%s</li>' % w for w in watch) + '</ul></div>')
    h.append('</div>')
    return '\n'.join(h)

def solution(qn, parts):
    return ('<div class="panel solp">\n<div class="solhead"><h3>Worked solution</h3>'
            '<button class="btn soltog" type="button" aria-expanded="false" data-q="%d">Show the solution</button></div>\n'
            '<p class="solhint">Try the question on paper first. Then open the solution and compare your working line by line.</p>\n'
            '<div class="solbody" hidden>\n%s\n</div>\n</div>' % (qn, '\n'.join(parts)))

def qpanel(head, intro, parts):
    rows = ''.join('<li><span class="ql">%s</span><span class="qx">%s</span><span class="qm">[%d]</span></li>' % p for p in parts)
    return ('<div class="panel qpanel">\n<h3>%s</h3>\n%s\n<ol class="qparts">%s</ol>\n</div>' % (head, intro, rows))

def vin3(name):
    return ('<span class="vin3" data-name="%s"><input class="ci" aria-label="%s, first component">'
            '<input class="ci" aria-label="%s, second component"><input class="ci" aria-label="%s, third component"></span>') % (name, name, name, name)

def grid(name, r, c):
    rows = ''.join('<tr>' + ''.join('<td><input class="ci" aria-label="%s row %d column %d"></td>' % (name, i + 1, j + 1) for j in range(c)) + '</tr>' for i in range(r))
    return '<span class="mx gin"><span class="br l"></span><table><tbody>%s</tbody></table><span class="br r"></span></span>' % rows

def one(name):
    return '<input class="ci" aria-label="%s">' % name

def ck(label, field, ans, tol=1e-9, setmode=False, note=''):
    """one answer check: ans is a list of numbers"""
    return ('<div class="ck" data-ans="%s" data-tol="%s"%s>'
            '<div class="ckq"><span class="ckl">%s</span>%s</div>'
            '<div class="vrow"><button class="btn ckbtn" type="button">Check</button><span class="vfb"></span></div>%s</div>') % (
        ','.join(repr(a) for a in ans), tol, ' data-set="1"' if setmode else '', label, field,
        ('<p class="cknote">%s</p>' % note) if note else '')

def checks(items):
    return ('<details class="more xtra"><summary>Extra: check your answers</summary>\n'
            '<p class="xnote">Type your final answers and press <b>Check</b>. Whole numbers, decimals and fractions such as 3/5 are accepted. '
            'This only checks the final answer. In the test, marks are also given for your working.</p>\n%s\n</details>' % '\n'.join(items))

def explore(title, html):
    return '<details class="more xtra"><summary>Extra: %s</summary>\n%s\n</details>' % (title, html)

def station(n, sid, head, eyebrow, lede, inner):
    return ('<!-- ============ %s ============ -->\n<section class="station" id="%s">\n'
            '<div class="station-head"><span class="num">%02d</span><h2>%s</h2><span class="eyebrow">%s</span></div>\n'
            '<p class="lede">%s</p>\n%s\n</section>\n') % (sid, sid, n, head, eyebrow, lede, inner)


U = pm('4', '0', '-3'); V = pm('-2', '6', '1')
A3 = bm(['1', '2', '-1'], ['2', '-1', '3'], ['3', '1', '1'])
COF = bm(['-4', '7', '5'], ['-3', '4', '5'], ['5', '-5', '-5'])
ADJ = bm(['-4', '-3', '5'], ['7', '4', '-5'], ['5', '5', '-5'])

S = []

# ---------------------------------------------------------------- 01 about
S.append(station(1, 's1', 'About this paper', '90 minutes &middot; 50 marks',
 'This is the paper from Mock Test 1, with a worked solution for every question. Use it to check your script or to practise again before the test.',
 '''<div class="panel">
<h3>The paper</h3>
<div class="tiles abt">
  <div class="tile"><span class="tl">Time</span><span class="tv">90 min</span></div>
  <div class="tile"><span class="tl">Total</span><span class="tv">50 marks</span></div>
  <div class="tile"><span class="tl">Section A</span><span class="tf">Vectors, Questions 1 to 4</span><span class="tv">22</span></div>
  <div class="tile"><span class="tl">Section B</span><span class="tf">Matrices, Questions 5 to 8</span><span class="tv">28</span></div>
</div>
<h3 style="margin-top:18px">Instructions to students</h3>
<ol class="instr">
<li>This paper has two sections and eight questions. Answer all the questions.</li>
<li>Show all your working clearly. Marks are given for the method as well as the final answer.</li>
<li>Give exact answers where possible. Otherwise, give your final answers correct to 3 significant figures. Give angles in degrees, correct to 1 decimal place.</li>
<li>You may use an approved calculator.</li>
<li>The number of marks is shown in brackets [ ] at the end of each question or part.</li>
</ol>
</div>

<div class="panel">
<h3>How to use this page</h3>
<p class="pp">Each question is on its own page. Use the bar at the top or the arrow keys to move between them, or press <b>Show all</b> to see the whole paper.</p>
<p class="pp">Try each question on paper first. Then press <b>Show the solution</b>. The solution is set out the way it is marked, so you can see where each mark comes from.</p>
<p class="pp">Under some questions there are <b>Extra</b> sections. These let you check your final answers or change the numbers and watch the working update. They are optional.</p>
<div class="btnrow" style="margin-top:12px"><button class="btn" id="openAll" type="button">Open all the solutions</button><button class="btn" id="closeAll" type="button">Close all the solutions</button></div>
</div>

<div class="panel">
<h3>How the marks are given</h3>
<table class="dtab keyt"><tbody>
<tr><td><span class="mk mk-m">M1</span></td><td><b>Method mark.</b> For a correct method used on the right numbers. A small arithmetic slip does not lose this mark, but the method must be written down.</td></tr>
<tr><td><span class="mk mk-a">A1</span></td><td><b>Accuracy mark.</b> For a correct answer or a correct result in the working. You can only get an A mark if you have earned the M mark before it.</td></tr>
<tr><td><span class="mk mk-b">B1</span></td><td><b>Independent mark.</b> For a correct statement or result. It does not depend on a method mark.</td></tr>
</tbody></table>
<p class="pp" style="margin-top:12px">For a part worth 3 marks or more, a correct answer with no working gets only the last A mark. This is why the working matters.</p>
<p class="pp">If you get something wrong early on and then use it correctly in a later part, you can still get the later method marks.</p>
</div>

<details class="more"><summary>Useful results</summary>
<div class="tscroll"><table class="dtab fl"><tbody>
<tr><td>Magnitude</td><td>''' + m(r'|\mathbf{a}| = \sqrt{a_1^2 + a_2^2 + a_3^2}') + '''</td></tr>
<tr><td>Unit vector</td><td>''' + m(r'\hat{\mathbf{a}} = \dfrac{1}{|\mathbf{a}|}\,\mathbf{a}') + '''</td></tr>
<tr><td>Dot product</td><td>''' + m(r'\mathbf{a} \cdot \mathbf{b} = a_1 b_1 + a_2 b_2 + a_3 b_3') + '''</td></tr>
<tr><td>Angle</td><td>''' + m(r'\cos\theta = \dfrac{\mathbf{a} \cdot \mathbf{b}}{|\mathbf{a}|\,|\mathbf{b}|}') + '''</td></tr>
<tr><td>Inverse of a 2&times;2 matrix</td><td>''' + m(r'\begin{bmatrix} a & b \\ c & d \end{bmatrix}^{-1} = \dfrac{1}{ad - bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}') + '''</td></tr>
<tr><td>Inverse of a 3&times;3 matrix</td><td>''' + m(r'A^{-1} = \dfrac{1}{\det(A)}\,\text{adj}(A)') + '''</td></tr>
<tr><td>Solving</td><td>''' + m(r'AX = B \;\Rightarrow\; X = A^{-1}B') + '''</td></tr>
</tbody></table></div>
</details>'''))

# ---------------------------------------------------------------- Q1
q1 = qpanel('Question 1', '<p class="pp">Given ' + m(r'\vec{u} = 4\hat{i} - 3\hat{k}') + ' and ' + m(r'\vec{v} = -2\hat{i} + 6\hat{j} + \hat{k}') + ', find</p>', [
    ('(a)', m(r'3\vec{u} - 2\vec{v}') + ',', 2),
    ('(b)', 'the vector ' + m(r'\vec{w}') + ' such that ' + m(r'2\vec{w} + \vec{u} = 3\vec{v}') + ', and', 2),
    ('(c)', 'the magnitude of ' + m(r'\vec{w}') + '.', 1)])
c1 = checks([
    ck('(a) ' + m(r'3\vec{u} - 2\vec{v}') + ' =', vin3('3u - 2v'), [16, -12, -11]),
    ck('(b) ' + m(r'\vec{w}') + ' =', vin3('w'), [-5, 9, 3]),
    ck('(c) ' + m(r'|\vec{w}|') + ' =', one('magnitude of w'), [115 ** .5], 0.06, note='Give your answer to 3 significant figures.')])
s1 = solution(1, [
 part('(a)', 2, [
   step('', 'Write both vectors as columns. ' + m(r'\vec{u}') + ' has no ' + m(r'\hat{j}') + ' term, so its middle component is 0.' + dm(r'\vec{u} = ' + U + r',\qquad \vec{v} = ' + V)),
   step('M1', dm(r'3\vec{u} - 2\vec{v} = 3' + U + ' - 2' + V + ' = ' + pm('12', '0', '-9') + ' - ' + pm('-4', '12', '2')), 'Multiply every component by the scalar first.'),
   step('A1', dm('= ' + pm('12 - (-4)', '0 - 12', '-9 - 2') + ' = ' + pm('16', '-12', '-11')), 'So ' + m(r'3\vec{u} - 2\vec{v} = 16\hat{i} - 12\hat{j} - 11\hat{k}') + '.')],
   watch=['Put 0 in the middle of ' + m(r'\vec{u}') + ' so the components line up.', 'Subtracting a negative: ' + m('12 - (-4) = 16') + '.']),
 part('(b)', 2, [
   step('', 'Make ' + m(r'2\vec{w}') + ' the subject by taking ' + m(r'\vec{u}') + ' away from both sides.' + dm(r'2\vec{w} = 3\vec{v} - \vec{u}')),
   step('M1', dm(r'2\vec{w} = ' + pm('-6', '18', '3') + ' - ' + pm('4', '0', '-3') + ' = ' + pm('-10', '18', '6'))),
   step('A1', dm(r'\vec{w} = \frac{1}{2}' + pm('-10', '18', '6') + ' = ' + pm('-5', '9', '3')), 'So ' + m(r'\vec{w} = -5\hat{i} + 9\hat{j} + 3\hat{k}') + '.')],
   check=m(r'2\vec{w} + \vec{u} = ' + pm('-10', '18', '6') + ' + ' + pm('4', '0', '-3') + ' = ' + pm('-6', '18', '3') + r' = 3\vec{v}') + '.',
   watch=['The sign changes when ' + m(r'\vec{u}') + ' moves to the other side: it is ' + m(r'3\vec{v} - \vec{u}') + ', not ' + m(r'\vec{u} - 3\vec{v}') + '.', 'Divide every component by 2, including the last one.']),
 part('(c)', 1, [
   step('B1', dm(r'|\vec{w}| = \sqrt{(-5)^2 + 9^2 + 3^2} = \sqrt{25 + 81 + 9} = \sqrt{115} \approx 10.7'), 'You can follow through from your own ' + m(r'\vec{w}') + ' in (b).')],
   watch=['A magnitude is a single number. Do not leave ' + m(r'\hat{i}') + ', ' + m(r'\hat{j}') + ' or ' + m(r'\hat{k}') + ' inside the square root.', 'Square a negative component in brackets: ' + m('(-5)^2 = 25') + '.'])])
x1 = explore('build your own combination', '''<p class="xnote">Move the sliders to work out ''' + m(r'p\vec{u} + q\vec{v}') + ''' for any whole numbers ''' + m('p') + ' and ' + m('q') + '''. Set ''' + m('p = 3') + ' and ' + m('q = -2') + ''' to get the answer to part (a).</p>
<div class="slrow"><label>''' + m('p') + ''' <input type="range" id="q1p" min="-4" max="4" step="1" value="1"></label><output id="q1pv">1</output></div>
<div class="slrow"><label>''' + m('q') + ''' <input type="range" id="q1q" min="-4" max="4" step="1" value="1"></label><output id="q1qv">1</output></div>
<div class="xout" id="q1out" aria-live="polite"></div>''')
S.append(station(2, 's2', 'Question 1', 'Vectors &middot; 5 marks', 'Scalar multiples, rearranging a vector equation and finding a magnitude.', q1 + c1 + s1 + x1))

# ---------------------------------------------------------------- Q2
q2 = qpanel('Question 2', '<p class="pp">The points ' + m('P(2, -1, 3)') + ', ' + m('Q(5, 1, -1)') + ' and ' + m('R(11, 5, k)') + ' are given, where ' + m('k') + ' is a constant.</p>', [
    ('(a)', 'Find the vector ' + m(r'\overrightarrow{PQ}') + ' and the distance between ' + m('P') + ' and ' + m('Q') + '.', 3),
    ('(b)', 'Find the value of ' + m('k') + ' for which ' + m('P') + ', ' + m('Q') + ' and ' + m('R') + ' are collinear. Justify your answer with appropriate working.', 3)])
c2 = checks([
    ck('(a) ' + m(r'\overrightarrow{PQ}') + ' =', vin3('PQ'), [3, 2, -4]),
    ck('(a) Distance ' + m('PQ') + ' =', one('distance PQ'), [29 ** .5], 0.006, note='Give your answer to 3 significant figures.'),
    ck('(b) ' + m('k') + ' =', one('k'), [-9])])
s2 = solution(2, [
 part('(a)', 3, [
   step('B1', dm(r'\overrightarrow{PQ} = \overrightarrow{OQ} - \overrightarrow{OP} = ' + pm('5', '1', '-1') + ' - ' + pm('2', '-1', '3') + ' = ' + pm('3', '2', '-4')), 'The vector from ' + m('P') + ' to ' + m('Q') + ' is the end point minus the start point.'),
   step('M1', dm(r'|\overrightarrow{PQ}| = \sqrt{3^2 + 2^2 + (-4)^2}'), 'The distance between the points is the magnitude of ' + m(r'\overrightarrow{PQ}') + '.'),
   step('A1', dm(r'= \sqrt{9 + 4 + 16} = \sqrt{29} \approx 5.39'))],
   watch=[m(r'\overrightarrow{PQ}') + ' is ' + m('Q - P') + '. Adding the points, or working out ' + m('P - Q') + ', gives a different vector.']),
 part('(b)', 3, [
   step('M1', dm(r'\overrightarrow{PR} = ' + pm('11', '5', 'k') + ' - ' + pm('2', '-1', '3') + ' = ' + pm('9', '6', 'k - 3')), 'Find a second vector from ' + m('P') + ', in terms of ' + m('k') + '.'),
   step('M1', 'For the points to be collinear, ' + m(r'\overrightarrow{PR}') + ' must be a scalar multiple of ' + m(r'\overrightarrow{PQ}') + '. Compare the components we know:' + dm(r'\frac{9}{3} = 3 \quad\text{and}\quad \frac{6}{2} = 3, \quad\text{so}\quad \overrightarrow{PR} = 3\,\overrightarrow{PQ}')),
   step('A1', 'The third components must follow the same rule:' + dm(r'k - 3 = 3(-4) = -12 \quad\Rightarrow\quad k = -9'))],
   check='with ' + m('k = -9') + ', ' + m(r'\overrightarrow{PR} = ' + pm('9', '6', '-12') + ' = 3' + pm('3', '2', '-4')) + '. The two vectors are parallel and share the point ' + m('P') + ', so ' + m('P') + ', ' + m('Q') + ' and ' + m('R') + ' lie on one straight line.',
   watch=['The third component of ' + m(r'\overrightarrow{PR}') + ' is ' + m('k - 3') + ', not ' + m('k + 3') + '.', 'In 3D there is no single gradient, so a gradient method does not work. Use a scalar multiple.', 'The justification needs both parts: the vectors are parallel, and they share a point.'])])
x2 = explore('slide R along', '''<p class="xnote">Change ''' + m('k') + ''' and compare ''' + m(r'\overrightarrow{PR}') + ' with ' + m(r'\overrightarrow{PQ}') + '''. The points are collinear only when all three ratios are equal.</p>
<div class="slrow"><label>''' + m('k') + ''' <input type="range" id="q2k" min="-15" max="9" step="1" value="3"></label><output id="q2kv">3</output></div>
<div class="xout" id="q2out" aria-live="polite"></div>''')
S.append(station(3, 's3', 'Question 2', 'Vectors &middot; 6 marks', 'A vector between two points, a distance and the collinear test.', q2 + c2 + s2 + x2))

# ---------------------------------------------------------------- Q3
q3 = qpanel('Question 3', '', [
    ('', 'The vectors ' + m(r'\mathbf{a} = ' + pm('t', '2', '-1')) + ' and ' + m(r'\mathbf{b} = ' + pm('t', 't', '8')) + ' are orthogonal. Find the possible values of ' + m('t') + '.', 4)])
c3 = checks([ck('The values of ' + m('t') + ' are', one('first value of t') + ' and ' + one('second value of t'), [-4, 2], setmode=True, note='Enter both values, in any order.')])
s3 = solution(3, [
 part('Solution', 4, [
   step('M1', 'Orthogonal means perpendicular, so the dot product is 0.' + dm(r'\mathbf{a} \cdot \mathbf{b} = (t)(t) + (2)(t) + (-1)(8) = 0')),
   step('A1', dm(r't^2 + 2t - 8 = 0')),
   step('M1', dm(r'(t + 4)(t - 2) = 0'), 'Factorise, or use the quadratic formula.'),
   step('A1', dm(r't = -4 \quad\text{or}\quad t = 2'), 'Both values are needed for this mark.')],
   check='with ' + m('t = 2') + ', ' + m(r'\mathbf{a} \cdot \mathbf{b} = 4 + 4 - 8 = 0') + '. With ' + m('t = -4') + ', ' + m(r'\mathbf{a} \cdot \mathbf{b} = 16 - 8 - 8 = 0') + '.',
   watch=['Write the equation ' + m(r'\mathbf{a} \cdot \mathbf{b} = 0') + ' and solve it. An expression on its own is not an answer.', 'A quadratic usually has two answers. Give both.'])])
x3 = explore('see the dot product change', '''<p class="xnote">The graph shows ''' + m(r'\mathbf{a} \cdot \mathbf{b} = t^2 + 2t - 8') + '''. Move ''' + m('t') + ''' and watch where the dot product is 0.</p>
<div class="slrow"><label>''' + m('t') + ''' <input type="range" id="q3t" min="-6" max="4" step="0.5" value="0"></label><output id="q3tv">0</output></div>
<svg id="q3svg" class="xplot" viewBox="0 0 520 260" role="img" aria-label="Graph of the dot product against t"></svg>
<div class="xout" id="q3out" aria-live="polite"></div>''')
S.append(station(4, 's4', 'Question 3', 'Vectors &middot; 4 marks', 'Using the dot product to find when two vectors are perpendicular.', q3 + c3 + s3 + x3))

# ---------------------------------------------------------------- Q4
q4 = qpanel('Question 4', '<p class="pp">In a 3D game, three objects are placed at the points ' + m('A(1, 2, -1)') + ', ' + m('B(3, -1, 2)') + ' and ' + m('C(4, 3, 1)') + '.</p>', [
    ('(a)', 'Find the vectors ' + m(r'\overrightarrow{AB}') + ' and ' + m(r'\overrightarrow{AC}') + '.', 2),
    ('(b)', 'Find the angle between ' + m(r'\overrightarrow{AB}') + ' and ' + m(r'\overrightarrow{AC}') + '.', 4),
    ('(c)', 'Find the unit vector in the direction of ' + m(r'\overrightarrow{AC}') + '.', 1)])
import math
ang = math.degrees(math.acos(9 / math.sqrt(22 * 14)))
c4 = checks([
    ck('(a) ' + m(r'\overrightarrow{AB}') + ' =', vin3('AB'), [2, -3, 3]),
    ck('(a) ' + m(r'\overrightarrow{AC}') + ' =', vin3('AC'), [3, 1, 2]),
    ck('(b) Angle in degrees =', one('angle in degrees'), [ang], 0.06, note='Give your answer correct to 1 decimal place.'),
    ck('(c) Unit vector =', vin3('unit vector'), [3 / 14 ** .5, 1 / 14 ** .5, 2 / 14 ** .5], 0.002, note='Give each component as a decimal, correct to 3 significant figures.')])
s4 = solution(4, [
 part('(a)', 2, [
   step('B1', dm(r'\overrightarrow{AB} = ' + pm('3', '-1', '2') + ' - ' + pm('1', '2', '-1') + ' = ' + pm('2', '-3', '3'))),
   step('B1', dm(r'\overrightarrow{AC} = ' + pm('4', '3', '1') + ' - ' + pm('1', '2', '-1') + ' = ' + pm('3', '1', '2')))],
   watch=['Both vectors start at ' + m('A') + ', so take ' + m('A') + ' away each time.', 'Take care with ' + m('2 - (-1) = 3') + ' and ' + m('1 - (-1) = 2') + '.']),
 part('(b)', 4, [
   step('M1', dm(r'\overrightarrow{AB} \cdot \overrightarrow{AC} = (2)(3) + (-3)(1) + (3)(2) = 6 - 3 + 6 = 9')),
   step('B1', dm(r'|\overrightarrow{AB}| = \sqrt{4 + 9 + 9} = \sqrt{22}, \qquad |\overrightarrow{AC}| = \sqrt{9 + 1 + 4} = \sqrt{14}'), 'You can follow through from your own vectors in (a).'),
   step('M1', dm(r'\cos\theta = \frac{\overrightarrow{AB} \cdot \overrightarrow{AC}}{|\overrightarrow{AB}|\,|\overrightarrow{AC}|} = \frac{9}{\sqrt{22}\,\sqrt{14}} \approx 0.5128')),
   step('A1', dm(r'\theta = \cos^{-1}(0.5128\ldots) \approx 59.1^\circ'), 'Keep the full value on your calculator and round only at the end.')],
   watch=['Use the vectors ' + m(r'\overrightarrow{AB}') + ' and ' + m(r'\overrightarrow{AC}') + ', not the position vectors of the points.', 'Set your calculator to degrees. 1.03 is the angle in radians.', 'Give the angle to 1 decimal place, as the instructions say.']),
 part('(c)', 1, [
   step('B1', dm(r'\hat{\mathbf{u}} = \frac{\overrightarrow{AC}}{|\overrightarrow{AC}|} = \frac{1}{\sqrt{14}}' + pm('3', '1', '2') + r' \approx ' + pm('0.802', '0.267', '0.535')), 'Divide each component by the magnitude.')],
   check=m(r'0.802^2 + 0.267^2 + 0.535^2 \approx 1') + '. A unit vector always has magnitude 1.',
   watch=['Divide by the magnitude ' + m(r'\sqrt{14}') + '. Do not divide by the largest component or add the components together.'])])
x4 = explore('change the points', '''<p class="xnote">Type any three points. The working for parts (a), (b) and (c) updates as you type.</p>
<div class="ptrow" id="q4pts"></div>
<div class="xout" id="q4out" aria-live="polite"></div>''')
S.append(station(5, 's5', 'Question 4', 'Vectors &middot; 7 marks', 'Vectors between points, the angle between two vectors and a unit vector.', q4 + c4 + s4 + x4))

# ---------------------------------------------------------------- Q5
q5 = qpanel('Question 5', '<p class="pp">Given ' + m('A = ' + bm(['2', '-1'], ['3', '4'])) + ', ' + m('B = ' + bm(['1', '0', '-2'], ['5', '3', '1'])) + ' and ' + m('C = ' + bm(['4', '2'], ['-1', '3'])) + ',</p>', [
    ('(a)', 'find ' + m('3A - 2C') + ',', 2),
    ('(b)', 'find ' + m(r'A \times B') + ', and', 3),
    ('(c)', 'explain why ' + m(r'B \times A') + ' cannot be found.', 1)])
c5 = checks([
    ck('(a) ' + m('3A - 2C') + ' =', grid('3A - 2C', 2, 2), [-2, -7, 11, 6]),
    ck('(b) ' + m(r'A \times B') + ' =', grid('A times B', 2, 3), [-3, -3, -5, 23, 12, -2])])
s5 = solution(5, [
 part('(a)', 2, [
   step('M1', dm('3A = ' + bm(['6', '-3'], ['9', '12']) + r',\qquad 2C = ' + bm(['8', '4'], ['-2', '6'])), 'Multiply every entry by the scalar.'),
   step('A1', dm('3A - 2C = ' + bm(['6 - 8', '-3 - 4'], ['9 - (-2)', '12 - 6']) + ' = ' + bm(['-2', '-7'], ['11', '6'])))],
   watch=['Subtracting a negative: ' + m('9 - (-2) = 11') + '.']),
 part('(b)', 3, [
   step('', m('A') + ' is ' + m(r'2 \times 2') + ' and ' + m('B') + ' is ' + m(r'2 \times 3') + '. The inner numbers match, so the product exists and it is ' + m(r'2 \times 3') + '.'),
   step('M1', 'Multiply each row of ' + m('A') + ' by each column of ' + m('B') + ':' + dm(r'A \times B = ' + bm(['2(1) + (-1)(5)', '2(0) + (-1)(3)', '2(-2) + (-1)(1)'], ['3(1) + 4(5)', '3(0) + 4(3)', '3(-2) + 4(1)']))),
   step('A2', dm('= ' + bm(['-3', '-3', '-5'], ['23', '12', '-2'])), 'Two accuracy marks: A2 for all six entries correct, A1 for four or five.')],
   watch=['Always go along a row of the first matrix and down a column of the second.', 'Write each product out before you add. Most mistakes here are sign slips.']),
 part('(c)', 1, [
   step('B1', m('B') + ' is ' + m(r'2 \times 3') + ' and ' + m('A') + ' is ' + m(r'2 \times 2') + '. To multiply ' + m(r'B \times A') + ', the number of columns of ' + m('B') + ' (3) must equal the number of rows of ' + m('A') + ' (2). Since ' + m(r'3 \neq 2') + ', ' + m(r'B \times A') + ' cannot be found.')],
   watch=['Say which numbers you are comparing: the columns of the first matrix and the rows of the second.'])])
x5 = explore('step through the multiplication', '''<p class="xnote">Press any entry of ''' + m(r'A \times B') + '''. The row of ''' + m('A') + ' and the column of ' + m('B') + ''' that make it are highlighted, with the working.</p>
<div class="mxrow" id="q5mx"></div>
<div class="xout" id="q5out" aria-live="polite">Press an entry of the answer to see where it comes from.</div>''')
S.append(station(6, 's6', 'Question 5', 'Matrices &middot; 6 marks', 'Scalar multiples, subtracting matrices and multiplying matrices of different sizes.', q5 + c5 + s5 + x5))

# ---------------------------------------------------------------- Q6
q6 = qpanel('Question 6', '<p class="pp">The matrix ' + m('M') + ' is given by ' + m('M = ' + bm(['x', '3'], ['2', 'x - 1'])) + ', where ' + m('x') + ' is a constant.</p>', [
    ('(a)', 'Find ' + m(r'\det(M)') + ' in terms of ' + m('x') + '.', 1),
    ('(b)', 'Find the values of ' + m('x') + ' for which ' + m('M') + ' does not have an inverse.', 3),
    ('(c)', 'Find ' + m('M^{-1}') + ' when ' + m('x = 4') + '.', 2)])
c6 = checks([
    ck('(b) The values of ' + m('x') + ' are', one('first value of x') + ' and ' + one('second value of x'), [3, -2], setmode=True, note='Enter both values, in any order.'),
    ck('(c) ' + m('M^{-1}') + ' =', grid('M inverse', 2, 2), [.5, -.5, -1 / 3, 2 / 3], 0.002, note='Fractions such as 1/2 or decimals to 3 significant figures.')])
s6 = solution(6, [
 part('(a)', 1, [
   step('B1', dm(r'\det(M) = x(x - 1) - (3)(2) = x^2 - x - 6'), 'Multiply down the main diagonal, then take away the product of the other diagonal.')]),
 part('(b)', 3, [
   step('M1', 'A matrix has no inverse when its determinant is 0.' + dm('x^2 - x - 6 = 0')),
   step('M1', dm('(x - 3)(x + 2) = 0')),
   step('A1', dm(r'x = 3 \quad\text{or}\quad x = -2'))],
   check='with ' + m('x = 3') + ', ' + m(r'M = ' + bm(['3', '3'], ['2', '2'])) + ' and ' + m('\\det(M) = 6 - 6 = 0') + '.',
   watch=['Check the signs when you factorise: ' + m('(x - 3)(x + 2) = x^2 - x - 6') + ', but ' + m('(x + 3)(x - 2) = x^2 + x - 6') + '.']),
 part('(c)', 2, [
   step('M1', dm('M = ' + bm(['4', '3'], ['2', '3']) + r',\qquad \det(M) = (4)(3) - (3)(2) = 6'), 'Substitute ' + m('x = 4') + '. The bottom right entry is ' + m('x - 1 = 3') + '.'),
   step('A1', dm('M^{-1} = \\frac{1}{6}' + bm(['3', '-3'], ['-2', '4']) + ' = ' + bm([r'\frac{1}{2}', r'-\frac{1}{2}'], [r'-\frac{1}{3}', r'\frac{2}{3}'])), 'Swap the two entries on the main diagonal and change the sign of the other two.')],
   check='multiply them together.' + dm(r'M M^{-1} = \frac{1}{6}' + bm(['4', '3'], ['2', '3']) + bm(['3', '-3'], ['-2', '4']) + r' = \frac{1}{6}' + bm(['6', '0'], ['0', '6']) + ' = I'),
   watch=['Only the main diagonal swaps. The other two entries stay where they are and change sign.'])])
x6 = explore('change x', '''<p class="xnote">Move ''' + m('x') + ''' to see the matrix, its determinant and its inverse. At two values the inverse does not exist.</p>
<div class="slrow"><label>''' + m('x') + ''' <input type="range" id="q6x" min="-4" max="6" step="0.5" value="4"></label><output id="q6xv">4</output></div>
<svg id="q6svg" class="xplot" viewBox="0 0 520 240" role="img" aria-label="Graph of the determinant against x"></svg>
<div class="xout" id="q6out" aria-live="polite"></div>''')
S.append(station(7, 's7', 'Question 6', 'Matrices &middot; 6 marks', 'The determinant of a 2&times;2 matrix, when there is no inverse, and finding an inverse.', q6 + c6 + s6 + x6))

# ---------------------------------------------------------------- Q7
q7 = qpanel('Question 7', '<p class="pp">A linear system is given by</p>' + dm(r'\left\{ \begin{array}{r} x + 2y - z = -3 \\ 2x - y + 3z = 14 \\ 3x + y + z = 8 \end{array} \right.'), [
    ('(a)', 'Write the system in the matrix form ' + m('AX = B') + '.', 1),
    ('(b)', 'Find ' + m(r'\det(A)') + '.', 3),
    ('(c)', 'Find ' + m('A^{-1}') + '.', 4),
    ('(d)', 'Use ' + m('A^{-1}') + ' to solve the system.', 2)])
c7 = checks([
    ck('(b) ' + m(r'\det(A)') + ' =', one('determinant of A'), [5]),
    ck('(c) ' + m('A^{-1}') + ' =', grid('A inverse', 3, 3), [-4 / 5, -3 / 5, 1, 7 / 5, 4 / 5, -1, 1, 1, -1], 0.002, note='Enter each entry of the inverse itself, for example -4/5 or -0.8.'),
    ck('(d) ' + m('x, y, z') + ' =', one('x') + one('y') + one('z'), [2, -1, 3])])
minors = [('1', '1', r'\begin{vmatrix} -1 & 3 \\ 1 & 1 \end{vmatrix} = -1 - 3 = -4', '+', '-4'),
          ('1', '2', r'\begin{vmatrix} 2 & 3 \\ 3 & 1 \end{vmatrix} = 2 - 9 = -7', '-', '7'),
          ('1', '3', r'\begin{vmatrix} 2 & -1 \\ 3 & 1 \end{vmatrix} = 2 + 3 = 5', '+', '5'),
          ('2', '1', r'\begin{vmatrix} 2 & -1 \\ 1 & 1 \end{vmatrix} = 2 + 1 = 3', '-', '-3'),
          ('2', '2', r'\begin{vmatrix} 1 & -1 \\ 3 & 1 \end{vmatrix} = 1 + 3 = 4', '+', '4'),
          ('2', '3', r'\begin{vmatrix} 1 & 2 \\ 3 & 1 \end{vmatrix} = 1 - 6 = -5', '-', '5'),
          ('3', '1', r'\begin{vmatrix} 2 & -1 \\ -1 & 3 \end{vmatrix} = 6 - 1 = 5', '+', '5'),
          ('3', '2', r'\begin{vmatrix} 1 & -1 \\ 2 & 3 \end{vmatrix} = 3 + 2 = 5', '-', '-5'),
          ('3', '3', r'\begin{vmatrix} 1 & 2 \\ 2 & -1 \end{vmatrix} = -1 - 4 = -5', '+', '-5')]
mtab = ('<div class="tscroll"><table class="dtab cof"><thead><tr><th>Entry</th><th>Minor</th><th>Sign</th><th>Cofactor</th></tr></thead><tbody>'
        + ''.join('<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>' % (m('a_{%s%s}' % (r, c)), m(t), m(s), m(v)) for r, c, t, s, v in minors)
        + '</tbody></table></div>')
s7 = solution(7, [
 part('(a)', 1, [
   step('B1', dm(A3 + bm(['x'], ['y'], ['z']) + ' = ' + bm(['-3'], ['14'], ['8'])), 'Each row of ' + m('A') + ' holds the coefficients of one equation. ' + m('X') + ' is the column of unknowns and ' + m('B') + ' is the column of right-hand sides.')],
   watch=['Write ' + m('X') + ' as a column beside ' + m('A') + ', and keep the sign of each coefficient, such as the ' + m('-3') + ' in ' + m('B') + '.']),
 part('(b)', 3, [
   step('M1', 'Expand along the first row, with the signs ' + m('+\\;-\\;+') + ':' + dm(r'\det(A) = 1' + vm(['-1', '3'], ['1', '1']) + ' - 2' + vm(['2', '3'], ['3', '1']) + ' + (-1)' + vm(['2', '-1'], ['3', '1']))),
   step('M1', dm('= 1(-1 - 3) - 2(2 - 9) + (-1)(2 + 3) = 1(-4) - 2(-7) - 1(5)')),
   step('A1', dm('= -4 + 14 - 5 = 5'))],
   watch=['The middle term has a minus sign in front: ' + m('-2(-7) = +14') + '.', 'The third entry of the row is ' + m('-1') + ', so the last term is ' + m('(-1)(5)') + '.']),
 part('(c)', 4, [
   step('', 'Find the minor of every entry by covering its row and column, then apply the sign pattern ' + m(bm(['+', '-', '+'], ['-', '+', '-'], ['+', '-', '+'])) + '.' + mtab),
   step('M1', dm(r'\text{Matrix of cofactors} = ' + COF), 'This mark needs at least five correct cofactors.'),
   step('A1', 'All nine cofactors correct.'),
   step('M1', 'Transpose the matrix of cofactors: its rows become columns.' + dm(r'\text{adj}(A) = ' + ADJ)),
   step('A1', dm(r'A^{-1} = \frac{1}{\det(A)}\,\text{adj}(A) = \frac{1}{5}' + ADJ))],
   check=m(r'A \, \text{adj}(A)') + ' should equal ' + m('5I') + '. For example, the first row of ' + m('A') + ' times the first column of ' + m(r'\text{adj}(A)') + ' is ' + m('1(-4) + 2(7) + (-1)(5) = 5') + '.',
   watch=['Do not forget to transpose. The matrix of cofactors is not the adjoint.', 'Use the sign pattern on the minors, not on the entries of ' + m('A') + '.']),
 part('(d)', 2, [
   step('M1', dm(r'X = A^{-1}B = \frac{1}{5}' + ADJ + bm(['-3'], ['14'], ['8']) + r' = \frac{1}{5}' + bm(['12 - 42 + 40'], ['-21 + 56 - 40'], ['-15 + 70 - 40']) + r' = \frac{1}{5}' + bm(['10'], ['-5'], ['15'])), 'The inverse goes on the left: ' + m('A^{-1}B') + ', not ' + m('BA^{-1}') + '.'),
   step('A1', dm(r'x = 2, \quad y = -1, \quad z = 3'))],
   check='in the first equation, ' + m('2 + 2(-1) - 3 = -3') + '. Check the other two the same way.',
   watch=['The question says use ' + m('A^{-1}') + '. Solving by elimination gets no marks in this part, even with the right answer.'])])
x7 = explore('find each cofactor', '''<p class="xnote">Press any entry of ''' + m('A') + '''. Its row and column are covered, and the minor and cofactor are worked out. Fill all nine, then build the inverse.</p>
<div class="mxrow" id="q7mx"></div>
<div class="xout" id="q7out" aria-live="polite">Press an entry of A to start.</div>
<div class="btnrow" style="margin-top:12px"><button class="btn" id="q7all" type="button">Fill all nine</button><button class="btn" id="q7adj" type="button" disabled>Transpose to get adj(A)</button><button class="btn" id="q7inv" type="button" disabled>Solve the system</button><button class="btn" id="q7reset" type="button">Start again</button></div>
<div class="xout" id="q7out2" aria-live="polite"></div>''')
S.append(station(8, 's8', 'Question 7', 'Matrices &middot; 10 marks', 'A 3&times;3 system: the matrix form, the determinant, the inverse and the solution.', q7 + c7 + s7 + x7))

# ---------------------------------------------------------------- Q8
q8 = qpanel('Question 8', '''<p class="pp">A school orders VR headsets and controllers for two game development labs. All headsets have the same price and all controllers have the same price.</p>
<p class="pp">Lab 1 receives 3 headsets and 2 controllers. The total cost is $1340.</p>
<p class="pp">Lab 2 receives 5 headsets and 4 controllers. The total cost is $2300.</p>
<p class="pp">Let ''' + m('h') + ' be the price of one headset and ' + m('c') + ' be the price of one controller.</p>', [
    ('(a)', 'Write two equations in ' + m('h') + ' and ' + m('c') + '. Then write them in the matrix form ' + m('AX = B') + '.', 2),
    ('(b)', 'Use the inverse of ' + m('A') + ' to find the price of one headset and the price of one controller.', 4)])
c8 = checks([
    ck('(b) Price of one headset, $', one('price of one headset'), [380]),
    ck('(b) Price of one controller, $', one('price of one controller'), [100])])
s8 = solution(8, [
 part('(a)', 2, [
   step('B1', dm(r'3h + 2c = 1340 \qquad 5h + 4c = 2300')),
   step('B1', dm(bm(['3', '2'], ['5', '4']) + bm(['h'], ['c']) + ' = ' + bm(['1340'], ['2300'])))],
   watch=['Each row of ' + m('A') + ' is one lab: ' + m('[\\,3 \\;\\; 2\\,]') + ' for Lab 1 and ' + m('[\\,5 \\;\\; 4\\,]') + ' for Lab 2.']),
 part('(b)', 4, [
   step('M1', dm(r'\det(A) = (3)(4) - (2)(5) = 12 - 10 = 2')),
   step('A1', dm(r'A^{-1} = \frac{1}{2}' + bm(['4', '-2'], ['-5', '3']))),
   step('M1', dm(r'X = A^{-1}B = \frac{1}{2}' + bm(['4', '-2'], ['-5', '3']) + bm(['1340'], ['2300']) + r' = \frac{1}{2}' + bm(['5360 - 4600'], ['-6700 + 6900']) + r' = \frac{1}{2}' + bm(['760'], ['200']) + ' = ' + bm(['380'], ['100']))),
   step('A1', 'One headset costs $380 and one controller costs $100.', 'Answer the question in words, with the units.')],
   check=m('3(380) + 2(100) = 1340') + ' and ' + m('5(380) + 4(100) = 2300') + '.',
   watch=['Multiply ' + m('A^{-1}B') + ' in that order. ' + m('B') + ' is ' + m(r'2 \times 1') + ', so ' + m('BA^{-1}') + ' cannot be found.', 'The question asks you to use the inverse. Substitution or elimination does not earn the marks for (b).'])])
x8 = explore('change the order', '''<p class="xnote">Change the numbers of items or the totals. The inverse method is worked again with your numbers.</p>
<div class="ordgrid" id="q8in"></div>
<div class="xout" id="q8out" aria-live="polite"></div>''')
S.append(station(9, 's9', 'Question 8', 'Matrices &middot; 6 marks', 'Writing a problem as a matrix equation and solving it with the inverse.', q8 + c8 + s8 + x8))

S.append('''<!-- ============ s10 ============ -->
<section class="station" id="s10">
<div class="station-head"><span class="num">10</span><h2>Summary</h2><span class="eyebrow">End of paper</span></div>
<p class="lede">The marks for each question, and the points that cost the most marks in the mock test.</p>
<div class="panel">
<h3>Marks by question</h3>
<div class="tscroll"><table class="dtab sumt"><thead><tr><th>Question</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th><th>Total</th></tr></thead>
<tbody><tr><td>Marks</td><td>5</td><td>6</td><td>4</td><td>7</td><td>6</td><td>6</td><td>10</td><td>6</td><td>50</td></tr></tbody></table></div>
</div>
<div class="panel">
<h3>Where most marks were lost</h3>
<ul class="lost">
<li><b>Magnitudes left unfinished.</b> In Question 1(c), many answers left ''' + m(r'\hat{i}') + ', ' + m(r'\hat{j}') + ' and ' + m(r'\hat{k}') + ''' inside the square root. A magnitude is a number.</li>
<li><b>Sign slips in vectors between points.</b> In Questions 2 and 4, use end point minus start point and take care with negatives.</li>
<li><b>Questions 3 and 6(b) not finished.</b> Set the expression equal to 0, solve the quadratic and give both values.</li>
<li><b>The 3&times;3 inverse.</b> In Question 7(c), check each minor, use the sign pattern, and remember to transpose.</li>
<li><b>Using the method the question names.</b> Questions 7(d) and 8(b) say to use the inverse. Other methods do not earn those marks.</li>
<li><b>Time.</b> Many scripts left Question 8 blank. It is worth 6 marks and is shorter than Question 7. Read through the whole paper first and plan your time.</li>
</ul>
</div>
</section>
''')

CLOCK = '''<div class="clock">
  <div class="wrap clock-inner">
    <div class="clock-title">Mock Test 1<span>Vectors &amp; matrices</span></div>
    <a href="#s1"><span class="t">Start</span><span class="n">About this paper</span></a>
    <a href="#s2"><span class="t">[5]</span><span class="n">Question 1</span></a>
    <a href="#s3"><span class="t">[6]</span><span class="n">Question 2</span></a>
    <a href="#s4"><span class="t">[4]</span><span class="n">Question 3</span></a>
    <a href="#s5"><span class="t">[7]</span><span class="n">Question 4</span></a>
    <a href="#s6"><span class="t">[6]</span><span class="n">Question 5</span></a>
    <a href="#s7"><span class="t">[6]</span><span class="n">Question 6</span></a>
    <a href="#s8"><span class="t">[10]</span><span class="n">Question 7</span></a>
    <a href="#s9"><span class="t">[6]</span><span class="n">Question 8</span></a>
    <a href="#s10"><span class="t">End</span><span class="n">Summary</span></a>
  </div>
</div>

<div class="wrap">

  <header class="hero">
    <nav class="weeknav" aria-label="Weeks">
      <a href="https://shamim-akhtar.github.io/cmaths/week01/"><span class="wk">Week 1</span><span class="wt">Vectors</span></a>
      <a href="https://shamim-akhtar.github.io/cmaths/week02/"><span class="wk">Week 2</span><span class="wt">Matrices</span></a>
      <a href="https://shamim-akhtar.github.io/cmaths/week03/"><span class="wk">Week 3</span><span class="wt">Determinants &amp; inverses</span></a>
      <a href="https://shamim-akhtar.github.io/cmaths/week05/"><span class="wk">Week 5</span><span class="wt">Linear equations</span></a>
      <a href="https://shamim-akhtar.github.io/cmaths/week06/"><span class="wk">Week 6</span><span class="wt">Limits</span></a>
      <a href="https://shamim-akhtar.github.io/cmaths/week07/"><span class="wk">Week 7</span><span class="wt">Derivatives</span></a>
      <a class="on" aria-current="page" href="https://shamim-akhtar.github.io/cmaths/mock01/"><span class="wk">Mock 1</span><span class="wt">Vectors &amp; matrices</span></a>
    </nav>
    <div class="hero-top">
      <span class="eyebrow">Computing Mathematics &middot; CMA1C03 &middot; Mock Test 1</span>
      <span class="hero-btns">
        <button class="theme-btn" id="oneBtn" type="button" aria-pressed="true"
          title="Left and right arrow keys move between questions">Show all</button>
        <button class="theme-btn" id="themeBtn" type="button">Theme</button>
      </span>
    </div>
    <h1>Mock Test 1: Vectors and Matrices</h1>
    <div class="compact-line" id="compactLine" hidden></div>
    <p class="sub hero-intro">This page has the Mock Test 1 paper with a worked solution for each question. In this paper, you will practise the vector and matrix methods from Weeks 1 to 5, set out the way they are marked. You will also find optional extras to check your answers and explore the working.</p>
  </header>

'''

out = CLOCK + '\n'.join(S) + '''
  <footer>
    <p>Computing Mathematics | Mock Test 1 &ndash; Vectors and Matrices</p>
    <p>Supplementary learning material for revision and practice.</p>
  </footer>
</div>
'''
open('m1-body.html', 'w', encoding='utf8').write(out)
print('m1-body.html', len(out))
