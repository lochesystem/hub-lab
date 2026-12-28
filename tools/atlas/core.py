from PIL import Image, ImageDraw, ImageFont
from math import *
import random
import numpy as np
from dataclasses import dataclass, replace


def rgb(st):
    return "#" + st


def pt(x, y):
    return round(x), round(y)


def begin(im):
    global d
    d = ImageDraw.Draw(im)


def layer():
    im = Image.new("RGBA", (256, 128))
    begin(im)
    return im


def point(x, y):
    return pt(128 + x, 96 - y)


def poly(c, *args):
    d.polygon([point(a, b) for a, b in zip(args[::2], args[1::2])], rgb(c))


def line(c, *args, w=1):
    d.line([point(a, b) for a, b in zip(args[::2], args[1::2])], rgb(c), w)


def rect(c, x, y, x1, y1):
    d.rectangle((point(min(x, x1), max(y, y1)), point(max(x, x1), min(y, y1))), rgb(c))


def dot(c, x, y):
    d.point(point(x, y), rgb(c))


def oval(c, x, y, w, h):
    d.ellipse((point(x - w, y + h), point(x + w, y - h)), rgb(c))


def vec(a, r=1):
    return cos(radians(a)) * r, sin(radians(a)) * r


def clamp(x):
    return min(1, max(0, x))


def mix(a, b, k):
    return a + (b - a) * k


def key(t, keys):
    if t <= keys[0][0]:
        return keys[0][1:]
    for (a, *p), (b, *q) in zip(keys, keys[1:]):
        if t <= b:
            return [mix(m, n, (t - a) / (b - a)) for m, n in zip(p, q)]
    return keys[-1][1:]


ink = "202933"
shade = "303944"
dark = "17383e"
teal = "245059"
blue = "387276"
light = "689797"
fur = "f5ead2"
gray = "d4cbb4"
red = "ba4027"
hot = "f56c37"
gold = "ffc36e"
cold = "9fe1d6"
white = "ffffeb"


# Each pose has a root, two planted feet, two grips and blade orientations.
@dataclass
class Pose:
    x: float = -24
    z: float = 0
    hip: float = 12
    lean: float = 1
    f: int = 1
    feet: tuple = (-5, 0, 5, 0)
    a: tuple = (-4, -6, -140)
    b: tuple = (6, -4, 15)
    wind: float = 0
    tilt: float = 0
    fold: float = 0
    turn: float = 0
    toss: tuple = None
    blink: bool = False

    def shoulder(self):
        return round(self.x + self.f * self.lean), round(
            self.z + self.hip + sqrt(max(1, 40 - self.lean**2))
        )

    def grip(self, j):
        x, y = self.shoulder()
        u, v, a = [self.a, self.b][j]
        return round(x + self.f * u), round(y + v), a if self.f == 1 else 180 - a

    def weapon(self, j):
        return self.toss if j == 1 and self.toss else self.grip(j)

    def tip(self, j):
        x, y, a = self.weapon(j)
        u, v = vec(a, 9)
        return x + u, y + v


def joint(x, y, u, v, L, s):
    h = hypot(u - x, v - y) or 0.001
    m = s * sqrt(max(0, L * L - h * h * 0.25)) / h
    return pt((x + u) * 0.5 - (v - y) * m, (y + v) * 0.5 + (u - x) * m)


def blade(x, y, a, j):
    def p(h, k=0):
        u, v = vec(a, h)
        b, c = vec(a + 90, k)
        return pt(x + u + b, y + v + c)

    line(ink, *p(-2), *p(3))
    h, v = vec(a - 90)
    if abs(h) > abs(v):
        du, dv = round(h), 0
    else:
        du, dv = 0, round(v)
    X, Y = p(2)
    U, V = p(9)
    line("4a7975" if j else "567273", X + du, Y + dv, U + du, V + dv)
    line("b4fff2" if j else white, X, Y, U, V)
    line("ad743c", *p(1, -1), *p(1, 1))
    dot(gold, *p(1, 1))
    dot(red, *p(-2))


def arm(P, j):
    x, y = P.shoulder()
    f = P.f
    x += f * (j * 2 - 1) * (1 - P.turn)
    u, v, a = P.grip(j)
    b, c = joint(x, y, u, v, 4, -f)
    if (u - x) * f < -2 and v >= y - 2:
        b, c = joint(x, y, u, v, 4, f)
    line(dark if j else ink, x, y, b, c, u, v, w=2)
    line(teal if j else blue, x, y, b, c, w=2)
    line(
        "647878" if j else "bab69b",
        *pt(mix(b, u, 0.46), mix(c, v, 0.46)),
        *pt(mix(b, u, 0.73), mix(c, v, 0.73)),
        w=2
    )
    pick("Adaga fria" if j else "Adaga clara")
    if not (j and P.toss):
        blade(u, v, a, j)
    pick("Luvas de trás" if j else "Luvas da frente")
    rect(ink, u - 1, v, u, v + 1)
    dot(blue if not j else dark, u, v + 1)


def rabbit(P, t):
    x = round(P.x)
    f = P.f
    z = round(P.z)
    h = round(z + P.hip)
    s, r = P.shoulder()
    u = s + round(f * (1 + P.lean * 0.25))
    v = r + 2
    # Ears follow acceleration and bend independently
    w = P.wind
    fl = sin(t * 0.34)
    k = P.fold
    pick("Braço de trás")
    arm(P, 1)
    for j in [1, 0]:
        pick("Perna de trás" if j else "Perna da frente")
        a, b = P.feet[j * 2 : j * 2 + 2]
        a = x + round(a * f)
        b = z + round(b)
        X = x + (1 if j else -1) * f
        m, n = joint(X, h, a, b + 1, 6, f)
        line(ink if not j else "363944", m, n, a, b + 1, w=2)
        line(dark if j else teal, X, h, m, n, w=3)
        line(
            "485556" if j else "657477",
            mix(m, a, 0.48),
            mix(n, b + 1, 0.48),
            mix(m, a, 0.74),
            mix(n, b + 1, 0.74),
            w=2,
        )
        line(ink, a, b + 1, mix(a, m, 0.22), mix(b + 1, n, 0.22), w=2)
        line(ink, a - f, b + 1, a + f, b + 1, a + 2 * f, b, w=1)
        line(ink, a - f, b, a + 2 * f, b)
    # tunic
    pick("Tronco")
    poly(dark, x - 3 * f, h - 2, s - 2 * f, r, s + 2 * f, r, x + 3 * f, h - 2)
    poly(teal, x - 3 * f, h, s - 2 * f, r, s + f, r, x + f, h)
    line(blue, s - 2 * f, r - 1, x - 3 * f, h - 1)
    rect("874435", x - 3, h, x + 2, h + 1)
    rect("d99d50", x + f, h, x + 2 * f, h + 1)
    pick("Cauda")
    oval(gray, x - 4 * f, h, 1.6, 1.5)
    line(fur, x - 5 * f, h + 1, x - 4 * f, h + 1)
    pick("Lenço")
    # soft scarf
    for j in [1, 0]:
        for a in range(1, 15 - 4 * j):
            b = (
                r
                + 1
                + round(
                    sin(a * 0.47 - t * 0.47 + j) * (1.1 + 0.65 * w) - a * (0.45 - 0.59 * w + j * 0.16)
                )
            )
            if a == 1:
                prev = r + 1
            line(red if j else hot, s - f * (a - 1), prev, s - f * a, b)
            if a < 11 and not j:
                dot(hot, s - f * a, b + 1)
            prev = b
    pick("Orelhas")
    # ears
    for j in [1, 0]:
        start = u - f * (2 if j else -1)
        base = v + 5
        ang = 95 + 24 * j + fl * (4 + j * 4) + w * (41 + 8 * j) + k * 65 + P.tilt
        if not j and w < 0.35 and t % 47 in (12, 13, 14):
            ang -= 15
        a, b = vec(ang, 6)
        A, B = vec(ang + (12 if not j else 57 - 30 * w) + 7 * sin(t * 0.45), 4)
        c = gray if j else fur
        line(c, start, base, start + f * a, base + b, start + f * (a + A), base + b + B, w=3)
        line("aa7d65" if j else "db9774", start, base, start + f * a, base + b)
        if not j:
            line(
                "785448",
                start + f * (a + A * 0.6),
                base + b + B * 0.6,
                start + f * (a + A),
                base + b + B,
                w=3,
            )
    pick("Cabeça")
    rect(fur, u - 3, v + 1, u + 2, v + 5)
    rect(fur, u - 2, v + 5, u + 1, v + 6)
    line(gray, u - f * 3, v + 1, u - f * 3, v + 3)
    rect(ink, u - 3 * f, v, u + 3 * f, v + 2)
    line(shade, u - 2 * f, v + 2, u + 3 * f, v + 2)
    if P.turn >= 0.65:
        rect(gray, u - 3, v + 3, u + 2, v + 5)
        line(hot, s - 1, r + 2, s + 1, r + 2)
        line(gold, s, r - 1, s - 1, r - 3)
    if P.turn < 0.65:
        dot(ink, u + f, v + 3)
        if not P.blink:
            dot(ink, u + f, v + 4)
        else:
            dot(ink, u + 2 * f, v + 3)
        dot("94553f", u + 3 * f, v + 3)
    pick("Gola")
    rect(red, s - 3, r, s + 3, r + 1)
    line(hot, s - 3 * f, r + 1, s + f, r + 1)
    pick("Braço da frente")
    arm(P, 0)
    pick("Adaga lançada")
    if P.toss:
        blade(*P.toss, 1)


def move(mode, t, x):
    P = Pose(x=x, blink=t % 41 == 26)
    if mode == "idle":
        P.hip = 12 + round(0.62 * sin(t * pi / 12))
        P.a = (-4, -6, -145 + 5 * sin(t * 0.26))
        P.b = (6, -4, 12 + 6 * sin(t * 0.26))
    if mode in ("walk", "run"):
        run = mode == "run"
        k = 8 if run else 12
        steps = (
            [(6, 0), (3, 0), (0, 0), (-3, 0), (-6, 1), (-7, 4), (-2, 5), (4, 3)]
            if run
            else [
                (3, 0),
                (2, 0),
                (1, 0),
                (0, 0),
                (-1, 0),
                (-2, 0),
                (-3, 0),
                (-3, 1),
                (-2, 2),
                (0, 2),
                (2, 1),
                (3, 1),
            ]
        )
        P.feet = (*steps[t % k], *steps[(t + k // 2) % k])
        a = cos(t * tau / k)
        P.lean = 4 if run else 2
        P.hip = (10 if run else 11) + round(1.4 * sin((t - 1) * tau * 2 / k))
        P.wind = 0.98 if run else 0.37
        P.a = (-3 - 4 * a, -5 + 2 * a, 172 - 12 * a)
        P.b = (3 + 4 * a, -5 + 2 * a, 20 + 11 * a)
        if run:
            P.a = (-3 - 4 * a, -5 + abs(3 * a), 172 - 12 * a)
            P.b = (2 + 5 * a, -4 + abs(3 * a), 18 + 10 * a)
            P.z = 1 if t % 4 == 3 else 0
            if t % 4 == 2:
                P.b = (4, -4, 15)
    if mode == "jump":
        P.z, P.hip, P.lean, a, b, c, e, w = key(
            t,
            [
                (0, 0, 12, 1, -5, 0, 5, 0, 0),
                (5, 0, 6, 5, -5, 0, 5, 0, 0.4),
                (7, 0, 6, 5, -5, 0, 5, 0, 0.4),
                (9, 7, 12, 3, -5, 0, 4, 1, 0.86),
                (14, 21, 10, 2, -7, 1, 3, 4, 0.8),
                (17, 23, 9, 1, -6, 2, 5, 3, 0.6),
                (20, 21, 10, 1, -6, 1, 5, 2, 0.3),
                (25, 4, 12, 2, -5, 1, 5, 0, 0.1),
                (26, 0, 9, 3, -5, 0, 5, 0, 0.1),
                (28, 0, 6, 5, -5, 0, 5, 0, 0.05),
                (34, 0, 12, 1, -5, 0, 5, 0, 0),
            ],
        )
        P.feet = (a, b, c, e)
        P.wind = w
        P.a = (-6, -3, 158)
        P.b = (6, 0, 30)
    if mode == "dodge":
        P.hip, P.lean, P.wind, P.fold, ang = key(
            t,
            [
                (0, 12, 1, 0, 0, 215),
                (6, 6, 4, 0.2, 0.6, 185),
                (10, 4, 6, 1, 0.35, 168),
                (14, 4, 6, 1, 0.35, 168),
                (18, 7, -2, 0.5, 0.4, 190),
                (25, 12, 1, 0, 0, 215),
            ],
        )
        P.feet = (-7, 0, 6, 0)
        P.a = (-6, -2, ang)
        P.b = (6, -2, 10)
    return P


plane_names = [
    "Piso",
    "Sombra",
    "Alvo",
    "Fio",
    "Eco distante",
    "Eco próximo",
    "Rastros",
    "Braço de trás",
    "Adaga fria",
    "Luvas de trás",
    "Perna de trás",
    "Perna da frente",
    "Tronco",
    "Cauda",
    "Lenço",
    "Orelhas",
    "Cabeça",
    "Gola",
    "Braço da frente",
    "Adaga clara",
    "Luvas da frente",
    "Adaga lançada",
    "Faíscas",
    "Poeira",
]
planes = None


def stack():
    global planes
    planes = {k: Image.new("RGBA", (256, 128)) for k in plane_names}
    return planes


def pick(k):
    if planes != None:
        begin(planes[k])
