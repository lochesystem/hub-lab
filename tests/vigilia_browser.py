"""Run this module against a real Hub session, using simulated devices."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import os,threading,shutil
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/?experiment=vigilia&debug=1'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_PATH') or shutil.which('google-chrome'))
    errors=[]
    for w,h,touch,rival,hp in [(*size,'cervo',760) for size in [(960,540,False),(844,390,True),(390,844,True),(640,360,True)]]+[(844,390,True,'coelho',220),(960,540,False,'macaco',340)]:
        p=b.new_page(has_touch=touch,viewport={'width':w,'height':h})
        p.set_default_timeout(6000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
        if not touch:
            p.add_init_script("""window.pad={id:'GameSir virtual',connected:true,mapping:'standard',axes:[0,0,0,0],
                buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
            Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})""")
        p.goto(url+'&rival='+rival)
        ev=p.evaluate
        p.wait_for_function("window.lab?.page==='play' && lab.game.b.phase==='intro'")
        def wait(phase):
            p.wait_for_function("s=>lab.game.b.phase===s",arg=phase)
            p.wait_for_timeout(65)
        def tap(x,y):
            W,H=max(w,h),min(w,h)
            X,Y=W/2+(x-240)*H/270,y*H/270
            p.touchscreen.tap(*( (X,Y) if w>h else (w-Y,X) ))
            p.wait_for_timeout(84)
        def btn(n):
            ev('n=>pad.buttons[n].pressed=true',n)
            p.wait_for_timeout(61)
            ev('n=>pad.buttons[n].pressed=false',n)
            p.wait_for_timeout(58)
        p.wait_for_timeout(90)
        tap(430,18) if touch else btn(0)
        wait('menu')
        tap(395,51) if touch else btn(4)
        wait('rivals')
        tap(60,240) if touch else btn(1)
        wait('menu')
        assert ev('lab.game.b.rival.id')==rival
        if touch:
            tap(115,216);wait('target')
            assert ev('lab.game.b.move')==1
            tap(28,232)
            wait('menu')
            tap(35,216);wait('target')
            tap(121,126)
            assert ev('lab.game.b.target')==3
            tap(118,231)
        else:
            btn(15);assert ev('lab.game.b.move')==1
            btn(13);assert ev('lab.game.b.move')==3
            btn(12);btn(14);btn(0);wait('target')
            btn(1);wait('menu');btn(0);btn(15);btn(0)
        wait('attack')
        wait('enemy')
        assert ev('lab.game.b.life[3]')==hp-32
        p.wait_for_function('lab.game.b.t>lab.game.b.plan.beats[0]-100')
        tap(399,234) if touch else btn(5)
        p.wait_for_function("lab.game.b.stats.parry===1")
        wait('attack')
        assert ev('lab.game.b.counter')
        p.wait_for_function('lab.game.b.cutIndex===3')
        assert ev('lab.game.b.life[3]')==hp-78
        wait('menu')
        if touch:
            tap(393,19);wait('setup')
            tap(232,205);wait('enemy')
            tap(47,18);wait('menu')
            tap(457,15)
        else:
            btn(3);wait('setup');btn(1);wait('menu');btn(9)
        p.wait_for_function("lab.page==='pause'")
        p.get_by_text('Retornar ao Hub',exact=True).click()
        p.wait_for_function("lab.page==='home'")
        assert ev("!lab.game && !location.search")
        print('OK',rival,w,h,'touch' if touch else 'GameSir virtual')
        p.close()
    b.close()
    assert not errors,errors
server.shutdown()
