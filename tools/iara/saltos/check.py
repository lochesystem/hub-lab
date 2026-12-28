from pixel import *
import struct,zlib
for f in ART.glob('Iara.aseprite'):
 s=Sheet(f.stem);d=f.read_bytes();w,h=struct.unpack_from('<HH',d,8);k=128;count=0;edge=[];seq=[(i,ms) for t in s.tags.values() for i,ms in t]
 for i,ms in seq:
  size,_,n,dur=struct.unpack_from('<I3H',d,k);assert dur==ms;u=k+16
  im=Image.new('RGBA',(w,h))
  for j in range(n):
   l,ty=struct.unpack_from('<IH',d,u)
   if ty==0x2005:im.alpha_composite(Image.frombytes('RGBA',(w,h),zlib.decompress(d[u+26:u+l])))
   u+=l
  assert u==k+size and im.tobytes()==s.f[i][0].tobytes();count+=1;k=u
  x,y,a,b=im.getbbox()
  if x==0 or y==0 or a==w or b==h:edge.append(i)
 assert k==len(d)
 print(f.stem,count,edge)
