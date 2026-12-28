const {execFileSync:exec}=require('child_process')
const colors={k:'21172f',v:'3e2852',p:'674476',b:'763448',r:'bc412d',o:'f76b29',y:'ffbb49',s:'de7555',a:'ffb879',w:'fff0be',d:'18435d',t:'087980',j:'12b9a6',m:'82f4ce',h:'9fb2cd',l:'fafff2'}
const W=80,H=80
let cells=[],a
function start(){a=Array.from({length:H},()=>Array(W).fill('.'));cells.push(a)}
function dot(c,x,y){if(x<0||y<0||x>=W||y>=H)throw Error([x,y]);a[y][x]=c}
function stamp(x,y,t){t.split('/').forEach((row,j)=>[...row].forEach((c,i)=>{if(c!='.')dot(c,x+i,y+j)}))}
function line(c,x,y,u,v){let n=Math.max(Math.abs(x-u),Math.abs(y-v));for(let i=0;i<=n;i++)dot(c,Math.round(x+(u-x)*i/(n||1)),Math.round(y+(v-y)*i/(n||1)))}
function shape(c,...q){let ps=[];for(let i=0;i<q.length;i+=2)ps.push(q.slice(i,i+2))
for(let j=0;j<H;j++){let hits=[];ps.forEach(([x,y],i)=>{let [u,v]=ps[(i+1)%ps.length];if((y<=j&&v>j)||(v<=j&&y>j))hits.push(x+(j-y)*(u-x)/(v-y))});hits.sort((x,y)=>x-y);for(let i=0;i<hits.length;i+=2)line(c,Math.round(hits[i]),j,Math.round(hits[i+1]),j)}
ps.forEach((p,i)=>line(c,...p,...ps[(i+1)%ps.length]))}
Object.assign(colors,{n:'130f26',i:'334065',e:'a45a51',q:'f98d39',c:'dd9360',g:'ffdd78',z:'24607a',f:'89a3bf'})
const boots=[
 ['.kbbbk/.kbrbk/.kbrrbk/.kbrecck/..kkkkkkk',-3,-1],
 ['.kbbbk/.kbrbk/.kbbrrecck/.kkkbbkkk/...kkk',-3,-1],
 ['kbbbk/kbrbk/.kbrbk/..kbrbk/...kbek/....kk',-2,-1],
 ['kbbk/kbrbk/.kbrk/.kbrk/..kbek/...kk',-2,-1],
 ['.kkbk/kbrbk/kbrk/kbbk/kbek/.kk',-2,-2],
 ['...kk/..kbbk/.krrbk/kbrkk/kbek/kk',-3,-2]]
const face='....kkkkk/..kroqqoork/.krooyyooork/kbroooorrrok/krrrorraaaak/kbrrrasbwsk/.kbrsasakwak/.kbbsssakak/..kbbsaawwk/...kbbsaaak/....ksbbkk/....kask'
const shadow={a:'s',w:'a',s:'e',b:'v',e:'b',r:'b',c:'r',y:'e',p:'i',v:'k',g:'c',k:'n',q:'b',o:'r',m:'j'}
const X=39
function tint(t,far){return far?[...t].map(c=>shadow[c]||c).join(''):t}
function strip(c,x,y,u,v,r,s){
 let dx=u-x,dy=v-y,len=Math.hypot(dx,dy)
 const off=(n,b)=>Math.round(n*b/len)
 let m=off(dy,r),n=off(-dx,r),i=off(dy,s),j=off(-dx,s)
 shape(c,x-m,y-n,x+m,y+n,u+i,v+j,u-i,v-j)
}

function pose({lean,depth,near,rear,left,right,fall,length,blink=false,fast=true}){
 let hip=34,sy=hip-depth,sx=X+lean
 function leg(far){
 let [k,ky,b,bz,t]=far?rear:near,y=hip+ky,z=hip+bz,x=X+k,u=X+b
 let [p,q,d,m,l]=['k','v','p','b','r'].map(c=>tint(c,far))
 strip(p,X,hip,x,y,4,3);strip(q,X,hip,x,y,3,2)
 strip(d,X+1,hip-1,x+1,y-1,1,1);if(!far)line("p",X,hip-1,x,y-1)
 strip(p,x,y,u,z,3,2);strip(m,x,y+1,u,z,2,1)
 line(l,x+1,y+1,u,z-1);if(!far)line('e',x+1,y+2,Math.round((x+u)/2)+1,Math.round((y+z)/2))
 stamp(x-2,y-2,tint('.pppv/vvvpk/vbbbk/.yrb',far))
 let [s,dx,dy]=boots[t];stamp(u+dx,z+dy,tint(s,far))
 }
 function arm(far){
 let [a,b,c,d]=far?right:left
 let x=sx+(far?2:-2),y=sy+1
 let e=x+a,v=y+b,h=x+c,w=y+d
 for(let [col,r] of [['k',2],['s',1]]){
 strip(tint(col,far),x,y,e,v,r,r);strip(tint(col=='s'?'v':'k',far),e,v,h,w,r,r)
 }
 line(tint('a',far),x,y-1,e,v-1)
 line(tint('p',far),e,v-1,h,w-1)
 // Local hand drawings, anchored at the existing wrist.
 const forward=c-a>3,back=c-a< -2,raised=d<b-2
 let palm,ox,oy
 if(fast){
  if(raised){palm='..kkk./.kwwak/yaasak/ksabsk/.sbkk.';ox=-1;oy=-3}
  else if(forward){palm='..kkk/.ywwak/kaasak/.bssek/..kkk';ox=-1;oy=-2}
  else if(back){palm='.kkk./kawyk/kaask/ksebk/.kkk.';ox=-3;oy=-1}
  else {palm='.kkk./kyaak/kaawk/kssek/.kkk.';ox=-2;oy=-1}
 }else{
  if(forward){palm='..kk../.yawwk/kaassk/.babsk/..kk..';ox=-1;oy=-2}
  else if(back){palm='..kk./.kaak/kawas/kaask/kssk./.kk..';ox=-3;oy=-1}
  else{palm='.kk../kaak./kwaak/kasbs/ksak./.kk..';ox=-2;oy=-1}
 }
 stamp(h+ox,w+oy,tint(palm,far))
 stamp(x-2,y-2,tint('.ggyk/ywaak/baask/.ssb',far))
 }
 start();leg(true);start();arm(true)
 start();leg(false)
 start()
 // sheath strapped behind belt
 let tuck=meta.length>=75?Math.max(0,Math.min(1,(meta.length-75)/4,(103-meta.length)/6)):0;let end=X-19+Math.round(12*tuck),ty=hip+Math.round((3+fall*.53)*(1-tuck)+5*tuck)
 strip('k',X,hip-1,end,ty,2,1);line('i',X,hip-2,end,ty-1);stamp(end-1,ty-1,'yy/gb')
 line('k',X,hip-1,X+9,hip-5);line('b',X,hip-2,X+9,hip-6);stamp(X+8,hip-7,'yg/by');line('y',X+3,hip-6,X+6,hip-2)
 start();let tail=hip+Math.round(fall*.78)
 let endx=X-(fast?16:13)
 shape('d',X-3,hip-4,X+4,hip-1,X-3,hip+4,endx-2,tail+3,endx+4,tail-2)
 shape('t',X-3,hip-3,X+2,hip,X-6,hip+2,endx-2,tail+2,endx+3,tail-2)
 line('j',X-4,hip-3,endx+1,tail-1);line('m',endx-2,tail+2,endx+2,tail+1)
 start();shape('k',sx-5,sy-1,sx+3,sy-1,sx+5,sy+3,X+4,hip-1,X-5,hip-1)
 shape('d',sx-4,sy,sx+3,sy,X+3,hip-2,X-4,hip-2)
 shape('t',sx-2,sy,sx+3,sy,sx+4,sy+3,X+2,hip-3,X-2,hip-3)
 line('j',sx+3,sy+2,X+1,hip-4);line('m',sx+2,sy+2,sx+3,sy+3)
 stamp(X-5,hip-3,'kbbbbbyygk/krbbbbbybk/.kkyykkk')
 start()
 let x=sx-4+Math.round(lean*.32),y=sy-11
 let tip=x-length

 // Hand-shaped sections keep thickness as the ponytail changes direction.
 let m=round(fall*.35),q=round(fall*.82),u=x-round(length*.62)
 shape('k',x,y+1,x-5,y-2,u,y+m-3,tip+3,y+q-1,tip-1,y+fall-1,tip+3,y+q+4,u,y+m+5,x-5,y+5,x,y+4)
 shape('b',x-1,y+2,x-5,y-1,u,y+m-2,tip+3,y+q,tip+1,y+fall,tip+4,y+q+3,u,y+m+4,x-5,y+4)
 shape('r',x-2,y+2,x-5,y-1,u,y+m-1,tip+3,y+q+1,u,y+m+2,x-6,y+2)
 line('o',x-5,y,u,y+m);line('q',u,y+m,tip+5,y+q)
 line('o',x-6,y+1,u,y+m+1);dot('y',x-7,y+m)
 start();stamp(x,y,blink?face.replace("sasakwak","sasaaaak").replace("sssakak","ssskkkk"):face);stamp(x-2,y,'.yg/gyk/byk')
 stamp(sx-4,sy-2,'..dttjjjmj/dtmmjjttdd/.ttttddd')
 start();arm(false);return {hip,sy,sx,x,y}
}
const fs=require('fs'),meta=[]
const round=Math.round
function draw(tag,ticks,P,angle=0,air=false){
 let {hip,sy,sx,x,y}=pose(P)
 // mass model: torso, pelvis, head, thighs, calves, upper arms and forearms
 let mass=[[X,hip,16],[(X+sx)/2,(hip+sy)/2,33],[x+5,y+6,11]]
 for(let [k,v,b,z] of [P.near,P.rear])mass.push([X+.45*k,hip+.45*v,10],[X+.4*k+.6*b,hip+.4*v+.6*z,5])
 for(let [a,b,c,d] of [P.left,P.right])mass.push([sx+.5*a,sy+1+.5*b,3],[sx+.4*a+.6*c,sy+1+.4*b+.6*d,2])
 const center=[0,1].map(j=>mass.reduce((s,r)=>s+r[j]*r[2],0)/100)
 meta.push({fall:P.fall,tag,ticks,angle,air,center,sole:hip+P.near[3]+4})
}
function stand(c=0,lean=2,fall=6){
 return {lean,depth:11-Math.floor(c*.44),near:[0+c,9-c*.6,-6,18-c,0],rear:[7+Math.floor(c*.55),8-c*.55,7,18-c,0],left:[-4,6,-3,13],right:[2,7,4,13],fall,length:15,fast:false}
}
function clean(p){for(let k of ['near','rear','left','right'])p[k]=p[k].map(round);return p}
for(let i=0;i<16;i++){
 let p=stand();p.depth=[11,11,12,12,12,12,12,11,11,11,11,10,10,10,10,11][i]
 p.fall=[6,5,5,4,4,5,6,7,8,9,10,10,9,8,7,7][i]
 p.length=[15,16,17,17,18,18,17,17,16,15,14,14,14,14,15,15][i]
 p.left=[-4,6,-3+round(Math.sin(i*.39)),13];p.right=[2,7,4,13]
 p.blink=i==10
 draw('Idle',i==10?5:7,p)
}
function grounded(tag,rows){
 for(let [t,c,l,fall,L,R] of rows){
 let p=stand(c,l,fall);p.left=L;p.right=R;p.fast=c>2
 p.length=fall>8?13:17
 draw(tag,t,clean(p))
 }}
const prep=[
[3,0,2,6,[-4,6,-3,13],[2,7,4,13]],
[3,2,4,4,[-6,5,-7,12],[1,7,3,13]],
[2,5,7,1,[-7,3,-11,9],[-2,7,0,13]],
[2,8,9,-3,[-8,1,-14,4],[-4,6,-2,12]],
[2,4,6,2,[-6,5,-6,12],[2,7,9,8]]]
const landing=[
[2,1,4,-7,[-7,4,-10,10],[6,4,12,1]],
[2,5,7,-9,[-5,6,-4,12],[5,6,11,6]],
[3,8,9,-5,[-3,7,1,12],[4,7,10,10]],
[3,6,7,1,[-4,6,-3,13],[4,6,9,9]],
[3,3,4,7,[-5,6,-5,13],[3,7,7,12]],
[4,0,2,10,[-5,6,-4,13],[2,7,5,13]],
[4,0,2,8,[-4,6,-3,13],[2,7,4,13]]]
function flight(tag,rows){
 for(let [t,l,d,near,rear,left,right,fall,angle=0] of rows)
 draw(tag,t,{lean:l,depth:d,near,rear,left,right,fall,length:Math.round(17-Math.abs(fall)*.33)},angle,true)
}
const up=[
[2,4,11,[-1,9,-6,18,2],[8,6,6,16,2],[-6,5,-8,11],[6,3,10,-3],9],
[3,3,11,[-2,9,-8,17,3],[9,3,7,13,3],[-7,3,-12,7],[5,0,7,-7],13],
[3,4,10,[-2,9,-11,14,4],[10,0,8,10,3],[-7,1,-13,4],[4,-3,5,-10],14],
[3,5,10,[0,9,-10,12,4],[10,-3,9,7,3],[-7,0,-13,3],[6,-2,8,-9],12],
[3,6,9,[3,9,-7,10,5],[9,-4,10,6,2],[-8,0,-14,1],[7,0,12,-5],8],
[4,7,8,[5,7,-5,9,5],[10,-4,12,6,2],[-7,-1,-14,-1],[7,1,13,-1],4]]
const down=[
[4,7,8,[5,7,-5,10,5],[10,-3,13,6,1],[-7,-2,-14,-3],[7,2,14,2],0],
[3,6,9,[3,8,-6,13,4],[10,-1,14,8,1],[-7,-2,-13,-5],[6,3,13,4],-3],
[3,5,10,[1,9,-7,15,3],[9,2,13,11,1],[-7,-2,-14,-4],[6,4,12,6],-6],
[3,4,10,[0,9,-7,16,3],[9,4,11,14,1],[-7,0,-14,0],[6,4,12,5],-8],
[3,3,11,[-1,9,-6,18,2],[8,6,9,16,0],[-7,2,-13,6],[6,4,12,3],-9],
[2,3,11,[-1,9,-6,18,0],[7,8,7,18,0],[-7,3,-12,8],[6,4,12,2],-8]]
const kick=[
[3,8,8,[8,4,-2,7,5],[9,-5,12,5,2],[-6,4,-5,11],[6,3,11,8],1],
[2,9,7,[9,1,1,7,4],[8,-6,11,3,2],[-3,6,3,10],[5,5,10,8],-2],
[2,8,8,[10,-1,4,7,3],[7,-5,9,5,2],[2,7,9,8],[3,7,9,11],0],
[2,5,10,[9,-3,9,7,3],[3,8,-2,17,3],[6,4,12,1],[-5,6,-7,13],6],
[3,3,11,[9,-3,8,7,3],[-2,9,-7,18,2],[6,0,10,-6],[-7,3,-12,8],12],
[3,4,11,[10,-2,7,8,3],[-3,9,-11,15,4],[4,-4,6,-10],[-7,1,-14,4],15],
[3,5,10,[10,0,6,9,3],[-1,9,-10,12,4],[6,-2,11,-7],[-7,0,-14,0],11],
[3,6,9,[10,1,4,9,4],[4,8,-6,10,5],[7,1,13,-2],[-7,-1,-13,-4],6]]
const roll=[0,3,9,18,31,49,72,100,132,166,200,232,262,289,312,331,345,354,359,360].map((angle,i)=>{
 let q=Math.min(i,19-i)
 if(q<2){let r=[...(i<10?up[q]:down[5-q])];r[0]=2;r[8]=angle;return r}
 let k=Math.min(1,(q-1)/5),a=(x,y)=>round(x+(y-x)*k)
 return [2,a(5,8),a(10,8),[a(1,10),a(9,0),a(-8,2),a(14,7),4],[a(10,9),a(0,-5),a(11,4),a(10,4),3],i<10?[a(-6,4),a(4,6),a(-9,8),a(10,1)]:[a(-7,4),a(1,6),a(-13,8),a(3,1)],[a(6,5),a(1,6),a(11,9),a(-4,0)],round(7*Math.cos(angle*.01745)-3*k+3*Math.sin(i*.7)),angle]
})
for(let [tag,rows] of [['Salto',[...up,...down]],['Duplo',[...up,...kick,...down]],['Mortal',roll]]){
 grounded(tag,prep);flight(tag,rows);grounded(tag,landing)
}
fs.writeFileSync('poses.json',JSON.stringify(meta))
let buf=Buffer.alloc(W*H*4*cells.length)
cells.forEach((cell,i)=>cell.forEach((row,y)=>row.forEach((c,x)=>{if(c=='.')return;if(!colors[c])throw Error(c);buf.writeUInt32BE(parseInt(colors[c]+'ff',16),((i*H+y)*W+x)*4)})))
require('fs').writeFileSync('layers.bin',buf)
