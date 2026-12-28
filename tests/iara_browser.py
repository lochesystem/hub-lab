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
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("google-chrome"))
    try:
        for scheme, a, b, x, y, lb, rb, start in [
            ("xbox",0,1,2,3,4,5,9), ("switch",1,0,3,2,4,5,9), ("android",0,1,3,4,6,7,11)
        ]:
            p=setup(browser)
            p.add_init_script(f"localStorage.setItem('tt.hub.1.settings',JSON.stringify({{scheme:'{scheme}',intro:false}}))")
            p.goto(url+"?intro=0&debug=1")
            wait("home")
            p.evaluate("connected=true")
            push(a)
            wait("experiments")
            push(15)
            p.wait_for_function("lab.page==='experiments' && document.querySelector('h2')?.innerText==='Iara'")
            push(a)
            wait("play")
            p.evaluate("n=>setPad([n],[.9,0,0,0])",lb)
            p.wait_for_function("lab.game.player.action==='Andar'")
            p.evaluate("setPad([],[.9,0,0,0])")
            p.wait_for_function("lab.game.player.action==='Correr'")
            p.evaluate("setPad()")
            push(rb)
            p.wait_for_function("lab.game.player.x===86")
            push(a)
            p.wait_for_function("lab.game.player.phase==='air' && lab.game.player.timer>.14")
            push(a)
            p.wait_for_function("lab.game.player.action==='Duplo'")
            p.wait_for_function("lab.game.player.phase==='ground'")
            push(b)
            p.wait_for_function("lab.game.player.action==='Mortal'")
            push(x)
            p.wait_for_function("!lab.game.debug")
            push(y)
            p.wait_for_function("lab.game.wet")
            push(start)
            wait("pause")
            btn("Retornar ao Hub").click()
            wait("home")
            assert p.evaluate("lab.game===null && !document.querySelector('#hud').children.length")
            p.close()
            print("OK • Iara • controle virtual",scheme)
        p=setup(browser,True)
        p.goto(url+"?experiment=iara&debug=1")
        wait("play")
        p.locator('[data-a="dash"]').tap()
        p.wait_for_function("lab.game.player.action==='Mortal'")
        p.locator('#pause').tap()
        wait('pause')
        btn('Reiniciar').tap()
        wait('play')
        p.locator('[data-a="jump"]').tap()
        p.wait_for_function("lab.game.player.phase==='air'")
        p.goto(url+'experiments/iara/visor.html')
        p.locator('#tabs button').nth(3).click()
        p.locator('#num button').nth(15).click()
        p.locator('#pin').click()
        p.wait_for_function("document.querySelector('#stat').textContent.includes('200°')")
        p.locator("#before").click()
        p.wait_for_function("document.querySelector('#stat').textContent.includes('Antes')")
        for i,n in enumerate([16,24,32,32,16,16]):
            p.locator('#tabs button').nth(i).click()
            assert p.locator('#num button').count()==n
        assert not errors,errors
        print('OK • toque e visor')
    finally:
        browser.close()
        server.shutdown()
