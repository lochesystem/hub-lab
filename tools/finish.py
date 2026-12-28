"""Mix the recorded sound events and render bookmarked MP4 files at 60 Hz.

Use from the root with an optional directory containing screen.mp4 and take.json.
The five-second Twin Tails ident is the same file played by the web build.
"""

from pathlib import Path
import json, subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

R = 48000
out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("reports/capture")
video = out / "screen.mp4"
intro = Path("assets/branding/twin-tails.mp4")
take = json.loads((out / "take.json").read_text())
N = take["frames"] * (R // 60)
data = """import {clips} from './core/audio.js'; import {config} from './core/storage.js';
console.log(JSON.stringify({clips,config}))"""
settings = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", data]))
clips, levels = settings["clips"], settings["config"]


def load(path):
    pcm = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-ac", "2", "-ar", str(R), "-f", "f32le", "-"]
    )
    return np.frombuffer(pcm, "<f4").reshape((-1, 2))


def fade_edges(a, seconds):
    n = int(seconds * R)
    envelope = np.linspace(0, 1, n)[:, None]
    a[:n] *= envelope
    a[-n:] *= envelope[::-1]
    return a


foley = load("assets/audio/lab.m4a")
music = load("assets/audio/treino.m4a")
bed = foley[round(8.22 * R) : round(19.70 * R)].copy()
fade_edges(bed, 0.015)
ambient = np.resize(bed, (N, 2)) * levels["ambient"]
duck = np.ones(N, np.float32)
fx = np.zeros((N, 2), np.float32)
events = take["events"]
for i, (frame, kind, *args) in enumerate(events):
    start = frame * (R // 60)
    if kind == "duck":
        duck[start:] = 0.35 if args[0] else 1
    if kind != "play" or start >= N:
        continue
    key = args[0]
    vol = args[1] if len(args) > 1 else 1
    speed = args[2] if len(args) > 2 else 1
    offset, duration = clips[key]
    first = round(offset * R)
    limit = next((ev[0] * (R // 60) for ev in events[i + 1 :] if ev[1] == "stop"), N)
    n = min(limit - start, N - start, round(duration * R / speed))
    if n < 1:
        continue
    ts = first + np.arange(n) * speed
    idx = ts.astype(np.int64)
    frac = (ts - idx)[:, None]
    samples = foley[idx] * (1 - frac) + foley[idx + 1] * frac
    if n >= 600:
        fade_edges(samples, 0.004)
    fx[start : start + n] += samples * (vol * levels["fx"])
pole = np.exp(-1 / (R * 0.04))
duck = signal.lfilter([1 - pole], [1, -pole], duck, zi=[pole])[0]
score = np.resize(music, (N, 2)) * levels["music"] * duck[:, None]
mix = ambient + score + fx
fade_edges(mix, 0.66)
ident = load(intro)[: R * 5].copy()
fade_edges(ident, 0.02)


def master(x, target):
    rms = np.sqrt(np.mean(x**2))
    gain = 10 ** (target / 20) / max(0.001, rms)
    return 0.91 * np.tanh(x * gain / 0.91)


track = np.concatenate([master(ident, -21.5), master(mix, -21)])
print(
    "frames",
    take["frames"],
    "events",
    len(events),
    "seconds",
    len(track) / R,
    "peak",
    np.max(np.abs(track)),
)
wavfile.write(out / "mix.wav", R, track.astype(np.float32))
marks = [("Twin Tails", 0)] + [
    (name, round(5000 + f * 1000 / 60)) for name, f in take["markers"].items()
]
end = round(len(track) * 1000 / R)
meta = ";FFMETADATA1\ntitle=Hub Lab • Junco — Duas Lâminas\nartist=Twin Tails\n"
for (name, start), (_, stop) in zip(marks, marks[1:] + [("", end)]):
    meta += f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={start}\nEND={stop}\ntitle={name}\n"
(out / "chapters.txt").write_text(meta, encoding="utf8")
if not video.exists():
    sys.exit(0)
for h in (1080, 720):
    dest = out / f"Hub-Lab-Junco-{h}p60.mp4"
    graph = f"[0:v]fps=60,setsar=1,setpts=PTS-STARTPTS[intro];[1:v]setsar=1,setpts=PTS-STARTPTS[game];[intro][game]concat=n=2:v=1:a=0,fps=60,scale={h*16//9}:{h}:flags=lanczos,fade=t=out:st={end/1000-.52}:d=0.52,format=yuv420p[v]"
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-threads",
            "2",
            "-i",
            str(intro),
            "-threads",
            "2",
            "-i",
            str(video),
            "-i",
            str(out / "mix.wav"),
            "-i",
            str(out / "chapters.txt"),
            "-filter_complex_threads",
            "2",
            "-filter_complex",
            graph,
            "-map",
            "[v]",
            "-map",
            "2:a",
            "-map_metadata",
            "3",
            "-map_chapters",
            "3",
            "-c:v",
            "libx264",
            "-threads",
            "3",
            "-tune",
            "animation",
            "-preset",
            "fast",
            "-crf",
            "16" if h == 1080 else "19",
            "-pix_fmt",
            "yuv420p",
            "-g",
            "120",
            "-c:a",
            "aac",
            "-b:a",
            "288k",
            "-af",
            "volume=-1dB",
            "-movflags",
            "+faststart",
            str(dest),
        ],
        check=True,
    )
    print(dest, dest.stat().st_size, flush=True)
