import numpy as np,csv
from PIL import Image
from pathlib import Path
out=[]
for name,n,w,h in [('aparo',12,96,96),('cao',80,80,64),('mira',888,96,96),('fauna',64,64,64),('combate',184,192,160)]:
 cols=24 if name=='mira' else 12 if name=='aparo' else 8
 a=np.asarray(Image.open('experiments/cacada/'+name+'.png').convert('RGBA')).reshape(n//cols,h,cols,w,4).transpose(0,2,1,3,4).reshape(n,h,w,4)
 palette=set(np.unique(a.view(np.uint32)))
 if name=="cao":
  assert len({frame.tobytes() for frame in a[:32]})==32
  for i in range(32):
   assert np.where(a[i,:,:,3])[0].max()==48, i
   for rear in (0,1):
    for far in (0,1):
     phase=(i+16*far+13*rear)%32
     if phase<18:
      paw=(48 if rear else 27)+phase-9
      assert a[i,48,paw,3]==255,(i,paw)
 for i,cell in enumerate(a):
  if name=="aparo":start,end=0,12
  elif name=="cao":start,end=next((s,e) for s,e in [(0,32),(32,44),(44,60),(60,68),(68,72),(72,80)] if s<=i<e)
  elif name=="mira":start,end=i//24*24,i//24*24+24
  else:start,end=next((s,e) for s,e in ([(0,12),(12,20),(20,28),(28,32),(32,44),(44,52),(52,60),(60,64)] if name=='fauna' else [(0,16),(16,32),(32,48),(48,64),(64,88),(88,120),(120,152),(152,184)]) if s<=i<e)
  prev=end-1 if start==i else i-1
  p=a[prev];alpha=cell[:,:,3];ys,xs=np.where(alpha);py,px=np.where(p[:,:,3])
  flags=[len(xs)>180,alpha.max()==255,not ((alpha>0)&(alpha<255)).any(),xs.min()>0,xs.max()<w-1,ys.min()>0,ys.max()<h-1,len(palette)<=48,np.sum(cell[:,:,0]>200)>4,.45<len(xs)/len(px)<2.2,abs(xs.mean()-px.mean())<24,abs(ys.mean()-py.mean())<21]
  if not all(flags):print(name,i,[j for j,x in enumerate(flags) if not x])
  out.append([name,i,prev,len(xs),np.any(cell!=p,axis=2).sum(),*map(int,flags)])
with open('docs/iara/controle-cacada.csv','w') as f:
 wr=csv.writer(f,lineterminator='\n');wr.writerow('folha id anterior area delta massa opaco alpha esquerda direita topo base paleta luz volume centro_x centro_y'.split());wr.writerows(out)
 invalid = any(not all(row[5:]) for row in out)
 if invalid: raise SystemExit('Há quadros com falhas no controle de sprites')
