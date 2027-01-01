// Faísca • 64 x 40 • raiz (28,36). Desenho por agrupamentos de pixels
const fs=require('fs'),palette={_: '00050a',s:'e1886d',p:'f6c194',r:'933644',o:'dc4934',a:'ff8239',h:'ffc663',w:'fff1bf',b:'292043',v:'563385',l:'844bb4',y:'f3ac32',t:'b66426',f:'fffbd9'}
const poses=[
['idle',0],['idle',1],['idle',2],['idle',3],
...Array.from({length:8},(_,i)=>['run',i]),
...Array.from({length:4},(_,i)=>['jump',i]),
...Array.from({length:4},(_,i)=>['wind',i]),
...Array.from({length:8},(_,i)=>['hit',i]),
...Array.from({length:4},(_,i)=>['dash',i])]
for(let [index,[act,i]] of poses.entries()){
let pixels=Buffer.alloc(64*40*4)
function dot(x,y,c){if(!palette[c])return;x+=28;y+=36;if(x<0||x>=64||y<0||y>=40)throw Error([index,x,y]);pixels.writeUInt32BE(parseInt(palette[c]+'ff',16),4*(y*64+x))}
function stamp(x,y,...a){a.forEach((row,j)=>[...row].forEach((c,k)=>dot(x+k,y+j,c)))}
function rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let k=0;k<w;k++)dot(x+k,y+j,c)}
let run=act=='run',jump=act=='jump',wind=act=='wind',hit=act=='hit',dash=act=='dash',idle=act=='idle',n=i%4
let [x,y]=idle?[1,[0,-1,-1,0][i]]:run?[[3,3],[4,1],[4,-1],[4,0]][n]:jump?[[2,3],[3,-1],[2,-2],[1,0]][i]:wind?[[0,1],[-1,2],[-2,3],[-3,3]][i]:hit?[[2,2],[5,3],[6,3],[6,3],[5,3],[4,2],[3,1],[2,0]][i]:[5,4]
let tail=idle?0:wind?1:hit?2:dash?3:jump?[0,4,2,1][i]:[4,2,1,3,4,3,1,2][i]
function hair(){
 if(tail===0)stamp(x-12,y-24,'..aaaa',' .ahhaao',' aaaaaoo',' aaaaoo',' aaooo',' aaoor',' aooo',' aooo',' ooor',' oorr',' oor',' oro',' rooo','  roo','   r')
 if(tail===1)stamp(x-14,y-22,'        aaa','      aahhaao','     aaaaaooo','    aaaaaooo','   aaaaaoor','  aaaaooor','  aaaooor','  aoooor','  oooor',' oooor',' ooor','oor','r')
 if(tail===2)stamp(x-18,y-22,'           aaaa','         aaahhaao','       aaaaaaaaoo','    aaaaaaaaaooo','   aaaaaaaooooo',' aaaaaoooooorr','aaaoooooorr','oooorrr','rr')
 if(tail===3)stamp(x-20,y-22,'  aaaa       aaa','   aaaaaaaaahhhaao','    aaaaaaaaaaaaoo','  aaaaaaaaaaaaooo','aaaaaaoooooooorr',' ooooooooorr','    rrr')
 if(tail===4)stamp(x-16,y-25,'  aaa','  aaaaa','  aaaaaaaa','   aaaaaaaaaa','   aaaaaaahhaa','    aaaaooooaa','     oooooooo','        rrrr')
 stamp(x-7,y-20,'yy','wwy','wyy','tt')
}
hair()
if(run){
 let leg=[['    ______','    _______','     ______','     ____'],['    ________','   ________','  ____  ___','  __'],['       ______','     _________','   _____   ____','  ___       ___'],['    _________','    __________','     ____   ___','     ___']][n]
 stamp(-6,-4,...leg)
}else if(jump&&i>0){stamp(-5,-6,'   ________','  _________',' ____  ____','___    ____','        __')}
else if(hit&&i<=5||dash){stamp(-7,-4,'   ___________','  _____________',' _____      ___','____        ____')}
else stamp(-4,-5,' ________',' ________',' ________',' ___   __',' __    ___')
let bx=Math.floor(x/2),by=Math.floor(y*.65)
if(!idle&&!wind)stamp(bx-12,by-10,'        vvvv','      vvvvvvv','   lllllllllv',' lllllllllvv','llllllllvv','lvvvvvvv','vvvvvb','bb')
stamp(bx-5,by-12,'   bbbbbbb','  vvvvvvbbb',' llllllvvbb',' lllllvvvbb',' llllvvvvbb',' llvvvvvbbb',' vvvvvbbbb',' vvvvbbbb_',' vvvbbbb__',' vvvbb')
if(idle||wind)stamp(bx-6,by-8,' llllv',' llllv',' lllvv',' llvvv',' vvvvv',' vvvvb',' vvvvb',' vvvb')
if(idle)stamp(x-7,y-13,'  wwwww','  wwwh','  whh','  whh',' whh',' whh',' wh',' wh','  h')
else stamp(x-15,y-13+(i%2),'          wwwww','  wwwwwwwwwwwh',' wwwwhhhhhhhh','wwhh    hhh')
stamp(x-5,y-21,'   aaaaa','  aahhaaa',' aaaaaaaaa',' aaaaaaaaoo',' aaaaooooss',' aaao_spp_p',' aoos_ppp_p',' oorpppppp','  rwwwwwww','  wwwwwwwww','   hhhhhh')
if(idle&&i===3){rect(x,y-16,1,2,'p');rect(x+4,y-16,1,2,'p');rect(x,y-15,1,1,'_');dot(x+4,y-15,'_')}
function fist(a,b){stamp(a,b,'  yyyy',' yyhhhy','tyyhhhy','ttyyyyy','bttttt',' bb__')}
if(hit&&i<6){
 let len=[8,15,16,16,14,10][i]
 rect(x-2,y-11,len-2,5,'v');rect(x-2,y-11,len-2,2,'l');rect(x+len-7,y-12,2,6,'b')
 fist(x+len-5,y-13)
 if(i<5){
 let size=[5,10,11,10,7][i]
 for(let a=-size;a<=size;a++){
 let edge=Math.round(Math.sqrt(size*size-a*a)*.74),L=x+len+edge,Y=y-12+a
 if(i<3){rect(L-6,Y,7,1,'o');rect(L-4,Y,5,1,'y');rect(L-3,Y,3,1,'f')}
 else if((a+3)%5<2)rect(L+i-2,Y,2,1,i===3?'h':'o')
 }
 for(let k=0;k<7;k++){let X=[-4,4,13,10,20,0,19][k]+i*2,Y=[-19,-22,-18,-1,-16,-3,-6][k];rect(X,Y,Math.max(1,5-i),1,i<3?'h':'a')}
 }
}else if(wind){fist(x-9,y-11);for(let j=0;j<i+1;j++)stamp(x-11+j*3,y-12-((j+i)%3),' y','wh','o')}
else if(dash){fist(x-10,y-10);rect(-22,-9+i,12,1,'h');rect(-18,-4,13,1,'o')}
else if(run&&i>=4){fist(x+[-5,-3,-2,-4][n],y-9);stamp(x-11,y-9,'yyy','hyy','tyt')}else if(run||jump){fist(x-10+[1,0,2,3][n],y-10);stamp(x+2,y-10,'yyy','hyyt','tyyt',' tt')}
else {fist(x-6,y-9);stamp(x+3,y-10,' yy','hyy','yyt','ttt','bb')}
fs.writeFileSync('art/'+String(index).padStart(2,'0')+'.rgba',pixels)
}
