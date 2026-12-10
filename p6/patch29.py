import re
p='../qsoready/src/head.js';t=open(p).read()
R=[]
def rep(a,b):
    assert t.count(a)==1,(t.count(a),a[:80]);R.append((a,b))
rep("REC={psu10:'generic-psu-13v8-10a',psu25:'generic-psu-13v8-25a',","REC={psu10:'generic-psu-13v8-10a',psu25:'generic-psu-13v8-25a',gzv:'diamond-gzv4000',cx:'diamond-cx-210a',")
rep("const KIND={","const KIND={coax_switch:'acc',")
rep("const DCI=['psu10','psu25',","const DCI=['psu10','psu25','gzv',")
# desk(): a supply with rear terminals gets its own rear panel
rep("const desk=()=>[...radios(),...['pc','ifc'].map(k=>S.place[k]).filter(Boolean)];","const desk=()=>[...radios(),...['pc','ifc'].map(k=>S.place[k]).filter(Boolean),...(S.place.pw&&IT[S.place.pw].d.ports.some(q=>q.face==='rear'&&q.pos&&q.sig==='dc')?[S.place.pw]:[])];\nconst deskDev=()=>desk().filter(k=>IT[k].kind!=='power');")
# radio hit-test must ignore the supply
tail="if(S.view!=='sock')for(const rk of desk())"
tq='../qsoready/src/tail.js';u=open(tq).read()
assert u.count(tail)==1
u=u.replace(tail,"if(S.view!=='sock')for(const rk of desk().filter(k=>IT[k].kind!=='power'))")
# P() and at(): a rear port has no front geometry
rep("if(d===pk&&pg)z=pg[p];else if(rp[v])z=rp[v];","z=(d===pk&&pg&&pg[p])||rp[v]||null;")
rep("(v.split('.')[0]===pk&&!!pg)||!!rp[v])}","(v.split('.')[0]===pk&&!!pg&&!!pg[v.split('.')[1]])||!!rp[v])}")
# analog meter
old="const dd=pg.d,fs=Math.min(20,dd.h*.4);s+='<g pointer-events=\"none\">';s+=`<rect x=\"${dd.x}\" y=\"${dd.y}\" width=\"${dd.w}\" height=\"${dd.h}\" rx=\"6\" fill=\"${on?(S.trip?'#3a0b0e':'var(--d-lcd)'):'#0b0d12'}\"/>`+(on?"
assert t.count(old)==1
new="const dd=pg.d,fs=Math.min(20,dd.h*.4),an=(P.look.layout.display||{}).kind==='analog';s+='<g pointer-events=\"none\">';if(an){const cx=dd.x+dd.w/2,cy=dd.y+dd.h*.95,rr=Math.min(dd.w*.42,dd.h*.85),fr=on&&!S.trip?Math.min(1,A/P.output.a_cont):0,ag=(-60+120*fr)*Math.PI/180;s+=`<rect x=\"${dd.x}\" y=\"${dd.y}\" width=\"${dd.w}\" height=\"${dd.h}\" rx=\"5\" fill=\"#efe6c8\" stroke=\"#1d2025\" stroke-width=\"1.5\"/><path d=\"M${(cx-rr*.87).toFixed(1)} ${(cy-rr*.5).toFixed(1)}A${rr.toFixed(1)} ${rr.toFixed(1)} 0 0 1 ${(cx+rr*.87).toFixed(1)} ${(cy-rr*.5).toFixed(1)}\" fill=\"none\" stroke=\"#5b4a2a\" stroke-width=\"1.5\"/><path d=\"M${cx} ${cy}L${(cx+rr*.9*Math.sin(ag)).toFixed(1)} ${(cy-rr*.9*Math.cos(ag)).toFixed(1)}\" stroke=\"${S.trip?'#d4232c':'#1d2025'}\" stroke-width=\"2\" stroke-linecap=\"round\"/><text x=\"${dd.x+dd.w-5}\" y=\"${dd.y+dd.h*.3}\" text-anchor=\"end\" font-size=\"${(fs*.55).toFixed(1)}\" font-weight=\"800\" fill=\"#3a3220\">A</text>`}else s+=`<rect x=\"${dd.x}\" y=\"${dd.y}\" width=\"${dd.w}\" height=\"${dd.h}\" rx=\"6\" fill=\"${on?(S.trip?'#3a0b0e':'var(--d-lcd)'):'#0b0d12'}\"/>`+(!an&&on?"
rep(old,new)
for a,b in R:t=t.replace(a,b,1)
open(p,'w').write(t);open(tq,'w').write(u)
b=open('../qsoready/build.py').read()
assert "'generic-vertical-70cm'" in b
b=b.replace("'generic-vertical-70cm'","'generic-vertical-70cm', 'diamond-gzv4000', 'diamond-cx-210a'",1)
open('../qsoready/build.py','w').write(b)
print('ok')
