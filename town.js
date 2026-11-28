/* Fernando's town: world, buildings, motion and interaction. Text lives in content.js. */
(function(){
/* ================= content (see content.js) ================= */
const ORDER=['organizer','ad-omnia','ad-astra','beefup','kademlia','tedx','lab','awards','origami','about'];
const EXTRA=['lab','awards','origami','about'],PROJ=ORDER.filter(i=>!EXTRA.includes(i));
const $=s=>document.querySelector(s);
let P=SITE.L.P;const U=()=>SITE.L.ui;

const stage=$('#stage'),cv=$('#town'),card=$('#card'),tag=$('#tag'),toastEl=$('#toast');
const S={};PROJ.forEach(i=>S[i]=false);
let toastT;
function toast(msg,ms=3600){toastEl.innerHTML=msg;toastEl.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('show'),ms)}
function renderProgress(){const n=PROJ.filter(i=>S[i]).length;
 document.querySelectorAll('.plank').forEach(b=>b.classList.toggle('done',!!S[b.dataset.id]||SEEN.has(b.dataset.id)));return n}
const SEEN=new Set();
const placeName=id=>{const s=P[id].place.replace(/^(The|O|A|Os|As) /,'');return SITE.lang==='pt'?s[0].toUpperCase()+s.slice(1):s.replace(/\b\w/g,c=>c.toUpperCase())};
function renderPlanks(){$('#sign').innerHTML=ORDER.map((id,i)=>`<button class="plank" type="button" data-id="${id}" style="--i:${i};--n:${ORDER.length}"><span class="ck" aria-hidden="true">✓</span><span class="pl"><b>${placeName(id)}</b><small>${P[id].name}</small></span></button>`).join('');renderProgress()}
renderPlanks();
let signT;$('#gobtn').addEventListener('click',()=>{const s2=$('#sign'),o=s2.hidden||s2.classList.contains('closing');$('#gobtn').setAttribute('aria-expanded',String(o));clearTimeout(signT);
 if(o){s2.classList.remove('closing');s2.hidden=false;return}
 const n=s2.children.length;s2.classList.add('closing');signT=setTimeout(()=>{s2.hidden=true;s2.classList.remove('closing')},matchMedia('(prefers-reduced-motion: reduce)').matches?0:320+n*25)});
$('#help').addEventListener('click',()=>{const h=$('#helpbox'),o=h.hidden;h.hidden=!o;$('#help').setAttribute('aria-expanded',String(o))});
renderProgress();
const localTime=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
let manual=null;
const isNightNow=()=>{const h=new Date().getHours();return h>=18||h<7};
const nightGoal=()=>manual===null?isNightNow():manual;
const SUNI='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',MOONI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
function renderClock(){const n=nightGoal();$('#clock').innerHTML=`${n?MOONI:SUNI}<span>${localTime()}</span>`;$('#clock').title=n?U().toDay:U().toNight;stage.classList.toggle('night',n);document.documentElement.dataset.theme=n?'dark':'light'}
renderClock();setInterval(renderClock,30000);
$('#clock').addEventListener('click',e=>PAGE.morph(e,()=>{manual=!nightGoal();renderClock()},true));
SITE.onLang(()=>{P=SITE.L.P;renderPlanks();renderClock()});

if(!window.THREE||!window.VOX){stage.classList.add('nogl');return}
let ldT=0;
const lstep=async(p,n)=>{const ld=$('#loader');ld.style.setProperty('--p',p);$('#ldpct').textContent=Math.round(p*100)+'%';
 if(n){ld.querySelectorAll('[data-s]').forEach(c=>c.classList.toggle('on',+c.dataset.s<=n));$('#ldcap').textContent=U().build[n-1]}
 if(n||performance.now()-ldT>45){await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));ldT=performance.now()}};
setTimeout(()=>init().catch(e=>{console.error(e);stage.classList.add('nogl')}),30);

/* ================= world ================= */
async function init(){
await lstep(.03,1);
const T3=THREE,{rnd,col,vars,shade,Grid,mesh,voxMat,voxMesh}=VOX,K=KIT,KC=K.C,V=(x,y,z)=>new T3.Vector3(x,y,z);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SX=126,SZ=130,R=2,FX=SX*R,FZ=SZ*R,SW=.5; /* coarse units for layout, fine voxels (R per unit) for geometry; SW = sidewalk height */
const f=v=>Math.round(v*R);
VOX.initStatic(FX,-10,150,FZ);
const W=new Grid(0,-10,0,FX,64,FZ);
const C={base:col('#4a4440'),base2:col('#3f3a36'),asph:vars('#41454c',3,.014),asphD:col('#3a3e45'),line:col('#ece7dc'),lineY:col('#e8c547'),pave:vars('#dcd6cb',2,.012),joint:col('#cbc4b8'),kerb:col('#b2ab9f'),
  stone:vars('#c0b5a3',3,.03),stoneD:col('#a89d8b'),cap:col('#ddd4c4'),canalF:col('#1b3640'),grass:vars('#6aa84c',3,.035),calcD:col('#3d424a'),calcL:vars('#efe9de',2,.012),park:vars('#4b4f57',2,.012),
  path:vars('#cdbb9c',2,.03),red:col('#c63c2f')};
const RX=[[34,46]];
const inRoadX=x=>RX.some(([a,b])=>x>=a&&x<b);
function zone(x,z){if(x>=53&&x<67&&z>=68&&z<84)return'road';if(x>=80&&x<92&&z<34)return'road';if(z>=34&&z<50)return inRoadX(x)?'bridge':'canal';if(x>=80&&x<92&&z>=50)return(z>=84&&z<96)?'bridge':'canal';if(z>=84&&z<96)return'road';if(inRoadX(x))return'road';return'block'}
const zf=(x,z)=>zone(Math.floor(x/R),Math.floor(z/R));
const wet=(x,z)=>{if(x<0||z<0||x>=FX||z>=FZ)return null;const t=zf(x,z);return t==='canal'||t==='bridge'};
for(let x=0;x<FX;x++)for(let z=0;z<FZ;z++){
  const t=zf(x,z);
  if(t==='canal'||t==='bridge'){W.box(x,-10,z,x+1,-9,z+1,C.base);W.set(x,-9,z,C.canalF);
    let wall=false;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]])if(wet(x+dx,z+dz)===false){wall=true;break}
    if(t==='canal'){if(wall){W.box(x,-8,z,x+1,0,z+1,C.stone);for(let y=-8;y<0;y++)if(y%3===0)W.set(x,y,z,C.stoneD);W.set(x,0,z,C.cap)}continue}
    if(wall)W.box(x,-8,z,x+1,-1,z+1,C.stone);W.box(x,-4,z,x+1,-1,z+1,C.stone);W.set(x,-1,z,C.asph);
    if([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>{const xx=x+dx,zz=z+dz;return xx>=0&&zz>=0&&xx<FX&&zz<FZ&&zf(xx,zz)==='canal'})){W.set(x,0,z,C.stone);W.set(x,1,z,C.stone);W.set(x,2,z,((x+z)%4===0)?C.stone:0);W.set(x,3,z,C.cap)}
    continue}
  if(t==='road'){W.box(x,-10,z,x+1,-1,z+1,C.base);W.set(x,-1,z,C.asph);continue}
  W.box(x,-10,z,x+1,0,z+1,C.base);W.set(x,0,z,(x%5===0||z%5===0)?C.joint:C.pave);
}
for(let x=0;x<FX;x++)for(let z=0;z<FZ;z++){const t=zf(x,z);if(t!=='block'&&t!=='strip')continue;
  if([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>{const nx=x+dx,nz=z+dz;if(nx<0||nz<0||nx>=FX||nz>=FZ)return false;const n=zf(nx,nz);return n==='road'||n==='bridge'||n==='canal'}))W.set(x,0,z,C.kerb)}
/* road markings */
for(const[a,b]of RX){const cx=(a+b)*R/2;for(let z=0;z<FZ;z++){if(z>=152&&z<204)continue;if(z%10<5){W.set(cx,-1,z,C.line)}if(!(z>=68&&z<100)){W.set(a*R+1,-1,z,C.line);W.set(b*R-2,-1,z,C.line)}}
  for(let x=a*R+2;x<b*R-2;x++)for(const z0 of[152,192])for(let z=z0;z<z0+12;z++)if(x%4<2)W.set(x,-1,z,C.line);for(let x=cx;x<b*R-2;x++)W.set(x,-1,205,C.line)}
const XW=[[27,33],[47,53]];
for(let x=0;x<FX;x++){const xc=x/R;if(inRoadX(Math.floor(xc))||XW.some(([a,b])=>xc>=a&&xc<b))continue;if(x%10<5)W.set(x,-1,180,C.line);W.set(x,-1,169,C.line);W.set(x,-1,190,C.line)}
for(const[a,b]of XW)for(let x=a*R;x<b*R;x++)for(let z=170;z<190;z++)if(z%4<2)W.set(x,-1,z,C.line);
for(const[a,b]of RX){for(let x=a*R+2;x<(a+b)*R/2;x++){W.set(x,-1,150,C.line)}}
/* surface painters, coarse rectangles, fine pattern */
const paint=(x0,z0,x1,z1,fn)=>{for(let x=x0*R;x<x1*R;x++)for(let z=z0*R;z<z1*R;z++){const c=fn(x,z);if(c)W.set(x,0,z,c)}};
const calc=(x,z)=>((z+Math.round(3.2*Math.sin(x*.21)))%13+13)%13===0?C.calcD:C.calcL;
const grass=()=>C.grass;
/* A0 campus lawn */
paint(2,19,32,32,(x,z)=>(x>=30&&x<38)?C.path:C.grass);
K.hedge(W,4,38,30,40,1,3);K.hedge(W,38,38,64,40,1,3);
K.tree(W,10,48,1,6,7);K.tree(W,54,48,1,6,7);K.tree(W,16,60,1,4,5,1);K.tree(W,48,60,1,5,6,1);
K.bench(W,24,50,false);K.bench(W,42,50,false);K.planter(W,6,56);K.planter(W,56,56);
for(let k=0;k<20;k++){const x=4+Math.floor(rnd()*56),z=42+Math.floor(rnd()*20);if(x<28||x>40)W.set(x,1,z,KC.flowers[k%5])}
K.lamp(W,28,64,[1,0]);K.lamp(W,39,64,[-1,0]);
/* A1 tower: parking and plaza */
paint(66,3,79,31,(x,z)=>((z-6)%14===0&&x!==144&&x!==145)?C.line:(x===144||x===145)?C.lineY:C.park);
[[8,'#e9e6df','x-',132],[22,'#2a6fd1','x+',146],[50,'#c63c2f','x-',132],[36,'#3a3f47','x+',146]].forEach(([z,c,d,x])=>K.placeCells(W,K.carCells(c),x,0,z,d));
paint(48,20,64,31,calc);
K.tree(W,100,52,1,5,6);K.tree(W,122,54,1,5,6);K.bench(W,108,48,true);K.planter(W,116,44);K.lamp(W,96,60,[1,0]);K.lamp(W,127,42,[-1,0]);K.bikes(W,104,56,4);
/* A2 houses: back yards */
paint(93,14,125,17,grass);for(let x=190;x<248;x+=14)K.tree(W,x,30,1,3,4,1);for(let x=188;x<250;x+=6)W.set(x,1,28,C.stoneD);
K.lamp(W,186,62,[1,0]);K.lamp(W,246,62,[-1,0]);
W.box(214,1,60,216,6,62,C.red);W.box(214,6,60,216,7,62,col('#f0d34a'));
/* B0 gym plaza */
paint(2,69,32,82,(x,z)=>calc(x+7,z));
K.tree(W,8,152,1,6,7);K.tree(W,56,152,1,6,7);K.bench(W,20,158,true);K.bench(W,34,158,true);K.bikes(W,16,142,6);K.bin(W,48,160);K.planter(W,44,140);
paint(27,53,32,67,grass);K.hedge(W,54,106,64,108,1,3);K.tree(W,58,120,1,4,6,1);
K.lamp(W,2,162,[1,0]);K.lamp(W,62,140,[-1,0]);
/* B1 plaza with calçada */
paint(46,50,80,84,(x,z)=>(x>=100&&x<136&&z>=112&&z<136)||(x>=106&&x<134&&z>=136)?0:calc(x,z));
for(let x=106;x<134;x++)for(let z=136;z<142;z++)if(((x+z)>>1)%3===0)W.set(x,-1,z,col('#e8c547'));
K.tree(W,96,148,1,6,7);K.tree(W,150,120,1,6,7);K.tree(W,150,152,1,4,6,1);K.bench(W,138,158,true);K.planter(W,98,140);K.planter(W,140,144);K.lamp(W,94,104,[1,0]);K.lamp(W,156,164,[0,-1]);
/* traffic light poles */
const TL=[];function tlight(x,z,j,g){W.box(f(x),1,f(z),f(x)+1,19,f(z)+1,KC.pole);W.box(f(x),1,f(z),f(x)+2,2,f(z)+2,KC.pole2);TL.push({x,z,j,g})}
tlight(33,83,0,'v');tlight(46,83,0,'v');tlight(33,103,0,'v');tlight(46,103,0,'v');tlight(33,96,0,'h');tlight(46,96,0,'h');
/* B2 theatre plaza */
paint(92,70,126,84,(x,z)=>calc(x+11,z+3));
K.tree(W,188,158,1,5,6);K.tree(W,246,158,1,5,6);K.lamp(W,186,142,[1,0]);K.lamp(W,248,142,[-1,0]);K.bench(W,196,148,false);K.planter(W,236,144);
/* access lane between the tower and the post office: serves the car park and the post office, ends at the canal */
for(let z=0;z<56;z+=6)for(let q=0;q<3;q++){W.set(171,-1,z+q,C.line);W.set(172,-1,z+q,C.line)}
for(let x=161;x<183;x++)for(const z of[58,59])W.set(x,-1,z,C.line);for(let x=162;x<183;x+=5)K.bollard(W,x,64,0);
/* C0: the lab's garden */
paint(0,112,34,130,(x,z)=>(x>=30&&x<36)?C.path:calc(x+2,z));
K.tree(W,6,232,1,5,6);K.tree(W,60,236,1,5,6,1);K.tree(W,10,252,1,4,5);K.bench(W,20,242,true);K.bench(W,40,242,true);K.bikes(W,48,248,5);K.planter(W,4,214);K.planter(W,58,214);
K.lamp(W,2,228,[1,0]);K.lamp(W,66,252,[-1,0]);K.bin(W,28,254);
/* C1: the park, built around the paper sculpture on an island in a round pool */
{const pondC=col('#3d9fc0'),pondD=col('#2f8bab'),stoneP=vars('#cfc6b4',2,.03),pv=vars('#e2dccf',2,.015),cap=col('#ddd4c4'),CX=126,CZ=226;
 paint(46,96,80,130,(x,z)=>{const d=Math.hypot(x-CX,z-CZ);if(d<23)return pv;if(d<24.5)return stoneP;
   if((Math.abs(x-CX)<2&&z<CZ)||(Math.abs(z-CZ)<2&&x<CX)||(Math.abs(x-CX)<2&&z>CZ))return C.path;return C.grass});
 for(let x=CX-18;x<=CX+18;x++)for(let z=CZ-18;z<=CZ+18;z++){const d=Math.hypot(x-CX,z-CZ);
   if(d<15){W.set(x,0,z,0);W.set(x,-1,z,d<12?pondD:pondC)}else if(d<16.6){W.set(x,0,z,stoneP);W.set(x,1,z,cap)}
   if(d<6.2)W.box(x,-1,z,x+1,9,z+1,stoneP);if(d<6.8&&d>=6.2)W.box(x,-1,z,x+1,1,z+1,stoneP);if(d<6.8)W.set(x,9,z,cap)}
 for(let z=CZ+8;z<CZ+16;z+=3)W.box(CX-1,-1,z,CX+2,1,z+2,stoneP);
 for(const[x,z]of[[98,198],[154,198],[98,254],[154,254]])K.tree(W,x,z,1,5,6,(x+z)%3?0:1);K.tree(W,100,214,1,4,5);K.tree(W,152,238,1,4,5,1);
 for(const[x,z]of[[109,209],[141,209],[109,241],[141,241]])K.bench(W,x,z,true);
 for(let k=0;k<36;k++){const x=93+Math.floor(rnd()*66),z=193+Math.floor(rnd()*66),c0=W.get(x,0,z);if(C.grass.includes(c0)&&!W.get(x,1,z))W.set(x,1,z,KC.flowers[k%5])}
 K.lamp(W,104,204,[1,0]);K.lamp(W,148,204,[-1,0])}
/* C2: the street where the fire starts, with the awards podium on its paved corner */
{const pv=vars('#e2dccf',2,.015);paint(92,112,126,130,(x,z)=>(z>=226&&z<230)?C.path:(x>=194&&x<248&&z>=230&&z<258)?pv:C.grass)}
K.tree(W,188,240,1,5,6);K.tree(W,186,254,1,4,5);K.tree(W,250,244,1,4,5,1);K.bench(W,212,255,true);K.bench(W,230,255,true);K.lamp(W,186,228,[1,0]);K.lamp(W,250,256,[-1,0]);
/* tiny 3x5 pixel font for signs */
const FONT={'0':'111101101101111','1':'010110010010111','2':'111001111100111','5':'111100111001111','9':'111101111001111','\u20ac':'01111000111010000111','L':'100100100100111','G':'111100101101111','3':'111001111001111','B':'110101110101110','M':'101111111101101','%':'101001010100101','-':'000000111000000','P':'110101110100100','R':'110101110101101','O':'111101101101111','A':'010101111101101','D':'110101101101110','S':'011100010001110','F':'111100110100100','E':'111100110100111','?':'110001010000010','!':'010010010000010','+':'000010111010000','V':'101101101101010','I':'111010010010111','.':'000000000000010',' ':'000000000000000'};
function textW(str){return[...str].reduce((a,ch)=>a+(FONT[ch]||FONT[' ']).length/5+1,0)-1}
function drawText(set,str,x0,y0,c){let x=x0;[...str].forEach(ch=>{const g=FONT[ch]||FONT[' '],w=g.length/5;for(let r=0;r<5;r++)for(let q=0;q<w;q++)if(g[r*w+q]==='1')set(x+q,y0+4-r,c);x+=w+1})}
await lstep(.18,2);
/* ================= buildings ================= */
const B={};
const glowAll={value:0},glowTh={value:0},MAT=voxMat(glowAll),MAT_TH=voxMat(glowTh);
const brick=vars('#b1553c',4,.04),brickM=col('#9b4a34');
const DEF=[
 {id:'organizer',x:5,z:3,w:24,d:14,floors:3,wall:'#b1553c',base:'#8d867c',band:'#d3cdc2',trim:'#ece6db',cap:'#d6d0c5',frameC:'#e9e3d8',ww:3,pp:6,wh:8,wy:2,acs:3,vents:3,stair:true,
  wallFn:(x,y,z,al,c)=>c===brick[0]||true?null:null,wallC:brick,
  extra(c){const{X0,X1,Z1,y0,mid,put}=c,T=c.C.TRIM,a0=mid-X0;for(let a=a0-7;a<a0+7;a++)for(let d=-1;d>=-6;d--)put('f',a,y0+10,d,T);for(const a of[a0-7,a0+6])for(let y=y0;y<y0+10;y++)put('f',a,y,-6,T);
   for(let a=a0-4;a<a0+4;a++)put('f',a,y0+11,-1,col('#2f3a4a'))},
  inside(c){const{F,X0,X1,Z0,y0,fh}=c,pal=[col('#ff6b6b'),col('#4dabf7'),col('#ffd43b'),col('#69db7c')],wh=col('#ffffff'),hd=col('#2f3a4a');
   for(let x=X0+6;x<X0+32;x++)for(let y=y0+2;y<y0+9;y++){let k=wh;if(y===y0+8)k=hd;else if((x-X0)%4===1||(y-y0)%3===1)k=col('#dde3ea');else if((x*7+y*3)%5<3)k=pal[((x>>2)+(y>>1))%4];F.set(x,y,Z0+2,k)}
   for(const z of[Z0+10,Z0+16])for(let x=X0+6;x<X1-6;x++){if((x-X0)%10>=8)continue;F.set(x,y0+2,z,KC.wood);F.set(x,y0+2,z+1,KC.wood);if((x-X0)%10===0||(x-X0)%10===7){F.box(x,y0,z,x+1,y0+2,z+1,KC.dark)}if((x-X0)%10===3)F.box(x,y0+3,z,x+2,y0+4,z+1,KC.dark);if((x-X0)%5===2)F.box(x,y0,z+3,x+1,y0+2,z+4,col('#3d5a80'))}
   const bk=[col('#6d4c33'),col('#e07a5f'),col('#3d5a80'),col('#f2cc8f'),col('#81b29a')];for(let x=X0+4;x<X1-4;x++)for(let y=y0+fh;y<y0+fh+8;y++)F.set(x,y,Z0+2,(y-y0-fh)%4===3?KC.wood:bk[(x*3+y)%5]);
   for(let r=0;r<4;r++)for(let x=X0+6;x<X1-6;x++)if((x-X0)%8)F.set(x,y0+2*fh,Z0+10+r*3,col('#3d5a80'));for(let x=X0+12;x<X1-12;x++)for(let y=y0+2*fh+2;y<y0+2*fh+9;y++)F.set(x,y,Z0+2,col('#f4f6f8'))}},
 {id:'ad-astra',x:49,z:4,w:14,d:14,floors:5,wall:'#e6e3dc',base:'#8f8a81',band:'#2f6db4',trim:'#cdd2d6',cap:'#c8cbcf',frameC:'#c4cad0',ww:6,pp:7,wh:6,wy:3,acs:1,vents:1,quoin:true,
  extra(c){const{F,X0,Z0,ytop}=c,m=KC.metal,cx=X0+14,cz=Z0+14;F.box(cx,ytop+1,cz,cx+2,ytop+32,cz+2,m);for(let y=ytop+4;y<ytop+30;y+=3)F.box(cx-1,y,cz-1,cx+3,y+1,cz+3,KC.metalL);
   for(const y of[ytop+14,ytop+22])F.box(cx-5,y,cz,cx+7,y+1,cz+1,m);F.box(cx,ytop+32,cz,cx+2,ytop+33,cz+2,col('#ff3b30','#ff2a1a'));
   const dish=(x,y,z,r)=>{for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++)if(dx*dx+dy*dy<=r*r+1)F.set(x+dx,y+dy,z,col('#f2f3f4'));F.set(x,y,z+1,m);F.set(x,y,z+2,m);F.box(x,ytop+1,z-2,x+1,y-r,z-1,m)};dish(X0+6,ytop+6,Z0+8,3);dish(X0+22,ytop+5,Z0+22,2)},
  inside(c){const{F,X0,X1,Z0,y0,fh}=c,led=col('#3ddc84','#3ddc84'),scr=col('#1b2633'),cy=col('#4dd0e1','#4dd0e1'),bars=[col('#3ddc84','#30c070'),col('#ffd43b','#ffcc33'),col('#ff6b6b','#ff4040')];
   for(let x=X0+4;x<X1-4;x+=4)for(let y=y0;y<y0+9;y++)F.box(x,y,Z0+3,x+2,y+1,Z0+7,(y%2&&x%8===4)?led:KC.dark);
   for(let f=1;f<5;f++){const yb=y0+f*fh;for(let x=X0+4;x<X1-4;x++){for(let y=yb+2;y<yb+7;y++){const h=yb+2+((x*7+f*3)%5);F.set(x,y,Z0+2,f===2?(y<h?bars[(y-yb)%3]:scr):(y===yb+4&&x%3?cy:scr))}F.set(x,yb+2,Z0+10,KC.wood);if(x%5===0)F.box(x,yb,Z0+10,x+1,yb+2,Z0+11,KC.dark)}}}},
 {id:'kademlia',x:94,z:17,w:13,d:12,floors:2,wall:'#f2e8d5',base:'#c63c2f',band:'#c63c2f',trim:'#fbf7ef',roof:'tile',door:'#7a1f19',ww:4,pp:8,wh:6,shutter:'#a83228',chimney:2,
  extra(c){const{y0,put,mid,X0}=c,a0=mid-X0+5,wh=col('#ffffff'),r=col('#d62f22');for(let i=0;i<5;i++)for(let j=0;j<5;j++)put('f',a0+i,y0+2+j,-1,(i===j||i===4-j)?r:(i===0||j===0||i===4||j===4)?col('#8a2018'):wh)},
  inside(c){const{F,X0,X1,Z0,y0}=c,lt=col('#fffdf5');for(let x=X0+4;x<X1-4;x++)for(let y=y0;y<y0+9;y++)F.set(x,y,Z0+2,((x-X0)%3===0||(y-y0)%3===0)?KC.wood:(x*y)%4?lt:col('#f4e2b8'));
   F.box(X0+4,y0,Z0+12,X1-4,y0+4,Z0+14,KC.floor);F.box(X0+4,y0+4,Z0+12,X1-4,y0+5,Z0+14,col('#d9c3a5'));F.box(X0+8,y0+5,Z0+12,X0+10,y0+6,Z0+13,KC.dark)}},
 {id:'about',x:109,z:17,w:10,d:12,floors:2,wall:'#fbfaf6',stripe:'#2e6db4',sw:3,trim:'#ffffff',base:'#2e6db4',band:'#ffffff',roof:'tile',door:'#2e6db4',ww:4,pp:8,wh:6,quoin:true,balcony:[1],
  inside(c){const{F,X0,X1,Z0,y0,fh}=c,code=[col('#3ddc84','#30c070'),col('#4dabf7','#40a0ff'),col('#1f2a36')];
   F.box(X0+3,y0+3,Z0+2,X0+11,y0+4,Z0+5,KC.wood);F.box(X0+3,y0,Z0+3,X0+4,y0+3,Z0+4,KC.dark);F.box(X0+10,y0,Z0+3,X0+11,y0+3,Z0+4,KC.dark);
   for(let x=X0+4;x<X0+10;x++)for(let y=y0+4;y<y0+8;y++)F.set(x,y,Z0+2,y===y0+4?KC.dark:code[(x+y)%3]);
   F.box(X0+6,y0,Z0+7,X0+9,y0+3,Z0+10,col('#2e6db4'));
   for(let y=y0;y<y0+9;y++)for(let x=X1-8;x<X1-3;x++)F.set(x,y,Z0+2,(y-y0)%3===2?KC.wood:[col('#e07a5f'),col('#3d5a80'),col('#f2cc8f'),col('#81b29a')][(x+y)%4]);
   F.box(X0+4,y0,Z0+14,X0+14,y0+2,Z0+18,col('#4b6a8f'));F.box(X0+4,y0+2,Z0+14,X0+14,y0+4,Z0+15,col('#4b6a8f'));F.box(X1-5,y0,Z0+16,X1-3,y0+2,Z0+18,col('#c46a3a'));F.box(X1-6,y0+2,Z0+15,X1-2,y0+5,Z0+19,KC.leaf2);
   F.box(X0+4,y0+fh,Z0+4,X0+12,y0+fh+2,Z0+14,col('#f4f1ea'));F.box(X0+4,y0+fh,Z0+3,X0+12,y0+fh+4,Z0+4,KC.wood);F.box(X0+4,y0+fh+2,Z0+4,X0+12,y0+fh+3,Z0+8,col('#e07a5f'))}},
 {id:'beefup',x:4,z:53,w:22,d:14,floors:2,wall:'#2c3039',wallC:vars('#2c3039',2,.02),base:'#1f2228',band:'#ff7a1a',trim:'#454b57',cap:'#ff7a1a',frameC:'#3b404b',ground:'shop',signC:'#ff7a1a',ww:9,pp:11,wh:7,wy:2,acs:2,
  extra(c){const{F,X1,Z0,Z1,mid,ytop}=c,o=col('#ff7a1a'),wl=col('#ffffff','#fff2e0');for(let x=mid-12;x<mid+12;x++)for(let y=ytop+3;y<ytop+9;y++)F.set(x,y,Z1-1,(y>ytop+4&&y<ytop+7&&x>mid-10&&x<mid+10&&(x%3))?wl:o);
   F.box(X1-6,ytop+1,Z0+6,X1-5,ytop+22,Z0+7,KC.metalL);F.set(X1-6,ytop+22,Z0+6,KC.metal)},
  inside(c){const{F,X0,X1,Z0,y0}=c;for(let x=X0+4;x<X1-4;x++)for(let y=y0+2;y<y0+9;y++)F.set(x,y,Z0+2,(x-X0)%8===0?KC.dark:col('#cfe3ea'));
   for(let x=X0+8;x<X1-6;x+=7){F.box(x,y0,Z0+9,x+3,y0+1,Z0+17,KC.dark);F.box(x,y0+1,Z0+9,x+3,y0+2,Z0+15,col('#3b404b'));F.box(x,y0+1,Z0+16,x+1,y0+5,Z0+17,KC.metal);F.box(x+2,y0+1,Z0+16,x+3,y0+5,Z0+17,KC.metal);F.box(x,y0+5,Z0+16,x+3,y0+6,Z0+17,col('#ff7a1a','#ff8a30'))}
   for(let x=X0+4;x<X0+20;x++){F.set(x,y0,Z0+4,KC.dark);F.set(x,y0+1,Z0+4,KC.dark);if(x%2)F.set(x,y0+2,Z0+4,x%4===1?col('#ff7a1a'):KC.metal)}}},
 {id:'ad-omnia',x:50,z:56,w:18,d:12,floors:2,wall:'#b23a2e',wallC:vars('#b23a2e',3,.035),base:'#7d2a22',band:'#f1ece3',trim:'#f1ece3',cap:'#e9e3d8',frameC:'#f1ece3',ground:'windows',skipFloor:(f,fl)=>f==='f'&&fl===0,ww:5,pp:8,wh:6,wy:3,acs:0,vents:0,
  extra(c){const{F,X0,X1,Z0,Z1,y0,ytop,put}=c,rd=col('#c62828'),rl=col('#e04848'),wt=c.C.TRIM,L=X1-X0;
   for(const a0 of[4,20])for(let a=a0;a<a0+12;a++)for(let y=y0;y<y0+10;y++){put('f',a,y,0,0);put('f',a,y,1,(y-y0)%2?rd:rl)}
   for(const a0 of[4,20]){for(let y=y0;y<=y0+10;y++){put('f',a0-1,y,0,wt);put('f',a0+12,y,0,wt)}for(let a=a0-1;a<=a0+12;a++)put('f',a,y0+10,0,wt)}
   for(let a=3;a<L-3;a++)for(let y=y0+11;y<y0+17;y++)put('f',a,y,-1,wt);
   drawText((a,y,c2)=>put('f',a,y,-2,c2),'112',Math.floor(L/2)-5,y0+11,col('#c62828'));
   const tx=X1-9,tz=Z0+1;for(let y=ytop;y<ytop+18;y++)for(let x=tx;x<tx+8;x++)for(let z=tz;z<tz+8;z++){const e=x===tx||x===tx+7||z===tz||z===tz+7;if(!e)continue;F.set(x,y,z,(y-ytop)%6===3&&(x===tx+3||x===tx+4||z===tz+3||z===tz+4)?col('#58808f'):c.C.WALL)}
   F.box(tx-1,ytop+18,tz-1,tx+9,ytop+19,tz+9,c.C.CAP);F.box(tx+3,ytop+19,tz+3,tx+5,ytop+22,tz+5,KC.metal);F.set(tx+3,ytop+22,tz+3,col('#2f7fd1','#4aa0ff'));
   const pad=col('#3a3f46'),edge=col('#f1ece3'),ring=col('#f2c230'),hw=col('#ffffff'),lt=col('#7a8088','#ffcf4a'),cx=X0+12,cz=Z0+12;
   for(let dx=-7;dx<=7;dx++)for(let dz=-7;dz<=7;dz++){const r2=dx*dx+dz*dz,e=Math.abs(dx)===7||Math.abs(dz)===7,h=(Math.abs(dx)===2&&Math.abs(dz)<=3)||(dz===0&&Math.abs(dx)<=2);
    F.set(cx+dx,ytop+2,cz+dz,e?edge:h?hw:r2>=20&&r2<=31?ring:pad)}
   for(const sx of[-7,7])for(const sz of[-7,7])F.set(cx+sx,ytop+3,cz+sz,lt)},
  inside(c){const{F,X0,X1,Z0,y0,fh}=c,sc=col('#1c2633'),rd=col('#8da2b5'),hot=col('#ff3b30','#ff3020'),ok=col('#34c759','#30d060'),hm=col('#ffb020','#ff9a20'),hel=col('#e8c547');
   for(let x=X0+4;x<X1-4;x+=3){F.box(x,y0,Z0+2,x+2,y0+7,Z0+4,col('#6d737a'));F.box(x,y0+7,Z0+2,x+2,y0+8,Z0+3,hel)}
   const yb=y0+fh;for(let x=X0+4;x<X1-4;x++)for(let y=yb+2;y<yb+9;y++){let k=sc;if((x-X0)%7===2||(y-yb)%5===1)k=rd;if(Math.hypot(x-X0-9,y-yb-6)<1.6)k=hot;else if(Math.hypot(x-X0-9,y-yb-6)<2.6)k=hm;if(x===X0+26&&y===yb+3)k=ok;F.set(x,y,Z0+2,k)}
   for(let x=X0+6;x<X1-6;x++){F.box(x,yb,Z0+10,x+1,yb+3,Z0+12,col('#d7dbe0'));if(x%4===0)F.box(x,yb+3,Z0+10,x+2,yb+5,Z0+11,sc)}}},
 {id:'lab',x:9,z:100,w:16,d:12,floors:2,wall:'#eef1f0',base:'#5b6770',band:'#2a9d8f',trim:'#d9dfe0',cap:'#2a9d8f',frameC:'#c9d2d4',ground:'shop',signC:'#2a9d8f',ww:6,pp:8,wh:6,wy:3,acs:1,vents:2,
  extra(c){const{F,Z1,mid,ytop}=c,tl=col('#2a9d8f'),wt=col('#ffffff','#ffffff');for(let x=mid-8;x<mid+8;x++)for(let y=ytop+3;y<ytop+10;y++)F.set(x,y,Z1-1,tl);drawText((x,y,k2)=>F.set(x,y,Z1-2,k2),'LAB',mid-5,ytop+4,wt)},
  inside(c){const{F,X0,X1,Z0,y0,fh}=c,wb=col('#fbfbf8'),tl=col('#2a9d8f'),rd=col('#e5372b'),pp=col('#ffffff');
   for(let x=X0+4;x<X1-4;x++)for(let y=y0+2;y<y0+9;y++){const gx=x-X0-4,cv1=y0+4+Math.round(2*Math.sin(gx*.5)),cv2=y0+6+Math.round(1.5*Math.cos(gx*.4));F.set(x,y,Z0+2,y===cv1?tl:y===cv2?rd:wb)}
   for(let x=X0+5;x<X1-5;x++){F.set(x,y0+2,Z0+10,KC.wood);if(x%3===0)F.box(x,y0,Z0+10,x+1,y0+2,Z0+11,KC.dark);if(x%4===1)F.box(x,y0+3,Z0+10,x+2,y0+3+(x%3)+1,Z0+11,pp)}
   const yb=y0+fh;for(let x=X0+4;x<X1-4;x++)for(let y=yb;y<yb+8;y++)F.set(x,y,Z0+2,(y-yb)%3===2?KC.wood:[col('#e07a5f'),col('#3d5a80'),col('#f2cc8f'),col('#81b29a'),pp][(x*3+y)%5]);
   for(let x=X0+10;x<X0+20;x++)for(let y=yb+2;y<yb+9;y++)F.set(x,y,Z0+6,(y===yb+8)?tl:(y-yb)%2?pp:col('#d9dde3'))}},
 {id:'tedx',x:96,z:52,w:24,d:16,floors:3,fh:14,wall:'#efe3cf',wallC:vars('#efe3cf',2,.015),base:'#7f2329',band:'#a3202a',trim:'#fbf6ec',cap:'#a3202a',ww:5,pp:9,wh:9,wy:3,hood:true,quoin:true,noSlab:[1],acs:2,doorW:12,doorH:10,
  extra(c){const{F,X0,X1,Z1,y0,mid,put,ytop}=c,dr=col('#7a1520'),bulb=col('#fff1d0','#ffcf70'),L=X1-X0,a0=mid-X0;
   for(let a=a0-12;a<a0+12;a++){for(let d=-1;d>=-6;d--)put('f',a,y0+12,d,dr);put('f',a,y0+11,-6,(a%2)?bulb:dr);put('f',a,y0+13,-6,dr)}
   for(let a=a0-6;a<a0+6;a++)for(let y=y0;y<y0+10;y++)put('f',a,y,1,(a-a0+6)%4===3||y===y0+6?c.C.TRIM:col('#d9b45a','#ffd27a'));
   const rs=col('#c8102e');for(let x=mid-14;x<mid+14;x++)for(let y=ytop+3;y<ytop+11;y++)F.set(x,y,Z1-1,(y>ytop+4&&y<ytop+9&&x>mid-12&&x<mid+12&&(x+y)%3===0)?col('#ffffff','#fff0f0'):rs)},
  inside(c){const{F,X0,X1,Z0,Z1,y0,fh}=c,cr=[col('#9c0f26'),col('#c3123a')],seat=col('#6e1220');
   F.box(X0+2,y0,Z0+2,X1-2,y0+2,Z0+10,col('#3a2a20'));for(let x=X0+2;x<X1-2;x++)for(let y=y0+2;y<y0+22;y++)F.set(x,y,Z0+2,cr[x%2]);
   for(const x of[X0+2,X0+3,X0+4,X1-5,X1-4,X1-3])for(let y=y0+2;y<y0+22;y++)F.set(x,y,Z0+6,cr[x%2]);
   for(let r=0;r<4;r++)for(let x=X0+5;x<X1-5;x++)if((x-X0)%12)F.box(x,y0,Z0+14+r*3,x+1,y0+2,Z0+15+r*3,seat);
   for(let x=X0+2;x<X1-2;x++)F.set(x,y0+2*fh,Z1-8,col('#a3202a'))}}
];
const FILL=[
 {x:94,z:99,w:9,d:11,floors:2,stripe:'#3a9d5d',base:'#3a9d5d',door:'#2a6d40',chimney:2},
 {x:105,z:99,w:9,d:11,floors:2,stripe:'#8d6cab',base:'#8d6cab',door:'#5e4380',balcony:[1]},
 {x:116,z:99,w:9,d:11,floors:2,stripe:'#e5b021',base:'#e5b021',door:'#a0761a',chimney:5},
 {x:93,z:3,w:8,d:10,floors:2,stripe:'#d64545',base:'#d64545',door:'#d64545'},
 {x:101,z:3,w:8,d:10,floors:2,stripe:'#e5b021',base:'#e5b021',door:'#a0761a',chimney:3,balcony:[1]},
 {x:109,z:3,w:8,d:10,floors:2,stripe:'#3a9d5d',base:'#3a9d5d',door:'#2a6d40'},
 {x:117,z:3,w:8,d:10,floors:2,stripe:'#e07a5f',base:'#e07a5f',door:'#a3503a',chimney:9}
].map(d=>Object.assign({wall:'#fbfaf6',trim:'#ffffff',band:'#ffffff',roof:'tile',ww:4,pp:8,wh:6,quoin:true,sw:3},d));
/* awards podium (static, pickable) */
const PG=new Grid(114,0,194,46,14,22);{const st=vars('#f1ece3',2,.012),gd=col('#e0b23a'),sv=col('#b8bec6'),bz=col('#c07a3e'),dk=col('#2b2d31');
 const step=(x0,x1,h,c)=>{PG.box(x0,1,200,x1,1+h,208,st);for(let x=x0;x<x1;x++)for(let y=2;y<1+h;y++)PG.set(x,y,208,c)};step(122,130,6,sv);step(130,138,9,gd);step(138,146,4,bz);
 drawText((x,y,k2)=>PG.set(x,y,209,k2),'2',125,2,dk);drawText((x,y,k2)=>PG.set(x,y,209,k2),'1',133,3,dk);drawText((x,y,k2)=>PG.set(x,y,209,k2),'3',141,1,dk);PG.box(149,1,202,153,8,206,st);PG.x0+=84;PG.z0+=38}
for(const d of DEF){d.interactive=true;const c=K.building(d);B[d.id]={ctx:c,sp:d}}
const FILLC=FILL.map(d=>K.building(d));
VOX.markGrid(W,(x,y)=>y<=0?3:1);
for(const id in B)VOX.markGrid(B[id].ctx.F,()=>1);
for(const c of FILLC)VOX.markGrid(c.F,()=>1);
VOX.markGrid(PG,()=>1);
const LV=[-.58,.62,.53];VOX.bakeSun(LV);

/* ================= three ================= */
const renderer=new T3.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.outputEncoding=T3.sRGBEncoding;renderer.toneMapping=T3.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
renderer.setClearColor(0x000000,0);
const scene=new T3.Scene(),world=new T3.Group(),town=new T3.Group(),vg=new T3.Group();scene.add(world);world.add(town);town.add(vg);
town.position.set(-SX/2,0,-SZ/2);vg.scale.setScalar(1/R);
const hemi=new T3.HemisphereLight(0xa9c3e6,0x7a6a57,.85);scene.add(hemi);
const sun=new T3.DirectionalLight(0xffe2bd,2.5),LDIR=V(...LV).normalize();
sun.position.copy(LDIR).multiplyScalar(200);sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.00035;sun.shadow.normalBias=.03;
scene.add(sun,sun.target);
{const sc=sun.shadow.camera;sun.updateMatrixWorld();sc.position.copy(sun.position);sc.lookAt(0,0,0);sc.updateMatrixWorld();
 let a=1e9,b=-1e9,c=1e9,d=-1e9,n=1e9,fa=-1e9;const inv=sc.matrixWorldInverse;
 for(const x of[-SX/2,SX/2])for(const y of[-6,50])for(const z of[-SZ/2,SZ/2]){const p=V(x,y,z).applyMatrix4(inv);a=Math.min(a,p.x);b=Math.max(b,p.x);c=Math.min(c,p.y);d=Math.max(d,p.y);n=Math.min(n,-p.z);fa=Math.max(fa,-p.z)}
 Object.assign(sc,{left:a-6,right:b+6,bottom:c-6,top:d+6,near:Math.max(1,n-20),far:fa+20});sc.updateProjectionMatrix()}

vg.add(voxMesh(mesh(W),MAT));await lstep(.4);
for(const c of FILLC)vg.add(voxMesh(mesh(c.F),MAT));await lstep(.45);let nB=0;
const PICK=[];
for(const id in B){
  const{ctx}=B[id],{F,X0,X1,Z0,Z1,ytop}=ctx,mid=(X0+X1)/2;
  const mk1=()=>new Grid(F.x0,F.y0,F.z0,F.sx,F.sy,F.sz),body=mk1(),lid=mk1(),Lg=mk1(),Rg=mk1();
  F.each((x,y,z,c)=>{const t=y>=ytop?lid:(z>=Z1-2?(x<mid?Lg:Rg):body);t.d[t.ix(x,y,z)]=c});
  const g=new T3.Group(),sq=new T3.Group(),cc=new T3.Group();vg.add(g);g.add(sq);sq.add(cc);sq.position.set(mid,0,(Z0+Z1)/2);cc.position.set(-mid,0,-(Z0+Z1)/2);
  const mat=id==='tedx'?MAT_TH:MAT;
  const mk=(grid,parent,px=0,pz=0)=>{const geo=mesh(grid);if(px||pz)geo.translate(-px,0,-pz);const m=voxMesh(geo,mat);m.userData.bid=id;parent.add(m);PICK.push(m);return m};
  mk(body,cc);
  const roofG=new T3.Group(),lidC=new T3.Group();roofG.position.set(0,ytop,Z0);lidC.position.set(0,-ytop,-Z0);cc.add(roofG);roofG.add(lidC);mk(lid,lidC);
  const LG=new T3.Group();LG.position.set(X0,0,Z1);cc.add(LG);mk(Lg,LG,X0,Z1);
  const RG=new T3.Group();RG.position.set(X1,0,Z1);cc.add(RG);mk(Rg,RG,X1,Z1);
  Object.assign(B[id],{g,sq,roofG,lidC,LG,RG,open:0,goal:0,lift:0,sy:1,sv:0,fX0:X0,fX1:X1,fZ0:Z0,fZ1:Z1,fytop:ytop,X0:X0/R,X1:X1/R,Z0:Z0/R,Z1:Z1/R,ytop:ytop/R});
  await lstep(.45+.33*(++nB)/Object.keys(B).length);
}

await lstep(.8);
/* ---------- places without doors: the paper crane and the podium ---------- */
function place(id,x,z,b){const g=new T3.Group(),sq=new T3.Group();g.position.set(x,0,z);sq.position.set(0,0,0);g.add(sq);town.add(g);
  const o=Object.assign({g,sq,open:0,goal:0,lift:0,sy:1,sv:0},b);B[id]=o;return o}
const hit=(o,id,w,h,d,y0=0)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),new T3.MeshBasicMaterial({visible:false}));m.position.y=y0+h/2;m.userData.bid=id;o.sq.add(m);PICK.push(m)};
/* Origami Hub: the studio's faceted paper ball, in voxels, on the park island; it refolds into a swan the first time you leave it */
{const ico=new T3.IcosahedronGeometry(2.7,0),ip=ico.attributes.position.array,BALL=[];for(let i=0;i<20;i++){const tri=[];for(let v=0;v<3;v++){const k=(i*3+v)*3;tri.push([ip[k],ip[k+1]+3.3,ip[k+2]])}BALL.push(tri)}
 const SW2=[[[-3,1.2,0],[0,1.6,-1.6],[0,0,0]],[[0,1.6,-1.6],[2,1,0],[0,0,0]],[[-3,1.2,0],[0,0,0],[0,1.6,1.6]],[[0,0,0],[2,1,0],[0,1.6,1.6]],[[-3,1.2,0],[0,1.6,-1.6],[0,1.6,1.6]],[[0,1.6,-1.6],[2,1,0],[0,1.6,1.6]],
  [[0,1.6,-1.6],[-1,1.8,-.3],[-2.4,3.6,-2.6]],[[0,1.6,-1.6],[-2.4,3.6,-2.6],[.6,3.2,-2.2]],[[-2.4,3.6,-2.6],[-3.6,2.6,-2],[-1,1.8,-.3]],
  [[0,1.6,1.6],[-1,1.8,.3],[-2.4,3.6,2.6]],[[0,1.6,1.6],[-2.4,3.6,2.6],[.6,3.2,2.2]],[[-2.4,3.6,2.6],[-3.6,2.6,2],[-1,1.8,.3]],
  [[2,1,0],[1.6,1.6,-.25],[2.6,3.8,0]],[[2,1,0],[1.6,1.6,.25],[2.6,3.8,0]],[[2.6,3.8,-.2],[2.6,3.8,.2],[2,5.2,0]],[[2,5.2,0],[2,5.2,.2],[2.6,5.6,0]],[[2.6,5.6,0],[2.2,5.4,.25],[3.8,5,0]],[[2.6,5.6,0],[2.2,5.4,-.25],[3.8,5,0]],
  [[-3,1.2,0],[-2.6,1.6,-.4],[-4,2.4,0]],[[-3,1.2,0],[-2.6,1.6,.4],[-4,2.4,0]]].map(tr=>tr.map(([x,y,z])=>[x*1.25,y*1.25+.3,z*1.25]));
 const F=1.85,VS=.3,K2=F/VS,FR=10,paper=[col('#fbfaf6'),col('#eeeae1'),col('#dfd9cc')],fold=col('#2b2d31');
 const ez=x=>{x=Math.max(0,Math.min(1,x));return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2},shape=f=>BALL.map((tri,i)=>{const e=ez(f*1.4-i*.02);return tri.map((b0,v)=>{const s0=SW2[i][v];return V(b0[0]+(s0[0]-b0[0])*e,b0[1]+(s0[1]-b0[1])*e,b0[2]+(s0[2]-b0[2])*e).multiplyScalar(K2)})});
 /* rasterise the paper triangles: faces in three paper tones, a dark line along every fold */
 const voxelize=tris=>{const g=new Grid(-34,-1,-26,69,50,53),ctr=V();tris.forEach(tr=>tr.forEach(p=>ctr.add(p)));ctr.multiplyScalar(1/60);
   const put=(p,c,force)=>{const x=Math.round(p.x),y=Math.round(p.y),z=Math.round(p.z);if(force||!g.get(x,y,z))g.set(x,y,z,c)},p=V(),q=V();
   tris.forEach(([a,b,c],i)=>{const cr=V().subVectors(b,a).cross(V().subVectors(c,a)),A2=cr.length();if(A2<1e-6)return;const n=cr.clone().normalize();
     if(n.dot(V().addVectors(a,b).add(c).multiplyScalar(1/3).sub(ctr))<0)n.negate();
     const hA=A2/b.distanceTo(c),hB=A2/c.distanceTo(a),hC=A2/a.distanceTo(b),S=Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))*2)+1;
     for(let u=0;u<=S;u++)for(let w=0;w<=S-u;w++){const l1=u/S,l2=w/S,l0=1-l1-l2;p.set(0,0,0).addScaledVector(a,l0).addScaledVector(b,l1).addScaledVector(c,l2);
       const dE=Math.min(l0*hA,l1*hB,l2*hC),edge=dE<Math.min(.6,Math.min(hA,hB,hC)*.12);put(p,edge?fold:paper[i%3],edge);for(const o2 of[.5,1,1.5]){q.copy(p).addScaledVector(n,-o2);put(q,paper[i%3],false)}}});return g};
 const sc=new T3.Group(),FRM=[];for(let f=0;f<FR;f++){const m=voxMesh(mesh(voxelize(shape(f/(FR-1))),'dyn'),MAT);m.scale.setScalar(VS);m.visible=f===0;m.userData.bid='origami';PICK.push(m);sc.add(m);FRM.push(m)}
 sc.position.y=5;
 const o=place('origami',63,113,{X0:54,X1:72,Z0:104,Z1:122,ytop:19,fX0:108,fX1:144,fZ0:208,fZ1:244,fytop:38});o.sq.add(sc);hit(o,'origami',11,13,11,5);
 o.form=0;o.formGoal=0;let rot=0,cur=0;
 o.custom=(a,dt)=>{o.form+=Math.sign(o.formGoal-o.form)*Math.min(Math.abs(o.formGoal-o.form),dt*.4);const k=Math.round(o.form*(FR-1));if(k!==cur){FRM[cur].visible=false;FRM[k].visible=true;cur=k}
   rot+=dt*(.18+.8*a);sc.rotation.y=rot;sc.position.y=5+Math.sin(Math.PI*o.form)*1.6+a*.5+Math.sin(t*1.3)*.08}}
/* podium: trophies rise and turn when opened */
{const pm=voxMesh(mesh(PG),MAT);pm.userData.bid='awards';const o=place('awards',0,0,{X0:102,X1:120,Z0:118,Z1:124,ytop:9,fX0:204,fX1:240,fZ0:236,fZ1:248,fytop:18});
 o.g.position.set(0,0,0);o.sq.position.set(109,0,121);const inner=new T3.Group();inner.position.set(-109,0,-121);o.sq.add(inner);inner.scale.setScalar(1);
 const pmW=new T3.Group();pmW.scale.setScalar(1/R);pmW.add(pm);inner.add(pmW);PICK.push(pm);
 const cup=c=>{const g=new Grid(-4,0,-4,9,13,9),dk=col('#5a3a26'),C1=col(c,c);g.box(-3,0,-3,4,1,4,dk);g.box(-1,1,-1,1,4,1,C1);
   for(let y=4;y<10;y++){const r=1.6+(y-4)*.45;for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){const d=Math.hypot(x,z);if(y===4?d<=r:(d<=r&&d>r-1.2))g.set(x,y,z,C1)}}
   for(let y=6;y<9;y++){g.set(4,y,0,C1);g.set(-4,y,0,C1)}return g};
 const medal=()=>{const g=new Grid(-4,0,0,9,12,1),bz=col('#c07a3e','#a05a20'),rb=col('#2f7fd1'),rr=col('#e5372b');for(let x=-3;x<=3;x++)for(let y=0;y<7;y++)if(Math.hypot(x,y-3)<=3.2)g.set(x,y,0,bz);for(let y=7;y<12;y++){g.set(-2+((y-7)>>1)*0,y,0,rr);g.set(-1,y,0,rr);g.set(1,y,0,rb);g.set(2,y,0,rb)}return g};
 const star=()=>{const g=new Grid(-5,0,0,11,11,1),yc=col('#ffd43b','#ffcc33');for(let x=-5;x<=5;x++)for(let y=0;y<11;y++){const a2=Math.atan2(y-5,x),r=Math.hypot(x,y-5),k=Math.cos(5*(a2+Math.PI/2));if(r<=2.6+2.4*Math.max(0,k))g.set(x,y,0,yc)}return g};
 const T=[[cup('#f4c430'),109,5,121,.36],[cup('#c9ced4'),105,3.5,121,.32],[medal(),113,2.5,121.4,.34],[star(),117.5,4,121,.32]].map(([gr,x,y,z,sc])=>{const d=dyn(gr,sc);town.remove(d);inner.add(d);d.position.set(x,y,z);d.userData.y=y;d.children[0].userData.bid='awards';PICK.push(d.children[0]);if(gr.sx>2)d.children[0].material=voxMat({value:.25});return d});
 const halo=new T3.SpriteMaterial({map:null,color:0xfff1c0,transparent:true,opacity:0,depthWrite:false,blending:T3.AdditiveBlending});
 o.custom=(a,dt)=>{T.forEach((d,i)=>{d.position.y=d.userData.y+a*(2.2+i*.2)+Math.sin(t*2+i)*.12*(1+a);d.rotation.y+=dt*(.4+a*1.6)})}}
/* water */
const water=new T3.Mesh(new T3.PlaneGeometry(SX,14),new T3.MeshPhongMaterial({color:new T3.Color('#2a86a3').convertSRGBToLinear(),transparent:true,opacity:.88,shininess:40,specular:new T3.Color('#2c3c42')}));
water.rotation.x=-Math.PI/2;water.position.set(SX/2,-1.6,42);water.receiveShadow=true;town.add(water);
const stemW=new T3.Mesh(new T3.PlaneGeometry(10,SZ-49),water.material);stemW.rotation.x=-Math.PI/2;stemW.position.set(86,-1.6,49+(SZ-49)/2);town.add(stemW);


await lstep(.86,3);
/* ================= surroundings: the city continues quietly, then fades ================= */
let MASS=null,RAIL=[];
{
const EXT=520,cx=SX/2,cz=SZ/2,PX=2048,k=PX/EXT,ox=cx-EXT/2,oz=cz-EXT/2;
const cvs=document.createElement('canvas');cvs.width=cvs.height=PX;const g=cvs.getContext('2d');
const X=x=>(x-ox)*k,Z=z=>(z-oz)*k,rect=(x0,z0,x1,z1,c)=>{g.fillStyle=c;g.fillRect(X(x0),Z(z0),(x1-x0)*k,(z1-z0)*k)};
let sd=7;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
rect(ox,oz,ox+EXT,oz+EXT,'#e2ddd4');
/* street grid around the board; the board's middle avenue became the canal's T stem, so that column has no road */
const VR=[],HR=[];for(let i=-7;i<=9;i++)if(i!==1)VR.push([34+46*i,46+46*i]);for(let i=-5;i<=4;i++){const a=i<0?-12+46*(i+1):84+46*i;HR.push([a,a+12])}
const CL=110,STEM=[81,91],wetAt=(x0,z0,x1,z1)=>(z1>33&&z0<51)||(x1>79&&x0<93&&(z1>SZ-1||z0<1));
for(let i=0;i<VR.length-1;i++)for(let j=0;j<HR.length-1;j++){const x0=VR[i][1],x1=VR[i+1][0],z0=HR[j][1],z1=HR[j+1][0];if(z1<=z0)continue;
  rect(x0,z0,x1,z1,'#d6d0c6');rect(x0+1.2,z0+1.2,x1-1.2,z1-1.2,'#ebe7e0');const r=rr();
  if(r<.22){rect(x0+2.5,z0+2.5,x1-2.5,z1-2.5,'#cfdcbf');for(let n=0;n<6;n++){g.fillStyle='#b9cfa6';g.beginPath();g.arc(X(x0+5+rr()*(x1-x0-10)),Z(z0+5+rr()*(z1-z0-10)),2*k,0,7);g.fill()}}}
for(const[a,b]of VR)rect(a,oz,b,oz+EXT,'#cbc6bd');rect(80,oz,92,0,'#cbc6bd');g.fillStyle='#f4f1ea';for(let z=oz;z<-12;z+=5)g.fillRect(X(85.8),Z(z),.4*k,2.5*k);for(const[a,b]of HR)rect(ox,a,ox+EXT,b,'#cbc6bd');
g.fillStyle='#f4f1ea';
for(const[a,b]of VR){const m=(a+b)/2;for(let z=oz;z<oz+EXT;z+=5)g.fillRect(X(m-.2),Z(z),.4*k,2.5*k)}
for(const[a,b]of HR){const m=(a+b)/2;for(let x=ox;x<ox+EXT;x+=5)g.fillRect(X(x),Z(m-.2),2.5*k,.4*k)}
/* stone edging along the canals, then cut the water out (the board itself is cut out too: it draws its own ground) */
rect(-CL,33.4,SX+CL,50.6,'#c9c0b0');rect(STEM[0]-.6,SZ,STEM[1]+.6,SZ+CL,'#c9c0b0');
g.clearRect(X(-CL),Z(35),(SX+2*CL)*k,14*k);g.clearRect(X(STEM[0]),Z(SZ),(STEM[1]-STEM[0])*k,CL*k);g.clearRect(X(0),Z(0),SX*k,SZ*k);
/* roads cross the canals on bridges: repaint the deck over the cut */
const BR=VR.filter(([a,b])=>(a>=-CL&&b<=0)||(a>=SX&&b<=SX+CL)),BS=HR.filter(([a,b])=>a>=SZ&&b<=SZ+CL);
for(const[a,b]of BR){rect(a,33.4,b,50.6,'#cbc6bd');g.fillStyle='#f4f1ea';for(let z=34;z<50;z+=5)g.fillRect(X((a+b)/2-.2),Z(z),.4*k,2.5*k)}
for(const[a,b]of BS){rect(STEM[0]-.6,a,STEM[1]+.6,b,'#cbc6bd');g.fillStyle='#f4f1ea';for(let x=STEM[0]-1;x<STEM[1]+1;x+=5)g.fillRect(X(x),Z((a+b)/2-.2),2.5*k,.4*k)}
g.globalCompositeOperation='destination-in';const fr=g.createRadialGradient(X(cx),Z(cz+8),100*k,X(cx),Z(cz+8),205*k);fr.addColorStop(0,'rgba(0,0,0,1)');fr.addColorStop(.55,'rgba(0,0,0,.55)');fr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=fr;g.fillRect(0,0,PX,PX);g.globalCompositeOperation='source-over';
const tex=new T3.CanvasTexture(cvs);tex.encoding=T3.sRGBEncoding;tex.anisotropy=4;
/* the ground writes depth, so nothing below street level shows through it; cut-out pixels are discarded */
const ground=new T3.Mesh(new T3.PlaneGeometry(EXT,EXT),new T3.MeshLambertMaterial({map:tex,transparent:true,alphaTest:.02}));ground.rotation.x=-Math.PI/2;ground.position.set(cx,-.06,cz);ground.renderOrder=-1;town.add(ground);
/* canals beyond the board: water, bed and the visible wall, fading out with distance */
const fadeU=dirn=>{const c=document.createElement('canvas');c.width=256;c.height=2;const q=c.getContext('2d'),gr=q.createLinearGradient(0,0,256,0);gr.addColorStop(dirn?0:1,'#fff');gr.addColorStop(dirn?1:0,'#000');q.fillStyle=gr;q.fillRect(0,0,256,2);return new T3.CanvasTexture(c)};
const fadeV=()=>{const c=document.createElement('canvas');c.width=2;c.height=256;const q=c.getContext('2d'),gr=q.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#000');q.fillStyle=gr;q.fillRect(0,0,2,256);return new T3.CanvasTexture(c)};
const bedC=new T3.Color('#24434e').convertSRGBToLinear(),wallC=new T3.Color('#c0b5a3').convertSRGBToLinear();
const fadeMat=(c,am)=>new T3.MeshLambertMaterial({color:c,alphaMap:am,transparent:true});
const L=CL;for(const[x0,x1,dirn]of[[-L,0,0],[SX,SX+L,1]]){const mx=(x0+x1)/2,am=fadeU(dirn);
  const wm=new T3.Mesh(new T3.PlaneGeometry(L,14),water.material.clone());wm.material.alphaMap=am;wm.rotation.x=-Math.PI/2;wm.position.set(mx,-1.6,42);town.add(wm);
  const bed=new T3.Mesh(new T3.PlaneGeometry(L,14),fadeMat(bedC,am));bed.rotation.x=-Math.PI/2;bed.position.set(mx,-4.4,42);town.add(bed);
  const wl=new T3.Mesh(new T3.PlaneGeometry(L,4.4),fadeMat(wallC,am));wl.position.set(mx,-2.26,35);town.add(wl)}
{const am=fadeV(),mz=SZ+L/2,w=STEM[1]-STEM[0];
  const wm=new T3.Mesh(new T3.PlaneGeometry(w,L),water.material.clone());wm.material.alphaMap=am;wm.rotation.x=-Math.PI/2;wm.position.set(86,-1.6,mz);town.add(wm);
  const bed=new T3.Mesh(new T3.PlaneGeometry(w,L),fadeMat(bedC,am));bed.rotation.x=-Math.PI/2;bed.position.set(86,-4.4,mz);town.add(bed);
  const wl=new T3.Mesh(new T3.PlaneGeometry(L,4.4),fadeMat(wallC,fadeU(0)));wl.rotation.y=Math.PI/2;wl.position.set(STEM[0],-2.26,mz);town.add(wl)}
/* bridge parapets and deck fascias, fading with distance from the board */
const fade=d=>Math.max(0,1-d/L),bm=(c,op)=>{const m=new T3.MeshLambertMaterial({color:new T3.Color(c).convertSRGBToLinear(),emissive:0x6a675f,transparent:true,opacity:op});RAIL.push(m);return m};
for(const[a,b]of BR){const op=fade(a<0?-(a+b)/2:(a+b)/2-SX);if(op<=.05)continue;
  for(const x of[a+.25,b-.25]){const r=new T3.Mesh(new T3.BoxGeometry(.5,.8,17.2),bm('#ddd4c4',op));r.position.set(x,.34,42);town.add(r)}}
for(const[a,b]of BS){const op=fade((a+b)/2-SZ);if(op<=.05)continue;
  for(const z of[a+.25,b-.25]){const r=new T3.Mesh(new T3.BoxGeometry(11.2,.8,.5),bm('#ddd4c4',op));r.position.set(86,.34,z);town.add(r)}}
/* the rest of the city: low houses on the camera side, taller blocks behind, all fading out */
const bx=new T3.BoxGeometry(1,1,1);bx.translate(0,.5,0);const MN=220,mass=new T3.InstancedMesh(bx,new T3.MeshLambertMaterial({color:0xffffff,emissive:0x5a5a5a}),MN),o=new T3.Object3D(),c0=new T3.Color(),bg=new T3.Color('#dfe4e4');let n=0;
for(let i=0;i<VR.length-1&&n<MN;i++)for(let j=0;j<HR.length-1&&n<MN;j++){const x0=VR[i][1],x1=VR[i+1][0],z0=HR[j][1],z1=HR[j+1][0];if(z1<=z0)continue;
  if(x1>-1&&x0<SX+1&&z1>-1&&z0<SZ+1)continue;
  const dd=Math.hypot((x0+x1)/2-cx,(z0+z1)/2-cz),f2=Math.max(0,1-(dd-80)/110);if(f2<=.08)continue;
  const front=x0>=SX||z0>=SZ;
  for(let q=0;q<6&&n<MN;q++){const w=6+rr()*8,d=6+rr()*8,px=x0+2.5+rr()*Math.max(0,x1-x0-5-w),pz=z0+2.5+rr()*Math.max(0,z1-z0-5-d);
    if(wetAt(px-1,pz-1,px+w+1,pz+d+1))continue;
    const h=(front?2+rr()*2.5:3+rr()*10)*f2;
    o.position.set(px+w/2,0,pz+d/2);o.scale.set(w,h,d);o.updateMatrix();mass.setMatrixAt(n,o.matrix);c0.set(['#f3f0ea','#ece7df','#f6f3ee'][q%3]).lerp(bg,(1-f2)*.85).convertSRGBToLinear();mass.setColorAt(n,c0);n++}}
mass.count=n;town.add(mass);MASS=mass;
}
/* glows */
function glowTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,220,160,1)');r.addColorStop(.25,'rgba(255,200,120,.55)');r.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new T3.CanvasTexture(c)}
const GT=glowTex();
const haloM=new T3.SpriteMaterial({map:GT,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,opacity:0});
const poolM=new T3.MeshBasicMaterial({map:GT,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,opacity:0});
for(const[x,y,z]of K.LAMPS){const s=new T3.Sprite(haloM);s.position.set(x/R,y/R,z/R);s.scale.set(4,4,1);town.add(s);
  const p=new T3.Mesh(new T3.PlaneGeometry(12,12),poolM);p.rotation.x=-Math.PI/2;p.position.set(x/R,SW+.03,z/R);town.add(p)}

await lstep(.94);
/* ================= moving things ================= */
function dyn(grid,scale=1){const geo=mesh(grid,'dyn');const bb=geo.boundingBox;geo.translate(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);const m=voxMesh(geo,MAT);m.scale.setScalar(scale);const g=new T3.Group();g.add(m);town.add(g);return g}
function carGrid(c){const g=new Grid(0,0,0,18,7,8);for(const[x,y,z,k]of K.carCells(c))g.set(x,y,z,k);return g}
const SKIN=['#f1c8a8','#d9a07a','#a8714f','#7a4b32','#f4d3b8'],SHIRT=['#e63946','#2a9d8f','#f4a261','#457b9d','#ffd166','#8d6cab','#f1f1f1','#3a86ff'];
const person=(i,hair)=>dyn(K.person(SHIRT[i%8],SKIN[i%5],hair===undefined?(i%3?'#2b1d14':'#6b4423'):hair),.4);
/* moliceiro: long black hull, tall painted bow curling back, lower painted stern */
function boatGrid(pal){const L=34,g=new Grid(0,0,0,L+2,18,8),bk=col('#16181b'),bk2=col('#2a2d31'),wd=vars('#8a6040',2,.04),rim=col(pal[3]);
  const panel=(x,y,top)=>y===top?col(pal[0]):y===top-1?bk:((x+2*y)%7===0)?col(pal[2]):(y%3===0)?col(pal[0]):((x%4===1&&y%3===1)?col(pal[2]):col(pal[1]));
  const bowH=x=>x<25?0:Math.round(3+((x-25)/8)**2*11),stH=x=>x>5?0:Math.round(3+((5-x)/5)**2*4);
  for(let x=0;x<L;x++){
    const bh=bowH(x),sh=stH(x),hi=Math.max(bh,sh,2),z0=x<3||x>30?2:x<6||x>27?1:0,z1=7-z0;
    for(let z=z0;z<=z1;z++){const side=z===z0||z===z1;
      if(x>=2&&x<=31)g.set(x,0,z,bk);
      if(!side&&hi<=3){g.set(x,1,z,wd);continue}
      for(let y=1;y<=hi;y++){const paint=(bh||sh)&&y>=2&&side;g.set(x,y,z,paint?panel(x,y,hi):(y===hi&&side&&!(bh||sh))?rim:(side?(y===1?bk:bk2):(bh||sh)?bk2:0))}}}
  /* bow curl */
  [[33,15],[33,16],[32,17],[31,17],[30,16]].forEach(([x,y])=>{for(let z=3;z<=4;z++)g.set(x,y,z,y>=15?col(pal[0]):bk)});
  for(const x of[11,17,23])for(let z=1;z<=6;z++)g.set(x,2,z,wd);
  return g}
const boats=[{g:dyn(boatGrid(['#e76f51','#f4f1e6','#2a9d8f','#d62828']),.5),ax:'z',x:86,a:60,b:74,w:.09,rot:0,ph:1},{g:dyn(boatGrid(['#d62828','#f4c430','#1d4e89','#2a9d8f']),.5),a:10,b:24,z:41,w:.1,rot:0,ph:0},{g:dyn(boatGrid(['#1d4e89','#f4f1e6','#d62828','#f4c430']),.5),a:56,b:72,z:43.5,w:.085,rot:0,ph:2},{g:dyn(boatGrid(['#2a9d8f','#f4c430','#d62828','#1d4e89']),.5),a:98,b:116,z:42,w:.095,rot:0,ph:4}];
boats.forEach((b,i)=>{const m=person(i+2,'#e9c46a');m.position.set(-4.8,.5,0);b.g.add(m);const p=new T3.Mesh(new T3.BoxGeometry(.18,8,.18),new T3.MeshLambertMaterial({color:0x6b4a33}));p.position.set(-5.6,3.2,0);p.rotation.z=-.35;b.g.add(p)});
/* ---------- traffic: signals, cars that queue and yield, pedestrians on crosswalks ---------- */
const JN=[{x0:34,x1:46,off:0}],CYC=22;
function sig(j,g){const u=((t+JN[j].off)%CYC+CYC)%CYC;if(g==='v')return u<8?'g':u<10?'y':'r';return u>=11&&u<19?'g':u>=19&&u<21?'y':'r'}
function walkOK(j,g){const u=((t+JN[j].off)%CYC+CYC)%CYC;return g==='v'?(u>=11&&u<16):(u<5)}
const inR=(r,x,z)=>x>=r[0]&&x<r[1]&&z>=r[2]&&z<r[3];
const GATES=[],CWS=[];
JN.forEach((J,j)=>{GATES.push({j,g:'v',r:[J.x0,J.x1,76,102]},{j,g:'h',r:[J.x0-7,J.x1+7,84,96]});
  CWS.push({j,g:'v',r:[J.x0,J.x1,76,82],ax:'x',a:J.x0-1.5,b:J.x1+.5,lo:77,hi:81},{j,g:'v',r:[J.x0,J.x1,96,102],ax:'x',a:J.x0-1.5,b:J.x1+.5,lo:97,hi:101},{j,g:'h',r:[J.x0-7,J.x0-1,84,96],ax:'z',a:82.5,b:97.5,lo:J.x0-6,hi:J.x0-2},{j,g:'h',r:[J.x1+1,J.x1+7,84,96],ax:'z',a:82.5,b:97.5,lo:J.x1+2,hi:J.x1+6})});
const tlHeads=TL.map(L=>{const ms=['#ff3b30','#ffb020','#2ee06a'].map((h,i)=>{const m=new T3.Mesh(new T3.BoxGeometry(.62,.5,.62),new T3.MeshBasicMaterial({color:h}));m.position.set(L.x+.25,9.6-i*.52,L.z+.25);town.add(m);return m});return{L,ms}});
const DIM=new T3.Color('#2a2d33'),ON=['#ff3b30','#ffb020','#2ee06a'].map(h=>new T3.Color(h));
function mkPath(pts){const seg=[];let tot=0;for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],len=Math.hypot(b[0]-a[0],b[1]-a[1]);seg.push({a,b,len,s0:tot});tot+=len}return{seg,tot}}
function at(path,s){s=Math.max(0,Math.min(path.tot-.001,s));for(const g of path.seg)if(s<g.s0+g.len){const f=(s-g.s0)/g.len;return{x:g.a[0]+(g.b[0]-g.a[0])*f,z:g.a[1]+(g.b[1]-g.a[1])*f,dx:(g.b[0]-g.a[0])/g.len,dz:(g.b[1]-g.a[1])/g.len}}const g=path.seg[path.seg.length-1];return{x:g.b[0],z:g.b[1],dx:(g.b[0]-g.a[0])/g.len,dz:(g.b[1]-g.a[1])/g.len}}
const PATHS=[[[37.5,-50],[37.5,87.5],[-50,87.5]],[[-50,92.5],[176,92.5]],[[176,87.5],[-50,87.5]],[[-50,92.5],[43.5,92.5],[43.5,-50]],[[37.5,-50],[37.5,180]],[[43.5,180],[43.5,-50]],[[43.5,180],[43.5,92.5],[176,92.5]],[[176,87.5],[37.5,87.5],[37.5,180]]].map(mkPath);
const cars=[['#e63946',0,0],['#ffd166',1,10],['#f1f1f1',2,5],['#2a9d8f',3,30],['#3a86ff',4,40],['#8d6cab',5,60],['#f4a261',1,70],['#e9e6df',4,100],['#1d3557',0,60],['#c63c2f',3,80],['#2a9d8f',6,20],['#ffd166',7,40]].map(([c,pi,s0])=>({g:dyn(carGrid(c),.5),path:PATHS[pi],s:s0,v:6,yaw:0,init:false}));
function scooterGrid(){const g=new Grid(0,0,0,10,9,4),Rr=col('#e5372b'),Dk=col('#1d1f24'),Wt=col('#f6f3ec'),Bl=col('#2f7fd1');
  for(const x of[1,2,7,8])for(let y=0;y<2;y++)for(const z of[1,2])g.set(x,y,z,Dk);for(let x=1;x<9;x++)for(const z of[1,2])g.set(x,2,z,Rr);
  for(let y=3;y<7;y++)for(const z of[1,2])g.set(8,y,z,Rr);for(let z=0;z<4;z++)g.set(8,7,z,Dk);g.set(9,4,1,col('#fff6dc','#ffe9b0'));g.set(9,4,2,col('#fff6dc','#ffe9b0'));
  for(let x=4;x<7;x++)for(const z of[1,2])g.set(x,3,z,Dk);for(let x=0;x<4;x++)for(let y=3;y<8;y++)for(let z=0;z<4;z++)g.set(x,y,z,y===5?Bl:Wt);return g}
const SCP=mkPath([[83.5,-24],[83.5,26],[84.5,28.4],[86,29],[87.5,28.4],[88.5,26],[88.5,-24],[86,-26],[83.5,-24]]);
[0,1,2].forEach(i=>{const g=dyn(scooterGrid(),.5),r=person(i+6);town.remove(r);g.add(r);r.position.set(.4,1.1,0);r.rotation.y=Math.PI/2;g.visible=false;cars.push({g,path:SCP,s:i*SCP.tot/3,v:5,yaw:0,init:false,post:true,loop:true})});
const peds=[];CWS.forEach((cw,i)=>{for(let n=0;n<(i%3===0?1:2);n++){const f=person(i*2+n+1);peds.push({f,cw,side:n%2,st:'wait',u:0,lat:cw.lo+rnd()*(cw.hi-cw.lo),idle:rnd()*4,dir:1})}});
function pedPos(p){const cw=p.cw,from=p.side?cw.b:cw.a,to=p.side?cw.a:cw.b,v=p.st==='cross'?from+(to-from)*p.u:from;return cw.ax==='x'?[v,p.lat]:[p.lat,v]}
function pedOn(cw){return peds.some(p=>{if(p.cw!==cw||p.st!=='cross')return false;const[x,z]=pedPos(p);return inR([cw.r[0]-1.5,cw.r[1]+1.5,cw.r[2]-1.5,cw.r[3]+1.5],x,z)})}
function stepTraffic(dt){
  for(const p of peds){
    if(p.st==='idle'){p.idle-=dt;if(p.idle<=0)p.st='wait'}
    else if(p.st==='wait'){if(walkOK(p.cw.j,p.cw.g)){p.st='cross';p.u=0}}
    else{p.u+=dt*2.3/Math.abs(p.cw.b-p.cw.a);if(p.u>=1){p.u=0;p.side^=1;p.st='idle';p.idle=2+rnd()*6;p.lat=p.cw.lo+rnd()*(p.cw.hi-p.cw.lo)}}
    const[x,z]=pedPos(p),cw=p.cw,onRoad=inR(cw.r,x,z),fwd=(p.side?-1:1)*(p.st==='cross'?1:-1);
    p.f.position.set(x,(onRoad?0:SW)+(p.st==='cross'?Math.abs(Math.sin(t*9))*.15:0),z);
    p.f.rotation.y=cw.ax==='x'?(fwd>0?Math.PI/2:-Math.PI/2):(fwd>0?0:Math.PI);
  }
  const posn=cars.map(c=>at(c.path,c.s));
  cars.forEach((c,ci)=>{
    if(c.post&&!S.kademlia){c.g.visible=false;return}
    const cur=posn[ci],fx=cur.x+cur.dx*4.5,fz=cur.z+cur.dz*4.5;let dStop=99;
    for(let d=1;d<=22&&dStop===99;d++){const q=at(c.path,c.s+4.5+d);
      for(const G of GATES){if(inR(G.r,q.x,q.z)&&!inR(G.r,fx,fz)){const pv=at(c.path,c.s+4.5+d-1),grp=Math.abs(pv.dz)>.5?'v':'h';if(grp===G.g){const st=sig(G.j,G.g);if(st==='r'||(st==='y'&&d>3)){dStop=d-1;break}}}}
      if(dStop!==99)break;
      for(const cw of CWS){if(inR(cw.r,q.x,q.z)&&!inR(cw.r,fx,fz)&&pedOn(cw)){dStop=d-1;break}}}
    if(truck.on){const ddx=truck.position.x-cur.x,ddz=truck.position.z-cur.z,al=ddx*cur.dx+ddz*cur.dz,la=Math.abs(ddx*cur.dz-ddz*cur.dx);if(al>0&&al<18&&la<4)dStop=Math.min(dStop,al-12)}
    cars.forEach((o,oi)=>{if(oi===ci||!o.init||o.wait||(o.post&&!S.kademlia))return;const p=posn[oi],ddx=p.x-cur.x,ddz=p.z-cur.z,along=ddx*cur.dx+ddz*cur.dz,lat=Math.abs(ddx*cur.dz-ddz*cur.dx);if(along>0&&along<16&&lat<3)dStop=Math.min(dStop,along-11)});
    const vt=Math.min(c.post?7:9,Math.sqrt(2*14*Math.max(0,dStop)));c.v=vt<c.v?vt:Math.min(vt,c.v+7*dt);
    c.s+=c.v*dt;if(c.loop){if(c.s>=c.path.tot)c.s-=c.path.tot}else if(c.s>=c.path.tot){c.wait=true;c.s=c.path.tot-.01;
      /* off the board: re-enter on any route whose entry is clear; cars parked off-board never block anyone */
      const off=Math.floor(rnd()*PATHS.length);for(let k=0;k<PATHS.length;k++){const P2=PATHS[(off+k)%PATHS.length],st=at(P2,0);
        if(!cars.some((o,oi)=>oi!==ci&&!o.wait&&Math.hypot(posn[oi].x-st.x,posn[oi].z-st.z)<14)){c.path=P2;c.s=0;c.init=false;c.wait=false;break}}}
    const q=at(c.path,c.s),yaw=Math.atan2(-q.dz,q.dx);if(!c.init){c.yaw=yaw;c.init=true}
    let dy=yaw-c.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));c.yaw+=dy*Math.min(1,dt*7);
    c.g.position.set(q.x,0,q.z);c.g.rotation.y=c.yaw;c.g.visible=q.x>-20&&q.x<SX+20&&q.z>-20&&q.z<SZ+20;
  });
  for(const h of tlHeads){const st=sig(h.L.j,h.L.g),i=st==='r'?0:st==='y'?1:2;h.ms.forEach((m,k)=>m.material.color.copy(k===i?ON[k]:DIM))}
}
/* ================= problems and their solutions ================= */
const EM=v=>voxMat({value:v});
/* pins: a red "!" over every unsolved problem, a green tick once solved */
function badge(fg,bg,glyph){const g=new Grid(-5,-5,0,11,11,2),B1=col(bg,bg),F1=col(fg,fg),E1=col('#ffffff','#ffffff');
  for(let x=-5;x<=5;x++)for(let y=-5;y<=5;y++){const d=x*x+y*y;if(d<=26)g.set(x,y,0,d>=19?E1:B1);if(d<=18)g.set(x,y,1,B1)}
  glyph.forEach(([x,y])=>{g.set(x,y,1,F1);g.set(x,y,0,F1)});const m=dyn(g,.3);m.children[0].material=EM(1.1);return m}
const EXC=[[0,3],[0,2],[0,1],[0,0],[0,-3]],TICK=[[-3,0],[-2,-1],[-1,-2],[0,-1],[1,0],[2,1],[3,2]];
const INFO=[[0,4],[0,2],[0,1],[0,0],[0,-1],[0,-2],[0,-3],[-1,2],[-1,-3],[1,-3]],VISIT={};EXTRA.forEach(id=>{const o=B[id];VISIT[id]={m:badge('#ffffff','#2f7fd1',INFO),p:V((o.X0+o.X1)/2,o.ytop+8,(o.Z0+o.Z1)/2),seen:false,k:1}});
const PIN={};PROJ.forEach(id=>{const o=B[id],p=V((o.X0+o.X1)/2,o.ytop+(id==='kademlia'?13:10),(o.Z0+o.Z1)/2);PIN[id]={bad:badge('#ffffff','#e5372b',EXC),ok:badge('#ffffff','#22a85a',TICK),p,tOk:0}});

/* --- campus: a student buried in calendars, then one planner on an easel --- */
const student=person(3);student.position.set(21,SW,28.5);
function cardGrid(h){const g=new Grid(0,0,0,7,8,1),Wt=col('#ffffff'),Ln=col('#d9dde3'),H=col(h),Rd=col('#e5372b');
  for(let x=0;x<7;x++)for(let y=0;y<8;y++)g.set(x,y,0,y>=6?H:((x%2===1&&y%2===1)?Ln:Wt));g.set(1+((h.length*3)%5),1+((h.charCodeAt(2))%4),0,Rd);return g}
const CARDC=['#e5372b','#2f7fd1','#f4b400','#22a85a','#8d6cab','#ff7a1a','#e5372b','#2f7fd1','#22a85a'];
const cards=CARDC.map((h,i)=>{const g=dyn(cardGrid(h),.38);g.userData={p:rnd()*6,r:2.2+rnd()*1.6,h:rnd()*2.2,sp:.9+rnd()*.8};return g});
const board=(()=>{const g=new Grid(0,0,0,26,30,2),Fr=col('#8a6040'),Bk=col('#f6f3ec'),Lg=col('#6b4a33');
  for(let x=0;x<26;x++)for(let y=8;y<30;y++)g.set(x,y,0,(x===0||x===25||y===8||y===29)?Fr:Bk);
  for(let y=0;y<10;y++){g.set(3,y,1,Lg);g.set(22,y,1,Lg)}g.set(12,0,1,Lg);g.set(13,1,1,Lg);return dyn(g,.4)})();
board.position.set(26.5,SW,29.5);
/* --- fire: a house burns, the station's truck drives there --- */
const FH={x:98.5,y:18.8,z:104.5};
const fl=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),new T3.MeshBasicMaterial({color:0xffffff}),40);for(let i=0;i<40;i++)fl.setColorAt(i,new T3.Color(['#ff5a1f','#ffb020','#ff8a1f','#ffe066'][i%4]));town.add(fl);
const SMK=60,smoke=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),new T3.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.82,depthWrite:false}),SMK);town.add(smoke);
const smk=Array.from({length:SMK},(_,i)=>({age:i/SMK*5,x:FH.x-3+rnd()*6,z:FH.z-1+rnd()*2}));
const spray=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),new T3.MeshBasicMaterial({color:0xbfe8ff}),36);spray.visible=false;town.add(spray);
function truckGrid(){const g=new Grid(0,0,0,26,11,9),Rd=vars('#d62828',2,.015),R2=col('#a81d1d'),Wt=col('#f4f1ea'),Gl=col('#8eb2c3'),Ty=col('#1b1d21'),Mt=col('#b9bec3'),Dk=col('#2a2d31'),HL=col('#fff6dc','#ffe9b0');
  for(let x=0;x<26;x++)for(let z=0;z<9;z++){const wh=(x>=3&&x<=6||x>=18&&x<=21)&&(z===0||z===8),side=z===0||z===8;
    if(wh){g.set(x,0,z,Ty);g.set(x,1,z,(x===4||x===5||x===19||x===20)?Mt:Ty);continue}
    g.set(x,0,z,Dk);g.set(x,1,z,Dk);
    if(x<18){for(let y=2;y<8;y++)g.set(x,y,z,y===4&&side?Wt:(side&&x%4===0&&y<7)?R2:Rd)}
    else{for(let y=2;y<9;y++){let c=Rd;if((y===6||y===7)&&(x>=23||(side&&x>=19&&x<=22)))c=Gl;if(x===25&&y===3&&(z===1||z===7))c=HL;if(x===25&&y===2)c=Mt;if(y===4&&side)c=Wt;g.set(x,y,z,c)}g.set(x,9,z,x<25?Rd:0)}}
  for(let x=1;x<18;x++){g.set(x,8,2,Mt);g.set(x,8,6,Mt);if(x%2)for(let z=3;z<6;z++)g.set(x,8,z,Mt)}
  for(let z=3;z<6;z++)for(let y=4;y<7;y++)g.set(0,y,z,Wt);return g}
const truck=dyn(truckGrid(),.5);truck.on=false;
const tl=[['#ff2a2a',-1],['#2a6bff',1]].map(([c,zz])=>{const m=new T3.Mesh(new T3.BoxGeometry(.9,.5,.9),new T3.MeshBasicMaterial({color:c}));m.position.set(4.6,5.3,zz*1.1);truck.add(m);return m});
const TP=mkPath([[60,73],[60,92.5],[98.5,92.5]]),RP=mkPath([[98.5,92.5],[117,92.5],[120.5,91.2],[121.5,90],[120.5,88.8],[117,87.5],[60,87.5],[60,73]]);
let tS=0,tV=0,tYaw=-Math.PI/2,fireF=1,sprayT=0,tPh=0,tWait=0;/* tPh: 0 home, 1 driving out, 2 at the fire, 3 driving back, 4 home again */
const crew=[0,1].map(i=>{const f=dyn(K.person('#1f2a44','#d9a07a','#2b1d14','#1f2a44'),.4);f.position.set(57+i*1.4,0,74.5+i*.6);return f});
crew.forEach(c=>c.userData.home=c.position.clone());
/* --- tower: a swarm of drones; after: two tracked, three landed on the roof --- */
const droneG=new Grid(-2,0,-2,5,2,5),dk=col('#30343a');for(let i=-2;i<=2;i++){droneG.set(i,1,i,dk);droneG.set(i,1,-i,dk)}droneG.set(0,0,0,col('#ff3b30','#ff2010'));droneG.set(0,1,0,dk);
const drones=[0,1,2,3,4].map(i=>{const d=dyn(droneG,.6);d.rot=[];[[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2]].forEach(([x,z])=>{const r=new T3.Mesh(new T3.BoxGeometry(1.4,.07,.2),new T3.MeshBasicMaterial({color:0x15171a}));r.position.set(x,1.3,z);d.add(r);d.rot.push(r)});
  d.ph=i*Math.PI*2/5;d.h=35+(i%3)*2.2;d.rad=15+(i%2)*2.5;d.sp=.32+(i%3)*.05;return d});
const PADS=[V(52.5,0,7.5),V(52.5,0,14.5),V(59.5,0,14.5)];
const rings=[0,1].map(()=>{const r=new T3.Mesh(new T3.TorusGeometry(2.6,.16,8,40),new T3.MeshBasicMaterial({color:0x22d3ee,transparent:true,opacity:0}));r.rotation.x=Math.PI/2;town.add(r);return r});
const beams=[0,1].map(()=>{const gm=new T3.BufferGeometry().setAttribute('position',new T3.Float32BufferAttribute([0,0,0,0,0,0],3)),m=new T3.LineBasicMaterial({color:0x22d3ee,transparent:true,opacity:0});town.add(new T3.Line(gm,m));return{gm,m}});
/* --- gym: ads with prices, then the gym's own flag --- */
function adGrid(c,txt){const w=textW(txt)+4,g=new Grid(0,0,0,w,9,1),A=col(c,c),Wt=col('#ffffff','#ffffff'),Dk=col('#1d1f24');
  for(let x=0;x<w;x++)for(let y=0;y<9;y++)g.set(x,y,0,(x===0||y===0||x===w-1||y===8)?Dk:A);drawText((x,y,k)=>g.set(x,y,0,k),txt,2,2,Wt);return g}
const ads=[['25€',6.5,6.5,71,'#ff2d95'],['SALE',15,6.5,72.2,'#f4b400'],['PRO',23.5,6.5,71,'#ff6b00'],['ADS',9,13,72,'#2f7fd1'],['9.99',17.5,13.5,71,'#ff2d95'],['VIP',25.5,13,72.4,'#f4b400']].map(([t2,x,y,z,c],k)=>{const g=dyn(adGrid(c,t2),.42);g.children[0].material=EM(.55);g.position.set(x,y,z);g.userData={y,k};return g});
const flag=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),new T3.MeshLambertMaterial({color:0xffffff}),40);
for(let i=0;i<40;i++)flag.setColorAt(i,new T3.Color((i%5+Math.floor(i/5))%2?'#ff7a1a':'#1d1f24').convertSRGBToLinear());flag.visible=false;B.beefup.lidC.add(flag);
/* --- post office: people stuck at a closed door; after: letters hop between houses along network links --- */
const LN=14,letters=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),new T3.MeshLambertMaterial({color:0xffffff}),LN);
for(let i=0;i<LN;i++)letters.setColorAt(i,new T3.Color(i%3?'#ffffff':'#f4e2b8').convertSRGBToLinear());town.add(letters);
const roofsE=[V(97,19.5,8),V(105,19.5,8),V(113,19.5,8),V(121,19.5,8),V(114,19.5,23),V(100.5,19.5,23),V(109.5,19.5,104.5),V(120.5,19.5,104.5),V(17,21,10)];
const pile=Array.from({length:LN},(_,i)=>V(98.6+(i%5)*1,SW+.1+Math.floor(i/5)*.2,30.3+(i%3)*.35));
const LINKS=[];roofsE.forEach((a,i)=>{roofsE.map((b,j)=>[j,a.distanceTo(b)]).filter(([j])=>j!==i).sort((x,y)=>x[1]-y[1]).slice(0,2).forEach(([j])=>{if(!LINKS.some(([p,q])=>p===j&&q===i))LINKS.push([i,j])})});
const netG_unused=new T3.BufferGeometry().setAttribute('position',new T3.Float32BufferAttribute(LINKS.flatMap(([i,j])=>[roofsE[i].x,roofsE[i].y,roofsE[i].z,roofsE[j].x,roofsE[j].y,roofsE[j].z]),3));
const netM=new T3.LineBasicMaterial({color:0x22d3ee,transparent:true,opacity:0});
const waiting=[0,1,2].map(i=>{const f=person(i+5);f.userData.base=V(99.5+i*2.2,SW,32.2+(i%2)*.6);f.position.copy(f.userData.base);f.rotation.y=Math.PI;
  const l=new T3.Mesh(new T3.BoxGeometry(.9,.6,.12),new T3.MeshLambertMaterial({color:0xffffff}));l.position.set(.9,1.4,.3);f.add(l);return f});
/* --- theatre: a confused crowd, then an orderly queue walking in --- */
const PC=V(63,SW,113),strollers=Array.from({length:7},(_,i)=>{const f=person(i+5);f.userData={a:i*.9,r:9.3+(i%3)*.5,d:i%3===1?-1:1,sp:.8+rnd()*.5};return f});
const crowd=Array.from({length:12},(_,i)=>{const f=person(i+2);f.userData={tx:96+rnd()*26,tz:72+rnd()*9,sx:0,sz:0,sp:.8+rnd()*.7};f.position.set(f.userData.tx,SW,f.userData.tz);return f});

/* ================= camera ================= */
const cam=new T3.OrthographicCamera(-1,1,1,-1,.1,900),DIR=V(),EL=Math.asin(.559/Math.hypot(.555,.559,.616)),AZ0=Math.atan2(.555,.616);
let cw=1,ch=1,baseHalf=40,focusId=null,first=true,saved=null;const T0=V();
const view={T:V(),zoom:1,sx:0,sy:0,az:AZ0},goal={T:V(),zoom:1,sx:0,sy:0,az:AZ0};
const setDir=az=>DIR.set(Math.sin(az)*Math.cos(EL),Math.sin(EL),Math.cos(az)*Math.cos(EL));setDir(AZ0);
function aim(T){cam.position.copy(T).addScaledVector(DIR,300);cam.lookAt(T);cam.updateMatrixWorld()}
function fit(){const r=stage.getBoundingClientRect();cw=Math.max(1,r.width);ch=Math.max(1,r.height);renderer.setSize(cw,ch,false);
  const ry=world.rotation.y,rx=world.rotation.x;world.rotation.set(0,0,0);world.updateMatrixWorld();setDir(AZ0);aim(V(0,0,0));
  let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const x of[0,SX])for(const y of[-2,30])for(const z of[0,SZ]){const p=town.localToWorld(V(x,y,z)).applyMatrix4(cam.matrixWorldInverse);a=Math.min(a,p.x);b=Math.max(b,p.x);c=Math.min(c,p.y);d=Math.max(d,p.y)}
  const asp=cw/ch,narrow=cw<700;baseHalf=Math.max((d-c)/2*(narrow?1.04:1.06),(b-a)/2/asp*(narrow?1.02:1.04));
  const right=V(1,0,0).applyQuaternion(cam.quaternion),up=V(0,1,0).applyQuaternion(cam.quaternion),tw=V(0,0,0).addScaledVector(right,(a+b)/2-(narrow?0:baseHalf*asp*.04)).addScaledVector(up,(c+d)/2-(narrow?baseHalf*.14:baseHalf*.02));
  const f2=DIR.clone().negate();T0.copy(tw).addScaledVector(f2,-tw.y/f2.y);
  setDir(view.az);world.rotation.set(rx,ry,0);if(first){goal.T.copy(T0);view.T.copy(T0);first=false}else if(focusId)setFocusGoal(focusId)}
function applyCam(){setDir(view.az);aim(view.T);const asp=cw/ch,wpp=2*baseHalf/(ch*view.zoom),sx=view.sx*wpp,sy=view.sy*wpp;
  cam.left=-baseHalf*asp+sx;cam.right=baseHalf*asp+sx;cam.top=baseHalf-sy;cam.bottom=-baseHalf-sy;cam.zoom=view.zoom;cam.updateProjectionMatrix()}
function onGround(p){const f2=DIR.clone().negate();return p.addScaledVector(f2,-p.y/f2.y)}
function setFocusGoal(id){const o=B[id],w=o.X1-o.X0;goal.T.copy(onGround(town.localToWorld(V((o.X0+o.X1)/2,o.ytop*.45,(o.Z0+o.Z1)/2+3))));
  const ext=Math.max(w*1.35,o.ytop*1.25,16);goal.zoom=Math.min(cw<700?3.2:3.6,Math.max(1.6,baseHalf*2/(ext*2.2)));
  if(cw<700){goal.sx=0;goal.sy=ch*.2}else{goal.sx=(card.offsetWidth+16)/2;goal.sy=0}}
new ResizeObserver(fit).observe(stage);
const moved=()=>Math.abs(goal.zoom-1)>.02||goal.T.distanceTo(T0)>1||Math.abs(goal.az-AZ0)>.02;
function clampT(){const c=town.localToWorld(V(SX/2,0,SZ/2)),d=goal.T.clone().sub(c),m=110;d.x=Math.max(-m,Math.min(m,d.x));d.z=Math.max(-m,Math.min(m,d.z));goal.T.copy(c).add(d);goal.T.y=0}
function panPx(dx,dy){const wpp=2*baseHalf/(ch*view.zoom),fw=V(-DIR.x,0,-DIR.z).normalize(),rt=V(-fw.z,0,fw.x);goal.T.addScaledVector(rt,-dx*wpp).addScaledVector(fw,dy*wpp/Math.sin(EL));clampT();userMoved()}
function userMoved(){$('#reset').hidden=!moved()}
$('#reset').addEventListener('click',()=>{goal.T.copy(T0);goal.zoom=1;goal.az=AZ0;saved=null;if(focusId)deselect();$('#reset').hidden=true});

/* ================= interaction ================= */
const ray=new T3.Raycaster(),ndc=new T3.Vector2();let hoverId=null,tilt=0,tiltY=0,downAt=null,drag=null;const keys=new Set(),ptrs=new Map();
function pick(e){const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ndc,cam);const h=ray.intersectObjects(PICK,false)[0];return h?h.object.userData.bid:null}
cv.addEventListener('contextmenu',e=>e.preventDefault());
const btn=(id,f)=>$(id).addEventListener('click',()=>{f();userMoved();$('#hint').classList.add('gone')});
btn('#zin',()=>goal.zoom=Math.min(5,goal.zoom*1.35));btn('#zout',()=>goal.zoom=Math.max(1,goal.zoom/1.35));
btn('#rl',()=>goal.az+=Math.PI/4);btn('#rr',()=>goal.az-=Math.PI/4);
cv.addEventListener('pointerdown',e=>{downAt=[e.clientX,e.clientY];$('#hint').classList.add('gone');ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(e.pointerType!=='touch'){drag={x:e.clientX,y:e.clientY,rot:e.button===2||e.shiftKey};cv.setPointerCapture(e.pointerId)}
  const id=pick(e);if(id&&!reduce)B[id].sy=.88});
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();tilt=((e.clientX-r.left)/r.width-.5)*2;tiltY=((e.clientY-r.top)/r.height-.5)*2;
  if(ptrs.has(e.pointerId)&&ptrs.size===2){const[a,b]=[...ptrs.values()],d0=Math.hypot(a[0]-b[0],a[1]-b[1]),m0=[(a[0]+b[0])/2,(a[1]+b[1])/2];ptrs.set(e.pointerId,[e.clientX,e.clientY]);
    const[c,d]=[...ptrs.values()],d1=Math.hypot(c[0]-d[0],c[1]-d[1]),m1=[(c[0]+d[0])/2,(c[1]+d[1])/2];goal.zoom=Math.max(1,Math.min(5,goal.zoom*d1/Math.max(1,d0)));
    let da=Math.atan2(d[1]-c[1],d[0]-c[0])-Math.atan2(b[1]-a[1],b[0]-a[0]);da=Math.atan2(Math.sin(da),Math.cos(da));goal.az-=da;$('#hint').classList.add('gone');panPx(m1[0]-m0[0],m1[1]-m0[1]);e.preventDefault();return}
  if(drag&&(e.buttons&3)){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>6){stage.classList.add('dragging');if(drag.rot){goal.az-=dx*.006;userMoved()}else panPx(dx,dy)}return}
  if(e.pointerType==='touch')return;hoverId=pick(e);stage.classList.toggle('hov',!!hoverId)});
const endPtr=e=>{ptrs.delete(e.pointerId);drag=null;stage.classList.remove('dragging')};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('pointerleave',()=>{hoverId=null;stage.classList.remove('hov');tilt=0;tiltY=0});
cv.addEventListener('wheel',e=>{if(scrollY>1||(goal.zoom<=1.001&&e.deltaY>0&&!e.ctrlKey))return;e.preventDefault();goal.zoom=Math.max(1,Math.min(5,goal.zoom*Math.exp(-e.deltaY*.0016)));userMoved()},{passive:false});
cv.addEventListener('click',e=>{if(downAt&&Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>6)return;const id=pick(e);if(id)select(id);else if(focusId)deselect()});
$('#sign').addEventListener('click',e=>{const b=e.target.closest('.plank');if(!b)return;select(b.dataset.id);if(!reduce)B[b.dataset.id].sy=.88});
const inView=()=>{const r=stage.getBoundingClientRect();return r.bottom>innerHeight*.4&&r.top<innerHeight*.6};
addEventListener('keydown',e=>{if(e.key==='Escape'&&focusId)deselect();if(e.target.closest&&e.target.closest('input,textarea,select'))return;const k=e.key.toLowerCase();if('wasdqe'.includes(k)&&k.length===1&&inView()){keys.add(k);$('#hint').classList.add('gone')}});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(P[id])select(id);else if(focusId)deselect()});
let openT;
function select(id){if(focusId===id)return;if(EXTRA.includes(id)&&!SEEN.has(id)){SEEN.add(id);renderProgress()}if(focusId)deselect(true,true);else saved={T:goal.T.clone(),zoom:goal.zoom,az:goal.az};goal.az=AZ0+Math.round((goal.az-AZ0)/(Math.PI*2))*Math.PI*2;focusId=id;$('#hint').classList.add('gone');stage.classList.add('focus');
  card.innerHTML=cardHTML(id);card.style.setProperty('--c',SITE.meta.proj[id].c);card.classList.add('open');card.firstChild.scrollTop=0;setFocusGoal(id);
  clearTimeout(openT);openT=setTimeout(()=>{if(focusId===id)B[id].goal=1},reduce?0:420);
  if(location.hash!=='#'+id){try{history.replaceState(null,'','#'+id)}catch(e){}}
  card.querySelector('[data-a=close]').focus({preventScroll:true})}
function deselect(mark=true,switching=false){const id=focusId;if(!id)return;B[id].goal=0;focusId=null;if(id==='origami')B.origami.formGoal=1;
  if(!switching){card.classList.remove('open');stage.classList.remove('focus');if(saved){goal.T.copy(saved.T);goal.zoom=saved.zoom;goal.az=saved.az}else{goal.T.copy(T0);goal.zoom=1}goal.sx=0;goal.sy=0;saved=null;userMoved();try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
  if(mark&&PROJ.includes(id)&&!S[id]){S[id]=true;const n=renderProgress();
    setTimeout(()=>toast(n===6?U().allSolved:`<b>${U().fixed}</b> ${P[id].fixed}`,n===6?7000:3600),reduce?0:600)}}
function cardHTML(id){const p=P[id],m=SITE.meta.proj[id],u=U(),isA=!PROJ.includes(id),sn=p.built.split(/(?<=\.)\s/),first=sn[0],rest=sn.slice(1).join(' '),i=ORDER.indexOf(id),nb=k=>placeName(ORDER[(i+k+ORDER.length)%ORDER.length]);
  const media=m.shot?`<figure class="cm"><div class="phone"><img src="${SITE.meta.img[m.shot]}" alt=""></div><figcaption>${p.cap}</figcaption></figure>`:m.photo?`<figure class="cm"><img src="${SITE.meta.img[m.photo]}" alt=""><figcaption>${p.cap}</figcaption></figure>`:'';
  const links=PAGE.linkRow(id);
  return `<div class="cb"><header class="ch">${PAGE.tile(id)}<div><p class="place">${p.place}</p><h2>${p.name}</h2></div><button type="button" class="x" data-a="close" aria-label="${u.close}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>${media}
  <div class="note">${isA?'':`<p class="lbl">${u.problem}</p>`}<p class="prob">${p.problem}</p></div><p class="sol">${isA?'':`<b>${u.built} </b>`}${first}</p>
  <details><summary aria-label="${u.more}" title="${u.more}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>${rest?`<p style="margin:10px 0 0">${rest}</p>`:''}<ul class="facts">${p.facts.map(f=>`<li>${f}</li>`).join('')}</ul>${p.stack.length?`<div class="chips">${p.stack.map(s=>`<span>${s}</span>`).join('')}</div>`:''}</details>${links?`<div class="links">${links}</div>`:''}</div>
  <div class="nav"><button type="button" data-a="prev" aria-label="${u.prev}: ${nb(-1)}" title="${nb(-1)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" data-a="close" aria-label="${u.back}" title="${u.back}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V11l4-3v13M9 21V5h6v16M15 21v-9h4v9"/></svg></button><button type="button" data-a="next" aria-label="${u.next}: ${nb(1)}" title="${nb(1)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>`}
card.addEventListener('toggle',e=>{if(!e.target.open)return;const cb=card.firstChild,r=e.target.getBoundingClientRect(),c=cb.getBoundingClientRect();if(r.bottom>c.bottom)cb.scrollBy({top:Math.min(r.bottom-c.bottom+12,r.top-c.top-12),behavior:reduce?'auto':'smooth'})},true);
card.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;const i=ORDER.indexOf(focusId);if(a.dataset.a==='close')deselect();else select(ORDER[(i+(a.dataset.a==='next'?1:ORDER.length-1))%ORDER.length])});

/* ================= loop ================= */
const SV={};PROJ.forEach(i=>SV[i]=0);let N=nightGoal()?1:0,t=0,last=performance.now(),running=true;
const D={hs:new T3.Color(0xa9c3e6),hg:new T3.Color(0x7a6a57),sun:new T3.Color(0xffe2bd)},Nn={hs:new T3.Color(0x2c3a62),hg:new T3.Color(0x16181f),sun:new T3.Color(0x7f98e0)};
const o3=new T3.Object3D(),tmp=V(),tmp2=V(),ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smkC=new T3.Color(),smkD=new T3.Color('#3d3f44'),smkW=new T3.Color('#f2f2f0');
function step(now){
  const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;if(!reduce)t+=dt;const k=reduce?1:1-Math.exp(-dt*4.5);
  N+=((nightGoal()?1:0)-N)*(reduce?1:1-Math.exp(-dt*2.2));
  hemi.color.copy(D.hs).lerp(Nn.hs,N);hemi.groundColor.copy(D.hg).lerp(Nn.hg,N);hemi.intensity=.34-.14*N;sun.color.copy(D.sun).lerp(Nn.sun,N);sun.intensity=2.15-1.85*N;
  glowAll.value=N*2.4;if(MASS){MASS.material.emissiveIntensity=1-.95*N;MASS.material.color.setScalar(1-.6*N)}RAIL.forEach(m=>m.emissiveIntensity=1-.95*N);haloM.opacity=N*.95;poolM.opacity=N*.55;
  if(!reduce){world.rotation.y+=(tilt*.04-world.rotation.y)*k*.5;world.rotation.x+=(tiltY*.012-world.rotation.x)*k*.5}
  if(keys.size){const sp=60/view.zoom*dt,fw=V(-DIR.x,0,-DIR.z).normalize(),rt=V(-fw.z,0,fw.x);
    if(keys.has('w'))goal.T.addScaledVector(fw,sp);if(keys.has('s'))goal.T.addScaledVector(fw,-sp);if(keys.has('d'))goal.T.addScaledVector(rt,sp);if(keys.has('a'))goal.T.addScaledVector(rt,-sp);
    if(keys.has('q'))goal.az+=1.4*dt;if(keys.has('e'))goal.az-=1.4*dt;clampT();userMoved()}
  view.T.lerp(goal.T,k);view.zoom+=(goal.zoom-view.zoom)*k;view.sx+=(goal.sx-view.sx)*k;view.sy+=(goal.sy-view.sy)*k;view.az+=(goal.az-view.az)*k;applyCam();
  for(const id in B){const o=B[id];o.open+=(o.goal-o.open)*(reduce?1:1-Math.exp(-dt*3.4));const a=ease(cl(o.open));
    if(o.custom)o.custom(o.open,dt);else{o.LG.rotation.y=-a*1.62;o.RG.rotation.y=a*1.62;o.roofG.rotation.x=-a*1.95;o.roofG.position.y=o.fytop+a*2}
    const lg=(hoverId===id&&!focusId)?1.6:0;o.lift+=(lg-o.lift)*k;o.g.position.y=o.lift;
    if(!reduce){o.sv+=((1-o.sy)*220-o.sv*13)*dt;o.sy+=o.sv*dt}else o.sy=1;const s=1+(1-o.sy)*.45;o.sq.scale.set(s,o.sy,s)}
  for(const id of PROJ)SV[id]+=((S[id]?1:0)-SV[id])*(reduce?1:1-Math.exp(-dt*1.4));
  /* pins */
  for(const id of PROJ){const p=PIN[id],o=B[id],lift=0,yy=p.p.y+lift+Math.sin(t*2.4+p.p.x)*.5,s=SV[id];
    if(S[id])p.tOk+=dt;const okS=S[id]?Math.max(0,Math.min(1,p.tOk*2))*Math.max(0,1-(p.tOk-3)):0;
    const hid=focusId===id;p.bad.visible=p.ok.visible=!hid;p.bad.position.set(p.p.x,yy,p.p.z);p.ok.position.set(p.p.x,yy,p.p.z);p.bad.scale.setScalar(Math.max(.001,1-s));p.ok.scale.setScalar(Math.max(.001,okS));
    p.bad.rotation.y=p.ok.rotation.y=view.az}
  for(const id of EXTRA){const v=VISIT[id];if(focusId===id)v.seen=true;v.k+=((v.seen?0:1)-v.k)*Math.min(1,dt*6);v.m.visible=v.k>.01;
    v.m.position.set(v.p.x,v.p.y+Math.sin(t*2.4+v.p.x)*.5,v.p.z);v.m.scale.setScalar(Math.max(.001,v.k));v.m.rotation.y=view.az}
  /* campus */
  {const s=ease(cl(SV.organizer)),bp=board.position;
   cards.forEach((c,i)=>{const u=c.userData,a=t*u.sp+u.p;
     const ra=t*.5+i*Math.PI*2/cards.length;tmp.set(student.position.x+Math.cos(ra)*3.2,7+(i%3)*1.1+Math.sin(t*1.7+i)*.25,student.position.z+Math.sin(ra)*3.2);
     tmp2.set(bp.x-3.4+(i%3)*3.4,bp.y+5+(2-Math.floor(i/3))*3.5,bp.z+.5);tmp.lerp(tmp2,s);c.position.copy(tmp);c.rotation.set(0,(1-s)*(Math.PI/2-ra),0)});
   board.scale.setScalar(Math.max(.001,s));student.position.y=SW+(s>.95?Math.abs(Math.sin(t*3))*.5:0);student.rotation.y=(1-s)*Math.sin(t*5)*.7+s*Math.PI*.15}
  /* fire station */
  {if(S['ad-omnia']&&tPh===0)tPh=1;
   if(tPh===2&&fireF<=0&&(tWait+=dt)>2.5){tPh=3;tS=0;tV=0}
   if(tPh===1||tPh===3){const PT=tPh===1?TP:RP,q0=at(PT,tS);let blk=false;truck.on=true;
     for(const c of cars){if(!c.g.visible)continue;const dx=c.g.position.x-q0.x,dz=c.g.position.z-q0.z,al=dx*q0.dx+dz*q0.dz;if(al>0&&al<10&&Math.abs(dx*q0.dz-dz*q0.dx)<2.5){blk=true;break}}
     tV=blk?0:Math.min(tPh===1?14:9,tV+8*dt);tS=Math.min(PT.tot,tS+tV*dt);if(tS>=PT.tot-.01){if(tPh===1)tPh=2;else{tPh=4;truck.on=false}}}
   const q=at(tPh>=3?RP:TP,tS),yw=Math.atan2(-q.dz,q.dx);let dy=yw-tYaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));tYaw+=dy*Math.min(1,dt*6);truck.position.set(q.x,0,q.z);truck.rotation.y=tYaw;
   const arrived=tPh===2,driving=tPh===1||tPh===3;tl.forEach((m,i)=>m.visible=(tPh===1||arrived&&fireF>0)?((t*6+i)%2<1):false);
   crew.forEach((c,i)=>{c.visible=!driving;if(arrived){c.position.set(96+i*2.6,SW,97.4);c.rotation.y=0}else if(tPh===4){c.position.copy(c.userData.home);c.rotation.y=Math.PI}});
   if(arrived&&fireF>0){sprayT+=dt;if(sprayT>1)fireF=Math.max(0,fireF-dt/5)}
   spray.visible=arrived&&fireF>0;if(spray.visible){const a0=V(q.x+1,5,q.z),a1=V(FH.x-1,FH.y,FH.z);for(let i=0;i<36;i++){const f=((t*1.4+i/36)%1);o3.position.copy(a0).lerp(a1,f);o3.position.y+=Math.sin(Math.PI*f)*6;o3.scale.setScalar(.35+.25*f);o3.rotation.set(0,0,0);o3.updateMatrix();spray.setMatrixAt(i,o3.matrix)}spray.instanceMatrix.needsUpdate=true}
   for(let i=0;i<40;i++){const fx=FH.x-3.5+(i%8),fz=FH.z-1+(i%3)*.9,h=fireF*(.8+.9*Math.abs(Math.sin(t*9+i*1.7)));o3.position.set(fx,FH.y-.5+h*.5,fz);o3.scale.set(.9,Math.max(.001,h*1.4),.9);o3.rotation.set(0,i,0);o3.updateMatrix();fl.setMatrixAt(i,o3.matrix)}fl.instanceMatrix.needsUpdate=true;fl.visible=fireF>0;
   smkC.copy(smkD).lerp(smkW,1-fireF);smoke.material.color.copy(smkC);smoke.material.opacity=.82*Math.min(1,fireF*1.6+.05);smoke.visible=fireF>0;
   if(smoke.visible){smk.forEach((p,i)=>{p.age+=dt;if(p.age>5){p.age=0;p.x=FH.x-3+rnd()*6;p.z=FH.z-1+rnd()*2}const a=p.age;o3.position.set(p.x+a*1.1,FH.y+.5+a*3.2,p.z-a*.5);o3.scale.setScalar((1+a*.9)*(.4+.6*fireF));o3.rotation.set(a*.3,a*.5,0);o3.updateMatrix();smoke.setMatrixAt(i,o3.matrix)});smoke.instanceMatrix.needsUpdate=true}}
  /* tower drones */
  {const s=ease(cl(SV['ad-astra'])),o=B['ad-astra'],lift=0,tip=V((o.fX0+15)/R,(o.fytop+33)/R+lift,(o.fZ0+15)/R),C0=V(56,0,11);
   drones.forEach((d,i)=>{const a=t*d.sp+d.ph;tmp.set(C0.x+Math.cos(a)*d.rad,d.h+Math.sin(t*1.3+i)*.8,C0.z+Math.sin(a)*d.rad);
     if(i>=2){const pd=PADS[i-2];tmp2.set(pd.x,o.ytop+1.1+lift,pd.z);const e=ease(cl(s*1.25-(i-2)*.12));tmp.lerp(tmp2,e);d.rot.forEach((r,j)=>r.rotation.y+=(1-e*.98)*dt*30)}else d.rot.forEach((r,j)=>r.rotation.y+=dt*30);
     d.position.copy(tmp);d.rotation.y=-a});
   rings.forEach((r,i)=>{r.position.copy(drones[i].position);r.position.y+=.6;r.scale.setScalar(.001+s*(1+.08*Math.sin(t*4+i)));r.material.opacity=s*.9});
   beams.forEach((b,i)=>{const p=b.gm.attributes.position;p.setXYZ(0,tip.x,tip.y,tip.z);p.setXYZ(1,drones[i].position.x,drones[i].position.y+.6,drones[i].position.z);p.needsUpdate=true;b.m.opacity=s*.8})}
  /* gym */
  {const s=ease(cl(SV.beefup));ads.forEach(g=>{const{y,k:j}=g.userData;g.rotation.z=Math.sin(t*2.6+j)*.08;g.rotation.y=Math.sin(t*1.3+j)*.12;g.position.y=y+s*6+Math.sin(t*2+j)*.25;g.scale.setScalar(Math.max(.001,(1-s)*(1+.05*Math.sin(t*7+j))));g.visible=s<.995});
   flag.visible=s>.01;if(flag.visible){const o=B.beefup,top=o.fytop+8+s*13,px=o.fX1-6,pz=o.fZ0+6.5;let n=0;for(let i=0;i<8;i++)for(let j=0;j<5;j++){o3.position.set(px-(i+.5),top+j+.5,pz+Math.sin(t*4-i*.9)*.25*i);o3.rotation.set(0,0,0);o3.scale.set(1,1,.5);o3.updateMatrix();flag.setMatrixAt(n++,o3.matrix)}flag.count=n;flag.instanceMatrix.needsUpdate=true}}
  /* post office */
  {const s=ease(cl(SV.kademlia)),n=roofsE.length;for(let i=0;i<LN;i++){const L2=LINKS[i%LINKS.length],u=t*.25+i*.29,cy=Math.floor(u),f=u-cy,fw=(cy+i)%2===0;const A=roofsE[fw?L2[0]:L2[1]],Bq=roofsE[fw?L2[1]:L2[0]];
     o3.position.copy(pile[i]);o3.rotation.set(0,i,0);const ls=Math.max(.001,1-cl(s*1.6-i*.04));o3.scale.set(1.3*ls,.2*ls,.9*ls);o3.updateMatrix();letters.setMatrixAt(i,o3.matrix)}
   letters.instanceMatrix.needsUpdate=true;
   waiting.forEach((f,i)=>{const bp=f.userData.base;if(s<.02){f.position.copy(bp);f.position.y=SW+Math.abs(Math.sin(t*1.5+i))*.1;f.rotation.y=Math.PI+Math.sin(t*.7+i)*.3;f.scale.setScalar(1);f.visible=true;return}
     f.position.set(bp.x+(i-1)*s*14,SW+Math.abs(Math.sin(t*8+i))*.15,bp.z+s*3);f.rotation.y=(i-1)>=0?Math.PI/2:-Math.PI/2;const sc=1-cl((s-.6)/.4);f.scale.setScalar(Math.max(.001,sc));f.visible=sc>.01})}
  strollers.forEach((f,i)=>{const u=f.userData,stop=Math.sin(t*.21+i*1.7)>.6;if(!stop)u.a+=u.d*u.sp/u.r*dt;const x=PC.x+Math.cos(u.a)*u.r,z=PC.z+Math.sin(u.a)*u.r;
    f.position.set(x,SW+(stop?0:Math.abs(Math.sin(t*7+i))*.12),z);f.rotation.y=stop?Math.atan2(PC.x-x,PC.z-z):Math.atan2(-Math.sin(u.a)*u.d,Math.cos(u.a)*u.d)});
  /* theatre */
  {const s=SV.tedx;crowd.forEach((f,i)=>{const u=f.userData,e=cl(s*2-i*.08);
     if(e<=0){const dx=u.tx-f.position.x,dz=u.tz-f.position.z,d=Math.hypot(dx,dz);if(d<.4){u.tx=96+rnd()*26;u.tz=72+rnd()*9}else{f.position.x+=dx/d*u.sp*dt;f.position.z+=dz/d*u.sp*dt;f.rotation.y=Math.atan2(dx,dz)}
       f.position.y=SW+Math.abs(Math.sin(t*7+i))*.12;u.sx=f.position.x;u.sz=f.position.z;f.scale.setScalar(1);f.visible=true;return}
     const slot=V(110+i*1.3,SW,71.4),door=V(108,SW,70.2),ins=V(108,SW,64);
     if(e<.45)f.position.set(u.sx,SW,u.sz).lerp(slot,e/.45);else if(e<.75)f.position.copy(slot).lerp(door,(e-.45)/.3);else f.position.copy(door).lerp(ins,(e-.75)/.25);
     f.position.y=SW+Math.abs(Math.sin(t*9+i))*.18;f.rotation.y=e<.45?Math.atan2(slot.x-u.sx,slot.z-u.sz):e<.75?-Math.PI/2:Math.PI;const sc=e>.85?1-(e-.85)/.15:1;f.scale.setScalar(Math.max(.001,sc));f.visible=sc>.01});
   glowTh.value=Math.max(s*1.6,N*2.4)*(1+.12*Math.sin(t*6))}
  /* ambient */
  if(!reduce)stepTraffic(dt);else if(!stepTraffic.done){stepTraffic(.016);stepTraffic.done=1}
  boats.forEach(b=>{const ph=t*b.w+b.ph,x=b.a+(b.b-b.a)*(.5-.5*Math.cos(ph)),zx=b.ax==='z',dir=(Math.sin(ph)>=0?0:Math.PI)+(zx?-Math.PI/2:0);b.rot+=(dir-b.rot)*k*.4;if(zx)b.g.position.set(b.x,-1.9+Math.sin(t*1.5+x)*.06,x);else b.g.position.set(x,-1.9+Math.sin(t*1.5+x)*.06,b.z);b.g.rotation.y=b.rot;b.g.rotation.z=Math.sin(t*1.2+b.ph)*.02});
  if(hoverId&&!focusId){const o=B[hoverId],p=town.localToWorld(V((o.X0+o.X1)/2,o.ytop+8+o.lift/R,(o.Z0+o.Z1)/2)).project(cam);
    tag.style.left=((p.x+1)/2*cw)+'px';tag.style.top=((1-p.y)/2*ch)+'px';if(tag.dataset.id!==hoverId){tag.dataset.id=hoverId;tag.innerHTML=`<b>${placeName(hoverId)}</b><span>${P[hoverId].name}</span>`}tag.classList.add('show')}else tag.classList.remove('show');
  renderer.render(scene,cam);
}
function loop(now){if(!running)return;step(now);requestAnimationFrame(loop)}
function setRun(v){if(v===running)return;running=v;if(v){last=performance.now();requestAnimationFrame(loop)}}
new IntersectionObserver(es=>setRun(es[0].isIntersecting&&!document.hidden)).observe(stage);
document.addEventListener('visibilitychange',()=>setRun(!document.hidden));
await lstep(1,4);fit();if(!reduce){view.zoom=.62;view.az=AZ0-.55}stage.classList.add('ready');requestAnimationFrame(loop);
const h0=location.hash.slice(1);if(P[h0])setTimeout(()=>select(h0),500);
SITE.onLang(()=>{tag.dataset.id='';if(focusId)card.innerHTML=cardHTML(focusId)});
window.__town={sim:(n,dt)=>{for(let i=0;i<n;i++){t+=dt;stepTraffic(dt)}},truck,tph:()=>tPh,B,cars,boats,select,deselect,setNight:v=>{manual=v;renderClock()},solve:id=>{S[id]=true;renderProgress()},goal,view,hemi,sun,renderer,scene};
}
})();
