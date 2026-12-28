from actions import *
from struct import pack as pk
import zlib, core, hashlib


def pack(fmt, *a):
    return pk("<" + fmt, *a)


def chunk(typ, data):
    return pack("IH", len(data) + 6, typ) + data


def word(st):
    b = st.encode("utf-8")
    return pack("H", len(b)) + b


tags = []
queue = []


def tag(name, frames):
    tags.append((len(queue), len(queue) + len(frames) - 1, name))
    queue.extend(frames)


def piece(label, m, a, b):
    tag(label, [(m, t) for t in range(a, b)])


piece("Guarda", "idle", 0, 48)
piece("Caminhada", "walk", 0, 12)
piece("Corrida", "run", 0, 8)
piece("Freio", "stride", 96, 108)
piece("Mudança de direção", "stride", 106, 114)
piece("Preparação do salto", "jump", 0, 8)
piece("Impulso", "jump", 8, 15)
piece("Ápice", "jump", 15, 20)
piece("Queda", "jump", 20, 26)
piece("Pouso", "jump", 26, 35)
piece("Esquiva", "dodge", 0, 26)
piece("Defesa", "hurt", 0, 12)
piece("Recuo", "hurt", 12, 27)
piece("Derrota", "hurt", 27, 66)
for j, title in enumerate(names):
    piece(f"{j+1:02d} • {title}", j, 0, 60)


def getframes(m, t):
    parts = stack()
    im = layer()
    if isinstance(m, int):
        draw(im, fight(m, t), t, m)
    elif m == "hurt" and t >= 53:
        pick("Sombra")
        oval("48584d", -9, 0, 17, 1)
        fallen(t)
    else:
        if m in ["stride", "hurt"]:
            p = act(m, t)[0]
        else:
            p = move(m, t, 0)
        draw(im, p, t)
        if m == "hurt":
            for q in [10, 29]:
                if 0 <= t - q <= 3:
                    spark(-1 if q == 29 else 10, 17, t - q)
        if m == "jump" and t >= 26:
            dust(0, t - 26, 1)
            dust(0, t - 26, -1)
    pick("Piso")
    rect("81937f", -90, 0, 90, 63)
    rect("6c7b6b", -90, -20, 90, -1)
    line("596452", -90, -1, 90, -1)
    return parts


W = 128
H = 72
data = bytearray()
seen = {}
bounds = []
for i, (m, t) in enumerate(queue):
    cs = []
    if i == 0:
        for name in plane_names:
            cs.append(chunk(0x2004, pack("6HB3x", 3, 0, 0, 0, 0, 0, 255) + word(name)))
        cs.append(
            chunk(
                0x2018,
                pack("H8x", len(tags))
                + b"".join(
                    pack("HHB H 6x 4B", a, b, 0, 0, 233, 98, 46, 0) + word(st) for a, b, st in tags
                ),
            )
        )
    parts = getframes(m, t)
    for j, (name, part) in enumerate(parts.items()):
        box = part.getbbox()
        if not box:
            continue
        box = part.crop((64, 36, 192, 108)).getbbox()
        if not box:
            continue
        cel = part.crop((64 + box[0], 36 + box[1], 64 + box[2], 36 + box[3]))
        key = j, cel.size, hashlib.sha1(cel.tobytes()).digest()
        if key in seen:
            v = pack("HhhBHh5xH", j, *box[:2], 255, 1, 0, seen[key])
        else:
            seen[key] = i
            v = pack("HhhBHh5xHH", j, *box[:2], 255, 2, 0, *cel.size) + zlib.compress(cel.tobytes(), 9)
        cs.append(chunk(0x2005, v))
    a = b"".join(cs)
    data.extend(pack("IHHH2xI", 16 + len(a), 0xF1FA, len(cs), [83, 84, 83][i % 3], len(cs)) + a)
head = pack("I5HIH8xB3xHBB", 128 + len(data), 0xA5E0, len(queue), W, H, 32, 1, 83, 0, 256, 1, 1)
open("../../experiments/junco/art/Junco.aseprite", "wb").write(head.ljust(128, b"\0") + data)
print(len(queue), len(tags), len(plane_names), len(data))
