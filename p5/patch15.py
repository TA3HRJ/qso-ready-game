# Tasarım 1 (basılı tutma halkası, "tuş burada" parlaması) ve 2 (ödül geri bildirimi). Tek nokta: ring*/flashKeys/feedback.
p='../qsoready/src/head.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
rep("function tap(el){","""// ---- press-and-hold ring: shows the press is on a key that needs holding, and how long ----
const ringEl=document.createElement('div');ringEl.id='hring';ringEl.hidden=true;document.body.appendChild(ringEl);
function ringOn(el,sec){const r=el.getBoundingClientRect(),d=68;ringEl.style.cssText=`left:${r.left+r.width/2-d/2}px;top:${r.top+r.height/2-d/2}px;width:${d}px;height:${d}px`;
 ringEl.innerHTML=`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" class="bg"/><circle cx="32" cy="32" r="28" class="fg" style="animation-duration:${sec}s"/></svg><span>${nf(sec)} ${L0==='tr'?'sn':'s'}</span>`;ringEl.hidden=false}
const ringOff=()=>{ringEl.hidden=true};
// tapping a device body flashes its keys: "the key is here", without saying which one is right
function flashKeys(g){const r=g.getBoundingClientRect();document.querySelectorAll('#scene [data-act]').forEach(k=>{const b=k.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;
 if(cx>=r.left&&cx<=r.right&&cy>=r.top-18&&cy<=r.bottom+18){k.classList.remove('flash');void k.getBoundingClientRect();k.classList.add('flash');setTimeout(()=>k.classList.remove('flash'),1000)}})}
function tap(el){const dv=el.closest('[data-drag^="dev:"]');if(dv&&!el.closest('[data-act]'))flashKeys(dv);""")
# feedback
rep(" renderPC(L,E,H);renderLG(L);renderCons(L);renderShare(L);draw();persist()}"," renderPC(L,E,H);renderLG(L);renderCons(L);renderShare(L);draw();persist();sndBtn(L);feedback()}")
rep("// daily result: a spoiler-free card","""// ---- feedback: ONE place turns state changes into sparkle, click, sound and haptics (render() calls it after drawing) ----
let SND=true,PV=null,AC=null;try{SND=localStorage.getItem('qsor-snd')!=='0'}catch(e){}
function tone(f,t0,d,ty,v){const c=AC.currentTime+t0,o=AC.createOscillator(),g=AC.createGain();o.type=ty||'sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,c);g.gain.exponentialRampToValueAtTime(v||.12,c+.01);g.gain.exponentialRampToValueAtTime(.0001,c+d);o.connect(g);g.connect(AC.destination);o.start(c);o.stop(c+d+.02)}
const FXS={plug:[[330,0,.05,'square',.07],[660,.04,.08,'sine',.1]],step:[[523,0,.12],[659,.1,.16]],win:[[523,0,.14],[659,.12,.14],[784,.24,.14],[1047,.36,.34]],bad:[[196,0,.16,'sawtooth',.06]]},FXV={plug:12,step:[18,40,18],win:[30,50,30,50,80],bad:[40]};
function fxSound(k){try{if(navigator.vibrate)navigator.vibrate(FXV[k])}catch(e){}if(!SND)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();FXS[k].forEach(a=>tone(...a))}catch(e){}}
function fxPulse(x,y){const d=document.createElement('i');d.className='fxp';d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),700)}
function fxConfetti(){const C=['#ffc800','#d4232c','#1f6fd1','#3ad15a','#16181c'],w=innerWidth;for(let i=0;i<44;i++){const d=document.createElement('i');d.className='fxc';d.style.cssText=`left:${w/2+(Math.random()-.5)*Math.min(w,520)}px;top:${innerHeight*.3}px;background:${C[i%5]};--dx:${(Math.random()-.5)*260}px;--dy:${180+Math.random()*260}px;--r:${(Math.random()-.5)*720}deg;animation-delay:${Math.random()*.15}s`;document.body.appendChild(d);setTimeout(()=>d.remove(),1900)}}
function feedback(){const E=ev(),n={m:CUR,att:{...S.att},done:steps().filter(x=>x.ok(E)).length,won:S.won,msg:S.msg},p=PV;PV=n;if(!p||p.m!==n.m)return;
 let k=null;const r=document.getElementById('scene').getBoundingClientRect();
 for(const e in n.att){const a=n.att[e];if(a&&a!=='wall'&&a!==p.att[e]){const q=G.socks.find(z=>z.id===a);if(q)fxPulse(r.left+q.x,r.top+q.y);k='plug'}}
 if(n.done>p.done){k='step';const li=document.querySelectorAll('#tasks li.done')[n.done-1];if(li){li.classList.add('pop');setTimeout(()=>li.classList.remove('pop'),900)}}
 if(n.won&&!p.won){k='win';fxConfetti();document.getElementById('msg').classList.add('cele')}
 else if(!k&&n.msg&&n.msg!==p.msg&&n.msg.kind==='bad'){k='bad';const m=document.getElementById('msg');m.classList.remove('shake');void m.offsetWidth;m.classList.add('shake')}
 if(k)fxSound(k)}
function sndBtn(L){const b=document.getElementById('snd');b.textContent=SND?'🔊':'🔇';b.setAttribute('aria-label',L.snd);b.setAttribute('aria-pressed',SND);b.title=L.snd}
// daily result: a spoiler-free card""")
rep(" cons:{t:'Bağlantılar',"," snd:'Ses',\n cons:{t:'Bağlantılar',")
rep(" cons:{t:'Connections',"," snd:'Sound',\n cons:{t:'Connections',")
open(p,'w').write(s)
tp='../qsoready/src/tail.js';u=open(tp).read()
def r2(a,b):
    global u
    assert u.count(a)==1,(u.count(a),a);u=u.replace(a,b)
r2("if(a&&holdable(a))HT=setTimeout(()=>holdDone(a),holdS(a)*1000);","if(a&&holdable(a)){HT=setTimeout(()=>holdDone(a),holdS(a)*1000);ringOn(el,holdS(a))}")
r2("function holdDone(a){HT=0;","function holdDone(a){HT=0;ringOff();")
r2("document.addEventListener('pointerup',e=>{clearTimeout(HT);HT=0;","document.addEventListener('pointerup',e=>{clearTimeout(HT);HT=0;ringOff();")
r2("document.addEventListener('pointercancel',()=>{clearTimeout(HT);HT=0;","document.addEventListener('pointercancel',()=>{clearTimeout(HT);HT=0;ringOff();")
u+="document.getElementById('snd').addEventListener('click',()=>{SND=!SND;try{localStorage.setItem('qsor-snd',SND?'1':'0')}catch(e){}if(SND)fxSound('step');render()});\n"
open(tp,'w').write(u)
h='../qsoready/src/head.html';t=open(h).read()
a='<div class="seg" id="lang"><button data-l="tr">TR</button><button data-l="en">EN</button></div>'
assert t.count(a)==1
t=t.replace(a,'<div class="hdr"><button class="btn sm" id="snd" type="button"></button> '+a+'</div>')
c=".lgu{"
t=t.replace(c,"""#hring{position:fixed;z-index:60;pointer-events:none;display:grid;place-items:center}#hring svg{position:absolute;inset:0;transform:rotate(-90deg)}#hring circle{fill:rgba(255,255,255,.82);stroke-width:6}#hring .bg{stroke:#d5d8de}#hring .fg{fill:none;stroke:var(--acc,#ffc800);stroke-linecap:round;stroke-dasharray:176;stroke-dashoffset:176;animation:ringf linear forwards}#hring span{position:relative;font:800 13px Inter,sans-serif;color:#16181c}
@keyframes ringf{to{stroke-dashoffset:0}}
#scene .flash{animation:flk 1s ease-out}@keyframes flk{0%,40%{filter:drop-shadow(0 0 7px #ffc800) drop-shadow(0 0 3px #ffc800)}100%{filter:none}}
.fxp{position:fixed;z-index:60;pointer-events:none;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;border:3px solid var(--acc,#ffc800);animation:fxp .65s ease-out forwards}@keyframes fxp{to{transform:scale(3.2);opacity:0}}
.fxc{position:fixed;z-index:60;pointer-events:none;width:9px;height:13px;border-radius:2px;animation:fxc 1.6s cubic-bezier(.2,.7,.4,1) forwards}@keyframes fxc{to{transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0}}
.tasks li.pop{animation:pop .8s ease-out}@keyframes pop{0%{transform:scale(1)}30%{transform:scale(1.04);box-shadow:0 0 0 4px var(--acc,#ffc800)}100%{transform:scale(1);box-shadow:none}}
.msg.shake{animation:shk .4s}@keyframes shk{20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}
.msg.cele{animation:cele 1.2s ease-out}@keyframes cele{0%{box-shadow:0 0 0 0 var(--acc,#ffc800)}40%{box-shadow:0 0 0 8px var(--acc,#ffc800)}100%{box-shadow:0 0 0 0 transparent}}
.hdr{display:flex;gap:8px;align-items:center}
@media(prefers-reduced-motion:reduce){#scene .flash,.fxp,.fxc,.tasks li.pop,.msg.shake,.msg.cele{animation:none}.fxc,.fxp{display:none}}
"""+c,1)
open(h,'w').write(t)
