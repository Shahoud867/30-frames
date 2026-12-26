/* 30 Frames. Each scroll scene is one function of progress p (0 to 1), smoothed by GSAP ScrollTrigger.
   Pinning is plain CSS sticky, so the page never jumps and the scrollbar always works. */
(()=>{
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], root=document.documentElement;
const ADS=JSON.parse($("#ads").textContent), BY=Object.fromEntries(ADS.map(a=>[a.id,a])), SET=JSON.parse($("#settings").textContent);
if(!window.gsap||!window.ScrollTrigger) root.classList.remove("mo");
const MO=root.classList.contains("mo"), FINE=matchMedia("(hover:hover) and (pointer:fine)").matches, SAVE=!!navigator.connection?.saveData;
const small=()=>innerWidth<=900, VW=()=>root.clientWidth, /* width without the scrollbar */ clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t, seg=(p,a,b)=>clamp((p-a)/(b-a));
const io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, out=t=>1-Math.pow(1-t,3), T=(e,x,y,s=1)=>{e.style.transform=`translate3d(${x}px,${y}px,0) scale(${s})`};
const track=(name,data={})=>{ (window.dataLayer=window.dataLayer||[]).push({event:name,...data}); dispatchEvent(new CustomEvent("30f:"+name,{detail:data})) };

/* ---- short silent loops: loaded only when needed, never more than a few at once ---- */
const live=new Set();
function play(box){ if(!box||SAVE||!MO) return; const v=$("video",box); if(!v||live.has(box)) return; if(!v.src){v.src=v.dataset.src;v.addEventListener("playing",()=>live.has(box)&&box.classList.add("on"))}
  live.add(box); v.play()?.then(()=>live.has(box)?box.classList.add("on"):v.pause()).catch(()=>live.delete(box)) }
function stop(box){ if(!box||!live.delete(box)) return; box.classList.remove("on"); $("video",box).pause() }
document.addEventListener("visibilitychange",()=>{ if(document.hidden) live.forEach(b=>$("video",b).pause()); else live.forEach(b=>$("video",b).play().catch(()=>{})) });
{ let t; const tidy=()=>live.forEach(b=>{ const s=b.closest("section"); if(!s||b.closest("dialog")) return; const r=s.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) stop(b) }); addEventListener("scroll",()=>{ clearTimeout(t); t=setTimeout(tidy,700) },{passive:true}) } /* nothing keeps playing in a section you have left */
const loopTag=a=>a.loop?`<video data-src="${a.loop}" muted loop playsinline preload="none" tabindex="-1"></video>`:"";

/* ---- scenes ---- */
const scenes=[];
function scene(el,render,{measure,start="top top",end="bottom bottom",smooth=.45,toggle}={}){ if(!el) return; const st={p:0}; measure?.(); render(0);
  const tw=gsap.to(st,{p:1,ease:"none",onUpdate:()=>render(st.p),scrollTrigger:{trigger:el,start,end,scrub:smooth,onToggle:s=>toggle?.(s.isActive)}}); scenes.push({measure,render:()=>render(st.p)}); return tw }

/* hero: fly through the zero, one ad becomes a wall of ads */
function hero(){
  const el=$(".hero"), num=$("#num"), win=$("#win"), wall=$("#wall"), say=$("#say"), cue=$("#cue"), scrim=$("#scrim"), count=$("#count"); let G, cols=[];
  const heroAd=ADS.find(a=>a.hero)||ADS[0], rest=ADS.filter(a=>a!==heroAd&&!a.own);
  function measure(){ if(G&&G.vw===VW()&&Math.abs(G.ih-innerHeight)<(small()?140:2)) return; num.style.transform=win.style.cssText=""; const m=small(), n=num.getBoundingClientRect(), w=win.getBoundingClientRect(), pin=win.parentElement.getBoundingClientRect(), vw=VW(), vh=pin.height;
    const Th=m?Math.min(vw*.84*16/9,vh*.86):vh*.86, Tw=Th*9/16, gap=vh*.02, C=m?5:7, R=m?5:3, k=m?vw/(3.1*(Tw+gap)):Math.max(.5,vw/(5.4*(Tw+gap)));
    G={ih:innerHeight,vw,vh,Th,Tw,k,gap,x0:w.left-pin.left+w.width/2-vw/2,y0:w.top-pin.top+w.height/2-vh/2,s0:w.height/Th,S:Math.max(vh/w.height,vw/w.width)*1.25,ox:w.left+w.width/2-n.left,oy:w.top+w.height/2-n.top};
    num.style.transformOrigin=`${G.ox}px ${G.oy}px`;
    Object.assign(win.style,{width:Tw+"px",height:Th+"px",left:"50%",top:"50%",right:"auto",margin:`${-Th/2}px 0 0 ${-Tw/2}px`});
    wall.textContent=""; cols=[]; let i=0;
    const order=[...Array(C).keys()].map(c=>c-(C-1)/2).sort((a,b)=>Math.abs(a)-Math.abs(b));
    for(const c of order){ const col=document.createElement("div"); for(let r=0;r<R;r++){ const y=r-(R-1)/2; if(!c&&!y) continue; const a=rest[i++%rest.length], t=document.createElement("div"); t.className="wt"; t.style.cssText=`width:${Tw}px;height:${Th}px;left:${c*(Tw+gap)-Tw/2}px;top:${y*(Th+gap)-Th/2}px;background:${a.bg}`; t.innerHTML=`<img src="${a.thumb}" alt="" loading="lazy" decoding="async">`+(y===0&&Math.abs(c)===1?loopTag(a):""); col.append(t) } wall.append(col); cols.push([c,col]) } }
  function render(p){ const a=io(seg(p,.02,.42)), b=out(seg(p,.2,.5)), c=io(seg(p,.46,.76)), d=seg(p,.5,1), x=G.x0*(1-a), y=G.y0*(1-a), z=mix(1,G.k,c), dir=n=>(n%2?1:-1)*(n===0?.16:.3);
    T(num,x-G.x0,y-G.y0,Math.exp(a*Math.log(G.S))); num.style.visibility=a>=1?"hidden":"visible";
    T(win,x,y+dir(0)*d*G.vh*z,Math.exp(mix(Math.log(G.s0),0,a))*z);
    wall.style.visibility=p>.14?"visible":"hidden"; wall.style.opacity=seg(p,.16,.3); wall.style.transform=`scale(${mix(1.7,1,b)*z})`; for(const [n,col] of cols) T(col,0,dir(n)*d*G.vh);
    const o=1-seg(p,.03,.15); say.style.opacity=o; say.style.visibility=o?"visible":"hidden"; T(say,small()?0:seg(p,0,.2)*G.vw*.16,-seg(p,0,.2)*60); cue.style.opacity=1-seg(p,0,.05);
    scrim.style.opacity=seg(p,.72,.86)*.66; count.style.opacity=seg(p,.76,.86); T(count,0,(1-out(seg(p,.76,.95)))*G.vh*.22);
    const near=$$(".wt video",wall).map(v=>v.parentElement); p>.3&&p<.97?near.slice(0,small()?1:2).forEach(play):near.forEach(stop) }
  scene(el,render,{measure,toggle:on=>on?play(win):stop(win)}); play(win);
}

/* statement: three lines, two planes of ads passing behind and in front */
function statement(){
  const el=$("#state"), [a,b,c]=$$(".ln",el), far=$$(".far img",el), near=$$(".near img",el); let vw,vh,bw;
  const measure=()=>{vw=VW();vh=innerHeight;bw=b.scrollWidth};
  scene(el,p=>{ const q=seg(p,.2,.36), r=out(seg(p,.62,.8));
    a.style.transform=`translateY(calc(-50% - ${q*vh*.75}px))`; a.style.fontStretch=mix(118,62,seg(p,.12,.34))+"%"; a.style.visibility=q>=1?"hidden":"visible";
    b.style.transform=`translate(${mix(vw*1.02,-bw-vw*.12,seg(p,.2,.72))}px,-50%)`;
    c.style.transform=`translateY(calc(-50% + ${(1-r)*vh*.8}px))`; c.style.fontStretch=mix(62,118,out(seg(p,.64,.92)))+"%"; c.style.visibility=r>0?"visible":"hidden";
    far.forEach((e,i)=>T(e,0,mix(vh*(.35+i*.22),-vh*(.5+(far.length-i)*.1),p))); near.forEach((e,i)=>T(e,0,mix(vh*(1.1+i*.75),-vh*(2.2-i*.4),p))) },{measure,start:"top bottom"});
}

/* featured ads: every hand-over between two ads is different */
function features(){
  const el=$("#work"), P=$$(".feat",el), n=P.length; let act=-1, W=[]; el.style.setProperty("--n",n);
  P.forEach((f,i)=>{f.style.zIndex=i+1});
  scene(el,p=>{ const t=p*(n-1+.62), m=small(), vh=innerHeight, vw=VW(), cur=clamp(Math.round(t+.12),0,n-1);
    P.forEach((f,i)=>{ const k=t-i, e=io(seg(k,-.42,0)), kind=f.dataset.in, next=P[i+1], leave=next?io(seg(k,.58,1)):0, vis=k>-.42&&k<1.001; f.style.visibility=vis?"visible":"hidden"; if(!vis) return;
      let clip="none"; if(i&&e<1) clip={rise:`inset(${(1-e)*100}% 0 0 0)`,gate:(()=>{const h=mix(0,1,e),fw=m?1:vh*.5625/vw,x=(1-Math.min(1,mix(0,fw,Math.min(1,e*2))+Math.max(0,e*2-1)*(1-fw)))*50;return`inset(${(1-Math.min(1,h*2))*50}% ${x}%)`})(),side:`inset(0 0 0 ${(1-e)*100}%)`,drop:`inset(0 0 ${(1-e)*100}% 0)`}[kind]; f.style.clipPath=clip;
      const push=next?.dataset.in, d=clamp(k,-.42,1), sc=push==="gate"?1-leave*.14:1; f.style.transform=`translate3d(${push==="side"?-leave*22:0}%,${push==="rise"?-leave*18:push==="drop"?leave*14:0}%,0) scale(${sc})`;
      const ft=$(".ft",f), s1=$(".s1",f), s2=$(".s2",f), fx=$(".fx",f), g=clamp(k/.58), far=i?1-out(seg(k,-.34,.06)):0, off=next?io(seg(k,.6,1)):0;
      ft.style.transform=`translate3d(${W[i]*(far*.35-off*.08)}px,${off*-6}vh,0)`; /* everything travels while ads change, then settles */
      s1.style.transform=`translate3d(0,${f.dataset.l==="d"?0:far*46-g*2.5-off*26}vh,0)`; s2.style.transform=`translate3d(0,${far*78-g*1-off*44}vh,0)`;
      fx.style.transform=`translate3d(0,${(1-out(seg(k,-.2,.12)))*(i?60:0)}px,0)`; });
    if(cur!==act){ act=cur; P.forEach((f,i)=>{ i===cur?play($(".fs",f)):stop($(".fs",f)); f.inert=i!==cur }); } const top=clamp(Math.floor(t+.1),0,n-1); if(el._top!==P[top]){ el._top=P[top]; el.dataset.tone=P[top].dataset.tone; tone() } },
  {measure(){ W=P.map(f=>{ const h=$(".ft",f), r=document.createRange(); h.style.fontSize="100px"; r.selectNodeContents(h); const keep=h.style.transform; h.style.transform="none"; const w=h.clientWidth, t=r.getBoundingClientRect().width/(f.getBoundingClientRect().width/f.offsetWidth); h.style.transform=keep; h.style.fontSize=Math.min(95*w/t,innerHeight*(innerHeight>=innerWidth?.115:.3))+"px"; return w }) },
  toggle:on=>{ const f=P[Math.max(0,act)]; on?play($(".fs",f)):stop($(".fs",f)) }});
}

/* shelf: the gallery moves sideways, words, tiles and pictures at three speeds */
function shelf(){
  const el=$("#shelf"), strip=$("#strip"), tiles=$$(".tile",el), words=$$(".gw",el); let M=null;
  const measure=()=>{ strip.style.transform=""; if(small()){ el.style.height=""; tiles.concat(words).forEach(t=>t.style.transform=t.style.fontSize=""); tiles.forEach(t=>$$("img,video",t).forEach(i=>i.style.transform="")); M=null; return }
    words.forEach(g=>{ g.style.fontSize=""; const max=g.parentElement.offsetWidth*.8; if(g.offsetWidth>max) g.style.fontSize=parseFloat(getComputedStyle(g).fontSize)*max/g.offsetWidth+"px" });
    const w=strip.offsetWidth, base=strip.getBoundingClientRect().left; el.style.height=w-VW()+innerHeight+"px"; M={w:w-VW(),t:tiles.map(t=>{const r=t.getBoundingClientRect();return[r.left-base,r.width]}),g:words.map(g=>{const r=g.parentElement.getBoundingClientRect();return[r.left-base,r.width,g.offsetWidth]})} };
  const render=p=>{ if(!M) return; const x=-p*M.w, vw=VW(); T(strip,x,0);
    tiles.forEach((t,i)=>{ const [l,w]=M.t[i], c=l+x; if(c>vw+200||c+w<-200) return; const u=(c+w/2)/vw-.5, d=t.classList.contains("z3")?-46:t.classList.contains("z1")?0:-20; T(t,u*-d,0); $(".pic",t).style.setProperty("--u",u); const im=$("img",t); im.style.transform=`translate3d(${u*-9}%,0,0) scale(1.2)`; const v=$("video",t); if(v) v.style.transform=im.style.transform });
    words.forEach((g,i)=>{ const [l,w,gw]=M.g[i], u=clamp((-x+vw-l)/(w+vw)); T(g,mix(0,w-gw,u),0) }) };
  scene(el,render,{measure}); addEventListener("load",()=>{ScrollTrigger.refresh()});
  el.addEventListener("focusin",e=>{ const i=tiles.indexOf(e.target.closest(".tile")); if(i<0||!M||!e.target.matches(":focus-visible")) return; const [l,w]=M.t[i]; el.querySelector(".pin").scrollLeft=0; scrollTo({top:el.offsetTop+clamp(l+w/2-VW()/2,0,M.w)}) });
}

/* offer: one ad, then three openings, then three shapes */
function offer(){
  const el=$("#offer"), O=$$(".oo",el), L=$$(".lbl",el), A=$$(".otx article",el), cut=[[0,0],[10,19.7],[13.5,30.25]]; let w,h,k;
  scene(el,p=>{ const f=io(seg(p,.22,.46)), s=io(seg(p,.6,.82)), z=mix(1,k,f); [0,1,2].forEach(i=>{ const j=[0,-1,1][i], x=j*f*w*k*1.09, y=(i?1-f:0)*(i===1?-14:14)-(f*(1-s))*[0,h*.05,-h*.05][i];
      O[i].style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,0) scale(${i?mix(.9,k,f):z})`; O[i].style.zIndex=i?1:2; O[i].style.visibility=i&&f===0?"hidden":"visible"; const c=[1,0,2].indexOf(i); O[i].style.clipPath=s?`inset(${cut[c][0]*s}% 0 ${cut[c][1]*s}%)`:"none";
      L[i].style.opacity=seg(p,.74,.84); if(!small()) L[i].style.transform=`translate(-50%,0) translate3d(${x}px,${-h*(1-k)/2-h*k*cut[c][1]*s/100}px,0)`; else L[i].style.transform=`translate(-50%,0) translate3d(${x}px,0,0)`; $("img",O[i]).style.transform=`scale(${mix(1.08,1,s)})` });
    const on=p<.27?0:p<.64?1:2; A.forEach((a,i)=>{ const v=i===0?1-seg(p,.22,.27):i===1?seg(p,.27,.33)*(1-seg(p,.59,.64)):seg(p,.64,.7); a.style.opacity=v; a.style.visibility=v?"visible":"hidden"; a.style.transform=`translateY(${(i===on?(1-v)*40:-(1-v)*40)}px)` }) },
  {measure(){ h=O[0].offsetHeight; w=O[0].offsetWidth; k=Math.min(.94,(O[0].parentElement.offsetWidth-(small()?28:0))/(w*3.22)) }});
}

/* how: four real layers of one 3D scene, pulled apart and pressed together */
function how(){
  const el=$("#how"), cam=$(".cam",el), D=$$("img",cam), S=$$("#steps li",el), at=[-1,.22,.44,.66]; let u;
  scene(el,p=>{ const tilt=io(seg(p,.12,.26))*(1-io(seg(p,.76,.92))), big=io(seg(p,.8,.96));
    cam.style.transform=`rotateX(${tilt*57}deg) rotateZ(${tilt*-34}deg) scale(${mix(1,small()?1.12:1.42,big)-tilt*.12})`;
    D.forEach((d,i)=>{ const inn=i?out(seg(p,at[i]-.08,at[i]+.06)):1, below=D.length-1-i; let z=(i-1.5)*u*.2*tilt+(1-inn)*u*.9; const past=i<3?seg(p,(at[i+1])+.02,at[i+1]+.1):0; d.style.transform=`translateZ(${z+i*.6}px)`; d.style.opacity=inn*(1-past*.45*tilt) });
    const on=p<.2?0:p<.42?1:p<.64?2:3; S.forEach((s,i)=>{ const a=[0,.2,.42,.64][i], b=[.2,.42,.64,2][i], v=(i?seg(p,a,a+.05):1)*(1-seg(p,b-.05,b)); s.style.opacity=v; s.style.visibility=v?"visible":"hidden"; s.style.transform=`translateY(${(i===on&&p<a+.05?1-v:-(1-v))*36}px)` }) },
  {measure(){ u=cam.offsetWidth }});
}

/* quiet parts: small, slow moves only */
function quiet(){
  $$(".nv h3").forEach(h=>scene(h,p=>{ h.style.fontStretch=mix(84,112,io(p))+"%" },{start:"top 96%",end:"top 48%",smooth:.3}));
  scene($("#ewin").parentElement,p=>{ const e=io(p); $("#ewin").style.transform=`scale(${mix(small()?2.4:2.9,1,e)})`; $("#ewin img").style.transform=`scale(${mix(1.02,1.12,e)})` },{start:"top 85%",end:"bottom 96%",smooth:.4});
  scene($(".contact h2"),p=>{ $(".contact h2").style.transform=`translateY(${mix(small()?0:40,0,out(p))}px)` },{start:"top bottom",end:"top 30%"});
}

/* ---- nav colour and hiding ---- */
const nav=$("#nav"), toned=$$("[data-tone]").filter(e=>e!==nav&&!e.matches(".feat")).concat($("#work")); let lastY=scrollY;
function tone(){ const y=nav.offsetHeight/2; let cur=null; for(const s of toned){ const r=s.getBoundingClientRect(); if(r.top<=y&&r.bottom>y) cur=s } if(!cur) return; nav.dataset.tone=cur.dataset.tone||"light"; nav.dataset.on=cur.id; const on=cur._top||cur; nav.style.backgroundColor=scrollY>40&&$("#menu").hidden?getComputedStyle(on).backgroundColor:"transparent" }
addEventListener("scroll",()=>{ const y=scrollY; if(Math.abs(y-lastY)>6){ nav.classList.toggle("up",y>lastY&&y>innerHeight*.5&&$("#menu").hidden); lastY=y } tone() },{passive:true});
const burger=$("#burger"), menu=$("#menu"); const setMenu=o=>{menu.hidden=!o;burger.setAttribute("aria-expanded",o);document.body.style.overflow=o?"hidden":"";o?nav.dataset.tone="light":tone(); $("main").inert=o; $("footer").inert=o};
burger.addEventListener("click",()=>setMenu(menu.hidden)); menu.addEventListener("click",e=>e.target.closest("a")&&setMenu(false)); addEventListener("keydown",e=>{if(e.key==="Escape"&&!menu.hidden){setMenu(false);burger.focus()}}); addEventListener("resize",()=>!small()&&!menu.hidden&&setMenu(false));

/* ---- viewer ---- */
const view=$("#view"), vs=$("#vs"), vv=$("#vv"), vl=$("#vl"), ve=$("#ve"); let openAd=null, opener=null, watched=false;
function load(a){ openAd=a; watched=false; view.style.setProperty("--vb",a.deep); $("#vt").textContent=a.title; $("#vm").textContent=a.own?`${a.len} seconds.`:`${a.product}. ${a.len} seconds. Concept ad for a brand we invented.`; $("#vd").textContent=a.line;
  ve.hidden=true; vl.hidden=false; vs.style.aspectRatio=a.ratio||"9/16"; vv.poster=a.poster; vv.src=a.film; vv.load(); vv.play().catch(()=>{vl.hidden=true});
  const same=ADS.filter(x=>x!==a&&x.category===a.category), rel=same.concat(ADS.filter(x=>x!==a&&x.category!==a.category)).slice(0,3); $("#vrt").textContent=same.length>=3?`More in ${a.category.toLowerCase()}`:"Watch another"; $("#vrel").innerHTML=rel.map(r=>`<button data-ad="${r.id}"><img src="${r.thumb}" alt="" width="92" height="164">${r.title}</button>`).join(""); view.scrollTop=0; track("ad_open",{ad:a.id}) }
function open(id,from){ const a=BY[id]; if(!a) return; const r=from?.getBoundingClientRect(); if(!view.open){ opener=from?.closest("button")||from; view.showModal(); document.body.style.overflow="hidden"; [...live].forEach(stop) } load(a);
  if(MO&&r&&r.width&&!view.contains(from)){ const b=vs.getBoundingClientRect(); gsap.fromTo(vs,{x:r.left+r.width/2-b.left-b.width/2,y:r.top+r.height/2-b.top-b.height/2,scale:Math.max(r.width/b.width,.12)},{x:0,y:0,scale:1,duration:.55,ease:"power3.out",clearProps:"transform"}); gsap.fromTo(".vi",{opacity:0,y:24},{opacity:1,y:0,duration:.4,delay:.2,clearProps:"all"}) } }
const step=d=>load(ADS[(ADS.indexOf(openAd)+d+ADS.length)%ADS.length]);
view.addEventListener("close",()=>{ vv.pause(); vv.removeAttribute("src"); vv.load(); document.body.style.overflow=""; opener?.focus({preventScroll:true}); opener=null; ScrollTrigger?.update?.() });
vv.addEventListener("waiting",()=>vl.hidden=false); for(const e of["playing","canplay","pause"]) vv.addEventListener(e,()=>vl.hidden=true); vv.addEventListener("error",()=>{ if(!vv.getAttribute("src")) return; vl.hidden=true; ve.hidden=false; track("ad_error",{ad:openAd?.id}) });
vv.addEventListener("timeupdate",()=>{ if(!watched&&vv.duration&&vv.currentTime/vv.duration>.75){watched=true;track("ad_watched",{ad:openAd.id})} });
$("#vr").addEventListener("click",()=>load(openAd)); $("#vx").addEventListener("click",()=>view.close()); $("#vp").addEventListener("click",()=>step(-1)); $("#vx2").addEventListener("click",()=>step(1)); $("#vc").addEventListener("click",()=>view.close());
view.addEventListener("keydown",e=>{ if(e.target===vv) return; if(e.key==="ArrowRight")step(1); if(e.key==="ArrowLeft")step(-1) });
document.addEventListener("click",e=>{ const b=e.target.closest("[data-ad]"); if(b){ open(b.dataset.ad,b.querySelector(".pic")||b.closest(".feat")?.querySelector(".fs")||b); return } const c=e.target.closest("[data-track]"); if(c) track(c.dataset.track); const pl=e.target.closest("[data-plan]"); if(pl) $$("[name=plan]").forEach(r=>r.checked=r.value===pl.dataset.plan) });

/* ---- list of every ad ---- */
const chips=$$(".chips button"), rows=$$("#rows li"), more=$("#more"), list=$("#rows");
const filter=f=>{ chips.forEach(c=>c.setAttribute("aria-pressed",c.dataset.f===f)); let n=0; rows.forEach(r=>{ r.hidden=f!=="All"&&r.dataset.cat!==f; if(!r.hidden) r.classList.toggle("x",++n>10) }); more.hidden=!(n>10&&innerWidth<=700&&list.classList.contains("few")); if(MO) ScrollTrigger.refresh() };
list.classList.add("few"); filter("All"); more.addEventListener("click",()=>{ list.classList.remove("few"); more.hidden=true; rows.filter(r=>!r.hidden)[10]?.querySelector("button").focus({preventScroll:true}); if(MO) ScrollTrigger.refresh() });
chips.forEach(b=>b.addEventListener("click",()=>{ filter(b.dataset.f); track("filter",{type:b.dataset.f}) })); $$("[data-cat][href]").forEach(a=>a.addEventListener("click",()=>filter(a.dataset.cat)));

/* silent previews: one at a time. Mouse and keyboard: the card you are on. Touch: the card nearest the middle of the screen. */
{ let now=null; const PIC=".tile .pic,.card .pic"; const only=p=>{ if(p===now) return; if(now){ const o=now; stop(o); const v=$("video",o); if(v.readyState) v.currentTime=0 } now=p; if(p) play(p) };
  if(MO&&FINE) addEventListener("pointermove",e=>only(e.target.closest?.(PIC)||e.target.closest?.(".card")?.querySelector(".pic")||null),{passive:true});
  if(MO&&FINE) document.addEventListener("pointerleave",()=>only(null));
  document.addEventListener("focusin",e=>{ if(e.target.matches(".tile:focus-visible,.card:focus-visible")) only($(".pic",e.target)) }); document.addEventListener("focusout",e=>{ if(e.target.matches(".tile,.card")) only(null) });
  if(MO&&!FINE){ const seen=new Set(), io2=new IntersectionObserver(es=>es.forEach(e=>e.intersectionRatio>.75?seen.add(e.target):seen.delete(e.target)),{threshold:[0,.75]}); $$(PIC).forEach(p=>io2.observe(p)); let t;
    const pick=()=>{ if(view.open) return only(null); let best=null, d=1e9; seen.forEach(p=>{ const r=p.getBoundingClientRect(), k=Math.hypot(r.left+r.width/2-innerWidth/2,r.top+r.height/2-innerHeight/2); if(r.width&&k<d){d=k;best=p} }); only(best) };
    const later=()=>{ clearTimeout(t); t=setTimeout(pick,180) }; addEventListener("scroll",later,{passive:true}); $$(".grp").forEach(g=>g.addEventListener("scroll",later,{passive:true})); view.addEventListener("close",later) }
  view.addEventListener("close",()=>{ now=null }) }

if(MO){ gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ignoreMobileResize:true}); shelf(); hero(); statement(); features(); offer(); how(); quiet(); ScrollTrigger.sort();
  let W=innerWidth,H=innerHeight; ScrollTrigger.addEventListener("refreshInit",()=>{ scenes.forEach(s=>s.measure?.()) }); ScrollTrigger.addEventListener("refresh",()=>scenes.forEach(s=>s.render())); document.fonts?.ready.then(()=>ScrollTrigger.refresh()) }
tone();

/* ---- form ---- */
const form=$("#f"), msg=$("#out"), val=id=>$("#"+id).value.trim(), rules={cn:v=>v?"":"Please add your name.",cs:v=>/^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/.test(v)?"":"Please add your website, like yourbrand.com.",ce:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)?"":"Please add an email we can reply to."};
const check=id=>{ const m=rules[id](val(id)); $("#"+id+"-e").textContent=m; $("#"+id).setAttribute("aria-invalid",!!m); return !m };
if(SET.email){const m=$("#mailline"); m.hidden=false; m.append("Or write to "); const a=document.createElement("a"); a.href="mailto:"+SET.email; a.textContent=SET.email; m.append(a)}
form.addEventListener("input",()=>track("form_start"),{once:true}); 
/* the screen: the visitor's own photo and brand name. Nothing is uploaded. */
{ const box=$("#try"), img=$("#ti"), name=$("#tn"), file=$("#cf"); let url="";
  const title=()=>{ const s=val("cs").replace(/^https?:\/\//i,"").replace(/^www\./i,"").split(/[/.?#]/)[0].replace(/[-_]+/g," ").slice(0,24); const t=s?s[0].toUpperCase()+s.slice(1):"Your product here"; name.textContent=t; const long=Math.max(...t.split(" ").map(w=>w.length)); name.style.fontSize=`calc(var(--th)*${s?Math.min(.125,.72/Math.max(long,t.length>14?9:1)).toFixed(3):.082})` };
  const show=f=>{ if(!f) return; if(!f.type.startsWith("image/")){ $("#tl").textContent="Please choose a photo"; return } if(url) URL.revokeObjectURL(url); url=URL.createObjectURL(f); img.src=url };
  img.addEventListener("load",()=>{ img.hidden=false; box.classList.add("has"); $("#tl").textContent="Change photo"; const c=document.createElement("canvas"); c.width=c.height=12; const x=c.getContext("2d",{willReadFrequently:true}); x.drawImage(img,0,0,12,12); const d=x.getImageData(0,0,12,12).data; let r=0,g=0,b=0,w=0; for(let i=0;i<d.length;i+=4){ const s=Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])+4; r+=d[i]*s; g+=d[i+1]*s; b+=d[i+2]*s; w+=s } const m=Math.max(r,g,b)/w||1, k=Math.min(1,74/m); $("#tv").style.setProperty("--tb",`rgb(${[r,g,b].map(v=>Math.round(v/w*k)).join()})`); track("photo_added") });
  img.addEventListener("error",()=>{ img.hidden=true; box.classList.remove("has"); $("#tl").textContent="That photo did not open. Try a JPG or PNG" });
  file.addEventListener("change",()=>show(file.files[0])); $("#cs").addEventListener("input",title);
  for(const e of["dragenter","dragover"]) box.addEventListener(e,v=>{v.preventDefault();box.classList.add("drag")}); for(const e of["dragleave","drop"]) box.addEventListener(e,v=>{v.preventDefault();box.classList.remove("drag")}); box.addEventListener("drop",v=>show(v.dataTransfer.files[0])) }
Object.keys(rules).forEach(id=>{ $("#"+id).addEventListener("blur",()=>val(id)&&check(id)); $("#"+id).addEventListener("input",()=>$("#"+id).getAttribute("aria-invalid")==="true"&&check(id)) });
form.addEventListener("submit",async ev=>{ ev.preventDefault(); const bad=Object.keys(rules).filter(id=>!check(id)); if(bad.length){msg.textContent="Please fix the marked fields.";$("#"+bad[0]).focus();return}
  const d={name:val("cn"),website:val("cs"),email:val("ce"),plan:$("[name=plan]:checked").value,note:val("cm")}, btn=$("[type=submit]",form);
  if(SET.form_endpoint){ btn.disabled=true; msg.textContent="Sending"; try{ const r=await fetch(SET.form_endpoint,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(d)}); if(!r.ok) throw 0; form.reset(); msg.textContent="Sent. We will reply by email."; track("form_sent") }catch(e){ msg.textContent=SET.email?`That did not send. Please write to ${SET.email}. Your text is still here.`:"That did not send. Please try again. Your text is still here." } btn.disabled=false; return }
  if(SET.email){ const subject="Product ad: "+d.website, body=`Name: ${d.name}\nWebsite: ${d.website}\nEmail: ${d.email}\nWants: ${d.plan}${d.note?`\nProduct: ${d.note}`:""}\n\nI am attaching one photo of my product.`, q=encodeURIComponent;
    msg.textContent=`One more step: add your photo to the email that opens, then press send. If no email opens, use a button below.`; const w=$("#ways"); w.hidden=false; $("#gm").href=`https://mail.google.com/mail/?view=cm&fs=1&to=${q(SET.email)}&su=${q(subject)}&body=${q(body)}`;
    $("#cp2").onclick=async()=>{ try{ await navigator.clipboard.writeText(`To: ${SET.email}\nSubject: ${subject}\n\n${body}`); msg.textContent=`Copied. Paste it into an email to ${SET.email}.` }catch(e){ msg.textContent=`Copying did not work. Please write to ${SET.email}.` } };
    location.href=`mailto:${SET.email}?subject=${q(subject)}&body=${q(body)}`; track("form_mailto"); return }
  msg.textContent="This form is not connected yet, so nothing was sent. Your text is still here." });
})();
