import sys

sys.path.insert(0, "../atlas")
from stage import sky
from PIL import Image, ImageDraw
from math import sin
import random


def pt(x, y):
    return round(x), round(y)


rg = random.Random(94061)
rn = rg.randint
choose = rg.choice


# landscape layers stored at native pixel scale and tiled only on distant planes
def scene(w):
    global pen
    im = Image.new("RGBA", (w, 128))
    pen = ImageDraw.Draw(im)
    return im


def ln(c, *a, w=1):
    pen.line([pt(x, 96 - y) for x, y in zip(a[::2], a[1::2])], "#" + c, w)


def pg(c, *a):
    pen.polygon([pt(x, 96 - y) for x, y in zip(a[::2], a[1::2])], "#" + c)


def bx(c, x, y, u, v):
    pen.rectangle((*pt(min(x, u), 96 - max(y, v)), *pt(max(x, u), 96 - min(y, v))), "#" + c)


def el(c, x, y, r, h):
    pen.ellipse((*pt(x - r, 96 - y - h), *pt(x + r, 96 - y + h)), "#" + c)


def branch(x, y, w, s, c):
    ln(c, x, y, x + w * s * 0.45, y + 3, x + w * s, y + 5)
    for k in range(w):
        h = rn(1, w)
        j = rn(1, 6)
        xx = x + h * s
        yy = round(y + h / w * 5)
        pg(c, xx, yy, xx + 2 * s, yy + 1, xx + s * rn(3, 6), yy - j)


def temple(x, y, n, s, c, e):
    ln(c, x, y, x, y + 17)
    for k in range(3):
        ln(e, x - 1, y + 10 + k * 2, x + 1, y + 10 + k * 2)
    for k in range(n):
        yy = y - round(k * 6 * s)
        w = round((7 + k * 1.6) * s)
        bx(c, x - w * 0.58, yy - 6 * s, x + w * 0.58, yy)
        for f in [-1, 1]:
            pg(
                c,
                x,
                yy + 6 * s,
                x + (w - 4) * f,
                yy + 1,
                x + w * f,
                yy + 2,
                x + (w - 2) * f,
                yy - 1,
                x,
                yy - 1,
            )
            ln(e, x, yy + 6 * s, x + (w - 4) * f, yy + 1, x + w * f, yy + 2)
        for q in range(-3, 4, 3):
            ln("f7c882", x + q, yy - 2, x + q, yy - 3)


def gate(x, y, k):
    w = int(17 * k)
    for s in [-1, 1]:
        a = x + s * w
        bx("714f40", a - 2, y, a + 2, y + 35 * k)
        ln("bf7451", a - s, y, a - s, y + 34 * k)
        bx("3e4140", a - 3, y, a + 3, y + 6 * k)
        ln("8a5241", x, y + 27 * k, a + 8 * s, y + 27 * k, w=3)
        ln("944f36", x, y + 35 * k, a + 9 * s, y + 36 * k, w=3)
        ln("3a4545", x, y + 37 * k, a + 8 * s, y + 38 * k, a + 12 * s, y + 40 * k, w=2)
        for p in range(w):
            ln(
                "8f7551",
                x + p * s,
                y + 20 * k + 6 * k * (p / w) ** 2,
                x + (p + 1) * s,
                y + 20 * k + 6 * k * ((p + 1) / w) ** 2,
            )
        for p in range(4, w, 8):
            yy = y + 20 * k + 6 * k * (p / w) ** 2
            ln("f4d8aa", x + p * s, yy, x + p * s - 1, yy - 3)
    bx("5c4137", x - 3, y + 27 * k, x + 3, y + 35 * k)
    ln("f5bb6a", x, y + 29 * k, x, y + 33 * k)


def bamboo(x, y, amount, col, edge, w, crowns):
    crowns.append((x + amount, amount / (90 - y), col, edge, w))
    ln(col, x, y, x + amount, 90, w=w)
    for h in range(y + rn(1, 12), 86, rn(8, 16)):
        u = x + amount * (h - y) / (90 - y)
        ln(edge, u - w / 2, h, u + w / 2, h)
        if rn(0, 2) == 0:
            branch(u, h, rn(6, 14), choose((-1, 1)), col)


hills = scene(400)
for k, c in enumerate(["c0bca2", "a6b199", "8ca394"]):
    for x in range(400):
        y = round(33 - 8 * k + 5 * sin(x / 17 + k) + 3 * sin(x / 5.7 - k) + rn(-1, 1))
        ln(c, x, 2, x, y)
        if rn(0, 3) == 1:
            pg(c, x - 2, y - 1, x, y + rn(1, 6), x + 2, y - 1)
for x, y in [(104, 36), (227, 33), (327, 39)]:
    temple(x, y, 5, 0.88, "859888", "c3bb95")
mid = scene(620)
mid_crowns = []
for x in range(620):
    y = round(8 + rn(-2, 2) + 3 * sin(x * 0.16))
    ln("728e78", x, 2, x, y)
    if rn(0, 6) == 0:
        pg("728e78", x - 4, y - 1, x, y + rn(3, 9), x + 3, y)
for x in [73, 150, 222, 375, 465]:
    for i in range(9):
        bamboo(x + rn(-12, 12), 3, rn(-13, 13), "708b78", "859a7e", rn(1, 3), mid_crowns)
for x in [58, 179, 300, 492]:
    gate(x, 4, 0.84)
for x in [250, 275, 396, 412, 532]:
    temple(x, 18, 2, 1.45, "62766a", "9d9e78")
bx("a9b69d", 0, 2, 620, 9)
for j in range(630):
    x = rn(0, 620)
    y = rn(2, 9)
    ln(choose(["d3c597", "768f80", "88a592"]), x, y, x + rn(1, 7), y)
# slate path, bamboo stands, training lanterns and stone steps
path = scene(1280)
path_crowns = []
base = 128
for X in [-45, 53, 201, 332, 465, 609, 761, 898]:
    x = X + base
    for k in range(6):
        bamboo(
            x + rn(-16, 16), 0, rn(-12, 12), choose(["415e50", "4c6f5a", "60795d"]), "84956e", rn(2, 4), path_crowns
        )
    for j in range(9):
        branch(x + rn(-15, 15), rn(42, 59), 13, choose([-1, 1]), "4a6a51")
for x in range(0, 1280, 14):
    bx("575f51", x, 0, x + 1, 7)
    ln("aa946a", x - 1, 7, x + 2, 7)
for y in [3, 6]:
    ln("656453", 0, y, 1280, y)
    ln("968e6a", 0, y + 1, 1280, y + 1)
for x in range(1280):
    y = rn(0, 3)
    ln("656d52", x, 0, x + rn(-1, 1), y)
for x in range(0, 1280, 4):
    y = rn(1, 3)
    pg("525f52", x - 3, 0, x - 1, y, x + 2, y, x + 3, 0)
    ln("95966e", x - 1, y, x + 2, y)
lamps = []
for X in [-34, 43, 87, 180, 214, 306, 352, 440, 487, 580, 646, 732, 793, 880, 925]:
    x = base + X
    s = -1 if X % 2 else 1
    bx("634b3a", x - 1, 0, x + 1, 33)
    ln("996343", x - s, 0, x - s, 33)
    bx("443e34", x - 2, 0, x + 2, 5)
    ln("574437", x - 3 * s, 32, x + 10 * s, 32, w=2)
    ln("44473b", x - 4 * s, 34, x + 11 * s, 34, x + 13 * s, 35)
    ln("604334", x, 25, x + 6 * s, 32, w=2)
    a = x + 8 * s
    lamps.append((a - base, 24))
    ln("604132", a, 24, a, 32)
    bx("79382f", a - 2, 20, a + 2, 28)
    bx("df6639", a - 3, 21, a + 3, 27)
    bx("ffac50", a - 2, 22, a + 2, 26)
    ln("af362b", a, 19, a, 16)
bx("788574", 0, -32, 1280, 0)
for y in (0, -6, -14, -25):
    ln("4e6058", 0, y, 1279, y)
    ln("adb092", 0, y - 1, 1279, y - 1)
    for x in range(rn(1, 23), 1280, 21):
        ln("52635c", x, y, x - 3, y - 5)
        ln("9b9d81", x + 1, y, x - 2, y - 5)
for j in range(2200):
    x = rn(0, 1279)
    y = rn(-28, -1)
    ln(choose(["6e796b", "9c9a7a", "a9a683"]), x, y, x + rn(1, 8), y)
for j in range(270):
    x = rn(0, 1279)
    y = rn(-27, -3)
    ln(choose(["bc6e3c", "d79745", "f4c88b"]), x, y, x + rn(1, 2), y + 1)
for x in range(1280):
    y = rn(-26, -18) + sin(x / 8) * 2
    ln("2d483f", x, -34, x + rn(-3, 3), y)
    ln("466354", x, -34, x + rn(-3, 3), y - 3)
for x in range(5, 1279, 9):
    branch(x, -25, 10, -1, "283c35")


def canopy(src, crowns, seed):
    # Keep the original random sequence and the floor registration unchanged.
    extra = 32
    out = Image.new("RGBA", (src.width, src.height + extra))
    out.paste(src, (0, extra))
    draw = ImageDraw.Draw(out)
    rng = random.Random(seed)
    for x, slope, col, edge, width in crowns:
        length = rng.randint(10, 29)
        side = rng.choice((-1, 1))

        def stem(h):
            return pt(x + h*slope + side*4*(h/length)**2, extra + 6 - h)

        draw.line([stem(0), stem(5)], "#" + col, width)
        draw.line([stem(5),stem(length//2),stem(length)], "#" + col, max(1,width-1))
        for h in range(length, 4, -7):
            a,b = stem(h)
            draw.point((a,b), "#" + edge)
            side_leaf = rng.choice((-1,1))
            span = rng.randint(6,12)
            draw.line((a,b,a+side_leaf*span,b-3), "#" + col)
            for i in range(2,span+1,3):
                u,v = a+side_leaf*i, b-round(3*i/span)
                draw.polygon([(u,v),(u+2*side_leaf,v),(u+side_leaf*rng.randint(3,6),v+rng.randint(2,6))], "#" + col)
    return out


bases = [sky, hills, canopy(mid, mid_crowns, 635), canopy(path, path_crowns, 1084)]
