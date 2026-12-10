J='qsoready/src/head.js';H='qsoready/src/head.html';T='qsoready/src/tail.js'
def sub(path,old,new,cnt=1):
    s=open(path).read();assert s.count(old)==cnt,(path,old[:60],s.count(old));open(path,'w').write(s.replace(old,new))
# persisted pick
sub(J,"let CUR='m1',L0='tr',WON={},SAVE={};","let CUR='m1',L0='tr',WON={},SAVE={},PICK=null,PICKOPEN=false;")
sub(J,"L0=v.L||'tr';WON=v.won||{};SAVE=v.save||{}}}catch(e){}","L0=v.L||'tr';WON=v.won||{};SAVE=v.save||{};PICK=v.pick||null}}catch(e){}")
sub(J,"WON=h.won||{};SAVE=h.save||{}}}catch(e){}","WON=h.won||{};SAVE=h.save||{};PICK=h.pick||null}}catch(e){}")
sub(J,"const v={cur:CUR,L:L0,won:WON,save:SAVE};","const v={cur:CUR,L:L0,won:WON,save:SAVE,pick:PICK};")
# picked radio / antenna steer the hints and the default bench
sub(J,"const R1=()=>radios()[0];","const R1=()=>radios()[0];\nconst pickR=()=>PICK&&PICK.r&&RADIOS.includes(PICK.r)?[PICK.r]:RADIOS,pickA=()=>PICK&&PICK.a&&ofKind('ant').includes(PICK.a)?[PICK.a]:ofKind('ant');")
sub(J,"{ok:()=>!!R1(),h:()=>({slot:'r1',items:RADIOS})}","{ok:()=>!!R1(),h:()=>({slot:'r1',items:pickR()})}")
sub(J,"h:()=>({slot:'ant',items:ofKind('ant')})","h:()=>({slot:'ant',items:pickA()})")
sub(J,"let r='ic705',p='psu10';if(WON.m1&&s&&s.place){","let r=PICK&&PICK.r&&(!nu||IT[PICK.r].d.usb)?PICK.r:'ic705',p=r==='ic7300'?'psu25':'psu10';if(WON.m1&&s&&s.place){")
# card
sub(H,'  <div class="card bandp" id="bandp" hidden></div>','  <div class="card pickp" id="pickp" hidden></div>\n  <div class="card bandp" id="bandp" hidden></div>')
sub(H,'<button class="btn sm" id="bug" type="button">','<button class="btn sm" id="pickb" type="button">🎛</button> <button class="btn sm" id="bug" type="button">')
sub(H,'</style>','.pickp{padding:12px 14px}.pickp h2{margin:0 0 4px;font-size:18px}.pickp .grp{margin:8px 0}.pickp .grp b{display:block;font-size:13px;margin-bottom:4px}.pickp .row{display:flex;flex-wrap:wrap;gap:6px}.pickp .btn{margin:0;min-height:36px;padding:4px 10px;text-align:left}.pickp .btn.on{background:var(--acc);color:var(--accink)}.pickp .btn small{display:block;font-weight:500;font-size:11px;opacity:.8}.pickp .note{font-size:13px;color:var(--mute);margin:4px 0}\n</style>')
sub(J," snd:'Ses',"," snd:'Ses',pick:{t:'Başlangıç: istasyonunu seç',h:'Telsizi ve anteni sen seç. Görevlerdeki ipuçları ve hazır istasyon bu seçimle başlar. İstediğin zaman 🎛 ile değiştirebilirsin.',r:'Telsiz',a:'Anten',go:'Bu istasyonla başla',rnd:'Rastgele seç',skip:'Şimdilik atla',now:'Seçimin: {r} + {a}',b:'İstasyon seç'},")
sub(J," snd:'Sound',"," snd:'Sound',pick:{t:'Start: choose your station',h:'Pick the radio and the antenna. Hints and the ready-made bench follow your choice. Change it any time with 🎛.',r:'Radio',a:'Antenna',go:'Start with this station',rnd:'Surprise me',skip:'Skip for now',now:'Your pick: {r} + {a}',b:'Choose station'},")
sub(J,"function renderBand(L){","""const pickShow=()=>PICKOPEN||(!PICK&&CUR==='m1'&&!WON.m1&&!S.place.r1&&!S.place.pw);
function renderPick(L){const el=document.getElementById('pickp'),Lp=L.pick,sh=pickShow(),b=document.getElementById('pickb');b.setAttribute('aria-label',Lp.b);b.title=Lp.b;el.hidden=!sh;if(!sh)return;
 const sel=PICK||{},bt=(k,g)=>`<button type="button" class="btn${sel[g]===k?' on':''}" data-pk="${g}:${k}" aria-pressed="${sel[g]===k}">${esc(itemName(k))}<small>${esc(IT[k].d.bands.join(' '))}${g==='r'?' · '+IT[k].d.tx_power_max_w+' W':''}</small></button>`;
 el.innerHTML=`<h2>${esc(Lp.t)}</h2><p class="note">${esc(Lp.h)}</p><div class="grp"><b>${esc(Lp.r)}</b><div class="row">${RADIOS.map(k=>bt(k,'r')).join('')}</div></div><div class="grp"><b>${esc(Lp.a)}</b><div class="row">${ofKind('ant').map(k=>bt(k,'a')).join('')}</div></div>
 <div class="row"><button type="button" class="btn go" data-pk="go"${sel.r&&sel.a?'':' disabled'}>${esc(Lp.go)}</button><button type="button" class="btn" data-pk="rnd">${esc(Lp.rnd)}</button><button type="button" class="btn" data-pk="skip">${esc(Lp.skip)}</button></div>${sel.r&&sel.a?`<p class="note">${esc(fill(Lp.now,{r:itemName(sel.r),a:itemName(sel.a)}))}</p>`:''}`}
function pickAct(a){const[g,k]=a.split(':');if(g==='r'||g==='a'){PICK={...(PICK||{}),[g]:k};return}
 if(a==='rnd'){const r=RADIOS,n=ofKind('ant'),x=r[Math.floor(Math.random()*r.length)],y=n[Math.floor(Math.random()*n.length)];PICK={r:x,a:y};return}
 if(a==='skip'){PICK=PICK||{};PICKOPEN=false;return}if(a==='go'){PICKOPEN=false;if(!PICK||!PICK.r||!PICK.a)return}}
function renderBand(L){""")
sub(J,"renderBand(L);renderShare(L);","renderBand(L);renderPick(L);renderShare(L);")
sub(T,"document.getElementById('cons').addEventListener","""document.getElementById('pickp').addEventListener('click',e=>{const b=e.target.closest('button[data-pk]');if(!b||b.disabled)return;pickAct(b.dataset.pk);render()});
document.getElementById('pickb').addEventListener('click',()=>{PICKOPEN=!PICKOPEN;render()});
document.getElementById('cons').addEventListener""")
