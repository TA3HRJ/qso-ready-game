P='./qsoready/src/head.js'
s=open(P).read()
def R(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:80]); s=s.replace(a,b)

# socket and plug glyphs
R("'dc-term':12,'dc-pp':11};","'dc-term':12,'dc-pp':11,'usb-a':9,'usb-c':7};")
R(" if(c==='usb-b')return",
  " if(c==='usb-a')return`<rect x=\"${X(-9)}\" y=\"${Y(-4.5)}\" width=\"${r(18)}\" height=\"${r(9)}\" rx=\"1\" fill=\"#0b0c0f\" ${ol}/><rect x=\"${X(-7)}\" y=\"${Y(-1.5)}\" width=\"${r(14)}\" height=\"${r(3)}\" fill=\"#1f6fd1\"/>`;\n if(c==='usb-c')return`<rect x=\"${X(-7)}\" y=\"${Y(-3.5)}\" width=\"${r(14)}\" height=\"${r(7)}\" rx=\"${r(3.5)}\" fill=\"#0b0c0f\" ${ol}/>`;\n if(c==='usb-b')return")
R(" else if(c==='bnc-m')g=",
  " else if(c==='usb-a-m')g=`<rect x=\"-12\" y=\"-8\" width=\"24\" height=\"16\" rx=\"3\" fill=\"#2a2e35\" stroke=\"#9aa1ab\" stroke-width=\"1.5\"/><rect x=\"-8\" y=\"-3\" width=\"16\" height=\"6\" rx=\"1\" fill=\"#c9ced6\"/>`;\n else if(c==='usb-b-m')g=`<path d=\"M-9 10V-4L-5 -9H5L9 -4V10Z\" fill=\"#2a2e35\" stroke=\"#9aa1ab\" stroke-width=\"1.5\"/><rect x=\"-4\" y=\"-3\" width=\"8\" height=\"8\" fill=\"#c9ced6\"/>`;\n else if(c==='usb-c-m')g=`<rect x=\"-11\" y=\"-7\" width=\"22\" height=\"14\" rx=\"7\" fill=\"#2a2e35\" stroke=\"#9aa1ab\" stroke-width=\"1.5\"/><rect x=\"-6\" y=\"-2\" width=\"12\" height=\"4\" rx=\"2\" fill=\"#c9ced6\"/>`;\n else if(c==='usb-micro-m')g=`<path d=\"M-11 -6h22l-4 12h-14z\" fill=\"#2a2e35\" stroke=\"#9aa1ab\" stroke-width=\"1.5\"/><rect x=\"-6\" y=\"-2\" width=\"12\" height=\"3\" fill=\"#c9ced6\"/>`;\n else if(c==='jack35-m')g=`<rect x=\"-13\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#16181c\" stroke=\"#9aa1ab\" stroke-width=\"1.5\"/><rect x=\"3\" y=\"-2.5\" width=\"11\" height=\"5\" rx=\"2.5\" fill=\"#c9ced6\"/><path d=\"M7 -2.5v5M10 -2.5v5\" stroke=\"#5b616b\"/>`;\n else if(c==='mdin6-m')g=`<circle r=\"11\" fill=\"#16181c\" stroke=\"#9aa1ab\" stroke-width=\"1.5\"/>${[0,1,2,3,4,5].map(i=>{const a=(150-60*i+90)*Math.PI/180;return`<circle cx=\"${(5*Math.cos(a)).toFixed(1)}\" cy=\"${(5*Math.sin(a)).toFixed(1)}\" r=\"1.2\" fill=\"#d4a017\"/>`}).join('')}`;\n else if(c==='bnc-m')g=")

# sockets view: the other bench devices become focus buttons
R("function drawSock(rk,o,rp){const d=IT[rk].d,reg=sockRegion(o),others=radios().filter(k=>k!==rk),",
  "function drawSock(rk,o,rp){const d=IT[rk].d,reg=sockRegion(o),others=desk().filter(k=>k!==rk),")
R(" others.forEach((k,i)=>{const b=o.wide?{x:reg.x+reg.w-92,y:reg.y+4+i*44,w:90,h:36}:{x:reg.x+reg.w-92-i*98,y:reg.y+4,w:90,h:36};s+=`<g data-act=\"focus:${k}\" tabindex=\"0\" role=\"button\" aria-label=\"${esc(rName(k))}\"><rect x=\"${b.x}\" y=\"${b.y}\" width=\"${b.w}\" height=\"${b.h}\" rx=\"10\" fill=\"var(--d-body)\" stroke=\"var(--ink)\" stroke-width=\"2\"/><text x=\"${b.x+10}\" y=\"${b.y+23}\" font-size=\"13\" font-weight=\"800\" fill=\"#fff\">${esc(rName(k))} ▸</text></g>`;",
  " let xr=reg.x+reg.w-2;others.forEach((k,i)=>{const bw=Math.min(o.wide?124:150,Math.max(90,lw(dName(k))+30)),b=o.wide?{x:reg.x+reg.w-bw-2,y:reg.y+4+i*44,w:bw,h:36}:{x:xr-bw,y:reg.y+4,w:bw,h:36};xr-=bw+8;s+=`<g data-act=\"focus:${k}\" tabindex=\"0\" role=\"button\" aria-label=\"${esc(dName(k))}\"><rect x=\"${b.x}\" y=\"${b.y}\" width=\"${b.w}\" height=\"${b.h}\" rx=\"10\" fill=\"var(--d-body)\" stroke=\"var(--ink)\" stroke-width=\"2\"/><text x=\"${b.x+10}\" y=\"${b.y+23}\" font-size=\"13\" font-weight=\"800\" fill=\"#fff\">${esc(dName(k))} ▸</text></g>`;")
R("ps.forEach((p,j)=>{const fe=p.f==='left'?p.x+p.w-5:p.f==='right'?p.x:null,fins=p.f==='rear'&&d.look.layout.rear_fins;",
  "ps.forEach((p,j)=>{const fe=p.f==='left'?p.x+p.w-5:p.f==='right'?p.x:null,fins=p.f==='rear'&&(d.look.layout||{}).rear_fins;")
R("const cp=p.cap||{x:p.x,y:p.y-8};s+=`<text class=\"lb\" x=\"${cp.x}\" y=\"${cp.y}\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">${j?'':esc(d.model)+' · '}${fname(p.f)}</text>`});",
  "const cp=p.cap||{x:p.x,y:p.y-8};s+=`<text class=\"lb\" x=\"${cp.x}\" y=\"${cp.y}\" font-size=\"13\" font-weight=\"700\" fill=\"var(--ink)\">${j?'':esc(dName(rk))+' · '}${fname(p.f)}</text>`});")

# meter: no audio, no power
R("W=ok&&rf.thru?IT[rf.rk].d.tx_power_max_w:0,sw=ok&&rf.thru?GAME.swr[IT[rf.ak].d.id]:null;",
  "W=ok&&rf.thru&&!(E.pc&&!E.pc.txAud)?IT[rf.rk].d.tx_power_max_w:0,sw=W?GAME.swr[IT[rf.ak].d.id]:null;")

# laptop and interface, front view
R("// antenna outside the window:",
r"""// mission 4: the laptop with WSJT-X on its screen, and the Digirig; their sockets are in the Sockets view
function wfall(P,w,h,sm){const pc=S.pc,on=!!P&&!!pc.ain&&P.has(pc.ain),rx=!!P&&P.rx;let s=`<rect width="${w}" height="${h}" fill="${on?'#0a1a4a':'#05070d'}"/>`,sd=7;
 if(on){const n=sm?8:24,m=sm?5:10;for(let j=0;j<m;j++)for(let i=0;i<n;i++){sd=sd*16807%2147483647;const v=sd/2147483647;if(v>.6)s+=`<rect x="${(i*w/n).toFixed(1)}" y="${(j*h/m).toFixed(1)}" width="${(w/n+.3).toFixed(1)}" height="${(h/m+.3).toFixed(1)}" fill="#12307a" opacity="${(v-.5).toFixed(2)}"/>`}
  if(rx)[[.12,.1],[.22,.45],[.31,0],[.44,.3],[.52,.62],[.63,.15],[.71,.5],[.83,.05],[.9,.4]].forEach(([x,y],i)=>{s+=`<rect x="${(x*w).toFixed(1)}" y="${(y*h).toFixed(1)}" width="${Math.max(2,w*.018).toFixed(1)}" height="${(h*.42).toFixed(1)}" fill="${i%3?'#ffd23a':'#ff6a3a'}"/>`})}
 if(pc.tune)s+=`<rect x="${(w*.5).toFixed(1)}" y="0" width="${Math.max(2,w*.01).toFixed(1)}" height="${h}" fill="#ff3b3b"/>`;return s}
function drawPC(pk,r,E,rp){const d=IT[pk].d,w=Math.min(r.w-40,(r.h-28)*1.5),h=w/1.5,x=r.x+(r.w-w)/2-8,y=r.y+r.h-h-4,sh=h*.8;let s='';
 s+=`<text class="lb" x="${r.x+4}" y="${r.y+14}" font-size="13" font-weight="700" fill="var(--ink)">${esc(itemName(pk))}</text>`;
 s+=`<g data-drag="dev:${pk}" tabindex="0" role="button" aria-label="${esc(itemName(pk))}"><rect x="${x+w*.06}" y="${y}" width="${w*.88}" height="${sh}" rx="5" fill="var(--d-body)" stroke="var(--d-ol)" stroke-width="1.5"/>`;
 const sx=x+w*.06+4,sy=y+4,sw=w*.88-8,shh=sh-8;
 s+=`<svg x="${sx}" y="${sy}" width="${sw}" height="${shh}" viewBox="0 0 ${sw.toFixed(1)} ${shh.toFixed(1)}"><rect width="${sw}" height="${shh}" fill="#e9ecf0"/><rect width="${sw}" height="11" fill="#c9ced6"/><text x="3" y="8.5" font-size="8" font-weight="700" fill="#16181c">WSJT-X</text>${S.pc.tune?`<rect x="${sw-24}" y="1.5" width="22" height="8" rx="2" fill="#d4232c"/>`:''}<g transform="translate(2 13)">${wfall(E.pc,sw-4,shh-15,true)}</g></svg>`;
 s+=`<path d="M${x} ${y+h}L${x+w*.06} ${y+sh}H${x+w*.94}L${x+w} ${y+h}Z" fill="var(--case)" stroke="var(--d-ol)" stroke-width="1.5"/></g>`;
 d.ports.forEach((p,j)=>rp[pk+'.'+p.id]={x:x+w+8,y:y+sh-10+j*14});return s}
function drawIfc(dk,r,rp){const d=IT[dk].d,[W0,H0]=d.look.dims_mm,bw=Math.min(r.w-56,64),bh=bw*H0/W0,x=r.x+(r.w-bw)/2,y=r.y+r.h-bh-24;let s='';
 s+=`<text class="lb" x="${r.x+r.w/2}" y="${r.y+14}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${esc(d.brand)}</text>`;
 s+=`<g data-drag="dev:${dk}" tabindex="0" role="button" aria-label="${esc(itemName(dk))}"><rect x="${x+2}" y="${y+3}" width="${bw}" height="${bh}" rx="6" fill="var(--d-sh)"/><rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="#16181c" stroke="var(--d-ol)" stroke-width="1.5"/><circle cx="${x+bw*.2}" cy="${y+bh*.3}" r="2.5" fill="${S.place.pc&&ev().pc&&ev().pc.seen.includes(dk)?'#3ad15a':'#3b4049'}"/></g>`;
 d.ports.filter(p=>p.pos).forEach(p=>rp[dk+'.'+p.id]={x:p.face==='left'?x-10:x+bw+10,y:y+p.pos[0]*bh});return s}
// antenna outside the window:""")

# draw(): slots, devices, lamps, cables
R(" const q=o.qso,rs=radios(),lit=[rs.length>0&&rs.every(k=>S.on[k]),E.rf.ok&&!E.rf.rev&&!!E.rf.rk&&!!S.on[E.rf.rk],false];",
  " const q=o.qso,rs=radios(),lit=[rs.length>0&&rs.every(k=>S.on[k]),E.rf.ok&&!E.rf.rev&&!!E.rf.rk&&!!S.on[E.rf.rk],!!E.pc&&E.pc.cat&&E.pc.rx];")
R(" const hideR=k=>sv&&STYPE[k]==='radio';",
  " const hideR=k=>sv&&['radio','pc','ifc'].includes(STYPE[k]),SL=open.includes('pc')?['r1','pc','ifc','pw','acc']:['r1','r2','pw','acc'];")
R(" for(const k of['r1','r2','pw','acc']){if(hideR(k))continue;",
  " for(const k of SL){if(hideR(k))continue;")
R(" if(sv)s+=drawSock(focusR(),o,rp);else for(const rk of radios())s+=drawFront(rk,o.slots[slotOf(rk)],rp);",
  " if(sv)s+=drawSock(focusR(),o,rp);else{for(const rk of radios())s+=drawFront(rk,o.slots[slotOf(rk)],rp);if(S.place.pc)s+=drawPC(S.place.pc,o.slots.pc,E,rp);if(S.place.ifc)s+=drawIfc(S.place.ifc,o.slots.ifc,rp)}")
R("   else s+=`<path d=\"${sag(a,b,40)}\" stroke=\"var(--dcb)\" stroke-width=\"6\" fill=\"none\"/>",
  "   else if(cb.kind==='usb'||cb.kind==='audio')s+=`<path d=\"${sag(a,b,40)}\" stroke=\"${cb.kind==='usb'?'#6b7280':'#30343b'}\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/>`;\n   else s+=`<path d=\"${sag(a,b,40)}\" stroke=\"var(--dcb)\" stroke-width=\"6\" fill=\"none\"/>")
open(P,'w').write(s);print('ok')
