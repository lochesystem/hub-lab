const {execFileSync:exec}=require('child_process')
const colors={k:'21172f',v:'3e2852',p:'674476',b:'763448',r:'bc412d',o:'f76b29',y:'ffbb49',s:'de7555',a:'ffb879',w:'fff0be',d:'18435d',t:'087980',j:'12b9a6',m:'82f4ce',h:'9fb2cd',l:'fafff2'}
const W=80,H=64
let cells=[],a
function start(){a=Array.from({length:H},()=>Array(W).fill('.'));cells.push(a)}
function dot(c,x,y){if(x<0||y<0||x>=W||y>=H)throw Error([x,y]);a[y][x]=c}
function stamp(x,y,t){t.split('/').forEach((row,j)=>[...row].forEach((c,i)=>{if(c!='.')dot(c,x+i,y+j)}))}
function line(c,x,y,u,v){let n=Math.max(Math.abs(x-u),Math.abs(y-v));for(let i=0;i<=n;i++)dot(c,Math.round(x+(u-x)*i/(n||1)),Math.round(y+(v-y)*i/(n||1)))}
function shape(c,...q){let ps=[];for(let i=0;i<q.length;i+=2)ps.push(q.slice(i,i+2))
for(let j=0;j<H;j++){let hits=[];ps.forEach(([x,y],i)=>{let [u,v]=ps[(i+1)%ps.length];if((y<=j&&v>j)||(v<=j&&y>j))hits.push(x+(j-y)*(u-x)/(v-y))});hits.sort((x,y)=>x-y);for(let i=0;i<hits.length;i+=2)line(c,Math.round(hits[i]),j,Math.round(hits[i+1]),j)}
ps.forEach((p,i)=>line(c,...p,...ps[(i+1)%ps.length]))}
Object.assign(colors,{n:'130f26',i:'334065',e:'a45a51',q:'f98d39',c:'dd9360',g:'ffdd78',z:'24607a',f:'89a3bf'})
const walk=[
 [5,41,8,52,1],[6,42,6,52,0],[6,42,4,52,0],[5,41,2,52,0],[3,41,0,52,0],[1,41,-2,52,0],[-1,41,-4,52,0],[-3,42,-6,52,0],
 [-4,43,-8,51,2],[-3,43,-9,49,3],[0,43,-8,47,3],[3,42,-5,46,3],[6,41,-1,47,2],[8,40,3,48,2],[8,40,7,49,0],[7,40,9,51,1]]
const run=[
 [8,42,10,52,0],[9,43,5,52,0],[8,44,0,52,0],[6,44,-5,52,0],[2,42,-10,51,2],[-2,40,-14,48,3],[-5,38,-17,44,4],[-7,37,-18,40,5],
 [-6,39,-17,39,5],[-3,41,-14,39,5],[2,43,-10,40,4],[7,41,-4,41,4],[10,37,2,45,3],[12,35,9,46,2],[11,36,14,46,1],[9,39,14,49,1]]
const boots=[
 ['.kbbbk/.kbrbk/.kbrrbk/.kbrecck/..kkkkkkk',-3,-1],
 ['.kbbbk/.kbrbk/.kbbrrecck/.kkkbbkkk/...kkk',-3,-1],
 ['kbbbk/kbrbk/.kbrbk/..kbrbk/...kbek/....kk',-2,-1],
 ['kbbk/kbrbk/.kbrk/.kbrk/..kbek/...kk',-2,-1],
 ['.kkbk/kbrbk/kbrk/kbbk/kbek/.kk',-2,-2],
 ['...kk/..kbbk/.krrbk/kbrkk/kbek/kk',-3,-2]]
// x,y silhouette of elbow and wrist for the arm opposite the stepping foot
const wa=[[-5,6,-7,12],[-6,6,-7,12],[-5,6,-6,13],[-3,6,-3,13],[-1,7,1,13],[1,7,5,12],[3,6,8,10],[4,6,10,8],[5,6,11,7],[5,6,11,7],[4,6,9,9],[2,7,6,11],[0,7,2,13],[-2,7,-2,13],[-4,6,-5,13],[-5,6,-6,12]]
const ra=[[-8,2,-12,8],[-7,4,-9,10],[-5,6,-4,12],[-2,7,4,11],[1,7,8,8],[4,6,11,4],[6,5,12,0],[7,4,13,-1],[7,4,13,-1],[6,5,11,0],[4,6,10,4],[1,7,8,8],[-3,7,3,11],[-6,5,-5,12],[-8,3,-11,10],[-9,1,-13,7]]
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
function make(fast,i){
 let j=i%8,hip=(fast?[34,36,37,36,34,32,31,32]:[34,35,35,34,33,33,33,34])[j]
 let lean=fast?[7,8,9,9,8,7,6,6][j]:2
 let sx=X+lean,sy=hip-(fast?9:11)
 function leg(far){
 let id=(i+(far?8:0))%16,[k,y,b,z,t]=(fast?run:walk)[id],x=X+k,u=X+b
 let [p,q,d,m,l]=['k','v','p','b','r'].map(c=>tint(c,far))
 strip(p,X,hip,x,y,4,3);strip(q,X,hip,x,y,3,2)
 strip(d,X+1,hip-1,x+1,y-1,1,1);if(!far)line("p",X,hip-1,x,y-1)
 strip(p,x,y,u,z,3,2);strip(m,x,y+1,u,z,2,1)
 line(l,x+1,y+1,u,z-1);if(!far)line('e',x+1,y+2,Math.round((x+u)/2)+1,Math.round((y+z)/2))
 stamp(x-2,y-2,tint('.pppv/vvvpk/vbbbk/.yrb',far))
 let [s,dx,dy]=boots[t];stamp(u+dx,z+dy,tint(s,far))
 }
 function arm(far){
 let id=(i+(far?8:0))%16,[a,b,c,d]=(fast?ra:wa)[id]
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
 start();leg(true);arm(true)
 start();leg(false)
 start()
 // sheath strapped behind belt
 let end=X-20,ty=hip+(fast?-1:9)+[0,-1,-1,-1,0,1,1,1][j]
 strip('k',X,hip-1,end,ty,2,1);line('i',X,hip-2,end,ty-1);stamp(end-1,ty-1,'yy/gb')
 line('k',X,hip-1,X+9,hip-5);line('b',X,hip-2,X+9,hip-6);stamp(X+8,hip-7,'yg/by');line('y',X+3,hip-6,X+6,hip-2)
 let tail=hip+(fast?-4:6)+[2,2,1,0,-1,-2,-1,1][j]
 let endx=X-(fast?16:13)
 shape('d',X-3,hip-4,X+4,hip-1,X-3,hip+4,endx-2,tail+3,endx+4,tail-2)
 shape('t',X-3,hip-3,X+2,hip,X-6,hip+2,endx-2,tail+2,endx+3,tail-2)
 line('j',X-4,hip-3,endx+1,tail-1);line('m',endx-2,tail+2,endx+2,tail+1)
 shape('k',sx-5,sy-1,sx+3,sy-1,sx+5,sy+3,X+4,hip-1,X-5,hip-1)
 shape('d',sx-4,sy,sx+3,sy,X+3,hip-2,X-4,hip-2)
 shape('t',sx-2,sy,sx+3,sy,sx+4,sy+3,X+2,hip-3,X-2,hip-3)
 line('j',sx+3,sy+2,X+1,hip-4);line('m',sx+2,sy+2,sx+3,sy+3)
 stamp(X-5,hip-3,'kbbbbbyygk/krbbbbbybk/.kkyykkk')
 start()
 let x=sx-4+(fast?3:0),y=sy-11
 let tip=x-(fast?19:16),fall=(fast?0:6)+[0,-2,-3,-2,0,2,3,2][j]

 let mid=fast?Math.round(fall*.5):2
 shape('k',x,y+2,x-4,y-2,x-9,y+mid-2,tip+4,y+fall-1,tip-2,y+fall-2,tip+2,y+fall+3,tip+7,y+fall+5,x-5,y+mid+4,x,y+5)
 shape('b',x-1,y+2,x-5,y-1,x-9,y+mid-1,tip+4,y+fall,tip,y+fall,tip+3,y+fall+3,tip+7,y+fall+4,x-6,y+mid+3)
 shape('r',x-2,y+2,x-6,y-1,x-10,y+mid-1,tip+3,y+fall+1,tip+7,y+fall+2,x-6,y+mid+1)
 line('o',x-5,y,x-10,y+mid);line('q',x-9,y+mid,tip+5,y+fall+1)
 line('o',x-7,y+mid+1,x-11,y+mid+1)
 dot('y',x-7,y+mid)
 stamp(x,y,face);stamp(x-2,y,'.yg/gyk/byk')
 stamp(sx-4,sy-2,'..dttjjjmj/dtmmjjttdd/.ttttddd')
 start();arm(false)
}
for(let f=0;f<2;f++)for(let i=0;i<16;i++)make(f,i)
let buf=Buffer.alloc(W*H*4*cells.length)
cells.forEach((cell,i)=>cell.forEach((row,y)=>row.forEach((c,x)=>{if(c=='.')return;if(!colors[c])throw Error(c);buf.writeUInt32BE(parseInt(colors[c]+'ff',16),((i*H+y)*W+x)*4)})))
require('fs').writeFileSync('layers.bin',buf)
