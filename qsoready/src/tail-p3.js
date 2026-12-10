// ---- pointer drag, and press-and-hold on keys whose rule says hold ----
let drag=null,P0=null,LP=null,raf=0,HT=0,held=false,KD=0;
function edge(){raf=0;if(!drag||!LP)return;const m=70,y=LP.y,h=innerHeight;let v=y<m?-(m-y)/4:y>h-m?(y-(h-m))/4:0;if(v){scrollBy(0,v);drag.tgt=hit(LP.x,LP.y,drag.src);raf=requestAnimationFrame(edge)}}const ghost=document.getElementById('ghost');
function hit(cx,cy,src){const el=document.elementFromPoint(cx,cy);if(el&&el.closest('#drawerCard'))return'drawer';
 const r=svg.getBoundingClientRect(),x=cx-r.left,y=cy-r.top;if(x<0||y<0||x>r.width||y>r.height)return null;
 const inR=(b)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
 if(src.startsWith('end:')){const e=src.slice(4),near=G.socks.map(k=>({k,d:Math.hypot(k.x-x,k.y-y)})).filter(o=>o.d<(G.o.wide?30:34)).sort((a,b)=>a.d-b.d);
  const good=near.find(o=>mates(END[e].conn,sockConn(o.k.id))&&holders(o.k.id).filter(z=>z!==e).length<capOf(o.k.id));if(good)return'sock:'+good.k.id;if(near[0])return'sock:'+near[0].k.id;
  if(inR(G.tray))return'tray';if(S.view==='front')for(const rk of radios())if(inR(G.o.slots[slotOf(rk)]))return'radioFront:'+rk;return null}
 if(src.startsWith('item:')&&IT[src.slice(5)].kind==='cable')return'scene';
 for(const k in G.slots)if(inR(G.slots[k]))return'slot:'+k;return null}
function holdDone(a){HT=0;held=true;act(a,true);settle();render()}
document.addEventListener('pointerdown',e=>{if(e.button>0)return;const el=e.target.closest('[data-drag],[data-act],[data-tgt]');if(!el)return;P0={el,x:e.clientX,y:e.clientY};held=false;
 const a=el.getAttribute('data-act');if(a&&holdable(a))HT=setTimeout(()=>holdDone(a),holdS(a)*1000);
 if(el.hasAttribute('data-drag'))e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!P0)return;const src=P0.el.dataset&&P0.el.dataset.drag;if(!src)return;
 if(!drag){if(Math.hypot(e.clientX-P0.x,e.clientY-P0.y)<8)return;drag={src,tgt:null};sel=null;const[k,id]=src.split(':');if(k==='item'&&IT[id].kind!=='cable'&&S.view==='sock'){S.view='front';render()}ghost.textContent=k==='end'?endName(id):itemName(id);ghost.hidden=false;draw()}
 ghost.style.transform=`translate(${e.clientX+12}px,${e.clientY-38}px)`;LP={x:e.clientX,y:e.clientY};drag.tgt=hit(e.clientX,e.clientY,drag.src);if(!raf)raf=requestAnimationFrame(edge)});
document.addEventListener('pointerup',e=>{clearTimeout(HT);HT=0;if(!P0)return;const el=P0.el;P0=null;if(held){held=false;return}
 if(drag){const d=drag;drag=null;ghost.hidden=true;d.tgt=hit(e.clientX,e.clientY,d.src);drop(d.src,d.tgt);render()}else tap(el)});
document.addEventListener('pointercancel',()=>{clearTimeout(HT);HT=0;P0=null;if(drag){drag=null;ghost.hidden=true;render()}});
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-act]'))e.preventDefault()});
document.addEventListener('keyup',()=>{KD=0});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=document.activeElement;if(!el||!el.closest||!el.closest('[data-drag],[data-act],[data-tgt]'))return;
 e.preventDefault();const a=el.getAttribute('data-act');
 if(e.repeat){if(a&&KD&&holdable(a)&&Date.now()-KD>=holdS(a)*1000){KD=0;holdDone(a);const n=document.querySelector(`[data-act="${a}"]`);if(n)n.focus()}return}
 KD=Date.now();const key=['drag','act','tgt'].map(x=>el.getAttribute('data-'+x)).find(Boolean);tap(el);const n=document.querySelector(`[data-drag="${key}"],[data-act="${key}"],[data-tgt="${key}"]`);if(n)n.focus()});
document.getElementById('drawerCard').addEventListener('click',e=>{if(!backable(sel)||e.target.closest('[data-drag]'))return;const s0=sel;sel=null;drop(s0,'drawer');render()});
document.getElementById('view').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.view=b.dataset.v;S.msg=null;render()});
document.getElementById('focus').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.focus=b.dataset.f;render()});
document.getElementById('mbar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;goMission(b.dataset.m)});
document.getElementById('lang').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;L0=b.dataset.l;render()});
document.getElementById('reset').addEventListener('click',()=>{S=fresh(CUR);sel=null;render()});
document.getElementById('next').addEventListener('click',()=>{const i=MISSIONS.findIndex(x=>x.id===CUR);goMission(MISSIONS[i+1].id)});
const ro=new ResizeObserver(()=>draw());ro.observe(svg);
render();
