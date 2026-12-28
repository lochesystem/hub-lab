from PIL import Image,ImageDraw,ImageColor
from math import *
from pathlib import Path
import random,struct,json,zlib
ART=Path('art');ART.mkdir(exist_ok=True)
K='#18162e';D='#302240';V='#57304b';R='#9f3541';F='#ee5330';O='#ff923e';Y='#ffd378';W='#fff4ce';T='#164258';B='#18747c';J='#20b59e';M='#83f3c2';A='#d8ffec';C='#68c7ec';S='#6982a4';L='#b1d2df';P='#ed7263'
def vec(a,r):return cos(radians(a))*r,sin(radians(a))*r
def add(a,b):return (a[0]+b[0],a[1]+b[1])
def fl(x):return int(floor(x+.5))
class Pen:
 def __init__(self,im,x=0,y=0):
  self.im=im;self.x=x;self.y=y;self.g=ImageDraw.Draw(im)
 def p(self,x,y):return (fl(self.x+x),fl(self.y+y))
 def line(self,c,*a,w=1):
  self.g.line([self.p(x,y) for x,y in zip(a[::2],a[1::2])],c,w)
 def poly(self,c,*a):self.g.polygon([self.p(x,y) for x,y in zip(a[::2],a[1::2])],c)
 def box(self,c,x,y,u,v):self.g.rectangle([self.p(min(x,u),min(y,v)),self.p(max(x,u),max(y,v))],c)
 def dot(self,c,x,y,r=0,h=None):
  if not r:self.g.point(self.p(x,y),c);return
  h=r if h==None else h
  self.g.ellipse([self.p(x-r,y-h),self.p(x+r,y+h)],c)
 def stamp(self,x,y,s,p):
  for j,row in enumerate(s.split('/')):
   for i,k in enumerate(row):
    if k!='.':self.dot(p[k],x+i,y+j)
def pack(fmt,*a):return struct.pack('<'+fmt,*a)
def st(s):b=s.encode();return pack('H',len(b))+b
def chunk(k,b):return pack('IH',len(b)+6,k)+b
class Book:
 def __init__(self,name,w,h,x,y,layers,cols=8):
  self.name=name;self.w=w;self.h=h;self.x=x;self.y=y;self.layers=layers.split('/');self.f=[];self.tags={};self.cols=cols
 def pose(self):
  self.ims=[Image.new('RGBA',(self.w,self.h)) for _ in self.layers]
  return [Pen(a,self.x,self.y) for a in self.ims]
 def push(self,tag,ms):
  self.tags.setdefault(tag,[]).append([len(self.f),ms])
  self.f.append((ms,self.ims))
 def save(self):
  w,h=self.w,self.h;n=len(self.f);cols=self.cols;sheet=Image.new('RGBA',(w*cols,h*ceil(n/cols)));out=b''
  for i,(ms,layers) in enumerate(self.f):
   chunks=[]
   if i==0:
    for name in self.layers:chunks.append(chunk(0x2004,pack('6HB3x',3,0,0,0,0,0,255)+st(name)))
    chunks.append(chunk(0x2018,pack('H8x',len(self.tags))+b''.join(pack('HHBH6x4x',v[0][0],v[-1][0],0,0)+st(k) for k,v in self.tags.items())))
   for j,a in enumerate(layers):
    if not a.getbbox():continue
    sheet.alpha_composite(a,(i%cols*w,i//cols*h))
    chunks.append(chunk(0x2005,pack('HhhBHh5xHH',j,0,0,255,2,0,w,h)+zlib.compress(a.tobytes())))
   data=b''.join(chunks);out+=pack('IHHH2xI',len(data)+16,0xf1fa,len(chunks),ms,len(chunks))+data
  (ART/(self.name+'.aseprite')).write_bytes(pack('I5HIH8xB3xHBBhhHH',128+len(out),0xa5e0,n,w,h,32,1,80,0,0,1,1,0,0,1,1).ljust(128,b'\0')+out)
  sheet.save(ART/(self.name+'.png'))
  (ART/(self.name+'.json')).write_text(json.dumps(dict(cell=[w,h],pivot=[self.x,self.y],cols=cols,tags=self.tags),indent=1))
  print(self.name,n)
class Sheet:
 def __init__(self,name):
  d=json.loads((ART/(name+'.json')).read_text());self.tags=d['tags'];self.x,self.y=d['pivot'];w,h=d['cell'];cols=d['cols']
  a=Image.open(ART/(name+'.png'));self.f=[]
  for j in range(sum(map(len,self.tags.values()))):
   x=j%cols*w;y=j//cols*h;im=a.crop((x,y,x+w,y+h));self.f.append([im,im.transpose(0)])
 def at(self,tag,t,loop=True):
  seq=self.tags[tag];d=sum(b for a,b in seq)
  t=max(0,t*1000);t=t%d if loop else min(t,d-.001)
  for i,ms in seq:
   t-=ms
   if t<0:return i
 def draw(self,im,x,y,tag,t,flip=False,loop=True,alpha=255,flash=None,idx=None):
  i=self.at(tag,t,loop) if idx is None else idx;a=self.f[i][int(flip)]
  if flash:
   b=Image.new('RGBA',a.size,flash);b.putalpha(a.getchannel('A'));a=b
  if alpha!=255:
   a=a.copy();a.putalpha(a.getchannel('A').point(lambda v:int(v*alpha/255)))
  im.paste(a,(fl(x)-(a.width-self.x-1 if flip else self.x),fl(y)-self.y),a)
