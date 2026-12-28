from fight import *

rng = random.Random(62)
ri = rng.randint
sky = layer()
for y in range(96, -32, -1):
    k = clamp((y - 24) / 59)
    line(
        "%02x%02x%02x" % tuple(round(mix(a, b, k)) for a, b in zip((241, 220, 176), (130, 164, 151))),
        -128,
        y,
        128,
        y,
    )
for rad, c in [(16, "ead9ac"), (14, "f7e1b1"), (13, "fff1c8")]:
    oval(c, 34, 44, rad, rad)
for j in range(32):
    x = ri(-120, 125)
    y = ri(30, 68)
    for k in range(3):
        a = x + ri(-6, 6)
        line("eedeb5" if y < 50 else "d9d4ad", a, y + k, a + ri(4, 19), y + k)
peaks = layer()
for i, c in enumerate(["c2c6a5", "a6b49e", "889f90"]):
    for x in range(-128, 128):
        y = round(
            37
            - 8 * i
            + 6 * sin(0.075 * x + i * 2)
            + 3 * sin(0.192 * x + i)
            + 2 * cos(0.29 * x)
            + ri(-1, 1)
        )
        line(c, x, 0, x, y)
        if i and ri(0, 3) == 0:
            h = ri(3, 8)
            poly(c, x - 2, y - 2, x, y + h, x + 2, y - 2)
for x, y in [(46, 37), (-74, 31), (103, 34)]:
    line("879889", x, y - 8, x, y + 12)
    for j in range(4):
        Y = y - j * 5
        w = 7 + j * 2
        rect("889889", x - 3 - j, Y - 4, x + 3 + j, Y + 1)
        for s in [-1, 1]:
            poly(
                "829686",
                x,
                Y + 5,
                x + s * (w - 3),
                Y + 1,
                x + s * w,
                Y + 2,
                x + s * (w - 2),
                Y - 1,
                x,
                Y - 1,
            )
            line("c2b896", x, Y + 5, x + s * (w - 3), Y + 1, x + s * w, Y + 2)
        for dx in range(-3, 4, 2):
            dot("f5d594", x + dx, Y - 3)
peaks.alpha_composite(Image.new("RGBA", (256, 128), (35, 63, 59, 60)))
# mist
for p, h in [(peaks, 35)]:
    for j in range(h):
        a = Image.new("RGBA", (256, 1), (230, 221, 184, round(171 * (1 - j / h))))
        p.alpha_composite(a, (0, 96 - j))
woods = layer()


def twig(x, y, s, c):
    line(c, x, y, x + 6 * s, y + 4, x + 13 * s, y + 5)
    for j in range(6):
        u = x + s * ri(2, 12)
        v = y + round((u - x) * s * 0.45)
        l = ri(2, 6)
        poly(c, u, v, u + 3 * s, v - l, u + 2 * s, v - 1)


for j in range(58):
    x = ri(-125, 125)
    if abs(x) < 48:
        continue
    dx = ri(-9, 9)
    c = rng.choice(["657f74", "799282", "8d9e81", "617e75"])
    line(c, x, 0, x + dx, 87, w=ri(1, 3))
    for y in range(7, 86, ri(10, 18)):
        u = x + dx * y / 87
        line("a1aa86", u - 1, y, u + 1, y)
        if ri(0, 2) == 1:
            twig(u, y, rng.choice([1, -1]), c)
for x in range(-128, 128):
    y = round(5 + sin(x * 0.25) * 2 + ri(0, 3))
    line("748a71", x, 0, x, y)
for x in range(-128, 128, 14):
    rect("53675d", x, 0, x + 1, 8)
    line("c3af7c", x - 1, 8, x + 2, 8)
for y in (3, 6):
    line("596959", -128, y, 127, y)
    line("958c68", -128, y + 1, 127, y + 1)
for x in range(-128, 128, 3):
    y = ri(1, 4)
    poly("505f50", x - 3, 0, x - 1, y, x + 2, y, x + 4, 0)
    line("abb184", x - 1, y, x + 2, y)


def lamp(x, y):
    line("484937", x, y + 5, x, y + 15)
    rect("b44c32", x - 2, y - 4, x + 2, y + 4)
    rect("f78546", x - 3, y - 3, x + 3, y + 3)
    rect("ffc366", x - 2, y - 2, x + 1, y + 2)
    line("623a30", x - 2, y + 4, x + 2, y + 4)
    line("623a30", x - 2, y - 4, x + 2, y - 4)
    line("b04025", x, y - 5, x, y - 8)


for x, s in [(-66, 1), (67, -1), (-108, 1), (113, -1)]:
    rect("4a4e42", x - 2, 0, x + 2, 42)
    line("936146", x + s * 2, 0, x + s * 2, 42)
    rect("383e37", x - 3, 1, x + 3, 5)
    line("555348", x - 3, 5, x + 3, 5)
    line("4f473c", x - 6 * s, 39, x + 16 * s, 39, w=3)
    line("36443f", x - 6 * s, 41, x + 16 * s, 41, x + 19 * s, 43, w=2)
    line("6d4e37", x, 32, x + 8 * s, 39, w=2)
    lamp(x + 12 * s, 27)
    for j in range(11):
        twig(x + ri(-7, 6), ri(42, 65), s, "3e5f52")
woods.alpha_composite(Image.new("RGBA", (256, 10), (181, 178, 137, 181)), (0, 87))
ground = layer()
rect("7c8170", -128, -32, 127, 0)
for y in (0, -6, -14, -25):
    line("505e57", -128, y, 127, y)
    line("a0a082", -128, y - 1, 127, y - 1)
    for x in range(-127 + ri(0, 24), 127, 27):
        line("58665e", x, y, x - 3, y - 5)
        line("919479", x + 1, y, x - 2, y - 5)
for j in range(400):
    x = ri(-127, 127)
    y = ri(-27, -1)
    line(rng.choice(["939275", "6d796a", "a59c76"]), x, y, x + ri(0, 4), y)
for j in range(60):
    x = ri(-127, 127)
    y = ri(-26, -3)
    line(rng.choice(["c46a38", "d09347", "eed28b"]), x, y, x + ri(1, 2), y + 1)
for x in range(-128, 128):
    y = ri(-26, -17) + 4 * sin(x * 0.11)
    line("314a42", x, -34, x + ri(-4, 4), y)
    line("496152", x, -34, x + ri(-4, 4), y - 2)


def background(t, cam=0):
    im = sky.copy()
    for a, b in [(peaks, 0.13), (woods, 0.52), (ground, 1)]:
        x = round(-cam * b) % 256
        im.alpha_composite(a, (x, 0))
        im.alpha_composite(a, (x - 256, 0))
    begin(im)
    for j in range(17):
        x = round((j * 71 - t * 0.51 - cam * 0.74 + sin(j + t * 0.12) * 3) % 202 - 101)
        y = round((j * 23 - t * 0.35) % 76)
        line(["c87b3f", "ffdb89", "a2894c"][j % 3], x, y, x + cos(t * 0.19 + j), y + sin(t * 0.19 + j))
    return im


def target(j, t):
    # post flex
    s = 0
    age = 200
    for n, k in hits[j]:
        if t >= n:
            age = t - n
            sign = -1 if j == 3 and n != 12 else 1
            s += sign * [1, 3, 3, 2, 0, -1, -1, 0, 0][min(8, age)] * (1.4 if k == 2 else 1)

    def a(y):
        return round(s * y / 23)

    oval("485b52", 0, -1, 8, 1)
    rect("514733", -5, 0, 5, 2)
    line("ae8954", -5, 2, 5, 2)
    line("594338", 0, 2, a(28), 28, w=4)
    for y in range(4, 29):
        x = a(y)
        if y in (19, 20):
            line("784d38", x - 6, y, x + 5, y)
        w = 3 if 9 <= y <= 21 else 2 if y >= 23 else 1
        line("9c6c42" if age != 0 else "f8bd70", x - w, y, x + w, y)
        dot("daae70", x - w, y)
        dot("624539", x + w, y)
        if y in (8, 10, 11, 21, 22, 23, 28):
            line("63462e", x - w - 1, y, x + w + 1, y)
        if y in (9, 20, 24):
            line("e9c080", x - w, y, x + w, y)
    oval("f7d189", a(16), 16, 3, 3)
    oval("a9442b", a(16), 16, 2, 2)
    dot("ffdfa0", a(16), 16)
    line("9b3825", a(26) - 3, 26, a(26) + 3, 26)
    line("b5432f", a(26) + 2, 26, a(26) + 6, 24 + sin(t * 0.3))


def trail(j, t, n, k):
    if not n - 2 <= t <= n + 4:
        return
    for b in [0, 1] if k == 2 else [k]:
        pts = []
        a0 = max(n - 4, t - 4)
        a1 = min(n, t)
        if a0 == a1:
            continue
        for h in range(a0, a1):
            x, y, a = fight(j, h).weapon(b)
            X, Y, A = fight(j, h + 1).weapon(b)
            sweep = (A - a + 180) % 360 - 180
            for d in range(6):
                f = d / 5
                u, v = vec(a + sweep * f)
                if j == 4 and n == 12:
                    if h < 10:
                        continue
                if j == 4 and n == 40 and h < 37:
                    continue
                g = clamp((h + f - a0) / (a1 - a0))
                w = 5.8 * sqrt(g) * clamp((n + 4 - t) / 4)
                x0 = mix(x, X, f)
                y0 = mix(y, Y, f)
                pts.append(
                    (x0 + u * 9, max(0.4, y0 + v * 9), x0 + u * (9 - w), max(0.4, y0 + v * (9 - w)))
                )
        for i in range(1, len(pts)):
            a, c, e, g = pts[i - 1]
            u, v, x, y = pts[i]
            if hypot(a - u, c - v) > 8:
                continue
            poly("76b6a7" if b else "c0d9c5", a, c, u, v, x, y, e, g)
            line(cold if b else white, a, c, u, v)


def spark(x, y, age, big=False):
    pick("Faíscas")
    if not 0 <= age <= 7:
        return
    for i in range(12 if big else 8):
        a = i * 137
        u, v = vec(a, 1.1 + (i * 47 % 7) * 0.48)
        p = x + u * (age + 1)
        q = y + v * (age + 1) - age * age * 0.16
        if q > 0:
            line([gold, white, "e57836"][i % 3], p, q, p - u * (1 - age / 9), q - v * (1 - age / 9))
    if age < 2:
        r = (8 if big else 5) - age * 3
        poly(
            white,
            x - r,
            y,
            x - 1,
            y + 1,
            x,
            y + r,
            x + 1,
            y + 1,
            x + r,
            y,
            x + 1,
            y - 1,
            x,
            max(0, y - r),
            x - 1,
            y - 1,
        )


def dust(x, t, s=1):
    pick("Poeira")
    if 0 <= t < 8:
        for j in range(8):
            u = x - s * (j % 4 + 1) * (t + 1) * 0.72
            v = 1 + (j % 3) * sin(pi * t / 8) * 2
            line("dfc99f" if j % 2 else "c8b68c", u, v, u + s * (3 - t * 0.36), v)


def draw(im, P, t, j=-1):
    begin(im)
    pick("Sombra")
    oval("48584d", P.x, 0, 9 - P.z * 0.14, 1)
    if j >= 0:
        pick("Alvo")
        target(j, t)
        if j == 3 and (13 <= t <= 19 or 42 <= t <= 48):
            for n in (2, 1):
                p = fight(j, t - n)
                echo = layer()
                import core

                keep = core.planes
                core.planes = None
                rabbit(p, t - n)
                core.planes = keep
                echo.putalpha(echo.getchannel("A").point(lambda v: v // (n + 2)))
                (
                    core.planes["Eco distante" if n == 2 else "Eco próximo"]
                    if core.planes is not None
                    else im
                ).alpha_composite(echo)
            begin(im)
        pick("Fio")
        if j == 4 and P.toss:
            x, y, _ = P.grip(1)
            u, v, _ = P.toss
            slack = 1 + sin(t * 0.48) if t < 35 else 0.3
            line("425f5e", x, y, (x + u) / 2, (y + v) / 2 - slack, u, v)
            dot(gold, x, y)
        pick("Rastros")
        for n, k in hits[j]:
            trail(j, t, n, k)
        if j == 5 and t < 10:
            h = abs(t - 6) * 6
            line("4e493c", -9 + h, 17 + h * 0.5, -2 + h, 20 + h * 0.5, w=2)
            line("eed197", -9 + h, 18 + h * 0.5, -2 + h, 21 + h * 0.5)
        if j == 5:
            finale(P, t)
        if j == 5 and 24 <= t <= 31:
            for i in range(29):
                a = (i + t * 7) * 0.14
                line(
                    cold if i < 18 else white,
                    P.x + 16 * cos(a),
                    14 + 5 * sin(a),
                    P.x + 16 * cos(a + 0.14),
                    14 + 5 * sin(a + 0.14),
                )
    rabbit(P, t)
    if j >= 0:
        for n, k in hits[j]:
            if 0 <= t - n <= 7:
                p = fight(j, n)
                y = p.tip(min(1, k))[1]
                spark(0, y, t - n, k == 2)
                if k == 2 or j == 1 and n == 14:
                    dust(p.x - p.f * 6, t - n, p.f)
        if j == 2:
            dust(-9, t - 40, -1)
        if j == 5:
            spark(-10, 18, t - 6)
    return im


def finale(P, t):
    if 34 <= t <= 43:
        for i in range(11):
            ang = 137 * i + 14 * t
            u, v = vec(ang, (45 - t) * 1.7 + i % 4)
            x = P.x + u
            y = 14 + v * 0.64
            line(white if i % 3 else gold, x, y, x - u * 0.24, y - v * 0.24)
    if 44 <= t <= 54:
        age = t - 44
        for i in range(4):
            x = 5 + age * (3 + 0.54 * i)
            y = 15 + (-1) ** i * (3 + age * 0.54 + (i // 2) * 3)
            line(cold if i % 2 else white, x, y, x + 15 - age, y + (-1) ** i * 2)
        for i in range(34):
            a = (i * 6 + t * 3) * pi / 90
            u = 1 + age * 2.6
            v = age * 1.8 + 3

            def pt2(a):
                return u + cos(a) * v * 0.38, 14 + sin(a) * v * 0.86

            if i % 9 < 7 and age < 8:
                line(white if i < 19 else cold, *pt2(a), *pt2(a + 0.19))
        if age <= 2:
            poly(white, 1, 12, 34 - 4 * age, 14, 1, 16)
