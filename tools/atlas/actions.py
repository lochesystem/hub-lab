from stage import *


def reaction(t):
    # hands absorb impact, knees touch first
    x, h, l, u, v, a, p, q, b, k = key(
        t,
        [
            (0, 0, 12, 1, -4, -6, 218, 6, -4, 15, 0),
            (5, 0, 10, 2, 4, 0, 48, 5, 4, -39, 0.1),
            (10, 0, 10, 2, 4, 0, 48, 5, 4, -39, 0.1),
            (12, -4, 10, -4, -5, -3, 181, 6, 2, 36, 0.35),
            (16, -6, 9, -2, -5, -3, 169, 6, 0, 16, 0.25),
            (21, -6, 12, 1, -4, -6, 218, 6, -4, 15, 0),
            (27, -6, 12, 1, -4, -6, 218, 6, -4, 15, 0),
            (30, -9, 10, -4, -5, 0, 145, 6, 3, 34, 0.2),
            (34, -13, 9, -2, -5, -2, 160, 7, 0, 12, 0.3),
            (39, -13, 5, 4, -5, -5, 191, 6, -4, -12, 0.63),
            (45, -13, 4, 5, -3, -6, 181, 5, -6, 0, 0.7),
            (52, -13, 3, 6, 1, -4, 180, 6, -4, 1, 0.8),
        ],
    )
    return Pose(x, 0, h, l, feet=(-6, 0, 4, 0), a=(u, v, a), b=(p, q, b), fold=k, blink=t >= 30)


def fallen(t):
    # horizontal resting pose
    y = max(0, 57 - t)
    pick("Perna de trás")
    line(ink, -25, 1, -19, 3, -13, 2, w=3)
    line(teal, -18, 3, -12, 3, w=3)
    pick("Perna da frente")
    line(ink, -21, 1, -12, 1, w=2)
    pick("Cauda")
    oval(gray, -16, 4, 1, 1)
    pick("Tronco")
    poly(teal, -15, 1, -15, 5, -6, 5 + y, -5, 1)
    line(red, -13, 1, -13, 5)
    pick("Lenço")
    line(hot, -6, 4 + y, -11, 6 + y, -18, 5, -22, 3)
    pick("Orelhas")
    line(gray, -3, 4 + y, 4, 5 + y, 9, 2, w=3)
    line(fur, -3, 4 + y, 4, 3 + y, 8, 1, w=2)
    line("aa7d65", -2, 4 + y, 6, 2)
    pick("Cabeça")
    rect(fur, -6, 1, -1, 5 + y)
    rect(ink, -7, 1, -5, 5 + y)
    line(ink, -4, 2, -3, 2)
    pick("Gola")
    line(red, -8, 1, -8, 5 + y)
    pick("Adaga fria")
    blade(0, 1, 0, 1)
    pick("Braço de trás")
    line(blue, -9, 4 + y, -6, 1, -1, 1, w=2)
    rect(ink, -2, 1, 0, 2)
    pick("Adaga clara")
    blade(-9, 1, 180, 0)
    rect(ink, -10, 1, -9, 2)


def act(scene, t):
    cam = 0
    P = move("idle", t, 0)
    if scene == "stride":
        # walk into run and brake
        if t < 12:
            P = move("idle", t, -22)
        elif t < 48:
            a = t - 12
            P = move("walk", a, -22 + min(21, a))
            cam = max(0, a - 21)
        elif t < 96:
            a = t - 48
            P = move("run", a, -1)
            cam = 15 + 3 * a
        elif t < 108:
            a = t - 96
            cam = 159 + round(10 * (1 - (1 - a / 12) ** 3))
            P = move("dodge", 18 + round(a * 0.55), -1)
            P.wind = 1 - a / 12
        else:
            a = t - 108
            cam = 169
            P = move("walk", a, -1 - min(16, a)) if a < 16 else move("idle", a, -17)
            P.f = -1
    if scene == "vault":
        if t < 8:
            P = move("idle", t, -28)
        elif t < 43:
            a = t - 8
            P = move("jump", a, -28 + round(55 * clamp((a - 7) / 19)))
        elif t < 52:
            P = move("idle", t, 27)
        elif t < 78:
            a = t - 52
            P = move("dodge", a, 27 - round(51 * clamp((a - 6) / 10)))
            P.f = -1
        else:
            P = move("idle", t, -24)
            P.f = -1
    if scene == "hurt":
        P = reaction(t)
    return P, cam


def locomotion(scene, t):
    p, cam = act(scene, t)
    im = background(t, cam)
    if scene == "hurt":
        if t >= 53:
            oval("48584d", -9, 0, 17, 1)
            fallen(t)
            return im
        for n in [10, 29]:
            a = t - n
            if -6 <= a < 0:
                x = round(p.x + 10 - a * 7)
                line("81422d", x, 17, x + 8, 18, w=2)
                line("fbe099", x, 18, x + 5, 18)
            if 0 <= a <= 3:
                spark(-1 if n == 29 else 10, 17, a)
    if scene == "stride" and 48 <= t < 96:
        dust(-6, t % 4)
    if scene == "stride" and t >= 96:
        dust(-7, t - 96, -1)
    if scene == "vault":
        if 60 <= t <= 68:
            for a in [2, 1]:
                ghost = layer()
                rabbit(act(scene, t - a)[0], t - a)
                ghost.putalpha(ghost.getchannel("A").point(lambda x: x // (a + 2)))
                im.alpha_composite(ghost)
            begin(im)
        for n, x in [(16, -28), (34, 27), (59, 27), (68, -24)]:
            dust(x, t - n, -1)
            dust(x, t - n)
    return draw(im, p, t)
