"""Measure silhouette drift in native pixels, independently of gameplay translation."""
from pathlib import Path
import json
from PIL import Image
import numpy as np

art = Path(__file__).resolve().parents[2] / "experiments/junco/art"
joints = json.loads((art / "joints.json").read_text())
assert len(joints) == 743
for name, w, h, ay in [("junco",128,96,64), ("single",80,64,48)]:
    alpha = np.asarray(Image.open(art / (name+".png")))[:,:,3]
    def drift(idx):
        u,v = idx%16*w,idx//16*h
        mask = alpha[v:v+h,u:u+w]
        y,x = np.nonzero(mask)
        if idx >= 615:
            assert 0 < x.min() and x.max() < w-1 and 0 < y.min() and y.max() < h-1
            for hand in joints[idx][3:]:
                a,b = round(hand[0])+w//2, round(hand[1])+ay
                assert mask[b-1:b+2,a-1:a+2].any(), (idx,hand)
        return np.hypot(x.mean()-w//2, y.mean()-ay+15)

    for i in range(615,743):
        drift(i)
    old = max(map(drift, range(599,615)))
    new = max(map(drift, range(695,719)))
    print(f"{name} · desvio máximo da silhueta em relação a (0, −15) · {old:.2f} → {new:.2f} px")
    assert new < 7 and new < old/3

    # Compare actual ground contacts, not just the actor's world position.
    def soles(idx):
        u, v = idx % 16 * w, idx // 16 * h
        return np.flatnonzero(alpha[v + ay, u:u+w]) - w // 2

    standing = soles(615)
    assert standing.min() < 0 < standing.max()
    for idx in range(575, 587):
        assert np.array_equal(standing, soles(idx)), (name, idx, soles(idx))
        assert all(abs(hand[0]) <= 12 for hand in joints[idx][3:]), (name, idx)
    print(f"{name} · 12 poses agachadas com os mesmos apoios do repouso")
