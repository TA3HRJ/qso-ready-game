"""ShackVault 2.2 -> network data (user request): LAN/WLAN on radios, a game router, a LAN cable, laptop network ports,
and IC-7610 / IC-9700 made game-ready. Run in shackvault/: python3 p1_22g.py"""
import json
rec=json.load(open('out/ShackVault.json')); D={r['id']:r for r in rec}
tax=json.load(open('out/ShackVault.taxonomy.json'))
APPROX='Position approximate: drawn from the product shape, not measured from a manual figure.'
def port(i,l,conn,sig,face,pos,src,v=False,**k):
    p=dict(id=i,label=l,conn=conn,sig=sig,face=face,pos=pos,verified=v,src=src,**k)
    if not v: p['verify']=APPROX
    return p
SI='Icom IC-7610 Basic Manual (Network, connector information) and Icom America specifications; RS-BA1 Installation Manual'
SN='Icom IC-9700 Basic Manual (LAN port, Network settings) and Icom specifications'
# ---- network blocks ----
def net(rk,**k): D[rk]['network']=k
net('icom-ic-7610',lan=True,wlan=False,dhcp=True,protocol='Icom network control (UDP)',control_port=50001,serial_port=50002,audio_port=50003,needs='Network Control ON in the radio; RS-BA1, wfview or another remote program',verified=True,src='Icom IC-7610 Basic Manual p. 59 (Network): default UDP ports 50001 / 50002 / 50003; Network Control default OFF')
net('icom-ic-9700',lan=True,wlan=False,dhcp=True,protocol='Icom network control (UDP)',control_port=50001,serial_port=50002,audio_port=50003,needs='Network Control ON in the radio (default OFF); RS-BA1 or another remote program',verified=False,src='Icom IC-9700 manual (remote control: LAN port, Network Control default OFF); UDP port numbers taken from the IC-7610 / Spectrum Lab Icom LAN guide',verify='Port numbers 50001-50003 are the family default; confirm in the IC-9700 manual.')
net('icom-ic-705',lan=False,wlan=True,dhcp=True,protocol='Icom network control (UDP) over wireless LAN',control_port=50001,serial_port=50002,audio_port=50003,needs='Wireless LAN joined to the access point; Network Control ON; RS-BA1 or another remote program',verified=False,src='Icom IC-705 (built-in wireless LAN, WLAN listed as internal port); ports from Icom LAN/WLAN family (Spectrum Lab guide)',verify='Confirm the Remote Control settings page and port numbers in the IC-705 Full Manual.')
net('icom-ic-7300mk2',lan=True,wlan=False,dhcp=True,protocol='Icom network control (UDP)',control_port=50001,verified=False,src='ShackVault features.lan = true; port is the Icom family default',verify='Confirm LAN settings and ports in the IC-7300MK2 manual.')
net('yaesu-ftdx10',lan=True,wlan=False,dhcp=False,protocol='Yaesu SCU-LAN10 remote link',fixed_ip='192.168.49.1',needs='Optional SCU-LAN10 unit; the radio LAN port is the link to that unit, Wi-Fi is not supported',verified=False,src='DX Engineering and Yaesu SCU-LAN10 listings (wired LAN only, Wi-Fi not supported); WiMo blog (fixed IP 192.168.49.1, no DHCP)',verify='The fixed IP comes from one German blog; this radio does not join a router by itself.')
# ---- game-ready radios: IC-7610 and IC-9700 ----
r=D['icom-ic-7610']; r['ports']=r['ports']+[port('dc','DC 13.8V','dc-2pin','dc','rear',[0.9,0.72],SI+'; connector type from the supplied cable, not confirmed'),
 port('gnd','GND','gnd-post','dc','rear',[0.08,0.8],SI),port('lan','LAN','rj45-lan','net','rear',[0.4,0.3],SI+' (LAN port on the rear panel)'),port('usb','USB','usb-b','usb','rear',[0.55,0.3],SI)]
for p,pos in zip([q for q in r['ports'] if q['sig']=='rf'],[[0.14,0.36],[0.14,0.58],[0.26,0.36]]): p.update(face='rear',pos=pos,verified=False,verify=APPROX+' Kept from v2.0 antenna_connectors.')
r['controls']=[{'id':'power','label':'POWER','kind':'hold','action':'power','face':'front','pos':[0.05,0.1],'note':'Push to switch on; hold to switch off.','verified':False,'src':'Icom IC-7610 Basic Manual (turning power ON/OFF)','verify':'Key position and off-hold time approximate (1 s assumed).'}]
r['power_in']={'v_nom':13.8,'v_min':11.73,'v_max':15.87,'tol_text':'13.8 V DC ±15%','tx_a_max':23,'rx_a':3.0,'psu_min_a':23,'verified':True,'src':'Icom IC-7610 service manual specifications (13.8 V ±15%; 23.0 A transmit at 100 W; 3.0 A standby typical); third-party sheet recommends a 25 A supply','notes':'23 A at 100 W transmit; 3.0 A standby.'}
r['look']={'dims_mm':[340,111,285],'weight_g':8000,'verified':False,'src':'approximate','verify':'Dimensions and weight approximate; recheck.','layout':{'template':'base-wide','color':'black','display':{'kind':'tft-touch','size_in':7,'rect':[0.26,0.08,0.5,0.62]},'knobs':[{'role':'main','pos':[0.86,0.62],'d':0.45},{'role':'af-rf','pos':[0.1,0.5],'d':0.2}],'verified':False,'src':'approximate, drawn from the manufacturer product image','keyrows':[{'y':0.9,'x0':0.22,'x1':0.78,'n':10}]},'port_layout':{'verified':False,'src':'approximate','verify':'Rear panel positions are not measured.'}}
r=D['icom-ic-9700']
for p,pos in zip([q for q in r['ports'] if q['sig']=='rf'],[[0.14,0.36],[0.14,0.58],[0.26,0.36]]): p.update(face='rear',pos=pos,verified=False,verify=APPROX+' Kept from v2.0 antenna_connectors.')
r['ports']+= [port('dc','DC 13.8V','dc-2pin','dc','rear',[0.9,0.72],SN+'; connector type from the supplied cable, not confirmed'),port('gnd','GND','gnd-post','dc','rear',[0.08,0.8],SN),
 port('lan','LAN','rj45-lan','net','rear',[0.4,0.3],SN+' (LAN port on the rear panel)'),port('usb','USB','usb-b','usb','rear',[0.55,0.3],SN)]
r['controls']=[{'id':'power','label':'POWER','kind':'hold','action':'power','face':'front','pos':[0.05,0.1],'note':'Push to switch on; hold to switch off.','verified':False,'src':'Icom IC-9700 Basic Manual (turning power ON/OFF)','verify':'Key position and off-hold time approximate.'}]
r['power_in']={'v_nom':13.8,'v_min':11.73,'v_max':15.87,'tol_text':'13.8 V DC ±15%','tx_a_max':18,'rx_a':1.2,'psu_min_a':20,'verified':False,'src':'RigReference IC-9700 (13.8 V DC ±15%; receive 1.2 A typical; transmit 18 A maximum)','verify':'Third-party figures; the official current-drain table was not found. Recheck in the IC-9700 Basic Manual specifications.'}
r['look']={'dims_mm':[240,94,238],'weight_g':4600,'verified':False,'src':'approximate','verify':'Dimensions and weight approximate; recheck.','layout':{'template':'base-wide','color':'black','display':{'kind':'tft-touch','size_in':4.3,'rect':[0.3,0.1,0.4,0.6]},'knobs':[{'role':'main','pos':[0.84,0.6],'d':0.5},{'role':'af-rf','pos':[0.12,0.45],'d':0.22}],'verified':False,'src':'approximate, drawn from the manufacturer product image','keyrows':[{'y':0.9,'x0':0.26,'x1':0.74,'n':8}]},'port_layout':{'verified':False,'src':'approximate','verify':'Rear panel positions are not measured.'}}
# bands on the IC-9700 stay 2m/70cm/23cm; the game bands table has no 23cm, so it uses the first two
# ---- supplied DC cables ----
def dc(i,model,fuse,src):
    return {'id':i,'brand':'Generic','model':model,'type':'cable','category':'CBL-DC','segment':'amateur','status':'active','cable':{'kind':'dc','ends':['dc-2pin-m','dc-lead','dc-lead'],'legs':[{'end':1,'pol':'+','color':'red'},{'end':2,'pol':'-','color':'black'}],'len_m':1.5,'fuse_a':fuse,'verified':False,'src':src,'verify':'Connector shape, length and fuse rating (25 A assumed) not confirmed.'}}
rec.append(dc('icom-ic-7610-dc','DC power cable (supplied with IC-7610)',25,'Icom IC-7610 package (DC power cable with fuses)'))
rec.append(dc('icom-ic-9700-dc','DC power cable (supplied with IC-9700)',25,'Icom IC-9700 package (DC power cable with fuses)'))
# ---- taxonomy: router type, categories ----
if not any(t['code']=='router' for t in tax['types']): tax['types'].append({'order':max(t['order'] for t in tax['types'])+1,'code':'router','en':'Router / Access point','tr':'Router / Erişim noktası'})
nxt=max(c['order'] for c in tax['categories'])
tax['categories']+= [{'order':nxt+1,'code':'NET-ROUTER','type':'router','en':'Home Wi-Fi router','tr':'Ev tipi Wi-Fi router'},{'order':nxt+2,'code':'CBL-LAN','type':'cable','en':'LAN cable','tr':'LAN kablosu'}]
GS='Game type record: a typical home Wi-Fi router, not a specific brand'
rec.append({'id':'generic-router-wifi','brand':'Generic','model':'Wi-Fi router (4 LAN ports)','type':'router','category':'NET-ROUTER','segment':'general','status':'active',
 'ports':[port('lan%d'%i,'LAN %d'%i,'rj45-lan','net','front',[0.2+0.18*(i-1),0.7],GS) for i in range(1,5)],
 'network':{'dhcp':True,'subnet':'192.168.1.0/24','gateway':'192.168.1.1','wifi':True,'ssid':'QSO-Ready','verified':False,'src':GS},
 'look':{'dims_mm':[200,35,130],'verified':False,'src':GS,'port_layout':{'verified':False,'src':GS},'layout':{'template':'router','verified':False,'src':GS}}})
rec.append({'id':'generic-lan-cat5e-2m','brand':'Generic','model':'LAN cable Cat5e 2 m','type':'cable','category':'CBL-LAN','segment':'general','status':'active',
 'cable':{'kind':'lan','ends':['rj45-lan-m','rj45-lan-m'],'len_m':2,'verified':False,'src':'Game type record: a ready-made Ethernet patch cable; ends per the 8P8C modular plug standard'}})
# ---- laptop: LAN port and Wi-Fi ----
l=D['generic-laptop'];GL='Game type record: a typical Windows laptop, not a specific brand'
l['ports']+= [port('lan','LAN','rj45-lan','net','left',[0.5,0.5],GL),port('wlan','Wi-Fi','wlan','net','internal',[0.5,0.5],GL)]
json.dump(rec,open('out/ShackVault.json','w'),ensure_ascii=False,indent=2); json.dump(tax,open('out/ShackVault.taxonomy.json','w'),ensure_ascii=False,indent=2)
open('out/CHANGELOG-2.2.md','a').write('''
## 2.2 Ağ altyapısı (kullanıcı isteğiyle)

- **Yeniden tarama:** ağ verisi neredeyse boştu: yalnız IC-705'te `wlan` kapısı, IC-7300MK2'de `features.lan`, IC-7110 ve TM-D750A'da `features.wifi`. Hiçbir kayıtta LAN soketi yoktu.
- **Yeni isteğe bağlı `network` bloğu** (telsiz ve router): `lan`, `wlan`, `dhcp`, `protocol`, `control_port` / `serial_port` / `audio_port`, `needs`, `fixed_ip`. Dolu kayıtlar: IC-7610 (LAN, UDP 50001-50003, kılavuz s. 59), IC-9700 (LAN), IC-705 (WLAN), IC-7300MK2 (LAN, doğrulanacak), **FTDX10**: LAN kapısı yalnız isteğe bağlı SCU-LAN10 ünitesine gider; Wi-Fi yok, sabit IP (192.168.49.1, tek blogdan), DHCP yok: yani her LAN'lı telsiz router'a kendiliğinden kaydolmaz.
- **IC-7610 ve IC-9700 oyuna uygun hale getirildi:** `power_in` (IC-7610: 23 A TX, 3,0 A bekleme, servis kılavuzu; IC-9700: 18 A TX / 1,2 A RX, RigReference, doğrulanacak), arka soketler (ANT, DC, GND, LAN, USB), POWER tuşu, görünüm. Yerleşim ve ölçüler yaklaşık.
- **Yeni tip `router`** (kategori NET-ROUTER) ve **oyun tipi kayıt:** Wi-Fi router (4 LAN soketi, DHCP, 192.168.1.0/24); **LAN kablosu Cat5e 2 m** (kategori CBL-LAN); **dizüstü bilgisayara** LAN soketi ve Wi-Fi eklendi. IC-7610 ve IC-9700 için ürünle gelen DC kablolar (oyun tipi, doğrulanacak).
- Kaynaklar: Icom IC-7610 Basic Manual p. 59 ve RS-BA1 Installation Manual (manualslib), Spectrum Lab Icom LAN/WLAN kılavuzu, DX Engineering ve Yaesu SCU-LAN10 ilanları, WiMo blogu, RigReference IC-9700, HRD Remote Server destek makalesi (51000052485: TCP 7805/7806).
''')
print(len(rec))
