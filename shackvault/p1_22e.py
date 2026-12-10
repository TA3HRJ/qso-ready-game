"""ShackVault 2.2 -> Diamond MX-62M duplexer (HF+6m / VHF+UHF). Run in shackvault/: python3 p1_22e.py"""
import json
S='Diamond MX-62M datasheet (deltron.nl) and listings by WiMo, hamradio.co.uk, Moonraker, Walcott Radio'
rec=json.load(open('out/ShackVault.json')); tax=json.load(open('out/ShackVault.taxonomy.json'))
assert not any(r['id']=='diamond-mx-62m' for r in rec)
p=lambda i,l,lo,hi,c,face,**k:dict(id=i,label=l,conn=c,sig='rf',face=face,range_mhz=[[lo,hi]],verified=True,src=S,**k)
r={'id':'diamond-mx-62m','brand':'Diamond','model':'MX-62M','type':'multiplexer','category':'MUX-DUPLEXER','segment':'amateur','status':'active',
 'bands':['HF','6m','2m','70cm'],
 'ports':[p('ant','ANT',1.6,470,'uhf-f','side'),
          p('low','LOW (HF/6m)',1.6,56,'uhf-m','side',max_w=200),
          p('high','HIGH (VHF/UHF)',76,470,'uhf-m','side',max_w=200)],
 'rf':{'bands':['HF','6m','2m','70cm'],'range_mhz':[[1.6,56],[76,470]],'max_w':200,'max_w_cw':200,'max_w_pep':600,
  'insertion_loss_db':{'low':0.2,'high':0.3},'isolation_db':50,'impedance_ohm':50,'verified':True,'src':S,
  'notes':'Two-band splitter (HF+6 m / VHF+UHF), called a diplexer by some sellers. Retailers list 200 W CW and 600 W PEP per port; one lists 76-120 MHz as receive only. Loss figures: LOW under 0.2 dB (1.6-56 MHz), HIGH under 0.3 dB (140-150 MHz). Isolation 50 dB is from one listing.',
  'verify':'Isolation and the 76-120 MHz receive-only note come from single listings; recheck against Diamond datasheet.'},
 'look':{'weight_g':360,'verified':True,'src':S,'layout':{'template':'mux-small','color':'grey','verified':False,'src':'same case as MX-2000 assumed; PL-259 pigtails not drawn'}},
 'links':{'official_page':'https://www.deltron.nl/cdn/shop/files/Diamond_MX62M_datasheet.pdf','scope':'product','verified':True},
 'data_notes':'Product is built as SO-239 common port with two short PL-259 pigtails (about 200 mm); the game draws them as PL-259 ports. Size 86x25x64 mm (retailer listings).'}
rec.append(r)
tax['categories'].append({'order':max(c['order'] for c in tax['categories'])+1,'code':'MUX-DUPLEXER','type':'multiplexer','en':'Duplexer (two-band splitter)','tr':'Duplexer (iki bantlı ayırıcı)'})
json.dump(rec,open('out/ShackVault.json','w'),ensure_ascii=False,indent=2); json.dump(tax,open('out/ShackVault.taxonomy.json','w'),ensure_ascii=False,indent=2)
open('out/CHANGELOG-2.2.md','a').write('''
## 2.2 Duplexer (kullanıcı isteğiyle)

- **Yeni kayıt Diamond MX-62M** (kategori `MUX-DUPLEXER`): ANT SO-239 ortak kapı; LOW 1,6–56 MHz (HF + 6 m) ve HIGH 76–470 MHz (2 m + 70 cm) PL-259 kuyrukları. Kapı başına 200 W CW / 600 W PEP, kayıp LOW <0,2 dB, HIGH <0,3 dB, izolasyon 50 dB.
- Kaynak: Diamond MX-62M veri sayfası (deltron.nl) ile WiMo, hamradio.co.uk, Moonraker, Walcott Radio ilanları.
- **Doğrulanacak:** izolasyon (50 dB) tek ilandan; 76–120 MHz'in yalnız alış olduğu notu tek ilandan. Gövde ölçüsü ilanlardan, çizim aynı kasa varsayımıyla.
- Karşılaştırma için bakıldı, eklenmedi: Comet CF-416B (1,3–170 / 350–540 MHz, 0,15/0,25 dB, 60 dB; DX Engineering ve Universal Radio ilanları).
''')
print(len(rec))
