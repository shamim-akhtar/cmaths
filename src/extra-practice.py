# Builds the "More practice" station (station 11) for Weeks 1, 2, 3, 5 and 7.
#
# Every answer on the page is computed here from the numbers in the question,
# so the questions, the answers and the working cannot disagree.
#
# Run from the directory that holds the source files:
#     python3 extra-practice.py
# It rewrites the block between <!-- XP:BEGIN --> and <!-- XP:END --> in
# w1-body.html, matrix-lab.html, w3-body.html, w5-body.html and w7-body.html, and the block
# between /* XP:BEGIN */ and /* XP:END */ in matrix-lab.html (the Week 2 copy
# of xp-app.js). Then run the assemble and build scripts as usual.
import html, math, re
from fractions import Fraction as Fr

# ---------------------------------------------------------------- TeX helpers
def n(x):
    x = Fr(x)
    if x.denominator == 1:
        return str(x.numerator)
    return ('-' if x < 0 else '') + r'\frac{%d}{%d}' % (abs(x.numerator), x.denominator)

def recip(d):
    """1/d written in front of a matrix"""
    return '' if d == 1 else ('-' if d == -1 else n(Fr(1, d)))

def b(x):
    """a number, in brackets when it is negative"""
    return n(x) if Fr(x) >= 0 else '(' + n(x) + ')'

def tup(v):
    return '(' + r',\,'.join(n(x) for x in v) + ')'

def pt(name, v):
    return name + '(' + r',\,'.join(n(x) for x in v) + ')'

def mat(M):
    return r'\begin{pmatrix} ' + r' \\ '.join(' & '.join(x if isinstance(x, str) else n(x) for x in r) for r in M) + r' \end{pmatrix}'

def colv(v):
    return mat([[x] for x in v])

def ijk(v):
    out = ''
    for c, u in zip(v, (r'\hat{i}', r'\hat{j}', r'\hat{k}')):
        if c == 0:
            continue
        mag = '' if abs(c) == 1 else n(abs(c))
        if not out:
            out = ('-' if c < 0 else '') + mag + u
        else:
            out += (' - ' if c < 0 else ' + ') + mag + u
    return out

def lin(coefs, names, first=True):
    """2x - y + 3z from [2,-1,3]; zero coefficients are left out"""
    out = ''
    for c, v in zip(coefs, names):
        if c == 0:
            continue
        mag = '' if abs(c) == 1 else n(abs(c))
        if not out:
            out = ('-' if c < 0 else '') + mag + v
        else:
            out += (' - ' if c < 0 else ' + ') + mag + v
    return out

def system(A, bb, names):
    rows = [lin(r, names) + ' &= ' + n(v) for r, v in zip(A, bb)]
    return r'\left\{ \begin{aligned} ' + r' \\ '.join(rows) + r' \end{aligned} \right.'

def I(tex):
    return r'\(' + html.escape(tex, quote=False) + r'\)'

def D(tex):
    return r'<div class="xline">\[ ' + html.escape(tex, quote=False) + r' \]</div>'

def P(text):
    return '<p class="xnote">' + text + '</p>'

def sumtex(terms):
    """a + b - c from signed numbers"""
    out = ''
    for t in terms:
        t = Fr(t)
        if not out:
            out = n(t)
        else:
            out += (' - ' if t < 0 else ' + ') + n(abs(t))
    return out

def prods(a, c):
    return ' + '.join('(%s)(%s)' % (n(x), n(y)) for x, y in zip(a, c))

# ---------------------------------------------------------------- maths
def add(u, v): return [x + y for x, y in zip(u, v)]
def sub(u, v): return [x - y for x, y in zip(u, v)]
def sc(k, u): return [k * x for x in u]
def dot(u, v): return sum(x * y for x, y in zip(u, v))
def sq(u): return sum(x * x for x in u)
def madd(A, B): return [add(r, s) for r, s in zip(A, B)]
def msc(k, A): return [sc(k, r) for r in A]
def mmul(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]
def tr(A): return [list(r) for r in zip(*A)]
def det2(M): return M[0][0] * M[1][1] - M[0][1] * M[1][0]
def minor(M, i, j):
    return [[M[r][c] for c in range(3) if c != j] for r in range(3) if r != i]
def det3(M): return sum((-1) ** j * M[0][j] * det2(minor(M, 0, j)) for j in range(3))
def det(M): return det2(M) if len(M) == 2 else det3(M)
def cof(M):
    if len(M) == 2:
        return [[M[1][1], -M[1][0]], [-M[0][1], M[0][0]]]
    return [[(-1) ** (i + j) * det2(minor(M, i, j)) for j in range(3)] for i in range(3)]
def adj(M): return tr(cof(M))
def inv(M):
    d = det(M)
    return [[Fr(x, d) for x in r] for r in adj(M)]
def root(v):
    """TeX for the square root of a whole number, and its value"""
    r = math.isqrt(v)
    if r * r == v:
        return str(r), r, True
    return r'\sqrt{%d}' % v, math.sqrt(v), False
def sf3(x):
    return float('%.3g' % x)
def show(x):
    s = ('%.3g' % x)
    return s

# ---------------------------------------------------------------- answer parts
def nums(vals, labels=None, tol=0.011, lead=''):
    return {'kind': 'nums', 'vals': list(vals), 'labels': labels, 'tol': tol, 'lead': lead}

def vec(vals, lead='', tol=0.011):
    return {'kind': 'vec', 'vals': list(vals), 'tol': tol, 'lead': lead}

def grid(M, lead='', tol=0.011):
    return {'kind': 'grid', 'M': [list(r) for r in M], 'tol': tol, 'lead': lead}

def terms(ts, lead=''):
    """a sum of terms: (number in front, power). The student types every number in front, and every power except 0 and 1."""
    return {'kind': 'terms', 'ts': [(Fr(c), Fr(p)) for c, p in ts], 'lead': lead, 'tol': 0.0006}

def choice(opts, right):
    return {'kind': 'choice', 'opts': opts, 'right': right}

def Q(level, q, parts, hint, sol, tidy=None):
    """tidy is TeX for the answer in its usual written form, shown beside "Correct." """
    if isinstance(parts, dict):
        parts = [parts]
    return {'level': level, 'q': q, 'parts': parts, 'hint': hint, 'sol': sol, 'tidy': tidy}

# ---------------------------------------------------------------- working that is written by rule
def det2_work(M, name):
    return r'\det %s = (%s)(%s) - (%s)(%s) = %s' % (name, n(M[0][0]), n(M[1][1]), n(M[0][1]), n(M[1][0]), n(det2(M)))

def det3_work(M, name):
    t = []
    for j in range(3):
        m = minor(M, 0, j)
        t.append((M[0][j], m))
    line1 = r'\det %s = ' % name
    parts, vals = [], []
    for j, (c, m) in enumerate(t):
        sign = ' - ' if j == 1 else (' + ' if j else '')
        parts.append(sign + b(c) + r'\begin{vmatrix} %s & %s \\ %s & %s \end{vmatrix}' % tuple(n(x) for x in (m[0][0], m[0][1], m[1][0], m[1][1])))
    line2 = '= '
    for j, (c, m) in enumerate(t):
        sign = ' - ' if j == 1 else (' + ' if j else '')
        line2 += sign + b(c) + '(%s)' % n(det2(m))
        vals.append((-1) ** j * c * det2(m))
    line2 += ' = ' + sumtex(vals) + ' = ' + n(det3(M))
    return D(line1 + ''.join(parts)) + D(line2)

def inverse_work(M, name):
    d = det(M)
    out = ''
    if len(M) == 2:
        out += D(det2_work(M, name))
        out += P('Swap the two entries on the main diagonal and change the signs of the other two.')
        out += D(r'\text{adj}(%s) = %s' % (name, mat(adj(M))))
    else:
        out += det3_work(M, name)
        out += P('Find the nine cofactors. Remember the sign pattern \\(+\\,-\\,+\\), \\(-\\,+\\,-\\), \\(+\\,-\\,+\\).')
        out += D(r'\text{Matrix of cofactors} = %s' % mat(cof(M)))
        out += P('Transpose it to get the adjoint.')
        out += D(r'\text{adj}(%s) = %s' % (name, mat(adj(M))))
    out += D(r'%s^{-1} = \frac{1}{\det %s}\,\text{adj}(%s) = %s%s = %s' % (name, name, name, recip(d), mat(adj(M)), mat(inv(M))))
    return out

def solve_work(A, bb, names, show_inverse=True):
    d = det(A)
    X = mmul(inv(A), [[v] for v in bb])
    raw = mmul(adj(A), [[v] for v in bb])
    out = P('Write the system as \\(AX = b\\).')
    out += D(r'%s%s = %s' % (mat(A), colv(names), colv(bb)))
    if show_inverse:
        if len(A) == 2:
            out += D(det2_work(A, 'A'))
            out += D(r'A^{-1} = \frac{1}{\det A}\,\text{adj}(A) = %s%s' % (recip(d), mat(adj(A))))
        else:
            out += det3_work(A, 'A')
            out += D(r'\text{Matrix of cofactors} = %s' % mat(cof(A)))
            out += D(r'A^{-1} = \frac{1}{\det A}\,\text{adj}(A) = %s%s' % (recip(d), mat(adj(A))))
    out += P('Then \\(X = A^{-1}b\\).')
    out += D(r'X = %s%s%s = %s%s = %s' % (recip(d), mat(adj(A)), colv(bb), recip(d), colv([r[0] for r in raw]), colv([r[0] for r in X])))
    out += P('So ' + ', '.join(I(nm + ' = ' + n(r[0])) for nm, r in zip(names, X)) + '.')
    chk = A[0]
    out += P('Check with the first equation: ' + I(' + '.join('(%s)(%s)' % (n(c), n(x[0])) for c, x in zip(chk, X) if c != 0) + ' = ' + n(bb[0])) + '.')
    assert sum(c * x[0] for c, x in zip(chk, X)) == bb[0]
    return out, [r[0] for r in X]

def mul_work(A, B, lhs):
    C = mmul(A, B)
    big = [[' + '.join('(%s)(%s)' % (n(A[i][k]), n(B[k][j])) for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]
    return D(lhs + ' = ' + mat(big)) + D('= ' + mat(C))

# ================================================================ WEEK 1
def week1():
    qs = []
    # 1
    u, v = [3, -4, 2], [-1, 5, 6]
    qs.append(Q(1, 'Given ' + I(r'\mathbf{u} = ' + tup(u)) + ' and ' + I(r'\mathbf{v} = ' + tup(v)) + ', find ' + I(r'\mathbf{u} + \mathbf{v}') + '.',
        vec(add(u, v)), 'Add the matching components.',
        D(r'\mathbf{u} + \mathbf{v} = (%s,\; %s,\; %s) = %s' % (*['%s + %s' % (n(x), b(y)) for x, y in zip(u, v)], tup(add(u, v))))))
    # 2
    u, v = [2, -5, 3], [4, 1, -2]
    r = sub(sc(3, u), v)
    qs.append(Q(1, 'Given ' + I(r'\vec{u} = ' + ijk(u)) + ' and ' + I(r'\vec{v} = ' + ijk(v)) + ', find ' + I(r'3\vec{u} - \vec{v}') + '. Give the three components.',
        vec(r), 'Multiply every component of ' + I(r'\vec{u}') + ' by 3 first. Then subtract ' + I(r'\vec{v}') + ' component by component.',
        D(r'3\vec{u} = %s' % tup(sc(3, u))) + D(r'3\vec{u} - \vec{v} = (%s,\; %s,\; %s) = %s' % (*['%s - %s' % (n(x), b(y)) for x, y in zip(sc(3, u), v)], tup(r)))
        + P('In unit vector form this is ' + I(ijk(r)) + '.')))
    # 3
    a = [6, -2, 3]
    rt, val, whole = root(sq(a)); assert whole
    qs.append(Q(1, 'Find the magnitude of ' + I(r'\mathbf{a} = ' + tup(a)) + '.',
        nums([val]), 'Square each component, add the three squares, then take the square root.',
        D(r'|\mathbf{a}| = \sqrt{%s} = \sqrt{%s} = \sqrt{%d} = %s' % (' + '.join('%s^2' % b(x) for x in a), ' + '.join(str(x * x) for x in a), sq(a), rt))))
    # 4
    p, q = [3, -1, 4], [2, 5, -3]
    qs.append(Q(1, 'Find the dot product ' + I(tup(p) + r' \cdot ' + tup(q)) + '.',
        nums([dot(p, q)]), 'Multiply the matching components, then add the three results.',
        D(r'%s = %s = %s' % (prods(p, q), sumtex([x * y for x, y in zip(p, q)]), n(dot(p, q))))))
    # 5
    p, q = [4, -2, 1], [1, 3, 2]
    assert dot(p, q) == 0
    qs.append(Q(1, 'Are the vectors ' + I(tup(p)) + ' and ' + I(tup(q)) + ' orthogonal?',
        choice(['Yes', 'No'], 0), 'Two vectors are orthogonal when their dot product is zero.',
        D(r'%s = %s = %s' % (prods(p, q), sumtex([x * y for x, y in zip(p, q)]), n(dot(p, q)))) + P('The dot product is zero, so the vectors are orthogonal.')))
    # 6
    c, r = [2, -5, 1], [7, 11, -4]
    x3 = add(r, c); x = [Fr(t, 3) for t in x3]
    qs.append(Q(2, 'Find the vector ' + I(r'\mathbf{x}') + ' such that ' + I(r'3\mathbf{x} - ' + tup(c) + ' = ' + tup(r)) + '.',
        vec(x), 'Add ' + I(tup(c)) + ' to both sides first. Then divide every component by 3.',
        D(r'3\mathbf{x} = %s + %s = %s' % (tup(r), tup(c), tup(x3))) + D(r'\mathbf{x} = \frac{1}{3}%s = %s' % (tup(x3), tup(x)))))
    # 7
    A, B = [-1, 4, 2], [3, -2, 5]
    AB = sub(B, A); rt, val, whole = root(sq(AB)); assert not whole
    qs.append(Q(2, 'Find the distance between the points ' + I(pt('A', A)) + ' and ' + I(pt('B', B)) + '. Give your answer correct to 3 significant figures.',
        nums([sf3(val)], tol=0.0051), 'Find the vector ' + I(r'\overrightarrow{AB}') + ' first. The distance is its magnitude.',
        D(r'\overrightarrow{AB} = %s - %s = %s' % (tup(B), tup(A), tup(AB)))
        + D(r'|\overrightarrow{AB}| = \sqrt{%s} = %s \approx %s' % (' + '.join('%s^2' % b(x) for x in AB), rt, show(val)))))
    # 8
    A, B, C = [2, 1, -3], [5, -1, 1], [11, -5, 8]
    AB, AC = sub(B, A), sub(C, A)
    ratios = [Fr(y, x) for x, y in zip(AB, AC)]; assert len(set(ratios)) > 1
    qs.append(Q(2, 'Are the points ' + I(pt('A', A)) + ', ' + I(pt('B', B)) + ' and ' + I(pt('C', C)) + ' collinear?',
        choice(['Yes', 'No'], 1), 'Find ' + I(r'\overrightarrow{AB}') + ' and ' + I(r'\overrightarrow{AC}') + '. The points are collinear only if one vector is a scalar multiple of the other.',
        D(r'\overrightarrow{AB} = %s - %s = %s' % (tup(B), tup(A), tup(AB))) + D(r'\overrightarrow{AC} = %s - %s = %s' % (tup(C), tup(A), tup(AC)))
        + P('Compare the components: ' + ', '.join(I(r'\frac{%s}{%s} = %s' % (n(y), n(x), ('%g' % (y / x)))) for x, y in zip(AB, AC)) + '.')
        + P('The three ratios are not all equal, so ' + I(r'\overrightarrow{AC}') + ' is not a scalar multiple of ' + I(r'\overrightarrow{AB}') + '. The points are not collinear.')))
    # 9
    a = [2, -6, 3]; rt, val, whole = root(sq(a)); assert whole
    qs.append(Q(2, 'Find the unit vector in the direction of ' + I(r'\mathbf{a} = ' + tup(a)) + '. You can type each component as a fraction.',
        vec([Fr(x, val) for x in a]), 'Find the magnitude of ' + I(r'\mathbf{a}') + ' first. Then divide every component by it.',
        D(r'|\mathbf{a}| = \sqrt{%s} = \sqrt{%d} = %s' % (' + '.join('%s^2' % b(x) for x in a), sq(a), rt))
        + D(r'\hat{\mathbf{a}} = \frac{1}{%s}%s = %s' % (rt, tup(a), tup([Fr(x, val) for x in a])))))
    # 10  (a,4,-2).(3,a,7) = 7a - 14
    qs.append(Q(2, 'The vectors ' + I(r'(a,\,4,\,-2)') + ' and ' + I(r'(3,\,a,\,7)') + ' are orthogonal. Find the value of ' + I('a') + '.',
        nums([2], labels=[I('a =')]), 'Orthogonal means the dot product is zero. Write the dot product in terms of ' + I('a') + ' and solve.',
        D(r'(a)(3) + (4)(a) + (-2)(7) = 0') + D(r'7a - 14 = 0') + D('a = 2')))
    assert dot([2, 4, -2], [3, 2, 7]) == 0
    # 11
    p, q = [1, -2, 2], [6, 3, 2]
    r1, v1, w1 = root(sq(p)); r2, v2, w2 = root(sq(q)); assert w1 and w2
    ang = math.degrees(math.acos(dot(p, q) / (v1 * v2)))
    qs.append(Q(2, 'Find the angle between ' + I(tup(p)) + ' and ' + I(tup(q)) + '. Give your answer in degrees, correct to 1 decimal place.',
        nums([round(ang, 1)], tol=0.051), 'Use ' + I(r'\cos\theta = \frac{\mathbf{a} \cdot \mathbf{b}}{|\mathbf{a}||\mathbf{b}|}') + '. Both magnitudes are whole numbers.',
        D(r'\mathbf{a} \cdot \mathbf{b} = %s = %s' % (prods(p, q), n(dot(p, q))))
        + D(r'|\mathbf{a}| = \sqrt{%d} = %s, \qquad |\mathbf{b}| = \sqrt{%d} = %s' % (sq(p), r1, sq(q), r2))
        + D(r'\cos\theta = \frac{%s}{(%s)(%s)} = \frac{%s}{%s}, \qquad \theta = \cos^{-1}\left(\frac{%s}{%s}\right) \approx %.1f^\circ' % (n(dot(p, q)), r1, r2, n(dot(p, q)), v1 * v2, n(dot(p, q)), v1 * v2, ang))))
    # 12
    Pp, Qq = [1, 3, -2], [4, 1, 2]
    PQ = sub(Qq, Pp); k = Pp[0] + 3 * PQ[0]
    R = [k, Pp[1] + 3 * PQ[1], Pp[2] + 3 * PQ[2]]
    qs.append(Q(3, 'The points ' + I(pt('P', Pp)) + ', ' + I(pt('Q', Qq)) + ' and ' + I('R(k,\\,%s,\\,%s)' % (n(R[1]), n(R[2]))) + ' are collinear. Find the value of ' + I('k') + '.',
        nums([k], labels=[I('k =')]), 'Find ' + I(r'\overrightarrow{PQ}') + ' and ' + I(r'\overrightarrow{PR}') + '. Use the two components without ' + I('k') + ' to find the scalar multiple.',
        D(r'\overrightarrow{PQ} = %s' % tup(PQ)) + D(r'\overrightarrow{PR} = (k - %s,\; %s,\; %s)' % (n(Pp[0]), n(R[1] - Pp[1]), n(R[2] - Pp[2])))
        + P('From the second and third components, ' + I(r'\frac{%s}{%s} = 3' % (n(R[1] - Pp[1]), n(PQ[1]))) + ' and ' + I(r'\frac{%s}{%s} = 3' % (n(R[2] - Pp[2]), n(PQ[2]))) + ', so ' + I(r'\overrightarrow{PR} = 3\overrightarrow{PQ}') + '.')
        + D(r'k - %s = 3(%s) = %s, \qquad k = %s' % (n(Pp[0]), n(PQ[0]), n(3 * PQ[0]), n(k)))))
    # 13  (t,t,-4).(t,1,3) = t^2 + t - 12
    for t in (-4, 3):
        assert dot([t, t, -4], [t, 1, 3]) == 0
    qs.append(Q(3, 'The vectors ' + I(r'(t,\,t,\,-4)') + ' and ' + I(r'(t,\,1,\,3)') + ' are orthogonal. Find the two possible values of ' + I('t') + '.',
        nums([-4, 3], labels=['Smaller value', 'Larger value']), 'Set the dot product to zero. This gives a quadratic equation in ' + I('t') + '.',
        D(r'(t)(t) + (t)(1) + (-4)(3) = 0') + D(r't^2 + t - 12 = 0') + D(r'(t + 4)(t - 3) = 0') + D(r't = -4 \text{ or } t = 3')))
    # 14  |(x,-4,12)| = 14
    assert sq([6, -4, 12]) == 196
    qs.append(Q(3, 'The magnitude of the vector ' + I(r'(x,\,-4,\,12)') + ' is 14. Find the two possible values of ' + I('x') + '.',
        nums([-6, 6], labels=['Smaller value', 'Larger value']), 'Write the magnitude formula, then square both sides.',
        D(r'\sqrt{x^2 + (-4)^2 + 12^2} = 14') + D(r'x^2 + 16 + 144 = 196') + D(r'x^2 = 36') + D(r'x = -6 \text{ or } x = 6')))
    # 15
    A, B, C = [1, 0, 2], [3, 2, 3], [4, -4, 2]
    AB, AC = sub(B, A), sub(C, A)
    r1, v1, w1 = root(sq(AB)); r2, v2, w2 = root(sq(AC)); assert w1 and w2
    ang = math.degrees(math.acos(dot(AB, AC) / (v1 * v2)))
    qs.append(Q(3, 'In a 3D scene, a camera is at ' + I(pt('A', A)) + '. Two objects are at ' + I(pt('B', B)) + ' and ' + I(pt('C', C)) + '. Find the angle between ' + I(r'\overrightarrow{AB}') + ' and ' + I(r'\overrightarrow{AC}') + '. Give your answer in degrees, correct to 1 decimal place.',
        nums([round(ang, 1)], tol=0.051), 'Find the two vectors from the camera first. A negative dot product gives an angle larger than ' + I(r'90^\circ') + '.',
        D(r'\overrightarrow{AB} = %s, \qquad \overrightarrow{AC} = %s' % (tup(AB), tup(AC)))
        + D(r'\overrightarrow{AB} \cdot \overrightarrow{AC} = %s = %s' % (prods(AB, AC), n(dot(AB, AC))))
        + D(r'|\overrightarrow{AB}| = \sqrt{%d} = %s, \qquad |\overrightarrow{AC}| = \sqrt{%d} = %s' % (sq(AB), r1, sq(AC), r2))
        + D(r'\cos\theta = \frac{%s}{(%s)(%s)} = -\frac{%d}{%d}, \qquad \theta \approx %.1f^\circ' % (n(dot(AB, AC)), r1, r2, abs(dot(AB, AC)), v1 * v2, ang))
        + P('The dot product is negative, so the angle is obtuse.')))
    return qs

# ================================================================ WEEK 2
def week2():
    qs = []
    # 1
    qs.append(Q(1, 'Matrix ' + I('P') + ' has order ' + I(r'4 \times 2') + ' and matrix ' + I('Q') + ' has order ' + I(r'2 \times 5') + '. What is the order of ' + I('PQ') + '? Give rows first.',
        nums([4, 5], labels=['', I(r'\times')]), 'The product takes its number of rows from the first matrix and its number of columns from the second.',
        P('The number of columns of ' + I('P') + ' is 2 and the number of rows of ' + I('Q') + ' is 2. These are equal, so the matrices can be multiplied.')
        + P(I('PQ') + ' has the rows of ' + I('P') + ' and the columns of ' + I('Q') + ', so its order is ' + I(r'4 \times 5') + '.')))
    # 2
    A, B = [[3, -2], [5, 1]], [[-4, 6], [2, 7]]
    qs.append(Q(1, 'Given ' + I('A = ' + mat(A)) + ' and ' + I('B = ' + mat(B)) + ', find ' + I('A + B') + '.',
        grid(madd(A, B), lead=I('A + B =')), 'Add the entries that are in the same position.',
        D('A + B = ' + mat([['%s + %s' % (n(x), b(y)) for x, y in zip(r, s)] for r, s in zip(A, B)]) + ' = ' + mat(madd(A, B)))))
    # 3
    C = [[2, -1, 0], [4, 3, -5]]
    qs.append(Q(1, 'Given ' + I('C = ' + mat(C)) + ', find ' + I('-3C') + '.',
        grid(msc(-3, C), lead=I('-3C =')), 'Multiply every entry by ' + I('-3') + '. Take care with the signs.',
        D('-3C = ' + mat([['(-3)(%s)' % n(x) for x in r] for r in C]) + ' = ' + mat(msc(-3, C)))))
    # 4
    qs.append(Q(1, 'Matrix ' + I('A') + ' has order ' + I(r'2 \times 3') + ' and matrix ' + I('B') + ' has order ' + I(r'3 \times 3') + '. Which products can be found?',
        choice([I('AB') + ' only', I('BA') + ' only', 'Both ' + I('AB') + ' and ' + I('BA'), 'Neither'], 0),
        'Two matrices can be multiplied only when the number of columns of the first equals the number of rows of the second.',
        P('For ' + I('AB') + ': ' + I('A') + ' has 3 columns and ' + I('B') + ' has 3 rows. These are equal, so ' + I('AB') + ' can be found.')
        + P('For ' + I('BA') + ': ' + I('B') + ' has 3 columns but ' + I('A') + ' has 2 rows. These are not equal, so ' + I('BA') + ' cannot be found.')))
    # 5
    M = [[1, -4, 2], [0, 3, 5]]
    qs.append(Q(1, 'Find the transpose of ' + I('M = ' + mat(M)) + '.',
        grid(tr(M), lead=I('M^T =')), 'The rows of ' + I('M') + ' become the columns of ' + I('M^T') + '.',
        P(I('M') + ' has order ' + I(r'2 \times 3') + ', so ' + I('M^T') + ' has order ' + I(r'3 \times 2') + '. Write each row of ' + I('M') + ' as a column.')
        + D('M^T = ' + mat(tr(M)))))
    # 6
    A, B = [[1, 4], [-2, 3]], [[2, -1], [0, 5]]
    R = madd(msc(2, A), msc(-3, B))
    qs.append(Q(2, 'Given ' + I('A = ' + mat(A)) + ' and ' + I('B = ' + mat(B)) + ', find ' + I('2A - 3B') + '.',
        grid(R, lead=I('2A - 3B =')), 'Find ' + I('2A') + ' and ' + I('3B') + ' first. Then subtract entry by entry.',
        D('2A - 3B = ' + mat(msc(2, A)) + ' - ' + mat(msc(3, B)) + ' = ' + mat(R))))
    # 7, 8
    A, B = [[2, -3], [1, 4]], [[5, 1], [-2, 3]]
    qs.append(Q(2, 'Given ' + I('A = ' + mat(A)) + ' and ' + I('B = ' + mat(B)) + ', find ' + I('AB') + '.',
        grid(mmul(A, B), lead=I('AB =')), 'Each entry is a row of ' + I('A') + ' multiplied by a column of ' + I('B') + '.',
        mul_work(A, B, 'AB')))
    assert mmul(A, B) != mmul(B, A)
    qs.append(Q(2, 'Use the same matrices ' + I('A = ' + mat(A)) + ' and ' + I('B = ' + mat(B)) + '. Find ' + I('BA') + '.',
        grid(mmul(B, A), lead=I('BA =')), 'This time the rows come from ' + I('B') + ' and the columns come from ' + I('A') + '.',
        mul_work(B, A, 'BA') + P('Compare this with question 7. ' + I('AB') + ' and ' + I('BA') + ' are different, so the order of multiplication matters.')))
    # 9
    C, X = [[1, -2, 3], [4, 0, -1]], [[2], [5], [-1]]
    qs.append(Q(2, 'Given ' + I('C = ' + mat(C)) + ' and ' + I('X = ' + mat(X)) + ', find ' + I('CX') + '.',
        grid(mmul(C, X), lead=I('CX =')), I('C') + ' is ' + I(r'2 \times 3') + ' and ' + I('X') + ' is ' + I(r'3 \times 1') + ', so the answer is ' + I(r'2 \times 1') + '.',
        mul_work(C, X, 'CX')))
    # 10
    H, J = [[2, 1], [-1, 3], [0, 4]], [[3, -2], [1, 5]]
    qs.append(Q(2, 'Given ' + I('H = ' + mat(H)) + ' and ' + I('J = ' + mat(J)) + ', find ' + I('HJ') + '.',
        grid(mmul(H, J), lead=I('HJ =')), I('H') + ' is ' + I(r'3 \times 2') + ' and ' + I('J') + ' is ' + I(r'2 \times 2') + ', so the answer is ' + I(r'3 \times 2') + '.',
        mul_work(H, J, 'HJ')))
    # 11
    K, Rr = [[1, -1], [4, 3]], [[7, 0], [11, 2]]
    x, y = Rr[0][0] - 2 * K[0][0], Rr[1][1] - 2 * K[1][1]
    assert madd([[x, 2], [3, y]], msc(2, K)) == Rr
    qs.append(Q(2, 'Find ' + I('x') + ' and ' + I('y') + ' given that ' + I(mat([['x', 2], [3, 'y']]) + ' + 2' + mat(K) + ' = ' + mat(Rr)) + '.',
        nums([x, y], labels=[I('x ='), I('y =')]), 'Work out ' + I('2' + mat(K)) + ' first. Then compare the entries in the same positions.',
        D(mat([['x', 2], [3, 'y']]) + ' + ' + mat(msc(2, K)) + ' = ' + mat(Rr))
        + D(r'x + %s = %s, \qquad y + %s = %s' % (n(2 * K[0][0]), n(Rr[0][0]), n(2 * K[1][1]), n(Rr[1][1]))) + D(r'x = %s, \qquad y = %s' % (n(x), n(y)))))
    # 12
    E, F = [[1, 0, -2], [3, 1, 4]], [[2, -1], [5, 3], [-1, 2]]
    qs.append(Q(3, 'Given ' + I('E = ' + mat(E)) + ' and ' + I('F = ' + mat(F)) + ', find ' + I('EF') + '.',
        grid(mmul(E, F), lead=I('EF =')), I('E') + ' is ' + I(r'2 \times 3') + ' and ' + I('F') + ' is ' + I(r'3 \times 2') + ', so the answer is ' + I(r'2 \times 2') + '. Each entry is a sum of three products.',
        mul_work(E, F, 'EF')))
    # 13
    A = [[2, -1], [3, 1]]
    qs.append(Q(3, 'Given ' + I('A = ' + mat(A)) + ', find ' + I('A^2') + '.',
        grid(mmul(A, A), lead=I('A^2 =')), I('A^2') + ' means ' + I(r'A \times A') + '. Do not square each entry.',
        mul_work(A, A, r'A^2 = A \times A')))
    # 14
    Qm, Pm = [[30, 12, 8], [25, 20, 5], [18, 15, 10]], [[4], [6], [9]]
    Rv = mmul(Qm, Pm)
    qs.append(Q(3, 'A bubble tea shop has three outlets. The rows of ' + I('Q = ' + mat(Qm)) + ' show Outlets 1, 2 and 3. The columns show the number of milk teas, fruit teas and smoothies sold in one hour. '
        'The prices in dollars are ' + I('P = ' + mat(Pm)) + '. Use ' + I('QP') + ' to find the revenue of each outlet.',
        nums([r[0] for r in Rv], labels=['Outlet 1: $', 'Outlet 2: $', 'Outlet 3: $']), 'Multiply each row of ' + I('Q') + ' by the price column. Each row gives the revenue of one outlet.',
        mul_work(Qm, Pm, 'QP') + P('The revenues are $%d, $%d and $%d.' % tuple(r[0] for r in Rv))))
    # 15
    T, S, p0 = [[0, -1], [1, 0]], [[2, 0], [0, 3]], [[4], [1]]
    p1 = mmul(T, p0); p2 = mmul(S, p1)
    qs.append(Q(3, 'In a 2D game, the matrix ' + I('T = ' + mat(T)) + ' rotates a point and the matrix ' + I('S = ' + mat(S)) + ' scales it. The point ' + I(tup([4, 1])) + ' is rotated first and then scaled. Find the final point ' + I('S(T\\mathbf{p})') + '.',
        vec([r[0] for r in p2]), 'Multiply ' + I('T') + ' by the point first. Then multiply ' + I('S') + ' by that result.',
        D(r'T\mathbf{p} = ' + mat(T) + mat(p0) + ' = ' + mat(p1)) + D(r'S(T\mathbf{p}) = ' + mat(S) + mat(p1) + ' = ' + mat(p2))
        + P('The final point is ' + I(tup([r[0] for r in p2])) + '.')))
    return qs

# ================================================================ WEEK 3
def week3():
    qs = []
    # 1, 2
    for M, nm in (([[7, 3], [2, 4]], 'A'), ([[-3, 5], [2, -6]], 'B')):
        qs.append(Q(1, 'Find the determinant of ' + I(nm + ' = ' + mat(M)) + '.',
            nums([det2(M)], labels=[I(r'\det %s =' % nm)]), 'Multiply the main diagonal, then subtract the product of the other diagonal.',
            D(det2_work(M, nm))))
    # 3
    M = [[4, -6], [-2, 3]]; assert det2(M) == 0
    qs.append(Q(1, 'Does the matrix ' + I('C = ' + mat(M)) + ' have an inverse?',
        choice(['Yes', 'No'], 1), 'Find the determinant. A matrix has an inverse only when its determinant is not zero.',
        D(det2_work(M, 'C')) + P('The determinant is zero, so ' + I('C') + ' does not have an inverse.')))
    # 4
    M = [[2, -1, 4], [0, 3, 7], [5, 6, -2]]
    qs.append(Q(1, 'Find the transpose of ' + I('D = ' + mat(M)) + '.',
        grid(tr(M), lead=I('D^T =')), 'Write each row of ' + I('D') + ' as a column. The main diagonal stays where it is.',
        D('D^T = ' + mat(tr(M)))))
    # 5
    M = [[3, 5], [1, 2]]; assert det2(M) == 1
    qs.append(Q(1, 'Find the inverse of ' + I('E = ' + mat(M)) + '.',
        grid(inv(M), lead=I('E^{-1} =')), 'Find the determinant, then the adjoint. Divide the adjoint by the determinant.',
        inverse_work(M, 'E')))
    # 6
    M = [[4, -2], [3, 1]]
    qs.append(Q(2, 'Find the inverse of ' + I('F = ' + mat(M)) + '. Type each entry as a fraction or a decimal.',
        grid(inv(M), lead=I('F^{-1} =')), 'The determinant is not 1 this time, so every entry of the adjoint is divided by it.',
        inverse_work(M, 'F')))
    # 7  det [[x,4],[3,2]] = 10
    assert det2([[11, 4], [3, 2]]) == 10
    qs.append(Q(2, 'Given that ' + I('G = ' + mat([['x', 4], [3, 2]])) + ' and ' + I(r'\det G = 10') + ', find the value of ' + I('x') + '.',
        nums([11], labels=[I('x =')]), 'Write the determinant in terms of ' + I('x') + ', then solve the equation.',
        D(r'\det G = (x)(2) - (4)(3) = 2x - 12') + D(r'2x - 12 = 10') + D('x = 11')))
    # 8
    A, B = [[3, 4], [2, 3]], [[3, -4], [-2, 3]]
    assert mmul(A, B) == [[1, 0], [0, 1]]
    qs.append(Q(2, 'Given ' + I('A = ' + mat(A)) + ' and ' + I('B = ' + mat(B)) + ', is ' + I('B') + ' the inverse of ' + I('A') + '?',
        choice(['Yes', 'No'], 0), 'Multiply ' + I('A') + ' by ' + I('B') + '. If the answer is the identity matrix, then ' + I('B') + ' is the inverse of ' + I('A') + '.',
        mul_work(A, B, 'AB') + P('The product is the identity matrix, so ' + I('B = A^{-1}') + '.')))
    # 9
    M = [[2, 0, 1], [1, 3, -1], [0, 4, 2]]
    qs.append(Q(2, 'Find the determinant of ' + I('H = ' + mat(M)) + '.',
        nums([det3(M)], labels=[I(r'\det H =')]), 'Expand along the first row. The signs are plus, minus, plus.',
        det3_work(M, 'H')))
    # 10
    M = [[1, 2, 3], [0, 4, -1], [2, 5, 1]]
    m23 = minor(M, 1, 2)
    qs.append(Q(2, 'For the matrix ' + I('K = ' + mat(M)) + ', find the minor ' + I('M_{23}') + ' and the cofactor ' + I('C_{23}') + '. These belong to the entry in row 2 and column 3.',
        nums([det2(m23), -det2(m23)], labels=[I('M_{23} ='), I('C_{23} =')]), 'Cross out row 2 and column 3. The minor is the determinant of what is left. The cofactor has the sign ' + I('(-1)^{2+3}') + '.',
        P('Cross out row 2 and column 3.') + D(r'M_{23} = \begin{vmatrix} %s & %s \\ %s & %s \end{vmatrix} = (%s)(%s) - (%s)(%s) = %s' % (*[n(x) for x in (m23[0][0], m23[0][1], m23[1][0], m23[1][1])], n(m23[0][0]), n(m23[1][1]), n(m23[0][1]), n(m23[1][0]), n(det2(m23))))
        + D(r'C_{23} = (-1)^{2+3}M_{23} = -(%s) = %s' % (n(det2(m23)), n(-det2(m23))))))
    # 11
    M = [[1, -2, 3], [2, 1, -1], [4, 0, 2]]
    qs.append(Q(2, 'Find the determinant of ' + I('L = ' + mat(M)) + '.',
        nums([det3(M)], labels=[I(r'\det L =')]), 'Expand along the first row. The middle term is ' + I('-(-2)') + ' times its minor, which is positive.',
        det3_work(M, 'L')))
    # 12  [[x,3],[4,x-4]]: x^2 - 4x - 12
    for x in (-2, 6):
        assert det2([[x, 3], [4, x - 4]]) == 0
    qs.append(Q(3, 'The matrix ' + I('N = ' + mat([['x', 3], [4, 'x - 4']])) + ' does not have an inverse. Find the two possible values of ' + I('x') + '.',
        nums([-2, 6], labels=['Smaller value', 'Larger value']), 'A matrix does not have an inverse when its determinant is zero. This gives a quadratic equation.',
        D(r'\det N = x(x - 4) - (3)(4) = x^2 - 4x - 12') + D(r'x^2 - 4x - 12 = 0') + D(r'(x - 6)(x + 2) = 0') + D(r'x = -2 \text{ or } x = 6')))
    # 13
    M = [[1, 0, 2], [2, 1, 0], [0, 3, 1]]
    qs.append(Q(3, 'Find the adjoint of ' + I('P = ' + mat(M)) + '.',
        grid(adj(M), lead=I(r'\text{adj}(P) =')), 'Find the matrix of cofactors first, with the correct signs. Then transpose it.',
        D(r'\text{Matrix of cofactors} = ' + mat(cof(M))) + P('Transpose the matrix of cofactors.') + D(r'\text{adj}(P) = ' + mat(adj(M)))))
    # 14
    M = [[2, 1, 1], [1, 1, 0], [0, 1, 1]]; assert det3(M) == 2
    qs.append(Q(3, 'Find the inverse of ' + I('R = ' + mat(M)) + '. Type each entry as a fraction or a decimal.',
        grid(inv(M), lead=I('R^{-1} =')), 'Follow the four steps: determinant, cofactors, adjoint, then divide by the determinant.',
        inverse_work(M, 'R')))
    # 15
    T, q = [[2, 1], [1, 3]], [[7], [11]]
    p0 = mmul(inv(T), q)
    assert all(v[0].denominator == 1 for v in p0)
    qs.append(Q(3, 'A game engine moves a point with the matrix ' + I('T = ' + mat(T)) + '. After the move, the point is at ' + I(tup([7, 11])) + '. Use ' + I('T^{-1}') + ' to find where the point was before the move.',
        vec([v[0] for v in p0]), 'The inverse undoes the transformation. Find ' + I('T^{-1}') + ' and multiply it by the new position.',
        D(det2_work(T, 'T')) + D(r'T^{-1} = %s%s' % (recip(det2(T)), mat(adj(T))))
        + D(r'T^{-1}%s = %s%s%s = %s%s = %s' % (mat(q), recip(det2(T)), mat(adj(T)), mat(q), recip(det2(T)), mat(mmul(adj(T), q)), mat(p0)))
        + P('The point was at ' + I(tup([v[0] for v in p0])) + '.')))
    return qs

# ================================================================ WEEK 5
def week5():
    qs = []
    xy, xyz = ['x', 'y'], ['x', 'y', 'z']
    # 1
    A, bb = [[4, -3], [2, 7]], [5, -1]
    qs.append(Q(1, 'Write the system ' + I(system(A, bb, xy)) + ' in the form ' + I('AX = b') + '. Fill in ' + I('A') + ' and ' + I('b') + '.',
        [grid(A, lead=I('A =')), grid([[v] for v in bb], lead=I('b ='))], I('A') + ' holds the numbers in front of ' + I('x') + ' and ' + I('y') + '. ' + I('b') + ' holds the numbers on the right-hand side.',
        D(mat(A) + colv(xy) + ' = ' + colv(bb))))
    # 2
    A, bb = [[2, 1], [5, 3]], [7, 18]
    w, X = solve_work(A, bb, xy)
    qs.append(Q(1, 'Solve the system ' + I(system(A, bb, xy)) + '.',
        nums(X, labels=[I('x ='), I('y =')]), 'The determinant of ' + I('A') + ' is 1, so ' + I('A^{-1}') + ' is the adjoint.', w))
    # 3, 4
    A, bb = [[1, 3], [2, 6]], [5, 10]
    opts = ['One solution', 'No solution', 'Infinitely many solutions']
    qs.append(Q(1, 'How many solutions does the system ' + I(system(A, bb, xy)) + ' have?',
        choice(opts, 2), 'Find the determinant first. If it is zero, compare the two equations.',
        D(det2_work(A, 'A')) + P('The determinant is zero, so there is no single solution.')
        + P('Multiply the first equation by 2. You get ' + I('2x + 6y = 10') + ', which is the second equation. The two equations describe the same line, so there are infinitely many solutions.')))
    A, bb = [[3, -1], [6, -2]], [4, 5]
    qs.append(Q(1, 'How many solutions does the system ' + I(system(A, bb, xy)) + ' have?',
        choice(opts, 1), 'Find the determinant first. If it is zero, compare the two equations.',
        D(det2_work(A, 'A')) + P('The determinant is zero, so there is no single solution.')
        + P('Multiply the first equation by 2. You get ' + I('6x - 2y = 8') + ', but the second equation says ' + I('6x - 2y = 5') + '. Both cannot be true. The lines are parallel, so there is no solution.')))
    # 5
    A, bb = [[1, 0, 2], [0, 3, -1], [2, 1, 0]], [5, 4, 7]
    qs.append(Q(1, 'Write the coefficient matrix ' + I('A') + ' for the system ' + I(system(A, bb, xyz)) + '.',
        grid(A, lead=I('A =')), 'Each equation gives one row. When an unknown is missing from an equation, its coefficient is 0.',
        P('Write every equation with all three unknowns.')
        + D(r'\left\{ \begin{aligned} 1x + 0y + 2z &= 5 \\ 0x + 3y - 1z &= 4 \\ 2x + 1y + 0z &= 7 \end{aligned} \right.') + D('A = ' + mat(A))))
    # 6, 7
    A, bb = [[3, 4], [5, 6]], [2, 4]
    w, X = solve_work(A, bb, xy)
    qs.append(Q(2, 'Use the inverse matrix to solve ' + I(system(A, bb, xy)) + '.',
        nums(X, labels=[I('x ='), I('y =')]), 'Find ' + I(r'\det A') + ' and the adjoint. Then use ' + I('X = A^{-1}b') + '.', w))
    A, bb = [[2, 3], [4, -1]], [4, 1]
    w, X = solve_work(A, bb, xy)
    qs.append(Q(2, 'Use the inverse matrix to solve ' + I(system(A, bb, xy)) + '. One of the answers is a fraction.',
        nums(X, labels=[I('x ='), I('y =')]), 'The determinant is negative. Keep the minus sign when you divide.', w))
    # 8
    A, bb = [[4, 3], [2, 5]], [61, 55]
    w, X = solve_work(A, bb, ['a', 's'])
    qs.append(Q(2, 'A cinema sells adult tickets and student tickets. 4 adult tickets and 3 student tickets cost $61. 2 adult tickets and 5 student tickets cost $55. Find the price of each ticket.',
        nums(X, labels=['Adult: $', 'Student: $']), 'Let ' + I('a') + ' be the adult price and ' + I('s') + ' be the student price. Write two equations, then solve them with the inverse matrix.',
        P('Let ' + I('a') + ' be the adult price and ' + I('s') + ' be the student price.') + D(system(A, bb, ['a', 's'])) + w
        + P('An adult ticket costs $%d and a student ticket costs $%d.' % (X[0], X[1]))))
    # 9
    A = [[1, 1, 1], [0, 2, 1], [1, 0, 2]]; sol = [1, 2, -1]
    bb = [dot(r, sol) for r in A]
    w, X = solve_work(A, bb, xyz, show_inverse=False); assert X == sol
    qs.append(Q(2, 'For the system ' + I(system(A, bb, xyz)) + ' you are given ' + I(r'\det A = %s' % n(det3(A))) + ' and ' + I(r'\text{adj}(A) = ' + mat(adj(A))) + '. Solve the system.',
        nums(X, labels=[I('x ='), I('y ='), I('z =')]), I('A^{-1}') + ' is the adjoint divided by the determinant. Multiply it by ' + I('b') + '.', w))
    # 10
    assert det2([[2, 4], [3, 6]]) == 0
    qs.append(Q(2, 'The system ' + I(r'\left\{ \begin{aligned} 2x + ky &= 5 \\ 3x + 6y &= 1 \end{aligned} \right.') + ' does not have a single solution. Find the value of ' + I('k') + '.',
        nums([4], labels=[I('k =')]), 'A system does not have a single solution when the determinant of ' + I('A') + ' is zero.',
        D(r'\det A = (2)(6) - (k)(3) = 12 - 3k') + D(r'12 - 3k = 0') + D('k = 4')))
    # 11
    A = [[2, 1, -1], [1, -1, 2], [3, 2, 1]]; sol = [1, 2, 3]
    bb = [dot(r, sol) for r in A]
    w, X = solve_work(A, bb, xyz); assert X == sol
    qs.append(Q(2, 'Use the inverse matrix to solve ' + I(system(A, bb, xyz)) + '.',
        nums(X, labels=[I('x ='), I('y ='), I('z =')]), 'Find ' + I(r'\det A') + ', then the cofactors and the adjoint. Then use ' + I('X = A^{-1}b') + '.', w))
    # 12
    for k in (-6, 6):
        assert det2([[k, 3], [12, k]]) == 0
    qs.append(Q(3, 'The system ' + I(r'\left\{ \begin{aligned} kx + 3y &= 1 \\ 12x + ky &= 5 \end{aligned} \right.') + ' does not have a single solution. Find the two possible values of ' + I('k') + '.',
        nums([-6, 6], labels=['Smaller value', 'Larger value']), 'Set the determinant of ' + I('A') + ' to zero. There are two answers.',
        D(r'\det A = (k)(k) - (3)(12) = k^2 - 36') + D(r'k^2 - 36 = 0') + D(r'k = -6 \text{ or } k = 6')))
    # 13
    A = [[1, 1, 1], [2, 1, 3], [1, 3, 2]]; sol = [4, 3, 6]
    bb = [dot(r, sol) for r in A]
    names = ['c', 't', 'k']
    w, X = solve_work(A, bb, names); assert X == sol
    qs.append(Q(3, 'A cafe sells coffee, tea and cake. Order 1 has 1 coffee, 1 tea and 1 cake and costs $%d. Order 2 has 2 coffees, 1 tea and 3 cakes and costs $%d. Order 3 has 1 coffee, 3 teas and 2 cakes and costs $%d. Find the price of each item.' % tuple(bb),
        nums(X, labels=['Coffee: $', 'Tea: $', 'Cake: $']), 'Let ' + I('c') + ', ' + I('t') + ' and ' + I('k') + ' be the prices of a coffee, a tea and a cake. Each order gives one equation.',
        P('Let ' + I('c') + ', ' + I('t') + ' and ' + I('k') + ' be the prices of a coffee, a tea and a cake.') + D(system(A, bb, names)) + w
        + P('A coffee costs $%d, a tea costs $%d and a cake costs $%d.' % tuple(X))))
    # 14
    A = [[1, 2, 0], [2, 1, 1], [0, 1, 2]]; sol = [3, -1, 2]
    bb = [dot(r, sol) for r in A]
    w, X = solve_work(A, bb, xyz); assert X == sol
    qs.append(Q(3, 'Use the inverse matrix to solve ' + I(system(A, bb, xyz)) + '.',
        nums(X, labels=[I('x ='), I('y ='), I('z =')]), 'Two unknowns are missing from the equations. Use 0 for their coefficients. The determinant is negative.', w))
    # 15
    A = [[2, 1, 0], [1, 3, 2], [1, 0, 2]]; sol = [3, 2, 4]
    bb = [dot(r, sol) for r in A]
    names = ['s', 'h', 't']
    w, X = solve_work(A, bb, names); assert X == sol
    qs.append(Q(3, 'In a crafting game, a sword needs 2 iron, 1 wood and 1 gem. A shield needs 1 iron and 3 wood. A staff needs 2 wood and 2 gems. A player uses exactly %d iron, %d wood and %d gems. How many swords, shields and staffs did the player make?' % tuple(bb),
        nums(X, labels=['Swords:', 'Shields:', 'Staffs:']), 'Let ' + I('s') + ', ' + I('h') + ' and ' + I('t') + ' be the numbers of swords, shields and staffs. Write one equation for iron, one for wood and one for gems.',
        P('Let ' + I('s') + ', ' + I('h') + ' and ' + I('t') + ' be the numbers of swords, shields and staffs. The three equations are for iron, wood and gems.') + D(system(A, bb, names)) + w
        + P('The player made %d swords, %d shields and %d staffs.' % tuple(X))))
    return qs

# ================================================================ WEEK 7
def mono(c, p):
    c, p = Fr(c), Fr(p)
    if c == 0:
        return '0'
    if p == 0:
        return n(c)
    coef = '' if c == 1 else ('-' if c == -1 else n(c))
    return coef + ('x' if p == 1 else 'x^{%s}' % n(p))

def poly(ts):
    out = ''
    for c, p in ts:
        t = mono(c, p)
        if t == '0':
            continue
        out = t if not out else out + (' - ' + t[1:] if t[0] == '-' else ' + ' + t)
    return out or '0'

def dts(ts):
    return [(Fr(c) * Fr(p), Fr(p) - 1) for c, p in ts]

def live(ts):
    return [(c, p) for c, p in ts if c != 0]

def dwork(ts, lhs, rewrite=None, tidy=None, dom=None):
    out = ''
    if rewrite:
        out += P('Rewrite as a power of ' + I('x') + ' first.') + D(rewrite + ' = ' + poly(ts))
    for c, p in ts:
        c, p = Fr(c), Fr(p)
        dc, dp = c * p, p - 1
        if p == 0:
            out += P(I(mono(c, p)) + ' is a constant, so it gives 0.')
        elif p == 1:
            out += P(I(mono(c, p)) + ' gives ' + I(mono(dc, dp)) + '.')
        else:
            how = ('' if c == 1 else n(c) + r' \times ') + b(p) + 'x^{%s - 1}' % n(p)
            out += P(I(mono(c, p)) + ' gives ' + I(how + ' = ' + mono(dc, dp)) + '.')
    out += D(lhs + ' = ' + poly(dts(ts)) + ((' = ' + tidy) if tidy else ''))
    if dom:
        out += P('This derivative is valid for ' + I(dom) + '.')
    return out

def week7():
    qs = []
    dydx, fdx = r'\dfrac{dy}{dx}', "f'(x)"
    # 1
    A, B = (2, 3), (6, 11)
    m = Fr(B[1] - A[1], B[0] - A[0])
    qs.append(Q(1, 'Find the gradient of the straight line through ' + I(pt('A', A)) + ' and ' + I(pt('B', B)) + '.',
        nums([m], labels=[I('m =')]), 'Divide the change in ' + I('y') + ' by the change in ' + I('x') + '.',
        D(r'm = \frac{\Delta y}{\Delta x} = \frac{%d - %d}{%d - %d} = \frac{%d}{%d} = %s' % (B[1], A[1], B[0], A[0], B[1] - A[1], B[0] - A[0], n(m)))))
    # 2
    ts = [(1, 9)]
    qs.append(Q(1, 'Differentiate ' + I('y = ' + poly(ts)) + '.', terms(dts(ts), lead=I(dydx + ' =')),
        'Bring the power down to the front. Then take 1 from the power.', dwork(ts, dydx), tidy=dydx + ' = ' + poly(dts(ts))))
    # 3
    qs.append(Q(1, 'Differentiate ' + I('y = -7') + '.', nums([0], labels=[I(dydx + ' =')]),
        'What is the gradient of a flat line?', P(I('-7') + ' is a constant. Its graph is a flat line, so the gradient is 0.') + D(dydx + ' = 0')))
    # 4
    qs.append(Q(1, 'A function has a negative derivative at a point. What does this tell you about the curve at that point?',
        choice(['It is going uphill from left to right', 'It is going downhill from left to right', 'It is flat'], 1),
        'The derivative at a point is the gradient of the tangent there.',
        P('The derivative is the gradient of the tangent. A negative gradient means the tangent slopes downwards, so the curve is going downhill from left to right at that point.')))
    # 5
    qs.append(Q(1, 'Write ' + I(r'\dfrac{1}{x^6}') + ' as a power of ' + I('x') + '. What is the power?', nums([-6], labels=['Power =']),
        'A power on the bottom of a fraction becomes a negative power on the top.', D(r'\dfrac{1}{x^6} = x^{-6}')))
    # 6
    qs.append(Q(2, 'The derivative of a function is zero at a point. What does this tell you about the tangent at that point?',
        choice(['It is vertical', 'It slopes upwards', 'It is horizontal'], 2),
        'The derivative is the gradient of the tangent. Which kind of line has gradient 0?',
        P('The derivative is the gradient of the tangent. A line with gradient 0 is flat, so the tangent is horizontal. For example, ' + I('y = x^2') + ' has ' + I(dydx + ' = 2x') + ', which is 0 at ' + I('x = 0') + '. The tangent at the lowest point of the curve is horizontal.')))
    # 7
    ts = [(1, 4), (-6, 2), (3, 0)]
    qs.append(Q(2, 'Differentiate ' + I('f(x) = ' + poly(ts)) + '.', terms(live(dts(ts)), lead=I(fdx + ' =')),
        'Differentiate one term at a time. Type a minus sign for a negative number.', dwork(ts, fdx), tidy=fdx + ' = ' + poly(dts(ts))))
    # 8
    ts = [(2, 3), (4, 2), (-9, 1), (1, 0)]
    qs.append(Q(2, 'Differentiate ' + I('y = ' + poly(ts)) + '.', terms(live(dts(ts)), lead=I(dydx + ' =')),
        'Differentiate one term at a time. The constant gives 0.', dwork(ts, dydx), tidy=dydx + ' = ' + poly(dts(ts))))
    # 9
    ts = [(1, -4)]
    qs.append(Q(2, 'Differentiate ' + I(r'y = \dfrac{1}{x^4}') + '. Rewrite it as a power first.', terms(dts(ts), lead=I(dydx + ' =')),
        I(r'\dfrac{1}{x^4} = x^{-4}') + '. Bring ' + I('-4') + ' down, then take 1 from the power.', dwork(ts, dydx, rewrite=r'\dfrac{1}{x^4}', tidy=r'-\dfrac{4}{x^5}', dom=r'x \ne 0'), tidy=dydx + ' = ' + poly(dts(ts))))
    # 10
    ts = [(1, Fr(1, 2))]
    qs.append(Q(2, 'Differentiate ' + I(r'y = \sqrt{x}') + '. Type the fractions as 1/2 and so on.', terms(dts(ts), lead=I(dydx + ' =')),
        'A square root is the power ' + I(r'\frac{1}{2}') + '. Then ' + I(r'\frac{1}{2} - 1 = -\frac{1}{2}') + '.', dwork(ts, dydx, rewrite=r'\sqrt{x}', tidy=r'\dfrac{1}{2\sqrt{x}}', dom='x > 0'), tidy=dydx + ' = ' + poly(dts(ts))))
    # 11
    qs.append(Q(2, 'Two functions have the same derivative. Must they be the same function?',
        choice(['Yes, always', 'No, they can differ by a constant', 'No, they can differ by a multiple of ' + I('x')], 1),
        'Differentiate ' + I('x^2 + 1') + ' and ' + I('x^2 + 5') + '. Compare the two answers.',
        P(I('x^2 + 1') + ' and ' + I('x^2 + 5') + ' are different functions, but both have the derivative ' + I('2x') + ', because a constant gives 0.')
        + P('So two functions with the same derivative can differ by a constant. The graphs of these two functions have the same shape. The graph of ' + I('x^2 + 5') + ' is the graph of ' + I('x^2 + 1') + ' moved up by 4.')))
    # 12
    ts = [(1, 3), (-2, 1)]
    d = dts(ts); x0 = 2
    g = sum(c * Fr(x0) ** int(p) for c, p in d)
    qs.append(Q(3, 'Find the gradient of the curve ' + I('y = ' + poly(ts)) + ' at the point where ' + I('x = %d' % x0) + '.', nums([g], labels=['Gradient =']),
        'Differentiate first. Then put ' + I('x = %d' % x0) + ' into ' + I(dydx) + '.',
        dwork(ts, dydx) + D(r'\text{At } x = %d:\quad %s = 3(%d)^2 - 2 = %s' % (x0, dydx, x0, n(g)))))
    assert g == 3 * x0 ** 2 - 2
    # 13
    ts = [(9, Fr(1, 3))]
    qs.append(Q(3, 'Differentiate ' + I(r'y = 9\sqrt[3]{x}') + '. Type the power as a fraction.', terms(dts(ts), lead=I(dydx + ' =')),
        'A cube root is the power ' + I(r'\frac{1}{3}') + '. Multiply 9 by ' + I(r'\frac{1}{3}') + ', then take 1 from the power.', dwork(ts, dydx, rewrite=r'9\sqrt[3]{x}', tidy=r'\dfrac{3}{x^{\frac{2}{3}}}', dom=r'x \ne 0'), tidy=dydx + ' = ' + poly(dts(ts))))
    # 14
    ts = [(4, 3), (-3, -1)]
    qs.append(Q(3, 'Differentiate ' + I(r'f(x) = 4x^3 - \dfrac{3}{x}') + '.', terms(dts(ts), lead=I(fdx + ' =')),
        'Write ' + I(r'\dfrac{3}{x}') + ' as ' + I('3x^{-1}') + '. Take care with the two minus signs in the second term.', dwork(ts, fdx, rewrite=r'4x^3 - \dfrac{3}{x}', tidy=r'12x^2 + \dfrac{3}{x^2}', dom=r'x \ne 0'), tidy=fdx + ' = ' + poly(dts(ts))))
    # 15
    ts = [(3, 2), (2, 1)]
    d = dts(ts); t0 = 4
    v = sum(c * Fr(t0) ** int(p) for c, p in d)
    assert v == 6 * t0 + 2
    qs.append(Q(3, 'A character in a game moves ' + I('s = 3t^2 + 2t') + ' metres in ' + I('t') + ' seconds. Its speed is ' + I(r'\dfrac{ds}{dt}') + '. Find the speed at ' + I('t = %d' % t0) + ' seconds.', nums([v], labels=['Speed (m/s) =']),
        'Differentiate ' + I('s') + ' with respect to ' + I('t') + ', as you would with ' + I('x') + '. Then put ' + I('t = %d' % t0) + ' into the answer.',
        P(I('3t^2') + ' gives ' + I(r'3 \times 2t = 6t') + ', and ' + I('2t') + ' gives 2.') + D(r'\dfrac{ds}{dt} = 6t + 2')
        + D(r'\text{At } t = %d:\quad \dfrac{ds}{dt} = 6(%d) + 2 = %s' % (t0, t0, n(v))) + P('The speed is %s metres per second.' % n(v))))
    return qs

# ---------------------------------------------------------------- markup
def fmt(v):
    v = Fr(v).limit_denominator(10 ** 9) if not isinstance(v, float) else v
    if isinstance(v, Fr):
        return str(v.numerator) if v.denominator == 1 else '%d/%d' % (v.numerator, v.denominator)
    return repr(v)

def inp(v, tol, label):
    return '<input type="text" inputmode="text" autocomplete="off" class="xin" data-ans="%s" data-tol="%s" aria-label="%s">' % (fmt(v), tol, label)

def part_html(p, qn, k):
    lab = 'Question %d answer' % qn
    lead = '<span class="xlead">%s</span>' % p['lead'] if p.get('lead') else ''
    if p['kind'] == 'vec':
        cells = '<span class="vsep">,</span>'.join(inp(v, p['tol'], '%s, component %d' % (lab, i + 1)) for i, v in enumerate(p['vals']))
        return '<div class="xpart">%s<span class="vsep">(</span>%s<span class="vsep">)</span></div>' % (lead, cells)
    if p['kind'] == 'nums':
        out = ''
        for i, v in enumerate(p['vals']):
            pre = p['labels'][i] if p.get('labels') else ''
            out += '<label class="xlab">%s%s</label>' % ('<span>%s</span>' % pre if pre else '', inp(v, p['tol'], '%s, box %d' % (lab, i + 1)))
        return '<div class="xpart">%s%s</div>' % (lead, out)
    if p['kind'] == 'grid':
        rows = ''.join('<tr>' + ''.join('<td>%s</td>' % inp(v, p['tol'], '%s, row %d column %d' % (lab, i + 1, j + 1)) for j, v in enumerate(r)) + '</tr>' for i, r in enumerate(p['M']))
        return '<div class="xpart">%s<span class="mx xmx"><span class="br l"></span><table>%s</table><span class="br r"></span></span></div>' % (lead, rows)
    if p['kind'] == 'terms':
        out = ''
        for i, (c, pw) in enumerate(p['ts']):
            if i:
                out += '<span class="xv">\\(+\\)</span>'
            out += inp(c, p['tol'], '%s, number in front of term %d' % (lab, i + 1))
            if pw != 0:
                out += '<span class="xv">\\(x\\)</span>'
            if pw not in (0, 1):
                out += '<span class="pw">%s</span>' % inp(pw, p['tol'], '%s, power of term %d' % (lab, i + 1))
        return '<div class="xpart">%s%s</div>' % (lead, out)
    if p['kind'] == 'choice':
        btns = ''.join('<button class="btn xopt" type="button" aria-pressed="false"%s>%s</button>' % (' data-right="1"' if i == p['right'] else '', o) for i, o in enumerate(p['opts']))
        return '<div class="xpart xchoice">%s</div>' % btns
    raise ValueError(p['kind'])

def section(week, qs):
    assert len(qs) == 15, len(qs)
    out = ['<!-- XP:BEGIN generated by extra-practice.py. Do not edit this block by hand. -->',
           '  <section class="station" id="sx">',
           '    <div class="station-head"><span class="num">11</span><h2>More practice</h2><span class="eyebrow">Own time</span></div>',
           '    <p class="lede">Use these 15 questions for more practice in your own time. They are grouped into three levels. Level 1 questions are basic, '
           'Level 2 questions take more steps and Level 3 questions are the most difficult. Type your answer and press <b>Check</b>. '
           'You can type a whole number, a decimal or a fraction such as -3/10. Press <b>Hint</b> if you are stuck, or <b>Working</b> to see the steps.</p>',
           '    <div class="panel" id="xp">',
           '      <div class="btnrow xbar">',
           '        <button class="btn xlev" type="button" data-level="all" aria-pressed="true">All 15</button>',
           '        <button class="btn xlev" type="button" data-level="1" aria-pressed="false">Level 1</button>',
           '        <button class="btn xlev" type="button" data-level="2" aria-pressed="false">Level 2</button>',
           '        <button class="btn xlev" type="button" data-level="3" aria-pressed="false">Level 3</button>',
           '        <button class="btn" id="xReveal" type="button">Show every working</button>',
           '        <button class="btn" id="xReset" type="button">Clear</button>',
           '      </div>']
    for i, q in enumerate(qs, 1):
        tidy = ' data-tidy="%s"' % html.escape(q['tidy']) if q.get('tidy') else ''
        out.append('      <div class="xq" data-level="%d"%s>' % (q['level'], tidy))
        out.append('        <div class="qt"><span class="qn">%d.</span>%s<span class="vchip xl%d">Level %d</span></div>' % (i, q['q'], q['level'], q['level']))
        out.append('        <div class="xans">' + ''.join(part_html(p, i, k) for k, p in enumerate(q['parts'])) + '</div>')
        out.append('        <div class="vrow"><button class="btn primary xcheck" type="button">Check</button><button class="btn xhintb" type="button">Hint</button>'
                   '<button class="btn xwork" type="button">Working</button><span class="vfb xfb" role="status"></span></div>')
        out.append('        <div class="why xhint" hidden>' + q['hint'] + '</div>')
        out.append('        <div class="why xsol" hidden>' + q['sol'] + '</div>')
        out.append('      </div>')
    out += ['      <div class="score" id="xscore" style="margin-top:18px">0 of 15 correct</div>',
            '    </div>',
            '  </section>',
            '  <!-- XP:END -->']
    return '\n'.join(out)

def patch(path, begin, end, new):
    s = open(path, encoding='utf8').read()
    a, z = s.index(begin), s.index(end) + len(end)
    s2 = s[:a] + new + s[z:]
    if s2 != s:
        open(path, 'w', encoding='utf8').write(s2)
    print(path, 'updated' if s2 != s else 'unchanged')

if __name__ == '__main__':
    for path, fn, wk in (('w1-body.html', week1, 1), ('matrix-lab.html', week2, 2), ('w3-body.html', week3, 3), ('w5-body.html', week5, 5), ('w7-body.html', week7, 7)):
        patch(path, '<!-- XP:BEGIN', '<!-- XP:END -->', section(wk, fn()))
    js = open('xp-app.js', encoding='utf8').read().rstrip('\n')
    patch('matrix-lab.html', '/* XP:BEGIN', '/* XP:END */',
          '/* XP:BEGIN copy of xp-app.js, written by extra-practice.py. Edit xp-app.js, not this block. */\n' + js + '\n  /* XP:END */')
