"""Exercita a aplicação em tempo real. SOAK_SECONDS define a duração."""

import os
import shutil
import time
import threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


duration = int(os.getenv("SOAK_SECONDS", "180"))
server = ThreadingHTTPServer(("127.0.0.1", 0), Quiet)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/?intro=0&debug=1"
errors = []
with sync_playwright() as driver:
    b = driver.chromium.launch(
        executable_path=os.getenv("CHROME_PATH") or shutil.which("google-chrome")
    )
    page = b.new_page(viewport={"width": 960, "height": 540})
    page.set_default_timeout(6000)
    page.on("pageerror", lambda exc: errors.append(exc.stack))
    page.on("response", lambda r: errors.append([r.status, r.url]) if r.status >= 400 else None)
    page.goto(url)
    page.wait_for_function("window.lab?.page==='home'")
    page.keyboard.press("Enter")
    page.wait_for_function("lab.page==='experiments'")
    page.keyboard.press("Enter")
    page.wait_for_function("lab.page==='play'")
    page.evaluate(
        """()=>{
     let prev=performance.now(),frames=0,bad=0,worst=0,ms=prev,seed=3724,input=[],actions=0,transitions=0;
     let target=prev,combo=0,segment=0,lastSwitch=-1,loop=-1,session=-1;
     const key=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}));
     const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
     const press=code=>{key(code,true);key(code,false)};
     const click=s=>[...document.querySelectorAll('.row')].find(b=>b.innerText.includes(s))?.click();
     const motion=['KeyD','KeyA','Space','KeyJ','KeyK','KeyL','ShiftLeft','KeyS','KeyQ'];
     function check(t){
      const delay=t-prev;worst=Math.max(delay,worst);prev=t;frames++;if(delay>60)bad++;
      const tick=Math.floor((t-ms)/1000),cycle=Math.floor(tick/60),round=Math.floor(tick/10);
      if(t>=target){
       for(const k of input)key(k,false);
       input=[];
       const app=window.lab;
       if(app.page==='play'){
        const w=app.game.world,p=w.p;
        if(!Number.isFinite(p.x+p.y+p.vx+p.vy)||p.x<7||p.x>2553||p.frame<0||p.frame>=743)throw Error('Estado inválido');
        if(w.boxes.length>2||app.game.view.bits.length>135)throw Error('Limite de efeitos');
        if(cycle!==session&&tick>0){
         press('Escape');session=cycle;transitions++;loop=0;
        }else if(round!==lastSwitch){
         press('Escape');lastSwitch=round;loop=1;
        }else{
         input=motion.filter((k,i)=>random()<[.57,.12,.27,.22,.21,.14,.06,.04,.04][i]);
         for(const k of input)key(k,true);
         actions+=input.length
        }
       }else if(app.page==='pause'){
         if(loop===0)click('Retornar ao Hub');
         else click(round%2?'Lista de combos':'Escolher trecho')
       }else if(app.page==='combos'||app.page==='routes'){
         const buttons=document.querySelectorAll('.row');
         const choice=app.page==='combos'?combo++:segment++;
         buttons[choice%buttons.length].click();
       }else if(app.page==='home'||app.page==='experiments')press('Enter');
       target=t+90+random()*114;
      }
      requestAnimationFrame(check)
     }
     requestAnimationFrame(check);
     window.metrics=()=>({frames,bad,worst:Math.round(worst),actions,transitions,combo,segment,
       fps:+(frames*1000/(performance.now()-ms)).toFixed(2),heap:Math.round(performance.memory.usedJSHeapSize/1e6),page:lab.page})
    }"""
    )
    start = time.monotonic()
    last = 0
    while (left := duration - (time.monotonic() - start)) > 0:
        page.wait_for_timeout(min(30000, left * 1000))
        data = page.evaluate("metrics()")
        print(round(time.monotonic() - start), data, flush=True)
        assert not errors, errors
        assert data["frames"] > last or left < 0.1
        last = data["frames"]
    assert data["actions"] > duration
    if duration > 100:
        assert data["transitions"] >= duration // 60
        assert data["combo"] + data["segment"] >= duration // 12
    print("OK", flush=True)
    b.close()
server.shutdown()
