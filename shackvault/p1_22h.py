"""ShackVault 2.2 -> game-ready dual-band mobile radios (FTM-300DR, IC-2730A, AT-778UV) with supplied DC cables, a generic auto ATU,
tuner game fields, and an end-fed wire antenna that needs a tuner. Run in shackvault/: python3 p1_22h.py"""
import json, copy
rec=json.load(open('out/ShackVault.json')); D={r['id']:r for r in rec}
APPROX='Position approximate: drawn from the product shape, not measured from a manual figure.'
def port(i,l,conn,sig,face,pos,src,v=False,**k):
    p=dict(id=i,label=l,conn=conn,sig=sig,face=face,pos=pos,verified=v,src=src,**k)
    if not v: p['verify']=APPROX
    return p
def mobile(rid,short,tx,rx,w,dims,fuse):
    r=D[rid]; S=f'{short} specifications and manual as listed by dealers (ANT: SO-239, 2 m / 70 cm)'
    r['ports']=[port('ant','ANT','uhf-f','rf','rear',[0.2,0.5],S,bands=['2m','70cm']),
                port('dc','DC 13.8V','dc-2pin','dc','rear',[0.86,0.5],f'{short} specifications; connector type from the supplied cable, not confirmed')]
    r['controls']=[{'id':'power','label':'PWR','kind':'hold','action':'power','face':'front','pos':[0.07,0.22],'note':'Push to switch on; hold 1 second to switch off.','verified':False,'src':f'{short} manual (assumed to follow the usual mobile-radio habit)','verify':'On/off behaviour and key position assumed.'}]
    r['power_in']={'v_nom':13.8,'v_min':11.73,'v_max':15.87,'tol_text':'13.8 V DC ±15%','tx_a_max':tx,'rx_a':rx,'psu_min_a':tx,'verified':False,'src':f'{short}: 13.8 V DC; current figures are approximate values for a {w} W VHF/UHF mobile','verify':'Transmit and receive current are approximate; confirm in the radio manual.'}
    r['look']={'dims_mm':dims,'weight_g':1200,'verified':False,'src':f'{short} (size approximate)','verify':'Dimensions approximate; recheck.',
      'layout':{'template':'mobile-detach','color':'black','display':{'kind':'lcd-mono','rect':[0.3,0.18,0.42,0.5]},'knobs':[{'role':'main','pos':[0.84,0.5],'d':0.7},{'role':'af-rf','pos':[0.1,0.55],'d':0.4}],'verified':False,'src':'approximate, drawn from the manufacturer product image','keyrows':[{'y':0.84,'x0':0.28,'x1':0.7,'n':6}]},
      'port_layout':{'verified':False,'src':'approximate','verify':'Positions not measured.'}}
    return fuse
def dc(i,model,fuse,src):
    return {'id':i,'brand':'Generic','model':model,'type':'cable','category':'CBL-DC','segment':'amateur','status':'active','cable':{'kind':'dc','ends':['dc-2pin-m','dc-lead','dc-lead'],'legs':[{'end':1,'pol':'+','color':'red'},{'end':2,'pol':'-','color':'black'}],'len_m':1.5,'fuse_a':fuse,'verified':False,'src':src,'verify':'Connector shape, length and fuse rating not confirmed (assumed).'}}
for rid,sh,tx,rx,w,dims,fuse,cid in [('yaesu-ftm-300dr','FTM-300DR',12,1.0,50,[140,40,150],15,'yaesu-ftm-300dr-dc'),
                                      ('icom-ic-2730a','IC-2730A',12,1.1,50,[140,40,160],15,'icom-ic-2730a-dc'),
                                      ('anytone-at-778uv','AT-778UV',8,0.8,25,[130,40,150],10,'anytone-at-778uv-dc')]:
    mobile(rid,sh,tx,rx,w,dims,fuse)
    rec.append(dc(cid,f'DC power cable (supplied with {sh})',fuse,f'{sh} package (DC power cable with fuses)'))
# ---- tuners ----
t=D['icom-ah-705']; t['rf']['match_swr_max']=10; t['rf']['match_verify']='The game accepts SWR up to 10:1 on a long wire; the real limit depends on the wire and the band (not in the sources used).'
atu={'id':'generic-atu-auto','brand':'Generic','model':'Auto ATU (external, 100 W)','type':'tuner','category':'TUN-AUTO-EXT','segment':'amateur','status':'active','bands':['HF','6m'],
 'ports':[port('trx','TRX','uhf-f','rf','rear',[0.15,0.5],'Game type record: a typical external automatic antenna tuner, not a specific brand',bands=['HF','6m']),
          port('ant','ANT','uhf-f','rf','rear',[0.85,0.5],'Game type record: a typical external automatic antenna tuner, not a specific brand',bands=['HF','6m'])],
 'rf':{'bands':['HF','6m'],'range_mhz':[[1.8,54]],'max_w':100,'tune_w':[5,100],'impedance_ohm':50,'match_swr_max':6,'verified':False,'src':'Game type record: a typical external automatic antenna tuner (matches about 6:1 or better), not a specific brand','verify':'Matching range is a typical value, not from one data sheet.'},
 'look':{'dims_mm':[200,60,180],'verified':False,'src':'Game type record','layout':{'template':'tuner-box','color':'black','verified':False,'src':'approximate'},'port_layout':{'verified':False,'src':'approximate'}}}
rec.append(atu)
# ---- antenna that needs a tuner ----
w=copy.deepcopy(D['hustler-6btv']); w.update(id='generic-endfed-wire',brand='Generic',model='End-fed wire 20 m (9:1 unun)')
w['rf'].update(range_mhz=[[3.5,4.0],[7.0,7.3],[10.1,10.15],[14.0,14.35],[21.0,21.45],[28.0,29.7]],max_w=200,needs_tuner=True,
  notes='Random-length end-fed wire with a 9:1 unun and an SO-239 feed. It is a poor match on every band without an antenna tuner.',
  src='Game type record: a typical end-fed long wire, not a specific brand',verify='SWR values in the game (about 5.5:1 untuned) are illustrative.')
w['look']={'height_m':10,'verified':False,'src':'Game type record','layout':{'template':'antenna-vertical','color':'green','verified':False,'src':'approximate'}}
for k in ('links','src_urls'): w.pop(k,None)
rec.append(w)
json.dump(rec,open('out/ShackVault.json','w'),ensure_ascii=False,indent=2)
open('out/CHANGELOG-2.2.md','a').write('''
## 2.2 Dual-band mobil telsizler, tuner ve tuner isteyen anten (kullanıcı isteğiyle)

- **Oyuna hazır 3 dual-band mobil**: Yaesu FTM-300DR, Icom IC-2730A, AnyTone AT-778UV (ANT SO-239, DC soketi, PWR tuşu, `power_in`). Akım değerleri (TX 12/12/8 A, RX 1,0/1,1/0,8 A), yerleşim, boyut ve kablo sigortaları **yaklaşık**, `verified:false`; kılavuzdan doğrulanacak.
- **Üç ürünle gelen DC kablo** (oyun tipi, doğrulanacak).
- **Tuner**: `icom-ah-705` kaydına oyun alanı `rf.match_swr_max` (10:1, varsayım); yeni `generic-atu-auto` (genel harici otomatik tuner, 100 W, 6:1 civarı eşleştirme; marka değil).
- **Antenne tuner gerektiren**: `generic-endfed-wire` (20 m end-fed tel, 9:1 unun, SO-239 besleme; `rf.needs_tuner`). Tuner'sız her bantta kötü eşleşir (oyunda ≈5,5:1, gösterim değeri).
''')
print(len(rec))
