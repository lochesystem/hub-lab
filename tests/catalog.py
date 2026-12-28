"""An ephemeral second module exercises catalog navigation, errors and teardown."""

from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, shutil, threading

extra = """
catalog.splice(1,0,{
 id:'sample',
 manifest:new URL('../sample.json',import.meta.url),
 import:()=>import('../sample.js')
});
"""
sample = """
export const controlHelp='Mover com o direcional.';
export function cover(canvas){
 const g=canvas.getContext('2d');g.fillStyle='green';g.fillRect(0,0,25,25)
}
export async function load({signal}){
 if(window.delay)await new Promise(resolve=>window.release=resolve);
 return {signal}
}
export function create({signal,canvas},assets){
 if(signal!==assets.signal)throw Error('Signal mismatch');
 window.addEventListener('ping',()=>window.observed++,{signal});
 return {
  resize(){},reset(){},render(){},destroy(){window.closedCount++},
  update(){ if(window.breakTest)throw Error('test fault') }
 };
}
"""
meta = dict(
    id="sample",
    code="TEST",
    version="1.0.0",
    name="Exemplo",
    subtitle="Teste",
    status="Ativo",
    genre="Diversos",
    tech="Canvas",
    inputs=["Controle"],
    description="Exemplo temporário.",
)


class Server(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


http = ThreadingHTTPServer(("127.0.0.1", 0), Server)
threading.Thread(target=http.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH") or shutil.which("google-chrome"))
    p = b.new_page(viewport=dict(width=1120, height=630))
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(7000)
    p.route(
        "**/hub/catalog.js",
        lambda r: r.fulfill(
            body=Path("hub/catalog.js").read_text() + extra, content_type="text/javascript"
        ),
    )
    p.route("**/sample.json", lambda r: r.fulfill(json=meta))
    p.route("**/sample.js", lambda r: r.fulfill(body=sample, content_type="text/javascript"))
    p.goto(f"http://127.0.0.1:{http.server_port}/?intro=0&debug=1")

    def wait(name):
        p.wait_for_function("v=>window.lab?.page===v", arg=name)

    def button(name):
        p.get_by_role("button").filter(has_text=name).first.click()

    wait("home")
    p.evaluate("window.delay=true;window.observed=0;window.closedCount=0")
    button("Experimentos")
    wait("experiments")
    p.keyboard.press("ArrowRight")
    wait("loading")
    p.wait_for_function("typeof window.release==='function'")
    p.keyboard.press("Escape")
    wait("home")
    p.evaluate("window.delay=false;release()")
    button("Experimentos")
    wait("experiments")
    button("Trocar experimento")
    wait("experiments")
    assert p.locator("h2").inner_text() == "Exemplo"
    button("Ver controles")
    wait("controls")
    assert "direcional" in p.locator(".sheet").inner_text()
    p.keyboard.press("Escape")
    wait("experiments")
    button("Iniciar experimento")
    wait("play")
    assert p.url.endswith("?experiment=sample&debug=1")
    p.evaluate("window.dispatchEvent(new Event('ping'));window.breakTest=true")
    wait("error")
    assert p.evaluate("window.closedCount") == 1
    p.evaluate("window.dispatchEvent(new Event('ping'));window.breakTest=false")
    assert p.evaluate("window.observed") == 1
    button("Tentar novamente")
    wait("experiments")
    button("Iniciar experimento")
    wait("play")
    p.keyboard.press("Escape")
    wait("pause")
    button("Retornar ao Hub")
    wait("home")
    assert p.evaluate("window.closedCount") == 2
    assert p.evaluate("lab.game===null")
    button("Experimentos")
    wait("experiments")
    assert p.locator("h2").inner_text() == "Junco"
    assert not errors, errors
    print("OK • dois módulos, cancelamento, falha controlada, nova sessão e descarte")
    b.close()
http.shutdown()
