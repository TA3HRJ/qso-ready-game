#!/usr/bin/env python3
"""patch24: 'Hepsi' view (front panels on top, rear panels right below, always both),
cables routed in a channel with lanes (no stacked overlap), colour per cable type, legend.
Every anchor must occur exactly once."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = R + '/qsoready/src/head.js'
T = R + '/qsoready/src/tail.js'
H = R + '/qsoready/src/head.html'

def sub(path, old, new, cnt=1):
    s = open(path, encoding='utf-8').read()
    n = s.count(old)
    assert n == cnt, f'{os.path.basename(path)}: anchor x{n} (want {cnt}): {old[:80]!r}'
    open(path, 'w', encoding='utf-8').write(s.replace(old, new))

# ---- state: default view is "both" ----
sub(J, "const blank=()=>({view:'front',", "const blank=()=>({view:'both',")
sub(J, "tun:{...blank().tun,...(SAVE[mid].tun||{})}}:fresh(mid);",
    "tun:{...blank().tun,...(SAVE[mid].tun||{})},view:SAVE[mid].view==='sock'?'sock':'both'}:fresh(mid);")

# ---- texts ----
sub(J, "vFront:'Ön',vSock:'Soketler',",
    "vBoth:'Hepsi',vFront:'Ön',vSock:'Soketler',vhb:'Ön yüz üstte, arka yüz hemen altında. Seçtiğin parça yerinde kalır.',ck:{coax:'Koaks',usb:'USB',audio:'Ses',lan:'LAN',dc:'DC'},chan:'Kablo kanalı',")
sub(J, "vFront:'Front',vSock:'Sockets',",
    "vBoth:'All',vFront:'Front',vSock:'Sockets',vhb:'Front panels on top, rear panels right below. What you picked stays put.',ck:{coax:'Coax',usb:'USB',audio:'Audio',lan:'LAN',dc:'DC'},chan:'Cable channel',")

# ---- helpers next to sockView ----
sub(J, "const sockView=()=>S.view==='sock'&&desk().length>0;",
    """const sockView=()=>S.view==='sock'&&desk().length>0;
const bothView=()=>S.view==='both'&&desk().length>0;
// one colour per cable type, so a bundle reads at a glance
const CLK=[['coax','#e3b505'],['usb','#3aa86b'],['audio','#9a5cd1'],['lan','#2a7fd1'],['dc','#d4232c']];
function cst(c){const cb=IT[c].d.cable,k=cb.kind;return k==='coax'?{c:'#e3b505',o:'#5b4a00',w:cb.len_m>=GAME.feedMin?6:5}:k==='usb'?{c:'#3aa86b',o:'#14532d',w:4}:k==='audio'?{c:'#9a5cd1',o:'#3b1f5c',w:4}:k==='lan'?{c:'#2a7fd1',o:'#0f3d6e',w:4}:{c:'#d4232c',o:'#16181c',w:5}}
// polyline with rounded corners
function rr(p,r){p=p.filter((z,i)=>!i||z.x!==p[i-1].x||z.y!==p[i-1].y);let d=`M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;
 for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],c=p[i+1],l1=Math.hypot(b.x-a.x,b.y-a.y),l2=Math.hypot(c.x-b.x,c.y-b.y),q=Math.min(r,l1/2,l2/2),u=(b.x-a.x)/l1,v=(b.y-a.y)/l1,w=(c.x-b.x)/l2,z=(c.y-b.y)/l2;
  d+=`L${(b.x-u*q).toFixed(1)} ${(b.y-v*q).toFixed(1)}Q${b.x.toFixed(1)} ${b.y.toFixed(1)} ${(b.x+w*q).toFixed(1)} ${(b.y+z*q).toFixed(1)}`}
 const z=p[p.length-1];return d+`L${z.x.toFixed(1)} ${z.y.toFixed(1)}`}""")

# ---- geometry: rear band + cable channel between the desk row and the lower row ----
sub(J, " o.tray.h=Math.max(1,rows)*70+16;o.H=o.tray.y+o.tray.h+12;",
    """ o.dy=0;o.rear=[];o.ch=null;
 if(S.view==='both'){const ds=desk();if(ds.length){const nO=Object.keys(CAB).filter(c=>S.out[c]).length,ch=nO?Math.min(100,30+nO*7):26;let end;
  if(wide){const top=o.desk+22,bh=168,x0=o.slots.r1.x,w=W-x0-16,wt=ds.map(k=>STYPE[k]==='radio'?2:STYPE[k]==='pc'?1.5:1),sum=wt.reduce((a,b)=>a+b,0);let x=x0;
   ds.forEach((k,i)=>{const ww=w*wt[i]/sum;o.rear.push({k,x,y:top,w:ww-8,h:bh});x+=ww});end=top+bh}
  else{const top=o.slots.r2.y+o.slots.r2.h+10,bh=150;ds.forEach((k,i)=>o.rear.push({k,x:12,y:top+i*(bh+8),w:W-24,h:bh}));end=top+ds.length*(bh+8)-8}
  o.dy=end+ch-o.slots.pw.y;o.ch={y:end+6,h:ch-12,n:nO};
  ['pw','acc','tun'].forEach(k=>{if(o.slots[k])o.slots[k].y+=o.dy});o.out.y+=o.dy;o.rest.y+=o.dy;o.tray.y+=o.dy}}
 o.tray.h=Math.max(1,rows)*70+16;o.H=o.tray.y+o.tray.h+12;""")

# ---- drawSock: can draw one device inside a given region ----
sub(J, "function drawSock(rk,o,rp){const d=IT[rk].d,reg=sockRegion(o),others=desk().filter(k=>k!==rk),",
    "function drawSock(rk,o,rp,RG){const d=IT[rk].d,reg=RG||sockRegion(o),others=RG?[]:desk().filter(k=>k!==rk),")

# ---- draw ----
sub(J, "sv=sockView(),open=M().open,rp={};let s='';", "sv=sockView(),bv=bothView(),open=M().open,rp={};let s='';")
sub(J, '<rect x="170" y="${o.desk+142}" width="${W-170}" height="10" fill="var(--board)"/>`;',
    '<rect x="170" y="${o.desk+142+(o.dy||0)}" width="${W-170}" height="10" fill="var(--board)"/>`;')
sub(J, 'y="${o.desk+142+o.row2}"', 'y="${o.desk+142+o.row2+(o.dy||0)}"')
sub(J, " const u=o.out;s+=`<text class=\"lb\" x=\"${u.x+u.w/2}\"",
    """ if(bv&&o.ch&&o.ch.n)s+=`<rect x="${o.wide?170:12}" y="${o.ch.y}" width="${W-(o.wide?186:24)}" height="${o.ch.h}" rx="6" fill="var(--board)" fill-opacity=".35"/><text class="lb" x="${W-22}" y="${o.ch.y+o.ch.h-4}" text-anchor="end" font-size="11" font-weight="700" fill="var(--mute)">${L.chan}</text>`;
 const u=o.out;s+=`<text class=\"lb\" x=\"${u.x+u.w/2}\"""")
sub(J, "else{for(const rk of radios())s+=cg(rk,drawFront(rk,o.slots[slotOf(rk)],rp));if(S.place.pc)s+=cg(S.place.pc,drawPC(S.place.pc,o.slots.pc,E,rp));if(S.place.ifc)s+=cg(S.place.ifc,drawIfc(S.place.ifc,o.slots.ifc,rp))}",
    "else{const fr=bv?{}:rp;for(const rk of radios())s+=cg(rk,drawFront(rk,o.slots[slotOf(rk)],fr));if(S.place.pc)s+=cg(S.place.pc,drawPC(S.place.pc,o.slots.pc,E,fr));if(S.place.ifc)s+=cg(S.place.ifc,drawIfc(S.place.ifc,o.slots.ifc,fr));if(bv)o.rear.forEach(g=>{s+=cg(g.k,drawSock(g.k,o,rp,{x:g.x,y:g.y,w:g.w,h:g.h}))})}")

# ---- cable bodies: replace the old block ----
s = open(J, encoding='utf-8').read()
a = s.index("outs.forEach(c=>{const a0=s.length,es=CAB[c]")
tail = "'<g opacity=\".22\">'+s.slice(a0)+'</g>'});"
b = s.index(tail, a) + len(tail)
new = r"""const at=e=>{const v=S.att[e];return!!v&&(v==='wall'||(v.split('.')[0]===pk&&!!pg)||!!rp[v])},CH=bv&&o.ch,jog=p=>o.wide&&p.x<170&&p.y<o.desk?[{x:150,y:p.y}]:[],RT=new Map();
 if(CH){const it=[];outs.forEach(c=>{const es=CAB[c];if(!es.every(at))return;const pl=es.filter(e=>!END[e].leg),lg=es.filter(e=>END[e].leg);let A,B,J=null;
   if(pl.length===1&&lg.length){A=P(pl[0]);const Ls=lg.map(P);J={x:Ls.reduce((q,z)=>q+z.x,0)/Ls.length,y:Math.min(...Ls.map(z=>z.y))-24};B=J}else{A=P(es[0]);B=P(es[es.length-1])}
   const xa=jog(A).length?150:A.x,xb=jog(B).length?150:B.x;it.push({c,A,B,J,xa,xb,lo:Math.min(xa,xb),hi:Math.max(xa,xb)})});
  it.sort((p,q)=>p.lo-q.lo||q.hi-p.hi);const lanes=[];it.forEach(r=>{let i=lanes.findIndex(x=>x+14<=r.lo);if(i<0){i=lanes.length;lanes.push(0)}lanes[i]=r.hi;r.ln=i});
  const sp=Math.max(3.5,Math.min(9,CH.h/(lanes.length+1)));it.forEach(r=>{r.y=CH.y+(r.ln+1)*sp;RT.set(r.c,r)})}
 outs.forEach(c=>{const a0=s.length,es=CAB[c],cb=IT[c].d.cable,pl=es.filter(e=>!END[e].leg),lg=es.filter(e=>END[e].leg),st=cst(c),rt=RT.get(c),
   ln=(d,x)=>`<path d="${d}" stroke="${x.o}" stroke-width="${x.w+3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${x.c}" stroke-width="${x.w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(pl.length===1&&lg.length){const a=P(pl[0]),Ls=lg.map(P),mx=Ls.reduce((q,z)=>q+z.x,0)/Ls.length,J=rt?rt.J:[a,...Ls].every(inT)?{x:(a.x+mx)/2,y:a.y-22}:{x:(a.x+mx)/2,y:Math.max(a.y,...Ls.map(z=>z.y))+30};
   s+=rt?ln(rr([a,...jog(a),{x:rt.xa,y:rt.y},{x:rt.xb,y:rt.y},J],9),st):ln(sag(a,J,30),st);
   lg.forEach((e,i)=>{const z=Ls[i],pc=END[e].leg.pol==='+'?{c:'#d4232c',o:'#16181c',w:4}:{c:'#3b4049',o:'#000',w:4};
    s+=rt?ln(rr([J,{x:z.x,y:J.y},z],7),pc):ln(sag(J,z,20),pc);
    if(cb.fuse_a){const f=rt?{x:z.x,y:(J.y+z.y)/2}:{x:(J.x*2+z.x)/3,y:(J.y*2+z.y)/3+10};s+=`<rect x="${f.x-8}" y="${f.y-5}" width="16" height="10" rx="3" fill="#2a2e35" stroke="#ffffff55"/>`}})}
  else{const a=P(es[0]),b=P(es[es.length-1]);s+=rt?ln(rr([a,...jog(a),{x:rt.xa,y:rt.y},{x:rt.xb,y:rt.y},...jog(b).reverse(),b],9),st):ln(sag(a,b,40),st)}
  if(hc&&hc!==c)s=s.slice(0,a0)+'<g opacity=".22">'+s.slice(a0)+'</g>'});"""
s = s[:a] + new + s[b:]
open(J, 'w', encoding='utf-8').write(s)

# ---- page: view buttons, hint + colour key, no nudge in "Hepsi" ----
sub(J, "nud=!!H.view&&S.view!==H.view&&rs.length>0", "nud=!!H.view&&S.view!=='both'&&S.view!==H.view&&rs.length>0")
sub(J, "[['front',L.vFront],['sock',L.vSock]].map(", "[['both',L.vBoth],['front',L.vFront],['sock',L.vSock]].map(")
sub(J, "document.getElementById('vhint').textContent=S.view==='sock'?L.vhs:'';",
    "document.getElementById('vhint').innerHTML=(S.view==='sock'?esc(L.vhs):S.view==='both'?esc(L.vhb):'')+(Object.keys(CAB).some(c=>S.out[c])?' <span class=\"cl\">'+CLK.map(([k,c])=>`<i style=\"background:${c}\"></i>${esc(L.ck[k])}`).join('')+'</span>':'');")
sub(J, "if(rk&&!feed){S.view='sock';S.focus=rk}", "if(rk&&!feed){if(S.view!=='both')S.view='sock';S.focus=rk}")
sub(T, "if(S.view==='front')for(const rk of desk())", "if(S.view!=='sock')for(const rk of desk())")
sub(H, ".seg.sm button{min-height:40px;padding:6px 10px;font-size:14px}",
    ".seg.sm button{min-height:40px;padding:6px 10px;font-size:14px}\n.cl{display:inline-flex;flex-wrap:wrap;align-items:center;gap:2px 0;font-weight:700;color:var(--ink)}.cl i{display:inline-block;width:18px;height:6px;border-radius:3px;margin:0 5px 0 12px;box-shadow:0 0 0 1.5px #0004}")
print('patch24 ok')
