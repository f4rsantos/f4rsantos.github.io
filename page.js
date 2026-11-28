(function(){
const M=SITE.meta,$=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const ART={
 mail:{p:{X:'#5a4310','.':'#fff4d6'},m:['XXXXXXXXXXX','XX.......XX','X.X.....X.X','X..X...X..X','X...XXX...X','X.........X','X.........X','XXXXXXXXXXX']},
 mic:{p:{X:'#2a2d33',G:'#8d939c',R:'#c43a31'},m:['....XXX....','...XGGGX...','...XGGGX...','...XGGGX...','....XXX....','.X...X...X.','..XXXXXXX..','.....X.....','.....X.....','...RRRRR...']},
 medal:{p:{R:'#c43a31',B:'#2f7fa3',G:'#b8860b',Y:'#f2c94c'},m:['.RR...BB.','..RR.BB..','...RBB...','..GGGGG..','.GGYYYGG.','.GYYGYYG.','.GYGGGYG.','.GYYGYYG.','.GGYYYGG.','..GGGGG..']},
 flask:{p:{X:'#33414a',T:'#3fb6a8','.':'#e9f5f3'},m:['...XXX...','...X.X...','...X.X...','...X.X...','..X...X..','.X.....X.','.XTTTTTX.','XTTTTTTTX','XTTTTTTTX','.XXXXXXX.']},
 house:{p:{R:'#d9533a',W:'#f6efe3',B:'#2f7fa3',D:'#7a4a2e'},m:['.....R.....','....RRR....','...RRRRR...','..RRRRRRR..','.RRRRRRRRR.','..WWWWWWW..','..WBWWWBW..','..WWWDWWW..','..WWWDWWW..','..WWWDWWW..']},
 star:{p:{Y:'#f2b632',O:'#c98a12'},m:['...Y...','...Y...','YYYYYYY','.YYYYY.','..YYY..','.YY.YY.','.O...O.']},
 paper:{p:{X:'#4a5563','.':'#ffffff',L:'#9aa6b2',R:'#d9533a'},m:['XXXXXXX..','X.....XX.','X.LLL..XX','X......RX','X.LLLL.RX','X......RX','X.LLLL..X','X.......X','X.LLL...X','XXXXXXXXX']},
 mailbox:{p:{R:'#d63c2f',S:'#a82a20',W:'#2a1a17',D:'#5b5f66',Y:'#f3e3b5'},m:['..RRRRRRRR..','.RRRRRRRRRR.','RRRRRRRRRRRR','RRWWWWWWWWRR','RRRRRRRRRRRR','RRRRYYYYRRRR','RRRRRRRRRRRR','RRRRRRRRRRRR','SRRRRRRRRRRS','.SSSSSSSSSS.','....DDDD....','....DDDD....','....DDDD....','..DDDDDDDD..']},
 cube:{p:{T:'#f2a65a',L:'#d9533a',R:'#a83d2a'},m:['..TTTT..','TTTTTTTT','LLLLRRRR','LLLLRRRR','LLLLRRRR','.LLLRRR.']}
};
function pix(name,cls='',pal){const a=ART[name],P=Object.assign({},a.p,pal),h=a.m.length,w=a.m[0].length;let r='';
 a.m.forEach((row,y)=>{let x=0;while(x<w){const c=row[x];let e=x;while(e<w&&row[e]===c)e++;if(P[c])r+=`<rect x="${x}" y="${y}" width="${e-x}" height="1" fill="${P[c]}"/>`;x=e}});
 return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`}

function kademliaArt(){const N=[[5,5],[15,3],[26,6],[35,4],[9,14],[20,12],[31,15],[16,18],[38,12]],E=[[0,1],[1,2],[2,3],[0,4],[1,5],[2,5],[5,6],[3,8],[4,7],[5,7],[6,8],[2,6]];let r='';
 const dot=(x,y,c)=>r+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`;
 E.forEach(([i,j],k)=>{let [x0,y0]=N[i],[x1,y1]=N[j];const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let err=dx+dy,n=0;
  for(;;){if(n++%2===0)dot(x0,y0,'#b88414');if(x0===x1&&y0===y1)break;const e2=2*err;if(e2>=dy){err+=dy;x0+=sx}if(e2<=dx){err+=dx;y0+=sy}}});
 N.forEach(([x,y],i)=>{r+=`<rect x="${x-1}" y="${y-1}" width="3" height="3" fill="${i===5?'#a83d2a':'#7a560e'}"/><rect x="${x}" y="${y}" width="1" height="1" fill="${i===5?'#ffd2c4':'#fff4d6'}"/><rect x="${x-1}" y="${y+2}" width="3" height="1" fill="${i===5?'#d9533a':'#e0a526'}"/>`});
 return `<svg class="art" viewBox="0 0 42 21" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`}
function tile(id){const p=M.proj[id]||M.org[id]||{},lg=M.logo[id];
 if(lg)return `<span class="tile${p.tile?' '+p.tile:''}${id==='beefup'?' px':''}${id==='tedx'?' wide':''}" style="--c:${p.c}"><img src="${lg}" alt=""></span>`;
 return `<span class="tile" style="--c:${p.c}">${pix(p.icon||'cube')}</span>`}
function linkRow(id){return (M.proj[id].links||[]).map(([k,u])=>{const h=SITE.href(u),ext=/^https?:/.test(h);return `<a href="${esc(h)}"${ext?' target="_blank" rel="noopener"':''}>${esc(SITE.linkText(k,u))}${ext?'<span aria-hidden="true"> ↗</span>':''}</a>`}).join('')}
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function morph(e,fn,theme){const d=document,R=d.documentElement;if(!d.startViewTransition||reduce()){fn();return}
 const b=e?.currentTarget?.getBoundingClientRect?.(),x=e?.clientX||(b?b.left+b.width/2:innerWidth/2),y=e?.clientY||(b?b.top+b.height/2:0);
 if(theme)R.classList.add('vt-theme');const t=d.startViewTransition(fn);
 if(theme)t.ready.then(()=>{const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))*1.15+60;
  R.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:900,easing:'cubic-bezier(.65,0,.35,1)',pseudoElement:'::view-transition-new(root)'})}).catch(()=>{});
 t.finished.finally(()=>R.classList.remove('vt-theme'))}
function seg(btn,on,a,b){let s=btn.querySelector('.seg');
 if(!s){btn.innerHTML=`<span class="seg${on?' r':''}" aria-hidden="true"><i></i><b>${a}</b><b>${b}</b></span>`;return}
 if(s.classList.contains('r')===on)return;s.classList.toggle('r',on);
 if(!reduce())s.firstChild.animate([{scale:'1 1'},{scale:'1.5 .78',offset:.35},{scale:'.94 1.06',offset:.7},{scale:'1 1'}],{duration:600,easing:'ease-out'})}
window.PAGE={pix,tile,linkRow,esc,morph};

const ICON={sun:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 moon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
 dl:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
 up:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11l6-6 6 6"/></svg>',
 mail:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>'};

function art(id,town){const p=M.proj[id],L=SITE.L.P[id];
 const inner=p.shot?`<div class="phone"><img src="${M.img[p.shot]}" alt="${esc(L.cap)}" loading="lazy"></div>`:id==='kademlia'?kademliaArt():id==='tedx'?`<img class="pic" src="${M.img.tedx}" alt="${esc(L.cap)}" loading="lazy">`:`<img class="logo" src="${M.logo[id]}" alt="">`;
 const cls=p.shot?' shot':!['kademlia','tedx'].includes(id)&&p.tile?' '+p.tile:'';
 return `<div class="wk-art${cls}" style="--c:${p.c}">${inner}<button type="button" class="totown" data-id="${id}">${ICON.up}${town}</button></div>`}

function render(){const L=SITE.L,u=L.ui,mail=SITE.mailHref();
 document.querySelectorAll('[data-i18n]').forEach(e=>{const v=e.dataset.i18n.split('.').reduce((o,k)=>o&&o[k],u);if(v!=null)e.textContent=v});
 document.querySelectorAll('[data-i18n-html]').forEach(e=>e.innerHTML=u[e.dataset.i18nHtml]);
 document.querySelectorAll('[data-i18n-aria]').forEach(e=>e.setAttribute('aria-label',u[e.dataset.i18nAria]));
 $('#stage').setAttribute('aria-label',u.stage);
 document.querySelectorAll('.langbtn').forEach(b=>{seg(b,SITE.lang==='pt','EN','PT');b.setAttribute('aria-label',u.lang);b.title=u.lang});
 $('#themebtn').setAttribute('aria-label',u.dayNight);$('#themebtn').title=u.dayNight;
 $('#bar-links').innerHTML=Object.entries(u.nav).map(([k,v])=>`<a href="#${k}">${v}</a>`).join('');
 $('#brandpix').innerHTML=pix('house');$('#bar-cv').innerHTML=`${ICON.dl}<span>${u.cvPdf}</span>`;

 const h=u.hello,hiIcon=['medal','medal','paper','pycon'];
 $('#hello').innerHTML=`<div class="wrap hello"><div><h2>${h.h}</h2>
  <div class="cta"><a class="btn main" href="${M.cv}" download>${ICON.dl}${h.cv}</a><a class="btn" href="${esc(mail)}">${ICON.mail}${h.mail}</a></div></div>
  <ul class="hi">${h.hi.map(([b,s],i)=>`<li>${M.logo[hiIcon[i]]?`<img src="${M.logo[hiIcon[i]]}" alt="">`:pix(hiIcon[i])}<b>${b}</b><span>${s}</span></li>`).join('')}</ul></div>`;

 $('#work').innerHTML=`<div class="wrap"><div class="shead"><h2>${u.work.h}</h2><p>${u.work.p}</p></div>
  <div class="wgrid">${M.work.map(id=>{const P=L.P[id],c=M.proj[id].c;return `<article class="wk card" style="--c:${c}">${art(id,u.work.town)}<div class="wk-body">
   <div class="wk-head">${tile(id)}<div><p class="eyebrow">${P.place}</p><h3>${P.name}</h3></div></div>
   <p class="wk-kind">${P.kind}</p><p class="wk-prob">${P.problem}</p>
   <div class="wk-foot"><p class="wk-win" title="${esc(P.win)}">${pix('star')}<span>${P.win}</span></p><p class="wk-keys">${P.stack.join(' · ')}</p><div class="wk-links">${linkRow(id)}</div></div></div></article>`}).join('')}</div></div>`;

 const T=L.talks,tcard=t=>{const x=T[t.id],more=t.link&&x.l?`<a class="more" href="${t.link}" target="_blank" rel="noopener">${x.l}<span aria-hidden="true"> ↗</span></a>`:'';
  return `<article class="tk card tk-${t.id}"><figure><img src="${M.img[t.img]}" alt="${esc(x.h+', '+x.kind)}" loading="lazy"></figure><div class="tk-b"><p class="eyebrow">${x.kind}</p><h3>${x.h}</h3><p>${x.p}</p>${more}</div></article>`};
 const byId=Object.fromEntries(M.talks.map(t=>[t.id,t]));
 $('#talks').innerHTML=`<div class="wrap"><div class="shead"><h2>${u.talks.h}</h2><p>${u.talks.p}</p></div>
  <div class="tgrid">${['atc','icmcis','pitch','pycon'].map(i=>tcard(byId[i])).join('')}</div>
  <h3 class="sub">${u.talks.press}</h3><ul class="press">${M.press.map(p=>{const x=L.press[p.id];return `<li><a href="${p.link}" target="_blank" rel="noopener"><p class="eyebrow">${x.src}</p><span>${x.h}</span><i aria-hidden="true">↗</i></a></li>`}).join('')}</ul></div>`;

 const C=L.CV,x=u.exp;
 const TL=M.tl,d=new Date(),now=d.getFullYear()+d.getMonth()/12+d.getDate()/365,X=v=>((Math.max(TL.a,Math.min(v,TL.b))-TL.a)/(TL.b-TL.a)*100).toFixed(2);
 const yrs=[];for(let y=Math.ceil(TL.a);y<=TL.b;y++)yrs.push(y);
 const grid=`background-image:${[...yrs.map(()=>'linear-gradient(var(--line),var(--line))'),'repeating-linear-gradient(var(--acc) 0 4px,transparent 4px 8px)'].join(',')};background-position:${[...yrs.map(y=>X(y)+'% 0'),X(now)+'% 0'].join(',')}`;
 const row=([id,segs],cls='')=>{const [n,r,caps,tips]=C.tl[id];return `<li class="gt-row${cls}"><div class="gt-l">${tile(id)}<div><b>${n}</b><span>${r}</span></div></div><div class="gt-tr" style="${grid}">${segs.map(([s,e],i)=>{const on=!e,l=X(s),w=X(on?now:e)-l;return `<span class="gt-bar${on?' on':''}" tabindex="0" data-k="${id}:${i}" aria-label="${tips[i][0]}, ${tips[i][1]}" style="--bi:${i};left:${l}%;width:${w.toFixed(2)}%;--c:${(M.proj[id]||M.org[id]).c}"></span>${caps[i]?`<small class="gt-cap${segs.length>1?' many':''}" style="${l>60?`right:${(100-l-w).toFixed(2)}%`:`left:${l}%`}" aria-hidden="true">${caps[i]}</small>`:''}`}).join('')}</div></li>`};
 const medal=ic=>ic==='star'?pix('star'):pix('medal','',ic==='silver'?{G:'#7d8790',Y:'#d3d9de'}:{});
 const honours=`<li class="gt-row gt-aw"><div class="gt-l"><span class="tile">${pix('medal')}</span><div><b>${x.aw}</b><span>${x.awSub}</span></div></div><div class="gt-tr" style="${grid};height:${TL.aw.length*26+12}px">${TL.aw.map(([t,ic],i)=>{const [r,e,n,dt]=C.aw[i],p=+X(t),R=p>55,early=t<TL.a;return `<p class="pin${R?' r':''}${early?' early':''}" tabindex="0" data-k="aw:${i}" aria-label="${r}, ${e}, ${n}, ${dt}" style="--pi:${i};${R?`right:${(100-p).toFixed(2)}%`:`left:${p}%`};top:${i*26+6}px">${early?`<i class="brk">${dt.slice(-4)}</i>`:''}${medal(ic)}<b>${r}</b><span>${e}<em>, ${n}</em></span></p>`}).join('')}</div></li>`;
 $('#experience').innerHTML=`<div class="wrap"><div class="shead"><h2>${x.h}</h2></div><ol class="gt">
  <li class="gt-row gt-axis" aria-hidden="true"><div class="gt-l"></div><div class="gt-tr">${yrs.map(y=>`<span style="left:${X(y)}%">${y}</span>`).join('')}<span class="now" style="left:${X(now)}%">${x.now}</span></div></li>
  ${TL.rows.filter(r=>r[0]!=='ua').map(r=>row(r)).join('')}${row(TL.rows.find(r=>r[0]==='ua'),' gt-edu')}${honours}</ol><div class="gt-pop" role="tooltip"></div></div>`;
 const word=(a,ids,k,i)=>`<span class="w" style="--wi:${i}"${ids.length?` tabindex="0" data-s="${k}"`:''}>${a}${ids.length?`<i>${ids.map(tile).join('')}</i>`:''}</span>`;
 $('#skills').innerHTML=`<div class="wrap"><div class="shead"><h2>${u.skills.h}</h2><p>${u.skills.p}</p></div><div class="skw">
  ${C.sk.map(([g,ls],gi)=>`<section><h3>${g}</h3><p>${ls.map((l,i)=>word(l,M.sk[gi][i],gi+':'+i,i)).join(' ')}</p></section>`).join('')}
  <section class="spk"><h3>${u.skills.spoken}</h3><p>${C.spoken.map(([a,b],i)=>`<span class="w" style="--wi:${i}">${a}<small>${b}</small></span>`).join(' ')}</p></section>
 </div><div class="gt-pop" role="tooltip"></div></div>`;

 $('#ct-box').innerHTML=pix('mailbox','mbox');
 $('#ct-links').innerHTML=`<a class="btn" href="${M.linkedin}" target="_blank" rel="noopener">LinkedIn</a><a class="btn" href="${M.github}" target="_blank" rel="noopener">GitHub</a><a class="btn" href="${M.cv}" download>${ICON.dl}${u.cvPdf}</a>`;
 $('#foot').innerHTML=`<p>${u.foot}</p><p>© 2026 Fernando Santos</p>`;
 spy();reveal()}

document.addEventListener('click',e=>{const b=e.target.closest('.totown');if(!b)return;const id=b.dataset.id;
 $('#stage').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 setTimeout(()=>{if(location.hash==='#'+id&&window.__town)window.__town.select(id);else location.hash=id},450)});
document.querySelectorAll('.langbtn').forEach(b=>b.addEventListener('click',()=>SITE.setLang(SITE.lang==='pt'?'en':'pt')));
$('#themebtn').addEventListener('click',e=>{const r=e.currentTarget.getBoundingClientRect();$('#clock').dispatchEvent(new MouseEvent('click',{clientX:e.clientX||r.left+r.width/2,clientY:e.clientY||r.top+r.height/2}))});
const LQ='.btn,.ib,.pill,#ctl button,.gob,.nav button,.x,#card .links a,.press a,.bar-links a,.totown';
const glow=e=>{const el=e.target.closest?.(LQ);if(!el)return;const r=el.getBoundingClientRect();el.style.setProperty('--mx',e.clientX-r.left+'px');el.style.setProperty('--my',e.clientY-r.top+'px')};
addEventListener('pointermove',glow,{passive:true});
addEventListener('keydown',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.altKey)document.documentElement.classList.add('kb')},true);addEventListener('pointerdown',()=>document.documentElement.classList.remove('kb'),true);addEventListener('pointerdown',glow,{passive:true});
function popup(sec,sel,html){let tm,cur=null;const pop=()=>sec.querySelector('.gt-pop'),at=e=>e.target.closest?.(sel);
 const hide=now=>{clearTimeout(tm);tm=setTimeout(()=>{const p=pop();if(p)p.classList.remove('show','glide');cur=null},now===true?0:90)};
 const show=el=>{clearTimeout(tm);const p=pop(),h=html(el);if(!p||!h||el===cur)return;
  const was=!!cur&&p.classList.contains('show')&&!reduce(),ow=p.offsetWidth,oh=p.offsetHeight;cur=el;
  p.classList.remove('glide');p.style.width=p.style.height='';p.innerHTML=`<div class="pc">${h}</div>`;
  const pc=p.firstChild;pc.style.width=pc.offsetWidth+'px';p.style.setProperty('--c',el.style.getPropertyValue('--c')||'var(--acc)');
  const box=p.parentElement.getBoundingClientRect(),r=el.getBoundingClientRect(),pw=p.offsetWidth,ph=p.offsetHeight,below=r.top-ph-10<70;
  const x=Math.max(0,Math.min(box.width-pw,r.left-box.left+r.width/2-pw/2)),y=below?r.bottom-box.top+10:r.top-box.top-ph-10;
  const ox=Math.max(12,Math.min(pw-12,r.left-box.left+r.width/2-x))+'px',oy=below?'0px':'100%';
  if(was){p.style.width=ow+'px';p.style.height=oh+'px';p.offsetWidth;p.classList.add('glide');p.style.width=pw+'px';p.style.height=ph+'px';
   pc.animate([{opacity:0,filter:'blur(4px)'},{opacity:1,filter:'none'}],{duration:320,easing:'ease-out'})}
  p.style.setProperty('--ox',ox);p.style.setProperty('--oy',oy);p.style.left=x+'px';p.style.top=y+'px';p.classList.add('show')};
 sec.addEventListener('pointerover',e=>{const el=at(e);if(el)show(el)});sec.addEventListener('focusin',e=>{const el=at(e);if(el)show(el)});
 sec.addEventListener('pointerout',e=>{const el=at(e);if(el&&!el.contains(e.relatedTarget))hide()});sec.addEventListener('focusout',hide);
 addEventListener('scroll',()=>{if(cur)hide(true)},{passive:true})}
popup($('#experience'),'[data-k]',el=>{const C=SITE.L.CV,[a,i]=el.dataset.k.split(':');
 if(a==='aw'){const [r,e,n,dt,note]=C.aw[i];return `<b>${r} · ${e}</b><span>${n} · ${dt}</span>${note?`<p>${note}</p>`:''}`}
 const [t,w,ds]=C.tl[a][3][i];return `<b>${t}</b><span>${w}</span><p>${ds}</p>`});
popup($('#skills'),'[data-s]',el=>{const [g,i]=el.dataset.s.split(':'),L=SITE.L,C=L.CV,nm=id=>C.tl[id]?C.tl[id][0]:L.P[id].name;return `<b>${C.sk[g][1][i]}</b><span>${L.ui.skills.used}</span><p>${SITE.meta.sk[g][i].map(nm).join(', ')}</p>`});
const syncTheme=()=>seg($('#themebtn'),document.documentElement.dataset.theme==='dark',ICON.sun,ICON.moon);
new MutationObserver(syncTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});syncTheme();

const bar=$('#bar');let io,pillAt=null;
function movePill(a){const box=$('#bar-links');let p=box.querySelector('.bar-pill');
 if(!p){p=document.createElement('span');p.className='bar-pill';p.setAttribute('aria-hidden','true');box.prepend(p);pillAt=null}
 if(!a){p.classList.remove('show');return}
 const b={x:a.offsetLeft,w:a.offsetWidth},f=pillAt,T=(x,s=1)=>`translateX(${x}px) scaleY(${s})`;
 p.style.transform=T(b.x);p.style.width=b.w+'px';p.classList.add('show');pillAt=b;
 if(box.scrollWidth>box.clientWidth)box.scrollTo({left:b.x-(box.clientWidth-b.w)/2,behavior:reduce()?'auto':'smooth'});
 if(!f||reduce()||(f.x===b.x&&f.w===b.w))return;
 const fw=b.x>f.x,l0=f.x,r0=f.x+f.w,l1=b.x,r1=b.x+b.w,ml=fw?l0+(l1-l0)*.25:l0+(l1-l0)*.85,mr=fw?r0+(r1-r0)*.85:r0+(r1-r0)*.25,o=fw?5:-5;
 p.animate([{transform:T(l0),width:f.w+'px',easing:'cubic-bezier(.45,0,.55,1)'},{transform:T(ml,.82),width:mr-ml+'px',offset:.4,easing:'cubic-bezier(.3,0,.2,1)'},{transform:T(l1+o*.6,1.04),width:b.w+Math.abs(o)*.4+'px',offset:.75},{transform:T(l1),width:b.w+'px'}],{duration:700})}
const setCur=a=>{const c=$('#bar-cur span'),v=a?a.textContent:SITE.L.ui.menu;if(c.textContent===v)return;c.textContent=v;if(!reduce())c.animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:300,easing:'ease-out'})};
const menu=o=>{bar.classList.toggle('menu',o);$('#bar-cur').setAttribute('aria-expanded',String(o))};
$('#bar-cur').addEventListener('click',()=>menu(!bar.classList.contains('menu')));
document.addEventListener('click',e=>{if(bar.classList.contains('menu')&&(e.target.closest('#bar-links a')||!e.target.closest('#bar')))menu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('menu')){menu(false);$('#bar-cur').focus()}});
function spy(){setCur(null);if(io)io.disconnect();if(!('IntersectionObserver' in window))return;const links=[...document.querySelectorAll('#bar-links a')];
 io=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;let on=null;links.forEach(a=>{const m=a.getAttribute('href')==='#'+en.target.id;a.classList.toggle('on',m);if(m)on=a});movePill(on);setCur(on)}),{rootMargin:'-45% 0px -50% 0px'});
 ['hello','work','talks','experience','skills','contact'].forEach(id=>io.observe(document.getElementById(id)))}

let lastY=scrollY,tick=0;
addEventListener('scroll',()=>{if(tick)return;tick=requestAnimationFrame(()=>{tick=0;const y=scrollY,st=bar.getBoundingClientRect().top<=.5;
 bar.classList.toggle('stuck',st);if(!st||y<lastY-6)bar.classList.remove('min');else if(y>lastY+6)bar.classList.add('min');if(Math.abs(y-lastY)>6)lastY=y})},{passive:true});

const RV=[['#hello','.hello>div,.hi li'],['#work','.shead,.wk'],['#talks','.shead,.tk,.sub,.press li'],['#experience','.shead,.gt-row'],['#skills','.shead,.skw section'],['#contact','.ct>div']];let rvo;
function reveal(){if(reduce()||!('IntersectionObserver' in window))return;document.documentElement.classList.add('rv');rvo?.disconnect();
 rvo=new IntersectionObserver(es=>es.forEach(en=>{const el=en.target;if(en.intersectionRatio>=.08){el.classList.add('in');return}if(en.isIntersecting)return;
  el.classList.remove('in');el.classList.toggle('up',en.boundingClientRect.top<0)}),{rootMargin:'0px 0px -6% 0px',threshold:[0,.08]});
 for(const [s,q] of RV){let top=null,k=0;$(s).querySelectorAll(q).forEach(el=>{el.dataset.r='';const b=el.getBoundingClientRect(),ot=Math.round(b.top);k=ot===top?k+1:0;top=ot;el.style.setProperty('--d',k*90+'ms');
  if(b.bottom>0&&b.top<innerHeight&&render.done){el.classList.add('in','now');requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove('now')))}
  rvo.observe(el)})}
 render.done=1}

SITE.onLang(render);render();
})();
