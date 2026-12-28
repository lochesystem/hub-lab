"""Render actor-only cels with independent hit anchors and no baked-in ground motion."""

import json
from export import *

base = "../../experiments/junco/art/"
sheet = Image.new("RGBA", (16 * 128, 40 * 96))
single = Image.new("RGBA", (16 * 80, 39 * 64))
info = []


def put(im, x, y, p, solo=None):
    i = len(info)
    x = round(x)
    y = round(y)
    single.alpha_composite(
        (solo if solo is not None else im).crop((x + 88, 48 - y, x + 168, 112 - y)),
        (i % 16 * 80, i // 16 * 64),
    )
    sheet.alpha_composite(
        im.crop((x + 64, 96 - y - 64, x + 192, 96 - y + 32)), (i % 16 * 128, i // 16 * 96)
    )

    def rel(point):
        return [round(point[0] - x, 1), round(y - point[1], 1)]

    info.append([x, y, p.f, *[rel(p.grip(b)) + rel(p.tip(b)) for b in (0, 1)]])


for m, t in queue:
    parts = getframes(m, t)
    p = fight(m, t) if type(m) == int else act(m, t)[0] if m in ("stride", "hurt") else move(m, t, 0)
    if p.toss:
        # The physics simulation can recall the cold blade before the cinematic catch.
        pick("Adaga fria")
        blade(*p.grip(1), 1)
    im = layer()
    solo = layer()
    for k, part in parts.items():
        if k not in [
            "Piso",
            "Sombra",
            "Alvo",
            "Fio",
            "Faíscas",
            "Poeira",
            "Eco distante",
            "Eco próximo",
            "Adaga lançada",
        ]:
            im.alpha_composite(part)
            if k != "Adaga fria":
                solo.alpha_composite(part)
    put(im, p.x, p.z, p, solo)
core.planes = None


def unarmed(p, t):
    parts = stack()
    img = layer()
    rabbit(p, t)
    for k, part in parts.items():
        if k != "Adaga fria":
            img.alpha_composite(part)
    core.planes = None
    return img


for t in range(12):
    p = Pose(x=0, hip=8, lean=5, feet=(-5, 0, 5, 0), fold=0.6, a=(-5, -4, 184), b=(6, -4, 3))
    im = layer()
    rabbit(p, t)
    put(im, 0, 0, p, unarmed(p, t))
for t in range(12):
    p = Pose(hip=9, lean=-2, feet=(-6, 2, 6, 4), fold=0.3, wind=0.35, a=(-5, -2, 138), b=(7, 3, 77))
    im = layer()
    rabbit(p, t)
    put(im, 0, 0, p, unarmed(p, t))
for t in range(16):
    p = Pose(
        hip=8 + round(2 * abs(cos(pi * t / 15))),
        lean=3,
        feet=(-6, 2, 4, 4),
        wind=0.8,
        a=(-6, 1, 173),
        b=(7, 0, 15),
    )
    im = layer()
    rabbit(p, t)
    im = im.rotate(-round(t * 360 / 15), center=(128, 81), resample=Image.Resampling.NEAREST)
    solo = unarmed(p, t).rotate(
        -round(t * 360 / 15), center=(128, 81), resample=Image.Resampling.NEAREST
    )
    put(im, 0, 0, p, solo)
single.save(base + "single.png", optimize=True)
sheet.save(base + "junco.png", optimize=True)
open(base + "joints.json", "w").write(json.dumps(info, separators=(",", ":")))
dummy = Image.new("RGBA", (24 * 12, 36))
for i in range(12):
    im = layer()
    target(0, 11 + i)
    dummy.alpha_composite(im.crop((116, 64, 140, 100)), (24 * i, 0))
dummy.save(base + "post.png")
peek = Image.new("RGBA", (48 * 10, 48 * 6))
for j, i in enumerate([*range(0, 24), *range(60, 68), *range(215, 271, 2)]):
    x = i % 16 * 128
    y = i // 16 * 96
    peek.alpha_composite(sheet.crop((x + 40, y + 23, x + 88, y + 71)), (48 * (j % 10), 48 * (j // 10)))
peek.save("../../assets/branding/idle.png", optimize=True)

from movement import extend
extend()
