const $=s=>document.getElementById(s),c=$('cv'),g=c.getContext('2d'),pi=Math.PI,S=Math.sin,C=Math.cos;

let yaw=-1.05,pitch=.24,zoom=1,run=false,t=45,w,h,buf,zbuf,scale,visible=[],focus=111,span=610;
const rad=pi/180,order=[0,540,180,360],presets=[[0,1,4,5],[0,1,2,3,4,5,6,7,8,9],[0,1],[4,5]];
function mesh(parts){
 let v=[],f=[];
 for(let [axis,x,y,z,a,b,d,k,arc,start,n] of parts){
 let col=(axis==='b'?k:d).match(/../g).map(s=>parseInt(s,16)),o=v.length;
 function face(i,j,l,m){f.push([o+i,o+j,o+l,col],[o+i,o+l,o+m,col])}
 if(axis==='b'){
 for(let i=0;i<8;i++)v.push([x+(i&1?.5:-.5)*a,y+(i&2?.5:-.5)*b,z+(i&4?.5:-.5)*d]);
 for(let j of [0,1]){face(j,j+2,j+6,j+4);face(j*2,j*2+1,j*2+5,j*2+4);face(j*4,j*4+1,j*4+3,j*4+2)}continue}
 for(let i=0;i<=n;i++){
 let u=rad*(start+i*arc/n);
 for(let r of [a,k])for(let q of [-b/2,b/2]){
 let A=r*C(u),B=r*S(u);v.push(axis==='x'?[x+q,y+A,z+B]:axis==='z'?[x+A,y+B,z+q]:[x+A,y+q,z+B])}
 let j=i*4;
 if(i<n){face(j,j+1,j+5,j+4);if(k)face(j+2,j+3,j+7,j+6);face(j,j+2,j+6,j+4);face(j+1,j+3,j+7,j+5)}
 if(arc<360&&(i===0||i===n))face(j,j+1,j+3,j+2)
 }}
 return [v,f,v.map(()=>[0,0,0])]}
for(let g of groups)g[4]=mesh(g[4]);
function tri(a,b,d,col){
let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2],D=x*Y-y*X;if(Math.abs(D)<.001)return;
let nx=y*Z-z*Y,ny=z*X-x*Z,n=Math.hypot(nx,ny,D)*Math.sign(D),m=.52+.54*Math.max(0,(-.4*nx-.7*ny+.55*D)/n)+.28*Math.pow(Math.max(0,(-.21*nx-.4*ny+.892*D)/n),22);
let color=0xff000000|Math.min(255,col[0]*m)|Math.min(255,col[1]*m)<<8|Math.min(255,col[2]*m)<<16;
let x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],d[0]))),x1=Math.min(w-1,Math.max(a[0],b[0],d[0])),y1=Math.min(h-1,Math.max(a[1],b[1],d[1]));
for(let j=Math.max(0,Math.ceil(Math.min(a[1],b[1],d[1])));j<=y1;j++)for(let i=x0;i<=x1;i++){
let u=((i-a[0])*Y-(j-a[1])*X)/D,v=((j-a[1])*x-(i-a[0])*y)/D;
if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001){let depth=a[2]+u*z+v*Z,k=j*w+i;if(depth>zbuf[k]){zbuf[k]=depth;buf[k]=color}}}}
function draw(){
 let ratio=Math.min(1.7,(run?480:1024)/Math.max(c.clientWidth,c.clientHeight));
 w=Math.max(1,Math.round(c.clientWidth*ratio));h=Math.max(1,Math.round(c.clientHeight*ratio));
 if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;let im=g.createImageData(w,h);buf=new Uint32Array(im.data.buffer);zbuf=new Float32Array(w*h).fill(-Infinity);
 let A=C(yaw),B=S(yaw),U=C(pitch),V=S(pitch),lift=+$('lift').value;
 scale=zoom*Math.min(w/Math.max(595,span),h*Math.max(.64,1-92/c.clientHeight)/span);
 for(let [layer,kind,i,s,[v,f,p]] of groups){
 if(!visible[layer])continue;
 let q=(t+720-order[i])%720,a=0,X=0,Y=0,Z=0;
 if(kind==='rot')a=-t*rad;
 if(kind==='rod'||kind==='piston'){X=136.5-91*i;let b=Math.asin(45*S(q*rad)/140);Z=45*C(q*rad)+140*C(b);if(kind==='rod')a=b}
 if(kind==='valve'){let r=q-(s>0?360:180);if(r>0&&r<180)Z=-(s>0?lift:8)*S(rad*r)**2}
 if(kind==='cam'||kind==='drive'){Y=36*s;Z=310;a=rad*(kind==='cam'?((s>0?450:270)-q)/2:-t/2)}
 if(kind==='balance'){Y=43*s;Z=-109;a=2*t*rad*s}
 let ca=C(a),sa=S(a);
 for(let j=0;j<v.length;j++){
 let point=v[j],x=point[0]+X,y=point[1]*ca-point[2]*sa+Y,z=point[2]*ca+point[1]*sa+Z-focus,d=x*A+y*B;
 p[j][0]=w/2+scale*(y*A-x*B);p[j][1]=h*.48-scale*(z*U-d*V);p[j][2]=scale*(d*U+z*V)}
 for(let j=0;j<f.length;j++){let l=f[j];tri(p[l[0]],p[l[1]],p[l[2]],l[3])}
 }
 g.putImageData(im,0,0);
 $('states').innerHTML=order.map((u,i)=>{let j=Math.floor(((t+720-u)%720)/180);return '<span style="color:'+['#ffbf6a','#f79780','#68e1d4','#c4d2ec'][j]+'">№'+(i+1)+' · '+['Рабочий ход','Выпуск','Впуск','Сжатие'][j]+'</span>'}).join('');
 $('deg').value=Math.floor(t)+'° / 720°';$('ang').value=t;$('lv').value=lift+' мм';
 $('disp').value=(185-45*C(t*rad)-Math.sqrt(140**2-(45*S(t*rad))**2)).toFixed(2).replace('.',',')+' мм'
}
$('layers').innerHTML=names.map((n,i)=>'<label><input type="checkbox" id="l'+i+'">'+n+'</label>').join('');
function view(i){
 visible=names.map((_,k)=>$('l'+k).checked=presets[i].includes(k));zoom=1;focus=[116,113,51,170][i];span=[590,670,480,500][i];
 ;[...$('views').children].forEach((b,j)=>b.className=i===j?'on':'');draw()}
$('layers').onchange=()=>{visible=names.map((_,k)=>$('l'+k).checked);focus=115;span=660;zoom=1;for(let b of $('views').children)b.className='';draw()};
[...$('views').children].forEach((b,i)=>b.onclick=()=>view(i));
let last,req;
function frame(now){t=(t+Math.min(150,now-last)*.105)%720;last=now;draw();req=requestAnimationFrame(frame)}
function stop(){cancelAnimationFrame(req);run=false;$('go').textContent='▶ Пуск'}
$('go').onclick=()=>{if(run){stop();draw();return}run=true;last=performance.now();$('go').textContent='Ⅱ Пауза';req=requestAnimationFrame(frame)};
$('ang').oninput=e=>{stop();t=+e.target.value;draw()};$('lift').oninput=draw;
$('next').onclick=()=>{stop();t=(t+180)%720;draw()};
$('plus').onclick=()=>{zoom=Math.min(3,zoom*1.2);draw()};$('minus').onclick=()=>{zoom=Math.max(.6,zoom/1.2);draw()};
$('reset').onclick=()=>{stop();yaw=-1.05;pitch=.24;t=45;$('lift').value=8;view(0)};

const fingers=new Map();
let pending=false;
function redraw(){if(!pending&&!run){pending=true;requestAnimationFrame(()=>{pending=false;if(!run)draw()})}}
function distance(){let [a,b]=fingers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
c.onpointerdown=e=>{
 if(fingers.size>=2)return;
 fingers.set(e.pointerId,[e.clientX,e.clientY]);c.setPointerCapture(e.pointerId)
};
c.onpointermove=e=>{
 let old=fingers.get(e.pointerId);if(!old)return;
 let before=fingers.size===2?distance():0;
 fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(fingers.size===2){if(before>2)zoom=Math.max(.6,Math.min(3,zoom*distance()/before))}
 else{yaw-=(e.clientX-old[0])*.01;pitch=Math.max(-1.5,Math.min(1.5,pitch+(e.clientY-old[1])*.01))}
 redraw()
};
c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>fingers.delete(e.pointerId);
document.addEventListener('visibilitychange',()=>{if(document.hidden){fingers.clear();stop()}else redraw()});
window.addEventListener('resize',()=>{fingers.clear();redraw()});
c.onwheel=e=>{e.preventDefault();zoom=Math.max(.6,Math.min(3,zoom*Math.exp(-e.deltaY*.001)));draw()};view(0);