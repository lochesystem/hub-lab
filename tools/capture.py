"""Capture the actual Hub and Junco. No position edits, scripted hits or animation swaps.
Run at repository root. Use --check to take reference frames without encoding video.
"""

from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import base64, json, os, re, shutil, subprocess, sys, threading, time
from playwright.sync_api import sync_playwright

out = Path("reports/capture")
out.mkdir(parents=True, exist_ok=True)
fps = 60
check = "--check" in sys.argv
published = "--pages" in sys.argv


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


if not published:
    server = ThreadingHTTPServer(("127.0.0.1", 0), Quiet)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    origin = f"http://127.0.0.1:{server.server_port}/"
else:
    origin = "https://lochesystem.github.io/hub-lab/"
    from urllib.request import urlopen
    from urllib.error import URLError

    # Publication may start in parallel with this workflow. Only film the new code.
    deadline = time.monotonic() + 720
    sources = [
        Path("index.html"),
        *Path("hub").glob("*.js"),
        Path("hub/lab.css"),
        *Path("core").glob("*.js"),
        *Path("experiments/junco").glob("*.js"),
    ]
    revision = os.environ.get("GITHUB_SHA", "local")
    for path in sources:
        while True:
            try:
                with urlopen(origin + path.as_posix() + "?v=" + revision, timeout=18) as response:
                    if response.read() == path.read_bytes():
                        break
            except URLError as err:
                print(type(err).__name__, flush=True)
            if time.monotonic() > deadline:
                raise RuntimeError("Revisão ainda não publicada em " + str(path))
            print("Aguardando a publicação de", path, flush=True)
            time.sleep(18)
    print("Versão pública conferida", revision, len(sources), "arquivos")

# Only control the input stream and presentation clock. The app updates at 120 Hz.
clock = """()=>{
 let frames=[],current=0,uid=0,waiting=new WeakMap();
 const old=performance.now.bind(performance);
 window.requestAnimationFrame=cb=>{frames.push([++uid,cb]);return uid};
 window.cancelAnimationFrame=id=>{frames=frames.filter(f=>f[0]!==id)};
 window.events=[];
 window.advance=frame=>{
  current=frame;
  let queue=frames;frames=[];
  for(const [,cb] of queue)cb(performance.now());
  for(const a of document.getAnimations()){
   if(!waiting.has(a)){waiting.set(a,current);a.pause()}
   a.currentTime=(current-waiting.get(a))*1000/60;
  }
 };
 Object.defineProperty(performance,'now',{value:()=>1000+current*1000/60});
 window.observe=async()=>{
  const {audio}=await import(new URL('./core/audio.js',location.href));
  for(const key of ['play','duck','stop']){
   const original=audio[key];
   audio[key]=function(...args){events.push([current,key,...args]);return original.apply(this,args)}
  }
 };
}"""
sequence = re.search(r"demonstration\s*=\s*['\"]([^'\"]+)", Path("tests/route.js").read_text())[1]
keyboard = dict(j="Space", l="a", r="d", d="l", g="Shift", s="s", x="j", y="k", q="q")
markers = {}
frame = 0
previous = ""
errors = []
tic = time.monotonic()


def marker(name):
    markers[name] = frame
    print(name, frame, round(time.monotonic() - tic, 1), "s", flush=True)


def render(n=1, keys=""):
    global frame, previous
    for k in previous:
        if k not in keys:
            p.keyboard.up(keyboard[k])
    for k in keys:
        if k not in previous:
            p.keyboard.down(keyboard[k])
    previous = keys
    for _ in range(n):
        p.evaluate("i=>advance(i)", frame)
        if not check or frame % 45 == 0 or frame in (760, 1023, 1220, 1340, 1490, 1590, 1910):
            data = base64.b64decode(
                cdp.send(
                    "Page.captureScreenshot",
                    {"format": "png", "optimizeForSpeed": True, "fromSurface": True},
                )["data"]
            )
            if frame % 45 == 0 or check:
                (out / f"frame-{frame:04}.png").write_bytes(data)
            if not check:
                proc.stdin.write(data)
        frame += 1
        if errors:
            raise RuntimeError(errors)
        if frame % 300 == 0:
            print("frame", frame, round(time.monotonic() - tic, 1), flush=True)


def press(k, n=1):
    p.keyboard.press(k)
    render(n)


def item(title, n=1):
    p.get_by_role("button").filter(has_text=title).first.evaluate("el=>el.click()")
    render(n)


def verify(text):
    assert text in p.locator("body").inner_text(), (text, p.locator("body").inner_text())


with sync_playwright() as driver:
    chrome = os.getenv("CHROME_PATH") or shutil.which("google-chrome")
    b = driver.chromium.launch(executable_path=chrome)
    p = b.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
    cdp = p.context.new_cdp_session(p)
    p.on("pageerror", lambda e: errors.append(e.stack))
    p.on("response", lambda r: errors.append([r.status, r.url]) if r.status >= 400 else None)
    p.set_default_timeout(12000)
    p.add_init_script("(" + clock + ")()")
    if published:
        # Attach only a cache-busting query. Each response still comes from Pages.
        def fresh(route):
            url = route.request.url
            if url.startswith(origin) and "?" not in url:
                route.continue_(url=url + "?v=" + revision)
            else:
                route.continue_()

        p.route("**/*", fresh)
    p.goto(origin + "?intro=0", wait_until="networkidle", timeout=45000)
    p.wait_for_function("document.querySelector('.home')", polling=50)
    p.evaluate("document.fonts.ready")
    p.evaluate("observe()")
    p.wait_for_function("document.querySelector('#crt')!==null", polling=50)
    if not check:
        ffmpeg = shutil.which("ffmpeg")
        if not ffmpeg:
            import imageio_ffmpeg

            ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
        proc = subprocess.Popen(
            [
                ffmpeg,
                "-v",
                "error",
                "-y",
                "-f",
                "image2pipe",
                "-framerate",
                "60",
                "-c:v",
                "png",
                "-i",
                "-",
                "-c:v",
                "libx264",
                "-threads",
                "3",
                "-preset",
                "veryfast",
                "-crf",
                "15",
                "-pix_fmt",
                "yuv420p",
                "-movflags",
                "+faststart",
                str(out / "screen.mp4"),
            ],
            stdin=subprocess.PIPE,
        )
    try:
        marker("Hub Lab")
        render(156)
        marker("Experimentos")
        press("Enter")
        p.wait_for_function("document.querySelector('#preview')", polling=50)
        render(179)
        verify("Junco")
        marker("Travessia")
        p.keyboard.press("Enter")
        for block in sequence.split():
            n, key = re.fullmatch(r"(\d+)(\w*)", block).groups()
            render(int(n), key)
        verify("Pátio de treino")
        marker("Sessão de treino")
        press("Escape", 92)
        verify("Acertos")
        print("Resultado", p.locator(".sheet").inner_text().replace("\n", " "), flush=True)
        assert p.locator(".controlLine b").first.inner_text() == "19"
        assert p.locator(".controlLine b").last.inner_text() == "1"
        press("ArrowDown", 31)
        press("Enter", 112)
        marker("Lista de combos")
        for i in range(4):
            press("ArrowDown", 43 if i < 3 else 152)
        verify("Fio de retorno")
        marker("Treino guiado")
        press("Enter", 95)
        render(3, "y")
        render(12)
        render(3, "x")
        render(9)
        render(2, "x")
        render(111)
        marker("Laboratório")
        press("F2", 91)
        verify("Laboratório")
        press("ArrowDown", 23)
        press("ArrowLeft", 16)
        press("ArrowLeft", 29)
        for i in range(5):
            press("ArrowDown", 10)
            press("ArrowRight", 14)
        render(55)
        press("Escape", 28)
        press("Escape", 10)
        marker("Inspeção a 50%")
        press("r", 70)
        render(4, "y")
        render(29)
        render(4, "x")
        render(18)
        render(4, "x")
        render(136)
        press("F2", 32)
        item("Restaurar padrões", 38)
        press("Escape", 24)
        marker("Campo livre")
        item("Sair do treino guiado", 45)
        render(1, "x")
        render(10)
        render(1, "y")
        render(10)
        render(1, "y")
        render(54)
        render(1, "x")
        render(10)
        render(1, "x")
        render(10)
        render(1, "y")
        render(60)
        render(20, "r")
        render(14, "rj")
        render(12, "rd")
        render(42, "l")
        press("Escape", 47)
        marker("Retorno ao Hub")
        item("Retornar ao Hub", 35)
        press("ArrowDown", 16)
        press("ArrowDown", 16)
        press("Enter", 84)
        verify("Configurar GameSir")
        press("Escape", 14)
        press("ArrowUp", 10)
        press("ArrowUp", 1)
        render(max(90, 4206 - frame))
        verify("Experimentos")
        print("Total", frame, frame / fps, flush=True)
        (out / "take.json").write_text(
            json.dumps(
                dict(
                    frames=frame,
                    markers=markers,
                    events=p.evaluate("events"),
                    origin=origin,
                    revision=os.environ.get("GITHUB_SHA", "local"),
                ),
                ensure_ascii=False,
            )
        )
    finally:
        if not check:
            proc.stdin.close()
            assert proc.wait() == 0
        b.close()
if not published:
    server.shutdown()
