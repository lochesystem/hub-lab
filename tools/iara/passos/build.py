from pixel import *
data=Path('layers.bin').read_bytes()
b=Book('Iara',80,64,39,56,'Lado distante/Perna próxima/Túnica e bainha/Cabeça e cabelo/Braço próximo')
p=Image.new('RGB',(8*64,4*56),'#596681')
for i in range(32):
 pens=b.pose()
 for j,pen in enumerate(pens):
  pos=(5*i+j)*80*64*4
  a=Image.frombytes('RGBA',(80,64),data[pos:pos+80*64*4]);pen.im.paste(a);p.paste(a,(i%8*64-8,i//8*56-5),a)
 b.push('Andar' if i<16 else 'Correr',round((i%16+1)*(1000 if i<16 else 500)/15)-round((i%16)*(1000 if i<16 else 500)/15))
b.save()
p.resize((1536,672),0).save('proof.png')
