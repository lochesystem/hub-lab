import numpy as np
from scipy import signal
from scipy.io import wavfile

R = 48000
dur = 20
L = round(dur * R)
mix = np.zeros((L, 2), np.float32)
rg = np.random.default_rng(943)


def white(t, low, high):
    z = signal.sosfilt(
        signal.butter(2, [low, high], btype="bandpass", output="sos", fs=R), rg.standard_normal(len(t))
    )
    return z / (z.std() + 1e-6)


def play(z, at, gain, pan=0):
    i = round(at * R)
    j = min(i + len(z), L)
    n = j - i
    if i < 0 or n <= 0:
        return
    mix[i:j, 0] += z[:n] * gain * np.sqrt(0.5 - pan * 0.48)
    mix[i:j, 1] += z[:n] * gain * np.sqrt(0.5 + pan * 0.48)


def tt(d):
    return np.arange(round(R * d)) / R


def swing(at, s=1, g=0.12, pan=0, light=1):
    span = 0.29 * s
    t = tt(span)
    u = t / span
    z = 0
    for k in range(5):
        freq = light * 380 * (1.73**k) / s
        z += (
            white(t, freq * 0.68, freq * 1.45)
            * np.exp(-(((u - 0.48 - 0.07 * k) / 0.17) ** 2))
            * (0.85**k)
        )
    z += (
        np.sin(2 * np.pi * light * (630 * t - 300 * t * u) / s)
        * np.exp(-(((u - 0.65) / 0.2) ** 2))
        * 0.16
    )
    play(z, at - span * 0.68, g, pan)


def hit(at, s=1, g=0.2, pan=0, metal=False):
    t = tt(1.25 * s)
    u = t / s
    f = rg.uniform(0.9, 1.08)
    z = np.zeros_like(t)
    if metal:
        for a, b, c in [
            (1234, 0.58, 0.15),
            (1742, 0.36, 0.24),
            (3381, 0.19, 0.42),
            (5474, 0.16, 0.25),
            (7243, 0.07, 0.1),
        ]:
            z += np.sin(2 * np.pi * a * f * u) * b * np.exp(-u / c)
        z += white(t, 1550, 8600) * np.exp(-u * 65)
    else:
        for a, b, c in [
            (95, 1.2, 0.096),
            (192, 0.64, 0.048),
            (357, 0.48, 0.105),
            (755, 0.28, 0.05),
            (1739, 0.3, 0.025),
        ]:
            z += np.sin(2 * np.pi * (a * f * u + 0.49 * (1 - np.exp(-u * 108)))) * b * np.exp(-u / c)
        z += white(t, 150, 780) * np.exp(-u * 31) + white(t, 2010, 11860) * np.exp(-u * 61) * 0.83
    z *= 1 - np.exp(-u * 1350)
    play(z, at, g, pan)
    play(z, at + 0.089, g * 0.14, -pan - 0.14)
    play(z, at + 0.168, g * 0.068, -pan + 0.16)


def step(at, g=0.06, p=0):
    t = tt(0.28)
    z = (white(t, 80, 360) + 0.45 * white(t, 900, 3300)) * np.exp(-t * 29)
    z += white(t, 2100, 5700) * 0.23 * np.exp(-(((t - 0.08) / 0.043) ** 2))
    play(z, at, g, p)


def leaves(at, g=0.034, p=0):
    t = tt(0.68)
    z = (white(t, 510, 1850) + 0.4 * white(t, 3800, 6450)) * np.exp(-(((t - 0.21) / 0.144) ** 2))
    play(z, at, g, p)


from pathlib import Path
import subprocess

target = Path(__file__).resolve().parents[1] / "assets/audio/lab.m4a"
step(0.1, 0.13)
step(0.55, 0.18)
swing(1.24, 1, 0.18)
swing(1.85, 1.25, 0.185, 0, 0.81)
swing(2.56, 1.34, 0.134, 0, 1.64)
hit(3.05, 1, 0.22)
hit(3.7, 1.27, 0.27)
hit(4.55, 0.97, 0.26, 0, True)
leaves(5.62, 0.14)
hit(6.55, 0.83, 0.097, 0, True)
hit(7.14, 0.67, 0.102, 0, True)
t = tt(11.7)
for p in [-0.9, 0.9]:
    play(
        (white(t, 85, 241) + white(t, 350, 750) * 0.33 + white(t, 1733, 4410) * 0.133)
        * (0.86 + 0.14 * np.cos(t * 2 * np.pi / 11.7)),
        8.1,
        0.047,
        p,
    )
for i in [1.3, 6.4, 9]:
    f = rg.uniform(1800, 2960)
    for j in range(3):
        z = tt(0.126)
        play(
            np.sin(2 * np.pi * (f * z + 2650 * z * z)) * np.sin(z * np.pi / 0.126) ** 2,
            8.1 + i + j * 0.148,
            0.027,
            0.55 if i < 4 else -0.5,
        )
subprocess.run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-f",
        "f32le",
        "-ac",
        "2",
        "-ar",
        str(R),
        "-i",
        "-",
        "-b:a",
        "112k",
        str(target),
    ],
    input=np.tanh(mix * 1.4).astype("float32").tobytes(),
    check=True,
)
subprocess.run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-i",
        str(target),
        "-c:a",
        "libopus",
        "-b:a",
        "96k",
        str(target.with_suffix(".ogg")),
    ],
    check=True,
)
