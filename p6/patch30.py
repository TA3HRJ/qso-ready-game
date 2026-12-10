p='../qsoready/src/head.js';t=open(p).read()
R=[]
def rep(a,b):
    assert t.count(a)==1,(t.count(a),a[:80]);R.append((a,b))
rep("if(i.kind==='power')return fill(L.itemPsu,","if(i.kind==='power'&&!d.ports.some(p=>p.conn==='dc-pp'))return fill(L.itemPsuR,{v:nf(d.output.v_nom),a:d.output.a_cont,p:d.output.a_peak,lo:d.output.v_adj?d.output.v_adj[0]:'',hi:d.output.v_adj?d.output.v_adj[1]:''});\n if(i.kind==='power')return fill(L.itemPsu,")
rep("if(i.kind==='acc'&&d.type==='multiplexer')return d.ports","if(i.kind==='acc'&&d.type==='coax_switch')return fill(L.itemSw,{lo:nf(d.rf.range_mhz[0][0]),hi:nf(d.rf.range_mhz[0][1]),w:d.rf.max_w});\n if(i.kind==='acc'&&d.type==='multiplexer')return d.ports")
rep(" itemPsu:'{v} V · {a} A sürekli,"," itemPsuR:'{v} V (düğmeyle {lo}–{hi} V) · {a} A en çok, {p} A tepe. Şalter, analog gösterge; {a} A\\'lik + − vidalı terminal ARKADA.',itemSw:'{lo}–{hi} MHz · iki konumlu anahtar, üç SO-239: antenne ortak soket, telsizler 1 ve 2. En çok {w} W (tek satıcı).',itemPsu:'{v} V · {a} A sürekli,")
rep(" itemPsu:'{v} V · {a} A continuous,"," itemPsuR:'{v} V (knob sets {lo}–{hi} V) · {a} A max, {p} A peak. Switch, analog meter; the {a} A + − screw terminals are on the REAR.',itemSw:'{lo}–{hi} MHz · two-position switch, three SO-239: the antenna goes on the common socket, the radios on 1 and 2. Up to {w} W (one seller).',itemPsu:'{v} V · {a} A continuous,")
for a,b in R:t=t.replace(a,b,1)
open(p,'w').write(t);print('ok')
