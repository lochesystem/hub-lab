const fs=require('fs'),src=fs.readFileSync('hub.rgba'),poses=require('./joints.json')
const C={k:'08101e',n:'162132',u:'143944',t:'0d6766',a:'20908a',l:'5bd9be',s:'cabbaa',w:'fff0d8',p:'f69872',g:'ffd059',o:'ff6239',r:'b53729',m:'81e5db',f:'f4ffff'}
const seq=(a,n)=>Array.from({length:n},(_,i)=>a+i)
const frames=[...seq(615,8),...seq(647,16),663,666,669,672,675,678,681,685,128,131,136,140,149,152,161,166,...seq(215,16),...seq(234,12),...seq(246,16),...seq(414,16),...seq(370,20)]
const W=80,H=64,grid=Buffer.alloc(8*W*15*H*4)
frames.forEach((id,idx)=>{
 const [rx,ry,face,left,right]=poses[id],run=idx>=8&&idx<24,idle=idx<8,jump=idx>=24&&idx<32,dash=idx>=32&&idx<36,atk=idx>=40,stun=idx===38||idx===39,i=idx%8
 let lean=run?3:jump?2:dash?5:stun?-2:atk?Math.min(4,Math.round(Math.abs(rx)/6)):0
 let bob=run?[0,2,2,1,0,-1,-1,0][i]:idle?[0,0,-1,-1,-1,0,0,0][i]:dash?4:jump?[2,1,0,-1,0,0,1,2][i]:stun?1:atk?Math.round(1+Math.sin(idx*.38)):0
 const pos=(x,y)=>4*((Math.floor(idx/8)*H+52+y)*W*8+idx%8*W+40+x)
 function put(x,y,c){if(Math.abs(x)>39||y>11||y< -52||!C[c])return;grid.writeUInt32BE(parseInt(C[c]+'ff',16),pos(x*face,y))}
 function ink(x,y,...rows){rows.forEach((r,j)=>[...r].forEach((c,h)=>put(x+h,y+j,c)))}
 function line(x,y,X,Y,c){let n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);for(let j=0;j<=n;j++)put(Math.round(x+(X-x)*j/n),Math.round(y+(Y-y)*j/n),c)}
 if(atk)for(let y=-48;y<10;y++)for(let x=-39;x<=39;x++){
 const rgb=src.readUInt32BE(((Math.floor(id/16)*96+64+y)*2048+(id%16)*128+64+x)*4)
 if([0x76b6a7ff,0xc0d9c5ff,0xffffebff,0x9fe1d6ff].includes(rgb))grid.writeUInt32BE(rgb,pos(x,Math.round(y*.83)))
 }
 let ax=Math.floor(lean/2),ay=Math.round(bob*.6)
 if(run){
 const leg=[['..kkkkkkk','..kkkkkkkk','.kkk...kkk','kkk....kkkk','........kkk'],['...kkkkkk','..kkkkkkk','..kk..kkk','.kk...kkk','......kkkk'],['...kkkkkk','..kkkkkkk','..kk.kkk','....kkk','....kkk'],['...kkkkkkk','..kkkkkkkk','..kkkk...k','..kkk','..kkk'],['...kkkkkkkk','..kkkk..kkk','.kkk...kkk','kkk','kkk'],['...kkkkkkkk','..kkkk...kkk','.kkk......kkk','kk..........k'],['...kkkkkkkk','..kkkk..kkkk','.kkk......kkk','kk.........kk'],['...kkkkkkk','...kkk..kkk','..kkk....kkk','.kkk.....kkk','.........kkk']]
 ink(-6,-5,...leg[i]);if(idx>=16)line(0,-5,[3,2,-1,-3,-5,-6,-4,-3][i],-2,'n')
 }else if(jump||stun)ink(-5,-6,'...kkkkkkkk','..kkkk..kkk','.kkk....kkkk','kkk.....kkk','........kkk')
 else if(dash||atk&&lean>=2)ink(-7,-4,'...kkkkkkkkk','..kkkk...kkk','.kkk......kkk','kkk.......kkkk')
 else ink(-5,-5,'.kkkkkkkk','.kkkkkkkk','.kkk..kkk','.kkk..kkk','kkk...kkkk')
 ink(ax-8,ay-8,'.www','wwww','wwws','.ss')
 ink(ax-5,ay-11,'..ttttttt',' aattttttu',' aatttttuu',' aattutuuu',' tttuuuukk',' ttggkkkkk',' ttuukkkku',' uuukkkkku')
 let x=lean,y=bob
 if(idle||stun)ink(x-13,y-12,'.......ooo','.....ooooo','....ooorr','..ooorr','ooorr','rr')
 else{
 let shift=[1,0,-1,-2,-2,-1,0,1][i]
 for(let j=0;j<14;j++){let yy=y-11+Math.round(shift*j/14+Math.sin((j+idx)*.45));put(x-4-j,yy,'o');put(x-4-j,yy+1,'o');if(j<11)put(x-4-j,yy+2,'r')}
 }
 if(idle||stun||idx===36||idx===37){
 ink(x-9,y-28+(i===2?1:0),'ww','sww',' swpw','  swpw','   swpw','    swww','     sww','      sw')
 ink(x,y-29,' ww',' wpw',' wpw',' wpw',' wpw',' wpw',' www',' sw')
 }else if(dash||i===2||i===3){
 ink(x-12,y-22,'www',' swwwwww','   swwppwww','     sssssww')
 ink(x-8,y-24,'www',' wwww','  swppwww','    swwppww','      swwww')
 }else{
 ink(x-10,y-24,'ww','swww','  swww','   swpww','    sswww','      swww')
 ink(x-6,y-26+(i%3===0?0:1),'www',' wpww','  wpww','   wpww','    wpww','     www','      www')
 }
 ink(x-5,y-21,'  wwwwwww',' wwwwwwwww','swwwwwwwwww','sswwwwwwwww','kkkkkkkkkkk','kkkggkkkggk','nkkkgkkkkgk','nnkkkkkkkkk',' ssssswwww','  oooooooo',' rooooooog','  rrrrrrr')
 if(stun||idle&&i===7)line(x-2,y-15,x+4,y-15,'k')
 function hand(v,near){
 let [h,j,X,Y]=v
 h=Math.round(h*face*.89);X=Math.round(X*face*.89);j=Math.round(j*.79);Y=Math.round(Y*.79)
 if(idle){j+=bob;Y+=bob}
 let t=near?ax-2:ax+2
 line(t,ay-9,h,j,near?'t':'u');line(t,ay-8,h,j+1,'n')
 let w=Math.abs(h-X)>Math.abs(j-Y)?1:0
 line(h,j,X,Y,'f');line(h+1-w,j+w,X,Y,'m')
 ink(h-1,j-1,'ng','kk','uk')
 }
 hand(right,false);hand(left,true)
 if(idx===38)for(let y=-32;y<1;y++)for(let x=-23;x<24;x++)if(grid[pos(x,y)+3])put(x,y,'f')
})
fs.writeFileSync('junco.rgba',grid)
