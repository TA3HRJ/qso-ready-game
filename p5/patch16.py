# Tasarım 3 / seçenek 3: otomatik adım ışığı. Mevcut ipucu verisi (HN) ilgili cihazları belirler, ilgisizler soluk çizilir; kontrol eklenmez.
p='../qsoready/src/head.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
rep("let HN={};","""let HN={};
// step light: the devices the current hint is about stay bright, the rest calm down (still fully usable). No hint -> nothing dims.
function litDevs(){const h=HN||{},set=new Set();if(S.view==='sock')return set;
 (h.socks||[]).forEach(id=>set.add(String(id).split('.')[0]));
 if(h.act){const[,r]=h.act.split(':');if(h.act==='psuSw')set.add(S.place.pw);else if(r)set.add(r)}
 if(h.cord||h.back)set.add(h.back||S.place.pw);
 if(h.pc&&S.place.pc)set.add(S.place.pc);
 set.delete(null);set.delete(undefined);return set}""")
rep(" HN=hintNow(E);G={socks:[],slots:{},tray:o.tray,o};"," HN=hintNow(E);G={socks:[],slots:{},tray:o.tray,o};const LS=litDevs(),cg=(k,str)=>LS.size&&k&&!LS.has(k)?`<g class=\"calm\">${str}</g>`:str;")
rep(" if(S.place.ant)s+=drawAnt(S.place.ant,o,rp);"," if(S.place.ant)s+=cg(S.place.ant,drawAnt(S.place.ant,o,rp));")
rep("for(const rk of radios())s+=drawFront(rk,o.slots[slotOf(rk)],rp);if(S.place.pc)s+=drawPC(S.place.pc,o.slots.pc,E,rp);if(S.place.ifc)s+=drawIfc(S.place.ifc,o.slots.ifc,rp)}",
    "for(const rk of radios())s+=cg(rk,drawFront(rk,o.slots[slotOf(rk)],rp));if(S.place.pc)s+=cg(S.place.pc,drawPC(S.place.pc,o.slots.pc,E,rp));if(S.place.ifc)s+=cg(S.place.ifc,drawIfc(S.place.ifc,o.slots.ifc,rp))}")
rep(" s+=mtr;// the meter sits on top"," s+=cg(S.place.acc,mtr);// the meter sits on top")
# PSU block
rep("  s+=`<text class=\"lb\" x=\"${r.x+4}\" y=\"${r.y+14}\"","  const c0=s.length;s+=`<text class=\"lb\" x=\"${r.x+4}\" y=\"${r.y+14}\"")
rep("fill=\"#fff\" pointer-events=\"none\">${p.pol==='+'?'+':'−'}</text>`})}","fill=\"#fff\" pointer-events=\"none\">${p.pol==='+'?'+':'−'}</text>`});if(LS.size&&!LS.has(pk))s=s.slice(0,c0)+'<g class=\"calm\">'+s.slice(c0)+'</g>'}")
open(p,'w').write(s)
h='../qsoready/src/head.html';t=open(h).read()
c=".lgu{"
t=t.replace(c,".calm{opacity:.42;transition:opacity .25s}\n"+c,1)
open(h,'w').write(t)
