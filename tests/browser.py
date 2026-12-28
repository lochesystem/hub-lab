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

reports = Path('reports')
reports.mkdir(exist_ok=True)
errors = []
server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = os.getenv('LAB_URL', f'http://127.0.0.1:{server.server_port}/')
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
    p = browser.new_page(viewport={'width': 844 if mobile else 1280,
                                   'height': 390 if mobile else 720},
                         has_touch=mobile, is_mobile=mobile)
    p.set_default_timeout(8500)
    p.on('pageerror', lambda e: errors.append(e.stack))
    p.on('response', lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    p.add_init_script(pad)
    return p

def wait(page):
    p.wait_for_function("s=>window.lab?.page===s",arg=page)

def btn(name):
    return p.get_by_role('button').filter(has_text=name).first

def shot(name):
    page_fonts=p.evaluate('document.fonts.ready.then(()=>Array.from(document.fonts).map(f=>f.status))')
    assert 'error' not in page_fonts,page_fonts
    p.screenshot(path=reports/(name+'.png'))

def push(i):
    p.evaluate('i=>setPad([i])',i)
    p.wait_for_function('i=>lab.input.raw.has(i)',arg=i)
    p.evaluate('setPad()')
    p.wait_for_function('!lab.input.raw.size')

with sync_playwright() as pw:
    chrome = os.getenv('CHROME_PATH') or shutil.which('google-chrome')
    browser = pw.chromium.launch(executable_path=chrome)
    p = setup(browser)
    try:
        p.goto(url+'?intro=0&debug=1')
        wait('home')
        shot('hub')
        p.keyboard.press('Enter')
        wait('experiments')
        shot('catalogo')
        p.keyboard.press('Enter')
        wait('play')
        p.keyboard.down('d')
        p.wait_for_function('lab.game.world.p.x>105')
        p.keyboard.up('d')
        p.keyboard.press('Space')
        p.wait_for_function('lab.game.world.p.y<460')
        p.keyboard.press('Tab')
        wait('combos')
        shot('combos')
        p.keyboard.press('Enter')
        wait('play')
        for _ in range(3):
            p.keyboard.press('j')
        p.wait_for_function("lab.game.world.stats.XXX===1")
        assert p.evaluate('lab.game.world.hits')==3
        shot('debug')
        p.keyboard.press('F2')
        wait('lab')
        btn('Física e combate').click()
        wait('physics')
        p.keyboard.press('ArrowRight')
        p.wait_for_function("lab.game.opt.run===190")
        btn('Salvar ajustes').click()
        p.keyboard.press('Escape')
        wait('lab')
        p.keyboard.press('Escape')
        wait('pause')
        btn('Retornar ao Hub').click()
        wait('home')
        assert p.evaluate('lab.game===null')
        p.evaluate('window.connected=true')
        push(0)
        wait('experiments')
        push(0)
        wait('play')
        assert p.evaluate('lab.game.opt.run')==190
        p.evaluate('setPad([],[.11,0,0,0])')
        p.wait_for_function('lab.input.axis===0')
        p.evaluate('setPad([],[.93,0,0,0])')
        p.wait_for_function('lab.game.world.p.x>90')
        push(9)
        wait('pause')
        push(13)
        push(0)
        wait('combos')
        push(13)
        push(0)
        wait('play')
        for i in [2,2,3]:
            push(i)
        p.wait_for_function("lab.game.world.stats.XXY===1")
        assert p.evaluate('lab.game.world.hits')==3
        p.evaluate("window.connected=false; window.dispatchEvent(new Event('gamepaddisconnected'))")
        wait('pause')
        print('OK • teclado, dois combos, armazenamento, analógico e desconexão')
        p.close()
        p = setup(browser,True)
        p.goto(url+'?experiment=junco&debug=1')
        wait('play')
        p.locator('#stick').wait_for(state='visible')
        shot('toque')
        p.locator('[data-a="jump"]').tap()
        p.wait_for_function('lab.game.world.stats.jump===1')
        p.set_viewport_size({'width':390,'height':844})
        p.wait_for_function("getComputedStyle(document.getElementById('stage')).transform!=='none'")
        p.locator('#pause').tap()
        wait('pause')
        shot('vertical')
        btn('Continuar').tap()
        wait('play')
        p.evaluate('window.connected=true')
        push(5)
        assert not p.locator('#stick').is_visible()
        print('OK • toque, rotação e alternância para controle')
        assert not errors, errors
    finally:
        if not p.is_closed():
            shot('ultimo')
        print('Erros',errors)
        if not p.is_closed(): print(p.evaluate("[lab?.page,lab?.selected,lab?.input.device,lab?.game?.world.stats,lab?.game?.opt.run]"))
        browser.close()
        server.shutdown()
