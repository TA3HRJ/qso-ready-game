# Tasarım notu 2: kablo çoğalınca ne nereye bağlı okunmuyor -> bağlantı listesi + seçili kabloyu öne çıkar (diğerleri soluk)
p='../qsoready/src/head.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
rep("function endG(e,x,y){","let HLC=null;// UI only: the cable picked in the connection list\nconst hlOf=D=>HLC&&S.out[HLC]?HLC:D&&D.startsWith('end:')&&END[D.slice(4)]?END[D.slice(4)].cab:null;\nfunction endG(e,x,y){")
rep(" outs.forEach(c=>{const es=CAB[c],"," const hc=hlOf(D),dimE=(e,g)=>hc&&END[e]&&END[e].cab!==hc?`<g opacity=\".22\">${g}</g>`:g;\n outs.forEach(c=>{const a0=s.length,es=CAB[c],")
rep("stroke=\"var(--dc)\" stroke-width=\"3\" fill=\"none\"/>`}});","stroke=\"var(--dc)\" stroke-width=\"3\" fill=\"none\"/>`;if(hc&&hc!==c)s=s.slice(0,a0)+'<g opacity=\".22\">'+s.slice(a0)+'</g>'});")
rep("s+=endG(e,p.x,p.y)","s+=dimE(e,endG(e,p.x,p.y))",2)
# list
rep("function renderLG(L){","""function renderCons(L){const box=document.getElementById('cons'),C=L.cons,outs=Object.keys(CAB).filter(c=>S.out[c]);box.hidden=outs.length<2||!!M().log;if(box.hidden)return;if(HLC&&!S.out[HLC])HLC=null;
 document.getElementById('t-cons').textContent=C.t;
 document.getElementById('consb').innerHTML=`<p class="note">${esc(C.hint)}</p>`+outs.map(c=>{const es=CAB[c].map(e=>{const a=S.att[e];return`${endName(e)} → ${a==='wall'?L.wall:a?sockName(a):C.free}`});return`<button class="cr${HLC===c?' on':''}" data-hl="${c}" aria-pressed="${HLC===c}"><b>${esc(itemName(c))}</b><small>${es.map(esc).join('<br>')}</small></button>`}).join('')}
function renderLG(L){""")
rep("renderPC(L,E,H);renderLG(L);","renderPC(L,E,H);renderLG(L);renderCons(L);")
rep(" lg:{t:'Log akışı',"," cons:{t:'Bağlantılar',hint:'Bir satıra dokun: o kablo öne çıkar, diğerleri solar.',free:'boşta'},\n lg:{t:'Log akışı',")
rep(" lg:{t:'Log flow',"," cons:{t:'Connections',hint:'Tap a row: that cable stands out, the others fade.',free:'free'},\n lg:{t:'Log flow',")
open(p,'w').write(s)
h='../qsoready/src/head.html';t=open(h).read()
a='<div class="fig"><svg id="scene" role="img"></svg></div>'
assert t.count(a)==1
t=t.replace(a,a+'\n  <div class="card cons" id="cons" hidden><h2 id="t-cons"></h2><div id="consb"></div></div>')
c=".lgu{"
t=t.replace(c,".cons h2{margin:0 0 4px}.cr{display:block;width:100%;text-align:left;border:2px solid var(--ink);border-radius:12px;background:transparent;color:var(--ink);padding:8px 10px;margin:6px 0 0;cursor:pointer;font:inherit}.cr b{display:block;font-size:14px}.cr small{display:block;font-size:12.5px;opacity:.85;line-height:1.35}.cr.on{background:var(--acc);color:var(--accink);border-color:var(--ink)}\n"+c,1)
open(h,'w').write(t)
tp='../qsoready/src/tail.js';u=open(tp).read()
u+="document.getElementById('cons').addEventListener('click',e=>{const b=e.target.closest('button[data-hl]');if(!b)return;HLC=HLC===b.dataset.hl?null:b.dataset.hl;render()});\n"
open(tp,'w').write(u)
