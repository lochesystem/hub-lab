"""Teste ponta a ponta. Usa Chrome instalado ou o Chromium do Playwright."""

import os
import shutil
import threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


reports = Path("reports")
reports.mkdir(exist_ok=True)
errors = []
server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = os.getenv("LAB_URL", f"http://127.0.0.1:{server.server_port}/")
pad = """
const pad = { id: 'GameSir virtual', connected: true, mapping: 'standard',
    axes: [0,0,0,0], buttons: Array.from({length:17},()=>({pressed:false,value:0})) };
window.setPad = (buttons=[], axes=[0,0,0,0]) => {
    pad.buttons.forEach((b,i)=>{ b.pressed=buttons.includes(i); b.value=+b.pressed });
    pad.axes=axes;
};
window.connected=false;
Object.defineProperty(navigator,'getGamepads',{value:()=>window.connected?[pad]:[]});
"""


def setup(browser, mobile=False):
    p = browser.new_page(
        viewport={"width": 844 if mobile else 1280, "height": 390 if mobile else 720},
        has_touch=mobile,
        is_mobile=mobile,
    )
    p.set_default_timeout(8500)
    p.on("pageerror", lambda e: errors.append(e.stack))
    p.on("response", lambda r: errors.append(str(r.status) + " " + r.url) if r.status >= 400 else None)
    p.add_init_script(pad)
    return p


def wait(page):
    p.wait_for_function("s=>window.lab?.page===s", arg=page)


def btn(name):
    return p.get_by_role("button").filter(has_text=name).first


def shot(name):
    page_fonts = p.evaluate(
        "document.fonts.ready.then(()=>Array.from(document.fonts).map(f=>f.status))"
    )
    assert "error" not in page_fonts, page_fonts
    p.screenshot(path=reports / (name + ".png"))


def push(i):
    p.evaluate("i=>setPad([i])", i)
    p.wait_for_function("i=>lab.input.raw.has(i)", arg=i)
    p.evaluate("setPad()")
    p.wait_for_function("!lab.input.raw.size")


with sync_playwright() as pw:
    chrome = os.getenv("CHROME_PATH") or shutil.which("google-chrome")
    browser = pw.chromium.launch(executable_path=chrome)
    p = setup(browser)
    try:
        p.goto(url + "?debug=1")
        wait("intro")
        p.wait_for_function("document.querySelector('video').currentTime>0")
        p.locator("#introSound").click()
        assert not p.locator("video").evaluate("v=>v.muted")
        p.keyboard.press("Enter")
        wait("home")
        p.wait_for_function("lab.audio.ready")
        p.wait_for_function("lab.audio.context.state==='running'")
        p.wait_for_timeout(300)
        shot("hub")
        p.keyboard.press("Enter")
        wait("experiments")
        shot("catalogo")
        p.keyboard.press("Enter")
        wait("play")
        p.keyboard.down("d")
        p.wait_for_function("lab.game.world.p.x>105")
        p.keyboard.up("d")
        p.keyboard.press("Space")
        p.wait_for_function("lab.game.world.p.y<460")
        p.keyboard.press("Tab")
        wait("combos")
        shot("combos")
        p.keyboard.press("Enter")
        wait("play")
        for _ in range(3):
            p.keyboard.press("j")
        p.wait_for_function("lab.game.world.stats.XXX===1")
        assert p.evaluate("lab.game.world.hits") == 3
        shot("debug")
        p.keyboard.press("F2")
        wait("lab")
        btn("Física e combate").click()
        wait("physics")
        p.keyboard.press("ArrowRight")
        p.wait_for_function("lab.game.opt.run===190")
        btn("Salvar ajustes").click()
        p.keyboard.press("Escape")
        wait("lab")
        p.keyboard.press("Escape")
        wait("pause")
        btn("Retornar ao Hub").click()
        wait("home")
        assert p.evaluate("lab.game===null")
        p.evaluate("window.connected=true")
        push(0)
        wait("experiments")
        push(0)
        wait("play")
        assert p.evaluate("lab.game.opt.run") == 190
        p.evaluate("setPad([],[.11,0,0,0])")
        p.wait_for_function("lab.input.axis===0")
        p.evaluate("setPad([],[.93,0,0,0])")
        p.wait_for_function("lab.game.world.p.x>90")
        push(9)
        wait("pause")
        push(13)
        push(0)
        wait("combos")
        push(13)
        push(0)
        wait("play")
        for i in [2, 2, 3]:
            push(i)
        p.wait_for_function("lab.game.world.stats.XXY===1")
        assert p.evaluate("lab.game.world.hits") == 3
        p.evaluate("window.connected=false; window.dispatchEvent(new Event('gamepaddisconnected'))")
        wait("pause")
        print("OK • teclado, dois combos, armazenamento, analógico e desconexão")
        btn("Escolher trecho").click()
        wait("routes")
        btn("Defesa e parry").click()
        wait("play")
        assert p.evaluate("lab.game.world.p.x") == 1926
        p.keyboard.press("F2")
        wait("lab")
        btn("Congelar tempo").click()
        p.keyboard.press("Escape")
        wait("pause")
        p.keyboard.press("Escape")
        wait("play")
        now = p.evaluate("lab.game.world.time")
        p.keyboard.press("Period")
        p.wait_for_function("t=>lab.game.world.time>t", arg=now)
        assert abs(p.evaluate("lab.game.world.time") - now - 1 / 60) < 1e-6
        p.keyboard.press("Space")
        p.wait_for_function("!lab.game.opt.freeze")
        p.keyboard.press("Escape")
        wait("pause")
        btn("Retornar ao Hub").click()
        wait("home")
        btn("Controles").click()
        btn("Configurar GameSir").click()
        wait("mapping")
        p.evaluate("window.connected=true")
        p.wait_for_function("!!lab.input.pad")
        btn("Saltar").click()
        push(6)
        assert p.evaluate("lab.input.binding('jump')") == 6
        btn("Restaurar padrão").click()
        assert p.evaluate("lab.input.binding('jump')") == 0
        btn("Perfil").hover()
        p.wait_for_function("lab.selected===0")
        p.keyboard.press("ArrowRight")
        p.wait_for_function("lab.input.binding('jump')===1")
        p.keyboard.press("ArrowRight")
        p.wait_for_function("lab.input.binding('guard')===6")
        btn("Restaurar padrão").click()
        print("OK • perfis, remapeamento, som, avanço de quadro e viagem")
        p.close()
        p = setup(browser, True)
        p.goto(url + "?experiment=junco&debug=1")
        wait("play")
        p.locator("#stick").wait_for(state="visible")
        shot("toque")
        # Keep the left thumb pressed as the second thumb jumps.
        cdp = p.context.new_cdp_session(p)

        def touch_combo(rotated=False):
            def point(selector, index, offset=0):
                box = p.locator(selector).bounding_box()
                return dict(
                    id=index,
                    x=box["x"] + box["width"] * (0.5 if rotated else 0.5 + offset),
                    y=box["y"] + box["height"] * (0.5 + offset if rotated else 0.5),
                )

            pad = point("#stick", 1, 0.31)
            jump = point('[data-a="jump"]', 2)
            x = p.evaluate("lab.game.world.p.x")
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [pad]})
            p.wait_for_function("lab.input.axis>.70")
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [pad, jump]})
            p.wait_for_function("start=>lab.game.world.p.x>start+4 && lab.game.world.p.vy<0", arg=x)
            assert p.evaluate("lab.input.touch.size===2")
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            p.wait_for_function("lab.input.touch.size===0 && lab.input.axis===0")
            p.wait_for_function("!!lab.game.world.p.ground")

        touch_combo()
        assert p.evaluate("lab.game.world.stats.jump===1")
        p.set_viewport_size({"width": 390, "height": 844})
        p.wait_for_function("getComputedStyle(document.getElementById('stage')).transform!=='none'")
        touch_combo(True)
        assert p.evaluate("lab.game.world.stats.jump===2")
        p.locator("#pause").tap()
        wait("pause")
        shot("vertical")
        btn("Lista de combos").tap()
        wait("combos")
        btn("Tesoura").tap()
        wait("play")
        for _ in range(3):
            p.locator('[data-a="x"]').tap()
        p.wait_for_function("lab.game.world.stats.trained===1")
        p.locator("#retry").tap()
        p.wait_for_function("lab.game.world.targets.at(-1).hp===100")
        p.locator("#endTraining").tap()
        assert p.evaluate("lab.game.world.practice===null")
        p.evaluate("window.connected=true")
        push(5)
        assert not p.locator("#stick").is_visible()
        print("OK • toque, rotação e alternância para controle")
        assert not errors, errors
        # Os índices abaixo são independentes do mapeamento do jogo.
        profiles = [
            ("xbox", 0, 2, 3, 9),
            ("switch", 1, 3, 2, 9),
            ("android", 0, 3, 4, 11),
        ]
        for cycle in range(int(os.getenv("PAD_CYCLES", "0"))):
            for mobile in (False, True):
                for scheme, confirm, light, heavy, start in profiles:
                    p.close()
                    p = setup(browser, mobile)
                    p.add_init_script(
                        f"localStorage.setItem('tt.hub.1.settings',JSON.stringify({{scheme:'{scheme}',intro:false}}))"
                    )
                    p.goto(url + "?intro=0&debug=1")
                    wait("home")
                    p.evaluate("window.connected=true")
                    push(confirm)
                    wait("experiments")
                    push(confirm)
                    wait("play")
                    for i, seq in enumerate(("XXX", "XXY", "XYX", "XYY", "YXX", "YYY")):
                        push(start)
                        wait("pause")
                        push(13)
                        push(confirm)
                        wait("combos")
                        if i:
                            push(13)
                        push(confirm)
                        wait("play")
                        assert p.evaluate("lab.game.world.practice") == i
                        for key in seq:
                            push(light if key == "X" else heavy)
                            p.wait_for_timeout(26 + cycle % 5 * 29)
                        p.wait_for_function(
                            "n=>lab.game.world.stats.trained===n", arg=i + 1, timeout=3500
                        )
                        assert p.evaluate("seq=>lab.game.world.stats[seq]", seq) == 1
                    assert p.evaluate("lab.game.world.hits") == 18
                    assert not errors, errors
                    print("OK • seis combos", cycle + 1, scheme, "celular" if mobile else "desktop")
    finally:
        if not p.is_closed():
            shot("ultimo")
        print("Erros", errors)
        if not p.is_closed():
            print(
                p.evaluate(
                    "[lab?.page,lab?.selected,lab?.input.device,lab?.game?.world.stats,lab?.game?.opt.run]"
                )
            )
        browser.close()
        server.shutdown()
