from pixel import *
def unpack(n):
 f=(ART/(n+'.aseprite')).read_bytes();w,h=struct.unpack_from('<HH',f,8);k=144;layers=[]
 while k<len(f):
  size,ty=struct.unpack_from('<IH',f,k)
  if ty==0x2005:layers.append(Image.frombytes('RGBA',(w,h),zlib.decompress(f[k+26:k+size])))
  k+=size
 return layers
land=[unpack(n) for n in ['Cais','Temporal']]
def scene(t,cam,wet,shake=(0,0)):
 sky=land[wet>0.5];dx,dy=shake
 im=Image.new('RGB',(320,180),K)
 for i,m in enumerate([0,.18,.29,.55,.21,1,1.28]):
  x=80+fl(cam*m)+dx
  if i==1:x+=round(8*sin(t*.25))
  a=sky[i] if wet in [0,1] else Image.blend(land[0][i],land[1][i],wet)
  im.paste(a,(-x,-dy if i else 0),a)
 p=Pen(im,-dx,-dy)
 for i in range(50):
  x=round(133-.21*cam+sin(i*54+t*1.7)*(12+i%11));y=112+i%31
  p.line('#ffe99d' if wet<.5 else '#aaafcb',x,y,x+i%7+1,y)
 for j in range(6):
  x=round((t*8+j*10+69)%390-40-cam*.32);y=42+round(6*sin(t*.7+j)+j%3*4)
  u=round(sin(t*5+j)*2)
  p.line('#55394f',x-3,y+u,x,y+1,x+3,y+u)
 return im
if __name__=='__main__':
 for i in range(2):
  a=scene(1,0,i);Sheet('Iara').draw(a,91,144,'repouso',0)
  Sheet('Guardiao').draw(a,231,144,'vigia'+str(i),0)
  Sheet('Sal').draw(a,47,144,'vigia',0)
  a.resize((960,540),0).save('look%d.png'%i)
