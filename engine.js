/* Voxel engine: dense grids, per-vertex ambient occlusion, greedy meshing, per-vertex emission. */
(function(){
const T3=THREE;
let seed=20261126;
const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* palette: index -> linear colour and optional emission */
const PAL=[{c:new T3.Color(0,0,0),e:null}],PK=new Map();
function col(hex,emit){const k=hex+'|'+(emit||'');let i=PK.get(k);if(i)return i;
  PAL.push({c:new T3.Color(hex).convertSRGBToLinear(),e:emit?new T3.Color(emit).convertSRGBToLinear():null});i=PAL.length-1;PK.set(k,i);return i}
function shade(hex,amt){const c=new T3.Color(hex);c.offsetHSL(0,0,amt);return '#'+c.getHexString()}
/* a set of close variants, picked at random when placed: gives surfaces a hand-made texture */
function vars(hex,n=3,amt=.03,emit){return Array.from({length:n},(_,k)=>col(shade(hex,(k-(n-1)/2)*amt),emit))}

class Grid{
  constructor(x0,y0,z0,sx,sy,sz){this.x0=x0;this.y0=y0;this.z0=z0;this.sx=sx;this.sy=sy;this.sz=sz;this.d=new Uint16Array(sx*sy*sz)}
  ix(x,y,z){x-=this.x0;y-=this.y0;z-=this.z0;return(x<0||y<0||z<0||x>=this.sx||y>=this.sy||z>=this.sz)?-1:x+this.sx*(z+this.sz*y)}
  get(x,y,z){const i=this.ix(x,y,z);return i<0?0:this.d[i]}
  set(x,y,z,c){const i=this.ix(x,y,z);if(i>=0)this.d[i]=(typeof c==='object')?c[(rnd()*c.length)|0]:c}
  box(x0,y0,z0,x1,y1,z1,c){for(let y=y0;y<y1;y++)for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++)this.set(x,y,z,c)}
  each(f){const{sx,sy,sz}=this;for(let y=0;y<sy;y++)for(let z=0;z<sz;z++)for(let x=0;x<sx;x++){const c=this.d[x+sx*(z+sz*y)];if(c)f(x+this.x0,y+this.y0,z+this.z0,c)}}
}

/* static occupancy of the whole world, used for AO and to hide faces resting on the ground */
let SO=null,SUN_L=[0,1,0];
function initStatic(sx,y0,sy,sz){SO={sx,y0,sy,sz,a:new Uint8Array(sx*sy*sz)}}
function si(x,y,z){const s=SO;y-=s.y0;return(x<0||z<0||y<0||x>=s.sx||z>=s.sz||y>=s.sy)?-1:x+s.sx*(z+s.sz*y)}
function mark(x,y,z,b){const i=si(x,y,z);if(i>=0)SO.a[i]|=b}
function occS(x,y,z){const i=si(x,y,z);return i>=0&&SO.a[i]!==0}
function gndS(x,y,z){const i=si(x,y,z);return i>=0&&(SO.a[i]&2)!==0}
function markGrid(g,fn){g.each((x,y,z)=>mark(x,y,z,fn(x,y,z)))}

/* baked sun: exact voxel ray-march (DDA) from each face toward the sun through the static occupancy */
let SUN=null;
function bakeSun(L){
  const s=SO,a=s.a;let top=s.y0;
  for(let y=s.sy-1;y>=0&&top===s.y0;y--){const o=s.sx*s.sz*y;for(let i=0;i<s.sx*s.sz;i++)if(a[o+i]){top=y+s.y0+1;break}}
  SUN={l:L,top};
}
function sunAt(px,py,pz){if(!SUN)return 1;const[dx,dy,dz]=SUN.l,top=SUN.top;
  let x=Math.floor(px),y=Math.floor(py),z=Math.floor(pz);
  const sx=dx>0?1:-1,sy=dy>0?1:-1,sz=dz>0?1:-1;
  const tdx=Math.abs(1/dx),tdy=Math.abs(1/dy),tdz=Math.abs(1/dz);
  let tx=(dx>0?(x+1-px):(px-x))*tdx,ty=(dy>0?(y+1-py):(py-y))*tdy,tz=(dz>0?(z+1-pz):(pz-z))*tdz;
  for(let k=0;k<900;k++){
    if(tx<ty&&tx<tz){x+=sx;tx+=tdx}else if(ty<tz){y+=sy;ty+=tdy}else{z+=sz;tz+=tdz}
    if(y>=top)return 1;
    if(x<0||z<0||x>=SO.sx||z>=SO.sz)return 1;
    if(occS(x,y,z))return 0;
  }
  return 1}

const AOF=[.42,.62,.82,1];
/* mode 'static': AO and culling also consider the static world. 'dyn': only the grid itself. */
function mesh(g,mode='static'){
  const P=[],N=[],C=[],E=[],I=[],SN=[];
  const d=g.d,gx=g.sx,gz=g.sz,lo=[gx,g.sy,gz],hi=[-1,-1,-1];
  for(let y=0;y<g.sy;y++)for(let z=0;z<gz;z++){const r=gx*(z+gz*y);for(let x=0;x<gx;x++)if(d[r+x]){
    if(x<lo[0])lo[0]=x;if(x>hi[0])hi[0]=x;if(y<lo[1])lo[1]=y;if(y>hi[1])hi[1]=y;if(z<lo[2])lo[2]=z;if(z>hi[2])hi[2]=z}}
  const S=hi[0]<0?[0,0,0]:[hi[0]-lo[0]+1,hi[1]-lo[1]+1,hi[2]-lo[2]+1],O=[g.x0+lo[0],g.y0+lo[1],g.z0+lo[2]],st=mode==='static';
  const ST=[1,gx*gz,gx],base=hi[0]<0?0:lo[0]+gx*(lo[2]+gz*lo[1]);
  const own=(x,y,z)=>g.get(x,y,z)!==0;
  const occ=st?(x,y,z)=>own(x,y,z)||occS(x,y,z):own;
  const cull=st?(x,y,z)=>own(x,y,z)||gndS(x,y,z):own;
  const p=[0,0,0],du=[0,0,0],dv=[0,0,0];let nx=0,ny=0,nz=0;
  const o=(ou,ov)=>occ(nx+du[0]*ou+dv[0]*ov,ny+du[1]*ou+dv[1]*ov,nz+du[2]*ou+dv[2]*ov)?1:0;
  const A=(x1,y1,cc)=>x1&&y1?0:3-(x1+y1+cc);
  for(let a=0;a<3;a++){
    const u=(a+1)%3,v=(a+2)%3;du.fill(0);dv.fill(0);du[u]=1;dv[v]=1;
    const su=S[u],sv=S[v],mask=new Int32Array(su*sv),sa=ST[a],sU=ST[u],sV=ST[v];
    for(const s of [1,-1]){
      const nx0=a===0?s:0,ny0=a===1?s:0,nz0=a===2?s:0;
      for(let q=0;q<S[a];q++){
        let n=0;const bq=base+q*sa;
        for(let j=0;j<sv;j++){const bj=bq+j*sV;for(let i=0;i<su;i++,n++){
          const c=d[bj+i*sU];if(!c){mask[n]=0;continue}
          p[a]=O[a]+q;p[u]=O[u]+i;p[v]=O[v]+j;
          nx=p[0]+nx0;ny=p[1]+ny0;nz=p[2]+nz0;
          if(cull(nx,ny,nz)){mask[n]=0;continue}
          const u0=o(-1,0),u1=o(1,0),v0=o(0,-1),v1=o(0,1);
          let sv2=1;if(st){const dn=nx0*SUN_L[0]+ny0*SUN_L[1]+nz0*SUN_L[2];sv2=dn<=0?0:sunAt(p[0]+.5+nx0*.501,p[1]+.5+ny0*.501,p[2]+.5+nz0*.501)}
          mask[n]=c|(A(u0,v0,o(-1,-1))<<16)|(A(u1,v0,o(1,-1))<<18)|(A(u1,v1,o(1,1))<<20)|(A(u0,v1,o(-1,1))<<22)|(sv2<<24);
        }}
        n=0;
        for(let j=0;j<sv;j++)for(let i=0;i<su;){
          const m=mask[n];if(!m){i++;n++;continue}
          let w=1;while(i+w<su&&mask[n+w]===m)w++;
          let h=1;grow:while(j+h<sv){for(let k=0;k<w;k++)if(mask[n+k+h*su]!==m)break grow;h++}
          const c=m&65535,sn=(m>>24)&1,ao=[(m>>16)&3,(m>>18)&3,(m>>20)&3,(m>>22)&3],pl=PAL[c],plane=O[a]+q+(s>0?1:0),b=P.length/3;
          const cor=[[i,j],[i+w,j],[i+w,j+h],[i,j+h]];
          for(let k=0;k<4;k++){const r=[0,0,0];r[a]=plane;r[u]=O[u]+cor[k][0];r[v]=O[v]+cor[k][1];
            P.push(r[0],r[1],r[2]);N.push(nx0,ny0,nz0);SN.push(sn);const f=AOF[ao[k]];C.push(pl.c.r*f,pl.c.g*f,pl.c.b*f);
            if(pl.e){const fe=.6+.4*f;E.push(pl.e.r*fe,pl.e.g*fe,pl.e.b*fe)}else E.push(0,0,0)}
          let t=(ao[0]+ao[2]>ao[1]+ao[3])?[0,1,2,0,2,3]:[1,2,3,1,3,0];
          if(s<0)t=[t[0],t[2],t[1],t[3],t[5],t[4]];
          for(const x of t)I.push(b+x);
          for(let l=0;l<h;l++)for(let k=0;k<w;k++)mask[n+k+l*su]=0;
          i+=w;n+=w;
        }
      }
    }
  }
  const geo=new T3.BufferGeometry();
  geo.setAttribute('position',new T3.Float32BufferAttribute(P,3));
  geo.setAttribute('normal',new T3.Float32BufferAttribute(N,3));
  geo.setAttribute('color',new T3.Float32BufferAttribute(C,3));
  geo.setAttribute('aEmit',new T3.Float32BufferAttribute(E,3));geo.setAttribute('aSun',new T3.Float32BufferAttribute(SN,1));
  geo.setIndex(P.length/3>65535?new T3.Uint32BufferAttribute(I,1):new T3.Uint16BufferAttribute(I,1));
  geo.computeBoundingSphere();geo.computeBoundingBox();
  return geo;
}

/* Lambert with vertex colours plus per-vertex emission scaled by a uniform */
function voxMat(glow){
  const m=new T3.MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile=sh=>{sh.uniforms.uGlow=glow;
    const lk=T3.ShaderChunk.lights_lambert_vertex.split('* directLight.color;').join('* directLight.color * aSun;');
    sh.vertexShader='attribute vec3 aEmit;\nattribute float aSun;\nvarying vec3 vEmit;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvEmit=aEmit;').replace('#include <lights_lambert_vertex>',lk);
    sh.fragmentShader='uniform float uGlow;\nvarying vec3 vEmit;\n'+sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive + vEmit*uGlow;')};
  m.customProgramCacheKey=()=>'vox2';
  return m;
}
function voxMesh(geo,mat){const m=new T3.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;return m}

window.VOX={bakeSun:L=>{const l=Math.hypot(...L);SUN_L=L.map(v=>v/l);bakeSun(SUN_L)},rnd,col,vars,shade,Grid,initStatic,mark,markGrid,occS,mesh,voxMat,voxMesh,PAL};
})();
