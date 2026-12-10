"""ShackVault 2.2 -> Icom IC-7300MK2 completed from Icom's product pages (America + Japan). Run in shackvault/: python3 p1_22o.py"""
import json,copy
rec=json.load(open('out/ShackVault.json')); D={r['id']:r for r in rec}
m=D['icom-ic-7300mk2']; o=D['icom-ic-7300']
P='Icom America and Icom Japan IC-7300MK2 product pages (Specifications), read 2026-12-08'
POS='Position not stated in the page text (rear view is an image only); copied from the IC-7300 layout as a drawing assumption.'
def port(i,l,c,sig,pos,ver,src,extra=None,**k):
    d={'id':i,'label':l,'conn':c,'sig':sig,'face':'rear','pos':pos,'verified':ver,'src':src}
    if not ver: d['verify']=extra or POS
    d.update(k); return d
m['ports']=[
 port('ant','ANT','uhf-f','rf',[0.14,0.36],False,P+' (antenna connector SO-239 x1, HF/50 MHz)',bands=['HF','6m','4m']),
 port('rx-in','RX ANT IN','sma-f','rf',[0.26,0.3],False,P+' (SMA x 2, RX antenna IN/OUT)',bands=['HF','6m']),
 port('rx-out','RX ANT OUT','sma-f','rf',[0.26,0.42],False,P+' (SMA x 2, RX antenna IN/OUT)',bands=['HF','6m']),
 port('lan','LAN','rj45-lan','net',[0.4,0.3],False,P+' (LAN port stated; Ethernet connector)'),
 port('usb','USB','usb-c','usb',[0.55,0.3],False,P+' (USB Type-C port with dual virtual COM ports and audio IN/OUT)'),
 port('gnd','GND','gnd-post','dc',[0.08,0.78],False,'Assumed from the IC-7300 / IC-7610 family; not stated in the MK2 page text','GND post assumed from the family; the MK2 pages do not list it.'),
 port('dc','DC 13.8V','dc-2pin','dc',[0.88,0.7],False,P+' (13.8 V DC +-15%); connector shape from the IC-7300 cable','The pages do not name the DC connector; the IC-7300 shape is assumed.')]
m['bands']=['HF','6m','4m']
m['tx_power_max_w']=100
m['tx_power_text']='100W (HF/50 MHz), 50W (70 MHz, EUR version)'
m['tx_power']=[{'bands':['HF','6m'],'w_max':100,'verified':True,'src':P+' (SSB/CW/FM/RTTY 0.6-100 W; AM 0.125-25 W)'},{'bands':['4m'],'w_max':50,'verified':True,'src':P+' (70 MHz: SSB/CW/FM/RTTY 0.3-50 W; depending on the transceiver version)'}]
m['power_in']={'v_nom':13.8,'v_min':11.73,'v_max':15.87,'tol_text':'13.8 V DC +-15%','tx_a_max':21,'rx_a':0.7,'psu_min_a':21,'verified':True,'src':P+' (13.8 V DC +-15%; Tx 21 A; Rx 0.7 A typical standby, 1.25 A maximum audio)','notes':'The Tx 21 A figure has no power level next to it in the page text; it is taken as the 100 W figure like the IC-7300.'}
m['controls']=[{'id':'power','label':'POWER','kind':'hold','action':'power','face':'front','pos':[0.06,0.1],'note':'Push to switch on; hold 2 s to switch off (IC-7300 behaviour).','verified':False,'src':'Assumed from the IC-7300 Basic Manual; the MK2 product pages do not describe the POWER key','verify':'Read the IC-7300MK2 Basic Manual (turning power ON/OFF) to confirm the hold time and key position.'}]
m['usb']={'chip':'icom','driver':'Icom USB Driver','serial':[{'id':'A','name':'Silicon Labs CP210x USB to UART Bridge','role':'cat'},{'id':'B','name':'Silicon Labs CP210x USB to UART Bridge (2)','role':'aux'}],'audio':'USB Audio CODEC','unknown_name':'CP2102 USB to UART Bridge Controller','verified':False,
 'src':P+' (USB Type-C port with dual virtual COM ports and audio IN/OUT; two applications at once over one cable)','verify':'The page gives two virtual COM ports and audio but not their Windows names or which one carries CAT; names and roles here are assumed.','cat_baud':'CI-V USB Baud Rate is assumed to default to Auto like the IC-7300.'}
m['menu']=copy.deepcopy(o['menu'])
for x in m['menu']:
    x['verified']=False; x['src']='Assumed from the IC-7300 (HRD support article for that model); the MK2 manual was not read'; x['verify']='Confirm menu names and defaults in the IC-7300MK2 manual.'
m['look']={'dims_mm':[240,94,237.6],'weight_g':4100,'verified':True,'src':P+' (240 x 94 x 237.6 mm, about 4.1 kg; 4.3 inch colour IPS touch LCD)',
 'layout':{**copy.deepcopy(o['look']['layout']),'verified':False,'src':'IC-7300 front layout reused; the MK2 front panel is drawn by the game, not measured'},
 'port_layout':{'verified':False,'src':'IC-7300 rear layout reused','verify':'Rear panel positions are not stated in the page text.'}}
m['features']['hdmi_output']=True
m['data_notes']='Completed from Icom\'s product pages on 2026-12-08. HDMI output exists but is not modelled in the game (no socket drawn). 4 m (70 MHz) on the European version only. Positions, power key, menu and COM-port names are assumptions: the Basic Manual PDF is behind a download page and was not read.'
m['data_confidence']='partial'
m['network']['control_port']=50001
if 'icom-ic-7300mk2-dc' not in D:
    rec.append({'id':'icom-ic-7300mk2-dc','brand':'Generic','model':'DC power cable (supplied with IC-7300MK2)','type':'cable','category':'CBL-DC','segment':'amateur','status':'active',
     'cable':{'kind':'dc','ends':['dc-2pin-m','dc-lead','dc-lead'],'legs':[{'end':1,'pol':'+','color':'red'},{'end':2,'pol':'-','color':'black'}],'len_m':1.5,'fuse_a':25,'verified':False,'src':P+' (supplied accessories: DC power cable, fuses)','verify':'The pages list the cable but not its connector, length or fuse rating; IC-7300 values assumed.'}})
json.dump(rec,open('out/ShackVault.json','w'),ensure_ascii=False,indent=2)
open('out/CHANGELOG-2.2.md','a').write('''
## 2.2 IC-7300MK2 tamamlandı (Icom ürün sayfalarından)

- `icom-ic-7300mk2`: SO-239 ANT, 2 × SMA RX ANT IN/OUT, LAN, USB Type-C (çift sanal COM + ses), DC 13,8 V ±%15, TX 21 A, RX 0,7 A (bekleme) / 1,25 A (en yüksek ses), 100 W (HF/50 MHz), 50 W (70 MHz, Avrupa sürümü), 240×94×237,6 mm, 4,1 kg, 4,3 inç IPS dokunmatik. Kaynak: Icom America ve Icom Japan ürün sayfaları. HDMI çıkışı var ama oyunda soketi çizilmiyor.
- VARSAYIM (verified:false): soket konumları, POWER tuşu (2 sn basılı tut), menü adları ve COM port adları IC-7300'den alındı; Basic Manual PDF indirme sayfasının arkasında, okunamadı. DC konnektörü ve kablo uzunluğu/sigortası sayfalarda yok.
- `icom-ic-7300mk2-dc`: telsizle gelen DC kablosu (konnektör IC-7300 varsayımı).
''')
print(len(rec))
