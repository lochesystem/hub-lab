from scene import *
from PIL import ImageFont
from functools import lru_cache
import sys
hero=Sheet('Iara');run=Sheet('Passada')
data=json.load(open('art/motion.json'))
tags=list(hero.tags)
poses={k:[p for p in data if p['name']==k] for k in tags}
length={k:sum(p['duration'] for p in poses[k]) for k in tags}
names=['Repouso','Salto','Salto duplo','Mortal']
def at(k,t):
 return next(p for p in poses[k] if t<p['tick']+p['duration'])
def offset(k,t):
 if k=='Idle':return 0,0
 flight={'Salto':36,'Duplo':57,'Mortal':40}[k]
 u=t-12
 if not 0<=u<flight:return 0,0
 # Constant downward acceleration with a second upward impulse, no position discontinuity.
 g=.26
 h=.5*g*u*(flight-u)
 if k=='Duplo':
  h=.5*g*u*(36-u)
  if u>=25:
   q=u-25
   h=.5*g*25*11*(1-q/32)+.5*g*q*(32-q)
 return 3.5-u/flight,1+h
def export():
 paths={}
 for k in tags:
  paths[k]=[dict(tick=t,index=at(k,t)['index'],x=round(offset(k,t)[0],3),height=round(offset(k,t)[1],3)) for t in range(length[k])]
 Path('art/trajectory.json').write_text(json.dumps(paths,indent=1))
def clip(k,t):
 if t>=length[k]:return 'Idle',(t-length[k])%110
 return k,t
def backdrop(n,cam,y,storm):
 im=Image.new('RGB',(240,135),K);p=Pen(im)
 for i,m in enumerate([0,.025,.09,.19,.12,1,1.19]):
  a=land[storm][i];dx=round(42+cam*m+sin(n/151)*7*(i==1))
  for x in (-dx%480-480,-dx%480):im.paste(a,(x,y-144),a)
  if i==4:
   for j in range(52):
    x=round(213-dx%480+sin(n/33+j*34)*(9+j%15))
    p.line('#fce99c' if not storm else '#a3a9c2',x,y-32+j%31,x+j%6+1,y-32+j%31)
 if storm:
  for j in range(75):
   b=round((n*(2+j%4*.56)+j*41)%146)-6
   u=round((j*71-b*.4-cam*.35)%249)
   p.line('#9c9fb8',u,b,u-1,b+3)
 return im
def jump(im,x,y,k,t,speed,marker=False):
 p=Pen(im);k,t=clip(k,t);pose=at(k,t);dx,h=offset(k,t)
 ph=fl(h);ax=x+fl(dx);ay=y-ph
 p.dot('#2c1a39',x,y,max(4,13-fl(h/8)),int(h<28))
 if k!='Idle':
  landtick=length[k]-21
  for event in [12,landtick]:
   q=t-event
   if 0<=q<14:
    for j in range(12):
     xx=x+(-1 if j%2 else 1)*(4+j%4+q*(j%5+1)*.23)-(speed*q if event==12 else 0)
     yy=y-1-(1-q/14)*q*(.7+j%3*.45)
     p.dot(['#ffc377','#ffe1a1','#d59465'][j%3],xx,yy,int(q<4 and j%3==0))
  if k=='Duplo' and 37<=t<59:
   q=t-37;cx=x-q*speed;cy=y-36-9
   for j in range(26):
    a=j*2*pi/26;b=a+.17;r=7+q*1.32
    if q>6+j%7*2:continue
    p.line(M if j%4 else W,cx+cos(a)*r,cy+sin(a)*r*.22+q*.26,cx+cos(b)*r,cy+sin(b)*r*.22+q*.26)
    if j%2==0:p.dot(M,cx+cos(a)*(r+3),cy+sin(a)*8+q*(.4+j%3*.2))
 hero.draw(im,ax,ay,0,0,idx=pose['index'])
 if marker and pose['air']:
  p.dot(K,ax,ay-24,3);p.dot(Y,ax,ay-24,2);p.dot(K,ax,ay-24)
@lru_cache(None)
def font(n):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
# First four demonstrations on a neutral stage, then a single continuous take on the quay.
chapters=[(0,'Idle',220),(220,'Salto',180),(400,'Duplo',220),(620,'Mortal',196)]
route=[('Idle',46),('run',64),('Salto',59),('run',48),('Duplo',80),('run',48),('Mortal',63),('run',32),('Mortal',73),('Idle',67)]
total=816+sum(d for k,d in route)
def technical(n):
 a,k,d=next(row for row in chapters if n<row[0]+row[2]);t=n-a
 period=d//2;t%=period
 im=Image.new('RGB',(240,135),'#293f59');p=Pen(im)
 y=117
 p.box('#1a2b42',0,y,239,134);p.line('#7498aa',0,y,239,y)
 for j in range(0,240,8):p.line('#49647e',j,y+1,j,y+1+(j%32==0))
 q=max(0,t-(period-length[k])//2)
 if k=='Idle':q=t
 kk,tt=clip(k,q)
 if k=='Idle':
  im=Image.new('RGB',(160,90),'#293f59');p=Pen(im)
  p.box('#1a2b42',0,75,159,89);p.line('#7498aa',0,75,159,75)
  jump(im,80,75,k,q,0)
 else:jump(im,120,y,k,q,0)
 im=im.resize((1920,1080),0);dr=ImageDraw.Draw(im)
 dr.text((60,55),'IARA     /     0'+str(tags.index(k)+1),font=font(26),fill=Y,anchor='lm')
 dr.text((60,115),names[tags.index(k)],font=font(43),fill=W,anchor='lm')
 dr.text((1850,58),str(len(poses[k]))+' POSES',font=font(25),fill=M,anchor='rm')
 for j in range(len(poses[k])):
  x=960+(j-len(poses[k])/2)*28
  dr.rectangle((x,1014,x+19,1021),M if k==kk and j==at(kk,tt)['frame'] else '#47627b')
 return im
def travel(k,t):
 if k=='run':return (t//2)*5
 if k=='Idle':return 0
 return max(0,min(t-12,length[k]-33))*2.45
def quay(n):
 t=n-816;pos=0
 for k,d in route:
  if t<d:break
  pos+=travel(k,d);t-=d
 pos+=travel(k,t)
 x=round(89+36*(n-816)/(total-816));y=119
 im=backdrop(n,round(pos-x+89),y,False)
 if k=='run':
  Pen(im).dot('#2c1a39',x,y,12,1)
  run.draw(im,x,y,0,0,idx=16+t//2%16)
 else:jump(im,x,y,k,t,2.45)
 return im.resize((1920,1080),0)
def frame(n):return technical(n) if n<816 else quay(n)
if __name__=='__main__':
 export()
 for n in range(total):sys.stdout.buffer.write(frame(n).tobytes())
