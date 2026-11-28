/* Detail kit at fine resolution (1 voxel = 25 cm). Buildings, props, vehicles, people. */
(function(){
const {rnd,col,vars,shade,Grid}=VOX;
const K={R:2};
K.C={
  glassLit:vars('#58808f',2,.03,'#ffc777'),glassDark:vars('#47697a',3,.03),
  trunk:vars('#6b4a33',2,.04),leaf:vars('#3f8c3b',3,.05),leaf2:vars('#5aa94a',3,.05),leaf3:vars('#2f6e33',3,.04),leafHi:vars('#7cc25a',2,.04),
  pole:col('#2f343b'),pole2:col('#4a5058'),lampHead:col('#fff4d8','#ffd27a'),wood:vars('#a06c45',2,.04),woodD:col('#6e4a30'),metal:col('#8d9399'),metalL:col('#b9bec3'),
  acBody:vars('#d7dadc',2,.02),acTop:col('#a4aab0'),acFan:col('#4f555c'),tileA:vars('#cc653b',3,.03),tileB:vars('#b6552f',3,.03),ridge:col('#9a4426'),
  white:col('#f6f3ec'),dark:col('#24272c'),floor:vars('#c79a6b',2,.03),gravel:vars('#9a958d',3,.03),pipe:col('#6f747a'),
  flowers:[col('#ff6b9a'),col('#ffd43b'),col('#ffffff'),col('#b197fc'),col('#ff8a3d')]
};
const C=K.C;

/* ---------------- buildings ---------------- */
K.building=function(sp){
  const R=K.R,fh=sp.fh||12,H=sp.floors*fh,y0=1,X0=sp.x*R,X1=(sp.x+sp.w)*R,Z0=sp.z*R,Z1=(sp.z+sp.d)*R,ytop=y0+H,W_=X1-X0,D_=Z1-Z0;
  const F=new Grid(X0-8,0,Z0-8,W_+16,H+40,D_+18);
  const ctx={X0,X1,Z0,Z1,y0,ytop,fh,H,F,sp,mid:Math.floor((X0+X1)/2)};
  const WALL=sp.wallC||vars(sp.wall,2,.012),STR=sp.stripe?vars(sp.stripe,2,.012):0,BASE=col(sp.base||shade(sp.wall,-.14)),BAND=col(sp.band||sp.trim||'#efe9df'),
    TRIM=col(sp.trim||'#f1ece3'),CAP=col(sp.cap||sp.trim||'#e8e3da'),DOOR=vars(sp.door||'#5a3a26',2,.03),DOOR2=col(shade(sp.door||'#5a3a26',-.1)),IN=col(sp.inside||'#ece5d8'),
    SHUT=sp.shutter?col(sp.shutter):0,SHUT2=sp.shutter?col(shade(sp.shutter,-.08)):0,FRAME=col(sp.frameC||sp.trim||'#f1ece3');
  ctx.C={WALL,TRIM,DOOR,IN,BASE,CAP,BAND,FRAME};
  const plinth=sp.plinth??3,sw=sp.sw||3;
  for(let y=y0;y<ytop;y++)for(let z=Z0;z<Z1;z++)for(let x=X0;x<X1;x++){
    if(!(x<X0+2||x>=X1-2||z<Z0+2||z>=Z1-2))continue;
    const out=x===X0||x===X1-1||z===Z0||z===Z1-1;let c=IN;
    if(out){const along=(z===Z0||z===Z1-1)?x-X0:z-Z0;
      c=y<y0+plinth?BASE:(STR&&Math.floor(along/sw)%2?STR:WALL);
      if(sp.bands!==false&&(y-y0)%fh===fh-1&&y<ytop-1)c=BAND;
      if(sp.quoin&&y>=y0+plinth&&((z===Z0||z===Z1-1)&&(x<X0+2||x>=X1-2)||(x===X0||x===X1-1)&&(z<Z0+2||z>=Z1-2)))c=TRIM;
      if(sp.wallFn){const r=sp.wallFn(x,y,z,along,c,ctx);if(r)c=r}}
    F.set(x,y,z,c);
  }
  const faces={f:[W_,(a,d)=>[X0+a,Z1-1-d]],b:[W_,(a,d)=>[X1-1-a,Z0+d]],l:[D_,(a,d)=>[X0+d,Z0+a]],r:[D_,(a,d)=>[X1-1-d,Z1-1-a]]};
  const put=(face,a,y,d,c)=>{const[x,z]=faces[face][1](a,d);F.set(x,y,z,c)};
  ctx.faces=faces;ctx.put=put;
  const ww=sp.ww||5,pp=sp.pp||9,wh=sp.wh||6,wy=sp.wy??3;
  const slots=(L,w=ww,p=pp,m=5)=>{const n=Math.max(0,Math.floor((L-2*m+(p-w))/p)),tot=n*p-(p-w),off=Math.floor((L-tot)/2);return Array.from({length:n},(_,k)=>off+k*p)};
  ctx.slots=slots;
  function windowAt(face,a0,yb,w,h,lit,o={}){
    const G=o.glass||(lit?C.glassLit:C.glassDark);
    for(let a=a0;a<a0+w;a++)for(let y=yb;y<yb+h;y++){put(face,a,y,0,0);put(face,a,y,1,G)}
    if(!o.noMull){if(w>=5&&w%2)for(let y=yb;y<yb+h;y++)put(face,a0+Math.floor(w/2),y,1,FRAME);if(h>=6)for(let a=a0;a<a0+w;a++)put(face,a,yb+Math.round(h*.62),1,FRAME)}
    if(sp.frame!==false&&!o.noFrame){for(let y=yb-1;y<=yb+h;y++){put(face,a0-1,y,0,FRAME);put(face,a0+w,y,0,FRAME)}for(let a=a0-1;a<=a0+w;a++){put(face,a,yb+h,0,FRAME);put(face,a,yb-1,0,FRAME)}}
    if(sp.sill!==false&&!o.noSill)for(let a=a0-1;a<=a0+w;a++)put(face,a,yb-1,-1,TRIM);
    if(sp.hood&&!o.noHood)for(let a=a0-2;a<=a0+w+1;a++)put(face,a,yb+h+1,-1,TRIM);
    if(SHUT&&!o.noShut){for(let y=yb;y<yb+h;y++)for(const a of[a0-3,a0-2,a0+w+1,a0+w+2])put(face,a,y,-1,y%2?SHUT:SHUT2)}
  }
  ctx.windowAt=windowAt;
  for(const face of (sp.winFaces||['f','b','l','r'])){
    const[L]=faces[face];const S=slots(L);
    for(let f=0;f<sp.floors;f++){
      if(face==='f'&&f===0&&sp.ground!=='windows')continue;
      if(sp.skipFloor&&sp.skipFloor(face,f))continue;
      const yb=y0+f*fh+wy;
      for(const a of S){
        if(sp.balcony&&face==='f'&&sp.balcony.includes(f)){
          windowAt(face,a,yb-2,ww,wh+2,rnd()<.6,{noSill:true,noShut:true});
          for(let a2=a-2;a2<=a+ww+1;a2++){for(let d=-1;d>=-3;d--)put(face,a2,yb-3,d,TRIM);
            if((a2-a)%2===0)for(let y=yb-2;y<yb;y++)put(face,a2,y,-3,C.dark);put(face,a2,yb,-3,C.dark)}
          for(const a2 of[a-2,a+ww+1])for(let d=-1;d>=-2;d--)put(face,a2,yb,d,C.dark);
        }else windowAt(face,a,yb,ww,wh,rnd()<.62);
      }
    }
  }
  /* ground floor front */
  const L=W_,dm=Math.floor(L/2);
  if(sp.ground!=='windows'){
    const dw=sp.doorW||4,dh=sp.doorH||9,da=dm-Math.floor(dw/2);
    if(sp.ground==='shop'){
      const sg=sp.shopGlass||vars('#9ebfcb',2,.02,'#ffdca0');
      for(let a=3;a<L-3;a++){if(a>=da-1&&a<=da+dw)continue;for(let y=y0+plinth-1;y<y0+8;y++){put('f',a,y,0,0);put('f',a,y,1,((a-3)%6===5||y===y0+5)?FRAME:sg)}}
      for(let a=2;a<L-2;a++){put('f',a,y0+8,0,BAND);put('f',a,y0+9,0,sp.signC?col(sp.signC):BAND)}
    }
    for(let a=da;a<da+dw;a++)for(let y=y0;y<y0+dh;y++){put('f',a,y,0,0);put('f',a,y,1,(a===da+Math.floor(dw/2)||y===y0+Math.floor(dh*.55))?DOOR2:DOOR)}
    for(let y=y0;y<=y0+dh;y++){put('f',da-1,y,0,FRAME);put('f',da+dw,y,0,FRAME)}for(let a=da-1;a<=da+dw;a++)put('f',a,y0+dh,0,FRAME);
    for(let a=da-1;a<=da+dw;a++)put('f',a,y0,-1,col('#c8c1b5'));
    if(sp.ground!=='shop'&&sp.groundWin!==false){for(const a of slots(L))if(a+ww+3<da||a>da+dw+3)windowAt('f',a,y0+wy,ww,wh,rnd()<.7)}
    if(sp.awning){const[A1,A2]=sp.awning.map(h=>col(h));const a0=sp.awnFrom??3,a1=sp.awnTo??L-3;
      for(let a=a0;a<a1;a++){const c=Math.floor((a-a0)/2)%2?A2:A1;put('f',a,y0+10,-1,c);put('f',a,y0+10,-2,c);put('f',a,y0+9,-3,c);put('f',a,y0+9,-4,c);put('f',a,y0+8,-5,c);if(a%2)put('f',a,y0+7,-5,c)}}
  }
  if(sp.pipes!==false)for(const a of[0,L-1])for(let y=y0;y<ytop-1;y++)put('f',a,y,-1,C.pipe);
  /* roof */
  if(sp.roof==='tile'){
    for(let k=0;;k++){const za=Z0-2+k,zb=Z1+2-k;if(za>=zb)break;
      for(let x=X0-2;x<X1+2;x++)for(let z=za;z<zb;z++){const edge=z===za||z===zb-1,inX=x>=X0&&x<X1,end=x===X0||x===X1-1;
        if(!inX&&!edge)continue;let c=k%3===0?C.tileB:C.tileA;if(zb-za<=2)c=C.ridge;if(end&&!edge)c=WALL;F.set(x,ytop+k,z,c)}}
    if(sp.chimney!=null){const cx=X0+sp.chimney*2,cz=Z0+4,ch=ytop+Math.floor(D_/2)+4;F.box(cx,ytop,cz,cx+3,ch,cz+3,BASE);F.box(cx-1,ch,cz-1,cx+4,ch+1,cz+4,CAP)}
    for(let x=X0-2;x<X1+2;x++)F.set(x,ytop-1,Z1+2,C.pipe);
  }else{
    F.box(X0,ytop,Z0,X1,ytop+1,Z1,C.gravel);
    for(let y=ytop;y<ytop+3;y++)for(let z=Z0;z<Z1;z++)for(let x=X0;x<X1;x++)if(x===X0||x===X1-1||z===Z0||z===Z1-1)F.set(x,y,z,y===ytop+2?CAP:WALL);
    for(let z=Z0-1;z<=Z1;z++)for(let x=X0-1;x<=X1;x++)if(x===X0-1||x===X1||z===Z0-1||z===Z1){F.set(x,ytop+2,z,CAP);F.set(x,ytop-1,z,CAP)}
    const n=sp.acs??2;
    for(let k=0;k<n;k++){const ax=X0+5+Math.floor(rnd()*(W_-16)),az=Z0+5+Math.floor(rnd()*(D_-16));K.ac(F,ax,ytop+1,az)}
    for(let k=0;k<(sp.vents??2);k++){const vx=X0+4+Math.floor(rnd()*(W_-8)),vz=Z0+4+Math.floor(rnd()*(D_-8));F.box(vx,ytop+1,vz,vx+1,ytop+4,vz+1,C.metal);F.set(vx,ytop+4,vz,C.metalL)}
    if(sp.stair){const sx=X1-12,sz=Z0+4;F.box(sx,ytop+1,sz,sx+7,ytop+8,sz+6,WALL);F.box(sx-1,ytop+8,sz-1,sx+8,ytop+9,sz+7,CAP);for(let x=sx+2;x<sx+5;x++)for(let y=ytop+1;y<ytop+6;y++)F.set(x,y,sz+5,DOOR)}
  }
  if(sp.interactive)for(let f=1;f<sp.floors;f++){if(sp.noSlab&&sp.noSlab.includes(f))continue;F.box(X0+2,y0+f*fh-1,Z0+2,X1-2,y0+f*fh,Z1-2,C.floor)}
  if(sp.extra)sp.extra(ctx);
  if(sp.interactive&&sp.inside)sp.inside(ctx);
  return ctx;
};

K.ac=function(G,x,y,z){G.box(x,y,z,x+6,y+4,z+5,C.acBody);G.box(x+1,y+4,z+1,x+5,y+5,z+4,C.acTop);G.box(x+2,y+4,z+2,x+4,y+5,z+3,C.acFan);G.box(x,y,z,x+6,y+1,z+5,C.metal);for(let k=1;k<5;k+=2)G.set(x+k,y+2,z+5,C.acTop)};

/* ---------------- props (fine coordinates) ---------------- */
K.tree=function(G,x,z,y=1,r=6,th=7,kind=0){
  G.box(x,y,z,x+2,y+th,z+2,C.trunk);G.set(x-1,y+th-2,z,C.trunk);G.set(x+2,y+th-1,z+1,C.trunk);
  const cx=x+1,cz=z+1,cy=y+th+r-2,L1=kind?C.leaf3:C.leaf;
  const blobs=[[0,0,0,r]];for(let i=0;i<4;i++){const a=rnd()*6.28;blobs.push([Math.cos(a)*r*.6,(rnd()-.3)*r*.5,Math.sin(a)*r*.6,r*.62])}
  for(let dy=-r-2;dy<=r+3;dy++)for(let dz=-r-4;dz<=r+4;dz++)for(let dx=-r-4;dx<=r+4;dx++){
    let ins=false;for(const[bx,by,bz,br]of blobs){const d=Math.sqrt((dx-bx)**2+((dy-by)*1.15)**2+(dz-bz)**2);if(d<=br+.3-rnd()*.7){ins=true;break}}
    if(ins){const h=dy+(rnd()-.5)*2;G.set(cx+dx,cy+dy,cz+dz,h>r*.55?C.leafHi:h>-r*.1?C.leaf2:L1)}}
};
K.hedge=function(G,x0,z0,x1,z1,y=1,h=3){G.box(x0,y,z0,x1,y+h,z1,C.leaf3);for(let x=x0;x<x1;x++)for(let z=z0;z<z1;z++){if(rnd()<.35)G.set(x,y+h,z,C.leaf);if(rnd()<.06)G.set(x,y+h,z,C.flowers[(x+z)%5])}};
K.LAMPS=[];
K.lamp=function(G,x,z,dir=[1,0],y=1){
  G.box(x,y,z,x+2,y+2,z+2,C.pole2);G.box(x,y+2,z,x+1,y+19,z+1,C.pole);
  for(let k=1;k<=3;k++)G.set(x+dir[0]*k,y+19,z+dir[1]*k,C.pole);
  const lx=x+dir[0]*3,lz=z+dir[1]*3;G.set(lx,y+18,lz,C.lampHead);G.set(lx+(dir[1]?1:0),y+18,lz+(dir[0]?1:0),C.lampHead);
  K.LAMPS.push([lx+.5+(dir[1]?.5:0),y+18,lz+.5+(dir[0]?.5:0)]);
};
K.bench=function(G,x,z,alongX=true,y=1){
  const p=(k,dz)=>alongX?[x+k,z+dz]:[x+dz,z+k];
  for(let k=0;k<8;k++){
    if(k===0||k===7){for(const dz of[0,2]){const[a,b]=p(k,dz);G.set(a,y,b,C.dark)}const[a,b]=p(k,-1);G.box(a,y,b,a+1,y+4,b+1,C.dark)}
    for(const dz of[0,1,2]){const[a,b]=p(k,dz);G.set(a,y+1,b,dz===1?C.woodD:C.wood)}
    const[a,b]=p(k,-1);G.set(a,y+2,b,C.woodD);G.set(a,y+3,b,C.wood)}
};
K.bin=function(G,x,z,y=1){G.box(x,y,z,x+2,y+3,z+2,col('#3f6e4a'));G.box(x,y+3,z,x+2,y+4,z+2,C.dark)};
K.bollard=function(G,x,z,y=1){G.box(x,y,z,x+1,y+3,z+1,C.dark);G.set(x,y+3,z,C.metalL)};
K.planter=function(G,x,z,y=1){G.box(x,y,z,x+4,y+2,z+4,col('#b9aa94'));for(let dx=0;dx<4;dx++)for(let dz=0;dz<4;dz++){G.set(x+dx,y+2,z+dz,rnd()<.4?C.flowers[(dx*3+dz)%5]:C.leaf2);if(rnd()<.4)G.set(x+dx,y+3,z+dz,C.leaf)}};
K.bikes=function(G,x,z,n=4,y=1){for(let k=0;k<n;k++){const bx=x+k*3;G.box(bx,y,z,bx+1,y+4,z+1,C.metalL);G.box(bx,y,z+4,bx+1,y+4,z+5,C.metalL);G.box(bx,y+4,z,bx+1,y+5,z+5,C.metalL)}};

/* car: 18 long (x), 8 wide (z), along +x */
K.carCells=function(body){
  const B=vars(body,2,.015),B2=col(shade(body,-.14)),GL=col('#8eb2c3'),GD=col('#5d7c8c'),TY=col('#1b1d21'),HB=col('#b9bec3'),HL=col('#fff6dc','#ffe9b0'),TL=col('#c62828','#ff3020'),cells=[];
  for(let x=0;x<18;x++)for(let z=0;z<8;z++){
    const wx=(x>=2&&x<=5)||(x>=12&&x<=15),side=z===0||z===7;
    if(wx&&side){cells.push([x,0,z,TY]);cells.push([x,1,z,(x===3||x===4||x===13||x===14)?HB:TY]);cells.push([x,2,z,B]);cells.push([x,3,z,B]);}
    else{if(!side)cells.push([x,0,z,TY]);cells.push([x,1,z,B2]);
      cells.push([x,2,z,(x===17&&(z===1||z===2||z===5||z===6))?HL:(x===0&&(z===1||z===6))?TL:B]);cells.push([x,3,z,(x===0||x===17)?B2:B])}
    if(x>=4&&x<=13){const e=z===0||z===7;cells.push([x,4,z,e?((x===8||x===9)?B:GL):(x===13||x===4)?GD:B]);if(x>=5&&x<=12)cells.push([x,5,z,e?((x===8||x===9)?B:GL):(x===12||x===5)?GD:B])}
    if(x>=5&&x<=12)cells.push([x,6,z,B]);
  }
  return cells;
};
K.placeCells=function(G,cells,x,y,z,dir,len=18,wid=8){
  for(const[cx,cy,cz,c]of cells){let px,pz;
    if(dir==='x+'){px=cx;pz=cz}else if(dir==='x-'){px=len-1-cx;pz=wid-1-cz}else if(dir==='z+'){px=wid-1-cz;pz=cx}else{px=cz;pz=len-1-cx}
    G.set(x+px,y+cy,z+pz,c)}
};
K.person=function(shirt,skin,hair,pants){
  const g=new Grid(0,0,0,4,9,2),S=col(shirt),S2=col(shade(shirt,-.1)),K2=col(skin),P=col(pants||'#2d3142'),Hh=hair?col(hair):0,SH=col('#1d1f24');
  for(let z=0;z<2;z++){g.set(1,0,z,SH);g.set(2,0,z,SH);g.set(1,1,z,P);g.set(2,1,z,P);g.set(1,2,z,P);g.set(2,2,z,P);
    for(let x=0;x<4;x++){g.set(x,3,z,(x===0||x===3)?K2:S);g.set(x,4,z,(x===0||x===3)?S2:S);g.set(x,5,z,(x===0||x===3)?S2:S)}
    g.set(1,6,z,K2);g.set(2,6,z,K2);g.set(1,7,z,K2);g.set(2,7,z,K2);if(Hh){g.set(1,8,z,Hh);g.set(2,8,z,Hh)}}
  if(Hh){g.set(1,7,0,Hh);g.set(2,7,0,Hh)}
  return g;
};
window.KIT=K;
})();
