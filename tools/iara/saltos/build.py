from pixel import *
import numpy as np
meta=json.load(open('poses.json'))
raw=np.fromfile('layers.bin',np.uint8).reshape(-1,9,80,80,4)
b=Book('Iara',80,80,40,64,'Perna distante/Braço distante/Perna próxima/Bainha/Tecido/Tronco/Cabelo/Cabeça/Braço próximo')
from cloth import curves,hem
angles=curves(meta)
prev='';poses=[];seen=set()
pr=Image.new('RGB',(8*74,13*61),'#506784')
for i,(p,layers) in enumerate(zip(meta,raw)):
 tag=p['tag']
 if tag!=prev: t=0;frame=0;seen.clear()
 prev=tag
 theta=radians(p['angle']);c,s=cos(theta),sin(theta)
 x,y=p['center'] if p['air'] else (39,p['sole'])
 u,v=40,40 if p['air'] else 64
 pens=b.pose()
 # Map each layer onto the shared animation grid directly around the mass reference.
 Y,X=np.mgrid[:80,:80]
 I=np.rint(x+(X-u)*c+(Y-v)*s).astype(int)
 J=np.rint(y-(X-u)*s+(Y-v)*c).astype(int)
 result=Image.new('RGBA',(80,80))
 if tag=="Mortal" and 3<=frame<=29:
  layers[4]=0
  root=(u+(38-x)*c-(33-y)*s,v+(38-x)*s+(33-y)*c)
  hem(pens[4],angles[frame],root,theta,min(1,frame/8,(30-frame)/6))
 for pen,layer in zip(pens,layers):
  arr=layer[J.clip(0,79),I.clip(0,79)];arr[(J<0)|(I<0)|(J>79)|(I>79)]=0;a=Image.fromarray(arr);pen.im.alpha_composite(a);result.alpha_composite(pen.im)
 from scipy.ndimage import label
 labels,n=label(np.array(result)[:,:,3]>0,np.ones((3,3)))
 if n>1:
  for yy,xx in zip(*np.where((labels>0) & (np.bincount(labels.ravel())[labels]==1))):
   for pic in [result]+[p.im for p in pens]:pic.putpixel((int(xx),int(yy)),(0,0,0,0))
 if result.tobytes() in seen:print('repeat',tag,frame)
 seen.add(result.tobytes())
 pr.paste(result,(i%8*74-3,i//8*61-9),result)
 ms=round((t+p['ticks'])*1000/60)-round(t*1000/60)
 b.push(tag,ms)
 poses.append(dict(index=i,name=tag,frame=frame,tick=t,duration=p['ticks'],air=p['air'],angle=p['angle'],center=[round(p['center'][0]-x+u,2),round(p['center'][1]-y+v,2)]))
 t+=p['ticks'];frame+=1
b.save()
Path('art/motion.json').write_text(json.dumps(poses,indent=1))
pr.resize((1184,1586),0).save('poses.png')
