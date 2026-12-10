p='../qsoready/src/head.js';t=open(p).read();q='../qsoready/src/tail.js';u=open(q).read()
R=[]
def rep(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:70]);R.append((a,b))
rep("const R1=()=>radios()[0],R2H=()=>radios()[1];","const R1=()=>{const r=radios();return r.includes(S.act)?S.act:r[0]},R2H=()=>radios()[1];")
rep("ant:null,ant2:null,ant3:null,acc:null","ant:null,ant2:null,ant3:null,acc:null")
rep("const blank=()=>({view:'both',","const blank=()=>({act:null,view:'both',")
# sandbox opens r2
rep("items:Object.keys(IT),open:['r1','pw','ant','acc','pc','ifc','tun'],","items:Object.keys(IT),open:['r1','r2','pw','ant','acc','pc','ifc','tun'],")
# layout
rep(" {const r2=o.slots.r2;o.slots.pc={x:r2.x,y:r2.y,w:r2.w*.62,h:r2.h};o.slots.ifc={x:r2.x+r2.w*.65,y:r2.y,w:r2.w*.35,h:r2.h}}",
""" {const r2=o.slots.r2;o.slots.pc={x:r2.x,y:r2.y,w:r2.w*.62,h:r2.h};o.slots.ifc={x:r2.x+r2.w*.65,y:r2.y,w:r2.w*.35,h:r2.h};
  if(M().open.includes('r2')&&M().open.includes('pc')){o.r2top=r2;// sandbox: the computer and interface keep the top row, the second radio gets its own row below
   if(wide){const pw=o.slots.pw,rw=Math.min(250,W-pw.x-16);o.row2=Math.max(o.row2||0,142);o.slots.r2={x:pw.x,y:o.desk+150,w:rw,h:130};const tn=o.slots.tun;if(tn&&tn.y===o.desk+150){tn.x=pw.x+rw+20;tn.w=Math.min(200,W-tn.x-16)}o.tray.y=o.desk+160+o.row2}
   else{o.slots.r2={x:12,y:o.tray.y,w:W-24,h:150};o.tray.y+=162}}}""")
rep("else{const top=o.slots.r2.y+o.slots.r2.h+10,bh=150;","else{const r2t=o.r2top||o.slots.r2,top=r2t.y+r2t.h+10,bh=150;")
rep("['pw','acc','tun'].forEach(k=>{if(o.slots[k])o.slots[k].y+=o.dy});","['pw','acc','tun',...(o.r2top?['r2']:[])].forEach(k=>{if(o.slots[k])o.slots[k].y+=o.dy});")
# draw slot list
rep("SL=[...(open.includes('pc')?['r1','pc','ifc','pw','acc']:['r1','r2','pw','acc']),","SL=[...(open.includes('pc')?['r1',...(open.includes('r2')?['r2']:[]),'pc','ifc','pw','acc']:['r1','r2','pw','acc']),")
# mobile shelf under the pc row
rep(" if(o.row2)s+=`<rect x=\"170\"", " if(o.r2top&&!o.wide)s+=`<rect x=\"0\" y=\"${o.r2top.y+o.r2top.h}\" width=\"${W}\" height=\"8\" fill=\"var(--board)\"/>`;\n if(o.row2)s+=`<rect x=\"170\"")
# act: switching the active radio
rep("function act(a,hold){const E=ev(),","function act(a,hold){const a0=a.split(':');if(M().free&&(a0[0]==='tx'||a0[0]==='pwr')&&a0[1]!==R1()&&radios().includes(a0[1]))S.act=a0[1];const E=ev(),")
# band panel: active radio chips
rep("el.innerHTML=`<div class=\"row\"><b>${esc(Lb.t)}</b>","const AR=M().free&&rs.length>1?`<div class=\"row\"><b>${esc(Lb.act)}</b>${rs.map(r=>`<button type=\"button\" class=\"btn sm${r===rk?' on':''}\" data-ar=\"${r}\" aria-pressed=\"${r===rk}\">${esc(IT[r].d.model)}</button>`).join('')}</div>`:'';\n el.innerHTML=AR+`<div class=\"row\"><b>${esc(Lb.t)}</b>")
rep("band:{ls:'Dinle',","band:{act:'Etkin telsiz',ls:'Dinle',")
rep("band:{ls:'Listen',","band:{act:'Active radio',ls:'Listen',")
for a,b in R:t=t.replace(a,b,1)
a="const b=e.target.closest('button[data-bd]');if(!b)return;"
assert u.count(a)==1
u=u.replace(a,"const ar=e.target.closest('button[data-ar]');if(ar){S.act=ar.dataset.ar;S.msg=null;settle();render();return}"+a,1)
open(p,'w').write(t);open(q,'w').write(u);print('ok')
