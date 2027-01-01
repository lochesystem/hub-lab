// Aventureiro. Origem dos pés (40,56). Grade de 80 x 64.
const fs=require('fs'),tiger=fs.readFileSync('adv/tiger.raw')
const C={k:'09091b',n:'231a35',d:'382e51',b:'4f5076',l:'667baa',h:'ffd49e',s:'e78c65',r:'a0223b',v:'ee3948',p:'ff865d',g:'ffbb44',w:'ffefab',m:'793a32',o:'b86235',u:'1f3564',a:'2953a1',z:'427bdd',e:'a1c9ed',f:'fffbeb',c:'ffda65'}
for(let frame=0;frame<40;frame++){
 const buf=Buffer.alloc(80*64*4)
 function put(x,y,c){if(!C[c])return;x+=40;y+=56;if(x<0||x>=80||y<0||y>=64)throw Error([frame,x,y]);buf.writeUInt32BE(parseInt(C[c]+'ff',16),4*(80*y+x))}
 function ink(x,y,...rows){rows.forEach((r,j)=>[...r].forEach((p,i)=>put(x+i,y+j,p)))}
 function line(x,y,X,Y,c){let a=Math.max(Math.abs(x-X),Math.abs(y-Y),1);for(let i=0;i<=a;i++)put(Math.round(x+(X-x)*i/a),Math.round(y+(Y-y)*i/a),c)}
 let idle=frame<4,run=frame>=4&&frame<12,jump=frame>=12&&frame<16,atk=frame>=16&&frame<24,dash=frame===24||frame===25,hurt=frame===26||frame===27,cast=frame>=28,i=frame%4,j=frame-16,r=frame-4,f=frame-28
 let [x,y]=idle?[0,[0,-1,-1,0][i]]:run?[[2,3],[3,1],[4,-1],[3,0],[2,3],[4,1],[4,-1],[3,0]][r]:jump?[[2,3],[3,-1],[2,-1],[0,1]][i]:atk?[[-2,2],[-3,1],[-2,0],[2,0],[5,2],[5,3],[4,3],[2,1]][j]:dash?[5,frame===24?5:4]:hurt?[-3,0]:[0,[2,3,2,1,0,-1,-1,0,1,2,1,0][f]]
 if(cast){
 for(let yy=0;yy<74;yy++)for(let xx=0;xx<74;xx++){
 let o=(f*74*74+yy*74+xx)*4,Y=yy-6
 if(Y>=0&&Y<64&&tiger[o+3]>100)buf.writeUInt32BE(tiger.readUInt32BE(o),(Y*80+xx+3)*4)
 }
 }
 let a=Math.round(x*.55),b=Math.round(y*.6)
 // Oito silhuetas do passo e a troca do pé de apoio
 if(run){
 const legs=[['..kkkkkkkk','...kkkkkkk','....kkkmm','...mmkkk','...mkkk'],['...kkkkkkkk','...kkkkkkkk','..kkk...mmm','.mmm....kkk','kkk'],['...kkkkkkkk','..kkkk..kkkk','.kkk......kmm','mm........kkk'],['....kkkkkkk','....kkkkkkkk','.....kkk.kkmm','.....km...kkk','.....kk'],['...kkkkkkk','...kkkkkkk','..mmkkkkk','..kkkmmm','.....kkk'],['...kkkkkkkk','..kkkkkkkkk','.kkk...kkkk','mm.....mmm','kk.....kkk'],['....kkkkkkkk','..kkkk...kkkk','.mmm.......kkm','kkk........kkk'],['...kkkkkkk','...kkkkkkkk','..mm...kkkk','..kk...mmm','.......kkk']]
 ink(-5,-5,...legs[r])
 }else if(jump&&i>0||hurt)ink(-5,-7,'...kkkkkkkk','..kkkkkkkkkk','.kkk....kkmm','mmm.....kkk','kkk')
 else if(dash||atk&&j>=3&&j<7)ink(-7,-5,'....kkkkkkkkk','...kkkkkkkkkk','..kkk.....kkk','.mmm......kmmm','kkkk......kkkk')
 else ink(-4,-5,'.kkkkkkk','.kkkkkkk','.kkk.kkk','.mmm.mmm','kkk..kkkk')
 // Mochila, fivela, túnica
 ink(a-8,b-12,'..mmm',' ooooo','ooooom','mmggmm','mmwwmm','moooom','moooom','mmmmmm')
 ink(a-4,b-12,'..uuuuuu',' aaaaaaaz','zaazaaauu','zzaaaaauu','zaaauuuuu','aaauuuuuu','ummmggmmm','uuuuuuuuu','uuukkkk')
 let stream=idle?i:run?r%4:jump?[0,1,3,2][i]:dash?1:atk?[3,3,2,0,1,1,2,0][j]:2
 let sx=x-3,sy=y-12
 if(idle||cast||hurt)ink(sx-10,sy-1+(i===2?1:0),'v......vvvvr','vvv...vvvvvr','rvvvvvvvvrr','..rrrrrr','...rvvv','..vvrr','..rr')
 else if(stream===0)ink(sx-14,sy,'....vvvvvvvvvvv','..vvvvvvrrrvvvv','.vvrrr.....rrr','vvr','r')
 else if(stream===1)ink(sx-17,sy-3,'vvv','..vvvvvv','...rvvvvvvvvvvvvvv','.....rrrrvvvvvvvvv','.........rrrrrrrr')
 else if(stream===2)ink(sx-15,sy-1,'...........vvvvv','vv......vvvvvvvv','.vvvvvvvvvrrrrr','..rrvvvvrr','....rrr')
 else ink(sx-14,sy-5,'..vv','...vvv','...rvvvv','....rvvvvv','......rvvvvvvvv','........rrvvvvv','..........rrrr')
 // Cabelo pontudo e franja diagonal
 ink(x-6,y-23,'...d.......d','..dddddddddd','.dddbbbbdddk','dddbblddddkk','ddbbdddddddk','dbdddddddbdk','ddddddnddnkk','dddddnnnssss','ddnnhhkhhhkh','dnssh hkhhhkh'.replace(' ',''),'nnsshhhhh hh'.replace(' ',''),'n..hhhhhhhh')
 if(run||dash||jump)ink(x-7,y-18,'ddd','ddn','nn')
 if(hurt||idle&&i===3){ink(x,y-15,'hhhhh','kkhkk')}
 ink(x-5,y-12,'rvvvvvvvvvv','rvvvvvvvvgg','rrrrrrrrrwg')
 if(cast){
 ink(a-5,b-9,'zz....zz','zaahhhhza',' aahhhh a','..ugggu')
 if(f>=2&&f<=8){for(let m=0;m<6;m++){let xx=[-19,20,-29,29,-9,12][m],yy=-13-((f*5+m*9)%32);ink(xx,yy,'.w','wgw','.w')}}
 }else if(!hurt){
 let [hx,hy,dx,dy]=atk?[[-5,-7,-10,-9],[-6,-9,-6,-12],[-4,-13,0,-14],[4,-15,13,-13],[9,-11,18,2],[9,-8,12,7],[7,-7,11,6],[5,-7,11,1]][j]:run?[[3,-6,-13,4],[1,-8,-13,4],[-3,-9,-12,5],[0,-8,-13,5],[4,-6,-13,4],[6,-8,-13,4],[7,-10,-13,4],[5,-9,-13,4]][r]:jump?[[2,-7,11,4],[0,-10,-12,7],[3,-8,12,5],[5,-7,10,-6]][i]:dash?[-2,-6,-15,2]:[3,-7+b,10,i===2?4:5]
 line(a-2,b-8,hx,hy,'z');line(a-2,b-7,hx,hy+1,'a')
 let X=hx+dx,Y=hy+dy,px=Math.abs(dx)>Math.abs(dy)?0:1,py=1-px
 for(let k=-1;k<=1;k++)line(hx+k*px,hy+k*py,X,Y,['f','e','l'][k+1])
 let gx=hx+Math.round(dx*.2),gy=hy+Math.round(dy*.2)
 line(gx-2*px,gy-2*py,gx+2*px,gy+2*py,'g');put(gx,gy,'w');ink(hx-1,hy-1,'hh','ss')
 if(process.env.EMBED_ARC==="1"&&atk&&j>=3&&j<=6){
 let end=[-.6,.04,.4,.48][j-3],start=[-1.8,-1.75,-1.2,-.4][j-3]
 for(let t=0;t<100;t++){let rad=start+(end-start)*t/100
 for(let w=0;w<1+Math.sin(t*.0314)*(j===6?1:4);w++)if(j!==6||t%23<12)put(Math.round((28-w)*Math.cos(rad)),-10+Math.round((18-w)*Math.sin(rad)),w===0?'c':w<3?'f':'g')}
 }
 }else ink(-6,-10,'zz','zaa','..hh')
 if(frame===26)for(let i=0;i<buf.length;i+=4)if(buf[i+3])buf.writeUInt32BE(0xfffbddff,i)
 fs.writeFileSync('adv/'+String(frame).padStart(2,'0')+'.rgba',buf)
}
