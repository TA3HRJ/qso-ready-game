// ---- pointer drag, and press-and-hold on keys whose rule says hold ----
let drag=null,P0=null,LP=null,raf=0,HT=0,held=false,KD=0;
function edge(){raf=0;if(!drag||!LP)return;const m=70,y=LP.y,h=innerHeight;let v=y<m?-(m-y)/4:y>h-m?(y-(h-m))/4:0;if(v){scrollBy(0,v);drag.tgt=hit(LP.x,LP.y,drag.src);raf=requestAnimationFrame(edge)}}const ghost=document.getElementById('ghost');
const dock=document.getElementById('dock');
function dockSync(){const on=(!!drag&&dockable(drag.src))||dockable(sel);dock.hidden=!on;dock.querySelector('#dockt').textContent=t().dock;dock.setAttribute('aria-label',t().dock);if(!on)dock.classList.remove('hot')}
function hit(cx,cy,src){const el=document.elementFromPoint(cx,cy);if(el&&el.closest('#drawerCard,#dock'))return'drawer';
 const r=svg.getBoundingClientRect(),x=cx-r.left,y=cy-r.top;if(x<0||y<0||x>r.width||y>r.height)return null;
 const inR=(b)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
 if(src.startsWith('end:')){const e=src.slice(4),near=G.socks.map(k=>({k,d:Math.hypot(k.x-x,k.y-y)})).filter(o=>o.d<(G.o.wide?30:34)).sort((a,b)=>a.d-b.d);
  const good=near.find(o=>mates(END[e].conn,sockConn(o.k.id))&&holders(o.k.id).filter(z=>z!==e).length<capOf(o.k.id));if(good)return'sock:'+good.k.id;if(near[0])return'sock:'+near[0].k.id;
  if(inR(G.tray))return'tray';if(S.view!=='sock')for(const rk of desk().filter(k=>IT[k].kind!=='power'))if(inR(G.o.slots[slotOf(rk)]))return'radioFront:'+rk;return null}
 if(src.startsWith('item:')&&IT[src.slice(5)].kind==='cable')return'scene';
 for(const k in G.slots)if(inR(G.slots[k]))return'slot:'+k;return null}
function holdDone(a){HT=0;ringOff();held=true;act(a,true);settle();render()}
document.addEventListener('pointerdown',e=>{if(e.button>0)return;const el=e.target.closest('[data-drag],[data-act],[data-tgt]');if(!el)return;P0={el,x:e.clientX,y:e.clientY};held=false;
 const a=el.getAttribute('data-act');if(a&&holdable(a)){HT=setTimeout(()=>holdDone(a),holdS(a)*1000);ringOn(el,holdS(a))}
 if(el.hasAttribute('data-drag'))e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!P0)return;const src=P0.el.dataset&&P0.el.dataset.drag;if(!src)return;
 if(!drag){if(Math.hypot(e.clientX-P0.x,e.clientY-P0.y)<8)return;drag={src,tgt:null};sel=null;dockSync();const[k,id]=src.split(':');if(k==='item'&&IT[id].kind!=='cable'&&S.view==='sock'){S.view='front';render()}ghost.textContent=k==='end'?endName(id):itemName(id);ghost.hidden=false;draw()}
 ghost.style.transform=`translate(${e.clientX+12}px,${e.clientY-38}px)`;LP={x:e.clientX,y:e.clientY};drag.tgt=hit(e.clientX,e.clientY,drag.src);dock.classList.toggle('hot',drag.tgt==='drawer');if(!raf)raf=requestAnimationFrame(edge)});
document.addEventListener('pointerup',e=>{clearTimeout(HT);HT=0;ringOff();if(!P0)return;const el=P0.el;P0=null;if(held){held=false;return}
 if(drag){const d=drag;drag=null;ghost.hidden=true;d.tgt=hit(e.clientX,e.clientY,d.src);drop(d.src,d.tgt);render();dockSync()}else tap(el)});
document.addEventListener('pointercancel',()=>{clearTimeout(HT);HT=0;ringOff();P0=null;if(drag){drag=null;ghost.hidden=true;render();dockSync()}});
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-act]'))e.preventDefault()});
document.addEventListener('keyup',()=>{KD=0});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=document.activeElement;if(!el||!el.closest||!el.closest('[data-drag],[data-act],[data-tgt]'))return;
 e.preventDefault();const a=el.getAttribute('data-act');
 if(e.repeat){if(a&&KD&&holdable(a)&&Date.now()-KD>=holdS(a)*1000){KD=0;holdDone(a);const n=document.querySelector(`[data-act="${a}"]`);if(n)n.focus()}return}
 KD=Date.now();const key=['drag','act','tgt'].map(x=>el.getAttribute('data-'+x)).find(Boolean);tap(el);const n=document.querySelector(`[data-drag="${key}"],[data-act="${key}"],[data-tgt="${key}"]`);if(n)n.focus()});
dock.addEventListener('click',()=>{if(!dockable(sel))return;const s0=sel;sel=null;drop(s0,'drawer');render();dockSync()});
document.getElementById('drawerCard').addEventListener('click',e=>{const h=e.target.closest('.drw-h');if(h&&!backable(sel)){dwToggle(h.dataset.dwt);return}if(!backable(sel)||e.target.closest('[data-drag]'))return;const s0=sel;sel=null;drop(s0,'drawer');render()});
document.getElementById('view').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.view=b.dataset.v;S.msg=null;render()});
document.getElementById('focus').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.focus=b.dataset.f;render()});
document.getElementById('mbar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;goMission(b.dataset.m)});
document.getElementById('vsel').addEventListener('click',e=>{const b=e.target.closest('button[data-vm]');if(b)goMission(b.dataset.vm)});
document.getElementById('lang').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;L0=b.dataset.l;render()});
document.getElementById('reset').addEventListener('click',()=>{S=fresh(CUR);sel=null;render()});
document.getElementById('next').addEventListener('click',()=>{const i=MISSIONS.findIndex(x=>x.id===CUR);goMission(MISSIONS[i+1].id)});
const pcp=document.getElementById('pcp');
pcp.addEventListener('change',e=>{const s=e.target.closest('select[data-pcs]');if(!s)return;pcSet(s.dataset.pcs,s.value);settle();render()});
pcp.addEventListener('click',e=>{const b=e.target.closest('button[data-pc]');if(!b)return;pcAct(b.dataset.pc);settle();render()});
document.getElementById('share').addEventListener('click',e=>{const b=e.target.closest('button[data-sh]');if(b)shareAct(b.dataset.sh)});
const ro=new ResizeObserver(()=>draw());ro.observe(svg);
render();

const lgp=document.getElementById('lgp');
lgp.addEventListener('change',e=>{const i=e.target.closest('input[data-lg]');if(!i)return;lgSet(i.dataset.lg,i.checked);settle();render()});
lgp.addEventListener('click',e=>{const b=e.target.closest('button[data-lga]');if(!b)return;lgAct(b.dataset.lga);settle();render()});
document.getElementById('bandp').addEventListener('click',e=>{const l=e.target.closest('button[data-ls]');if(l){LST=!LST;S.msg=null;if(LST&&SND)fxSound('step');settle();render();return}const ar=e.target.closest('button[data-ar]');if(ar){S.act=ar.dataset.ar;S.msg=null;settle();render();return}const b=e.target.closest('button[data-bd]');if(!b)return;S.band=b.dataset.bd;S.msg=null;settle();render()});
document.getElementById('pickp').addEventListener('click',e=>{const b=e.target.closest('button[data-pk]');if(!b||b.disabled)return;pickAct(b.dataset.pk);render()});
document.getElementById('pickb').addEventListener('click',()=>{PICKOPEN=!PICKOPEN;render()});
document.getElementById('cons').addEventListener('click',e=>{const b=e.target.closest('button[data-hl]');if(!b)return;HLC=HLC===b.dataset.hl?null:b.dataset.hl;render()});
document.getElementById('bug').addEventListener('click',()=>{renderBug();const d=document.getElementById('bugd');if(d.showModal)d.showModal();else d.setAttribute('open','')});
document.getElementById('cat').addEventListener('click',()=>{renderCat();const d=document.getElementById('catd');if(d.showModal)d.showModal();else d.setAttribute('open','')});
{const d=document.getElementById('catd');d.addEventListener('click',e=>{if(e.target.id==='catx')d.close&&d.close()});d.addEventListener('input',e=>{if(e.target.id==='catq'){const p=e.target.selectionStart;renderCat();const i=d.querySelector('#catq');i.focus();i.setSelectionRange(p,p)}});d.addEventListener('change',e=>{if(e.target.id==='catty')renderCat()})}
document.getElementById('bugd').addEventListener('click',e=>{const b=e.target.closest('button[data-bg]');if(b)bugAct(b.dataset.bg)});
document.getElementById('snd').addEventListener('click',()=>{SND=!SND;try{localStorage.setItem('qsor-snd',SND?'1':'0')}catch(e){}if(SND)fxSound('step');render()});
