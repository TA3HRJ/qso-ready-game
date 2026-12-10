"""ShackVault 2.2 -> game-ready data for Icom IC-7300, Kenwood TM-V71A (+ supplied DC cables), Comet GP-9 and Hustler 6BTV ranges.
Run in shackvault/: python3 p1_22f.py"""
import json
rec=json.load(open('out/ShackVault.json')); D={r['id']:r for r in rec}
APPROX='Position approximate: drawn from the product shape, not measured from a manual figure.'
def port(i,l,conn,sig,face,pos,src,v=False,**k):
    p=dict(id=i,label=l,conn=conn,sig=sig,face=face,pos=pos,verified=v,src=src,**k)
    if not v: p['verify']=APPROX
    return p
# ---- Icom IC-7300 ----
r=D['icom-ic-7300']; S7='Icom IC-7300 Basic Manual (panel description, installation) and Icom America specifications'
r['ports']=[port('ant','ANT','uhf-f','rf','rear',[0.14,0.36],S7+' (ANT: SO-239, HF and 50 MHz)'),
 port('usb','USB','usb-b','usb','rear',[0.52,0.36],S7),
 port('gnd','GND','gnd-post','dc','rear',[0.08,0.78],S7),
 port('dc','DC 13.8V','dc-2pin','dc','rear',[0.88,0.7],S7+'; connector type from the supplied cable, not confirmed')]
r['controls']=[{'id':'power','label':'POWER','kind':'hold','action':'power','face':'front','pos':[0.06,0.1],'note':'Push to switch on; hold for 2 seconds to switch off (manual shows "POWER OFF...").','verified':False,'src':'Icom IC-7300 Basic Manual (turning power ON/OFF; a manual copy says hold 2 s)','verify':'Hold time from one manual copy; key position approximate (top left drawn).'}]
r['power_in']={'v_nom':13.8,'v_min':11.73,'v_max':15.87,'tol_text':'13.8 V DC ±15%','tx_a_max':21,'rx_a':0.9,'psu_min_a':21,'verified':True,'src':'Icom America IC-7300 specifications (21 A at 100 W transmit; 0.9 A standby, 1.25 A max audio) and IC-7300 manual (non-Icom supply: 13.8 V, at least 21 A; Icom suggests PS-126, 25 A)','notes':'Standby 0.9 A typical; 21 A at 100 W SSB.'}
r['look']={'dims_mm':[240,94,238],'weight_g':4200,'verified':False,'src':'Icom IC-7300 specifications as listed by dealers','verify':'Dimensions and weight from memory of the spec sheet; recheck.',
 'layout':{'template':'base-wide','color':'black','display':{'kind':'tft-touch','size_in':4.3,'rect':[0.3,0.1,0.4,0.6]},'knobs':[{'role':'main','pos':[0.84,0.6],'d':0.5},{'role':'af-rf','pos':[0.12,0.45],'d':0.22}],'verified':False,'src':'approximate, drawn from the manufacturer product image','keyrows':[{'y':0.9,'x0':0.26,'x1':0.74,'n':8}]},
 'port_layout':{'verified':False,'src':'approximate','verify':'Rear panel positions are not measured from the manual figure.'}}
# ---- Kenwood TM-V71A ----
r=D['kenwood-tm-v71a']; SK='Kenwood TM-V71A specifications (kenwood.com spec page) and TM-V71A Operation Manual'
r['ports']=[port('ant','ANT','uhf-f','rf','rear',[0.2,0.5],SK+' (ANT: SO-239, 2 m / 70 cm)',bands=['2m','70cm']),
 port('dc','DC 13.8V','dc-2pin','dc','rear',[0.86,0.5],SK+'; connector type from the PG-20 cable, not confirmed')]
r['controls']=[{'id':'power','label':'PWR','kind':'hold','action':'power','face':'front','pos':[0.07,0.22],'note':'Push to switch on; hold 1 second to switch off.','verified':False,'src':'Kenwood TM-V71A Operation Manual (manual notation: hold = 1 s)','verify':'On/off behaviour and key position approximate.'}]
r['power_in']={'v_nom':13.8,'v_min':11.73,'v_max':15.87,'tol_text':'13.8 V DC ±15%','tx_a_max':13,'rx_a':1.2,'psu_min_a':13,'verified':True,'src':'Kenwood TM-V71A specification page (DC 13.8 V ±15%; under 13.0 A at 50 W on VHF HI / UHF HI); receive about 1.2 A max (RigReference; Kenwood sheets of sibling models)','notes':'Transmit under 13 A at 50 W; receive max 1.2 A.'}
r['look']={'dims_mm':[140,43,178],'weight_g':1500,'verified':False,'src':'Kenwood TM-V71A (size approximate)','verify':'Dimensions approximate; recheck.',
 'layout':{'template':'mobile-detach','color':'black','display':{'kind':'lcd-mono','rect':[0.3,0.18,0.42,0.5]},'knobs':[{'role':'main','pos':[0.84,0.5],'d':0.7},{'role':'af-rf','pos':[0.1,0.55],'d':0.4}],'verified':False,'src':'approximate, drawn from the manufacturer product image','keyrows':[{'y':0.84,'x0':0.28,'x1':0.7,'n':6}]},
 'port_layout':{'verified':False,'src':'approximate','verify':'Positions not measured.'}}
# ---- supplied DC cables ----
def dc(i,model,fuse,src,verify):
    return {'id':i,'brand':'Generic','model':model,'type':'cable','category':'CBL-DC','segment':'amateur','status':'active',
     'cable':{'kind':'dc','ends':['dc-2pin-m','dc-lead','dc-lead'],'legs':[{'end':1,'pol':'+','color':'red'},{'end':2,'pol':'-','color':'black'}],'len_m':1.5,'fuse_a':fuse,'verified':False,'src':src,'verify':verify}}
rec.append(dc('icom-ic-7300-dc','DC power cable (supplied with IC-7300)',25,'Icom IC-7300 Basic Manual (supplied DC power cable with fuses)','Connector shape, length and fuse rating (25 A assumed) not confirmed.'))
rec.append(dc('kenwood-pg-20','PG-20 DC power cable (supplied with TM-V71A)',20,'Kenwood TM-V71A package (DC power cable with fuses)','Part number PG-20, connector shape, length and fuse (20 A assumed) not confirmed.'))
# ---- antennas ----
a=D['comet-gp-9']; a['rf']['range_mhz']=[[144,148],[430,450]]; a['rf']['notes']='Dual-band 2 m / 70 cm base vertical, SO-239 feed.'
b=D['hustler-6btv']; b['rf']['range_mhz']=[[3.5,4.0],[7.0,7.3],[10.1,10.15],[14.0,14.35],[21.0,21.45],[28.0,29.7]]
b['rf']['verify']='Band edges are the amateur allocations; real bandwidth is narrow: 2:1 or better at the edges on 10-40 m, about 100 kHz on 80 m (Hustler catalog as listed by retailers). Does not cover 6 m.'
b['rf']['src']='Hustler 6-BTV catalog sheet as listed by DX Engineering, hamradio.co.uk, GigaParts; 7.3 m (24 ft) tall'
b['look']={'height_m':7.3,'verified':True,'src':'DX Engineering listing: 24 ft tall','layout':{'template':'antenna-vertical','color':'white','verified':False,'src':'approximate'}}
json.dump(rec,open('out/ShackVault.json','w'),ensure_ascii=False,indent=2)
open('out/CHANGELOG-2.2.md','a').write('''
## 2.2 Oyun için çeşitlilik (kullanıcı isteğiyle)

- **Icom IC-7300**: `power_in` (13,8 V, TX 21 A, bekleme 0,9 A; Icom America ve kılavuz: harici kaynak en az 21 A), arka soketler (ANT SO-239, USB-B, GND, DC), POWER tuşu: basınca açılır, **2 sn basılı tutunca kapanır** (bir kılavuz kopyasından; doğrulanacak). Yerleşim ve ölçüler yaklaşık, `verified:false`.
- **Kenwood TM-V71A**: `power_in` (13,8 V ±%15, 50 W'ta 13 A altı; alış en çok 1,2 A), ANT SO-239 ve DC soketi. PWR tuşu yeri ve kapanma süresi yaklaşık.
- **Yeni kablolar** (oyun tipi, doğrulanacak): IC-7300 ve TM-V71A ile gelen 2 uçlu DC kablolar (`dc-2pin`; sigorta 25 A / 20 A varsayım).
- **Comet GP-9**: `rf.range_mhz` eklendi (2 m ve 70 cm). **Hustler 6BTV**: bant aralıkları ve 7,3 m boy (DX Engineering); 6 m'yi kapsamaz.
- Kaynaklar: Icom America IC-7300 sayfası ve kılavuzu (manualslib, K-State kopyası), kenwood.com TM-V71A teknik sayfası, RigReference, Hustler kataloğu (DX Engineering, hamradio.co.uk, GigaParts).
''')
print(len(rec))
