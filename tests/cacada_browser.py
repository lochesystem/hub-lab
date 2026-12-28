"""Chromium • controle virtual, toque, troca de módulo e retomada."""
import os, shutil, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/?experiment=cacada&debug=1'%server.server_port
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_PATH') or shutil.which('google-chrome'))
    errors=[]
    for touch in [False,True]:
        p=b.new_page(has_touch=touch,viewport={'width':900,'height':410})
        p.on('pageerror',lambda e:errors.append(str(e)))
        if not touch:
            p.add_init_script("""
            window.pad={id:'GameSir virtual',connected:true,mapping:'standard',axes:[0,0,0,0],
                buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
            Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
            """)
        p.goto(url)
        p.wait_for_function("window.lab?.page==='play'")
        if touch:
            p.locator('[data-a=dash]').tap()
        else:
            p.evaluate("pad.buttons[1].pressed=true")
        p.wait_for_function("lab.game.state.move?.key==='raio'")
        if not touch:
            p.evaluate("pad.buttons[1].pressed=false")
        p.wait_for_function('lab.game.state.move?.travel===82')
        if touch:
            p.locator('#pause').tap()
        else:
            p.evaluate("pad.buttons[9].pressed=true")
        p.wait_for_function("lab.page==='pause'")
        p.evaluate('if(window.pad)pad.buttons[9].pressed=false')
        p.get_by_role('button',name='Reiniciar').click()
        p.wait_for_function('lab.game.state.dash===0 && lab.page==="play"')
        if touch:
            p.locator("[data-a=guard]").tap()
        else:
            p.evaluate("pad.buttons[4].pressed=true")
        p.wait_for_function("lab.game.state.lock>0")
        if not touch: p.evaluate("pad.buttons[4].pressed=false")
        if touch:
            p.locator('[data-a=y]').tap()
        else:
            p.evaluate("pad.buttons[3].pressed=true")
        p.wait_for_function("lab.game.state.move?.key==='arco'")
        p.keyboard.press('Escape')
        p.get_by_role('button',name='Retornar ao Hub').click()
        p.wait_for_function("lab.page==='home' && lab.game===null")
        p.close()
    assert not errors,errors
    b.close()
server.shutdown()
print('OK • Caçada • GameSir virtual, toque, pausa, reinício e saída')
