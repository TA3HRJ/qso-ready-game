"""ShackVault 2.2 -> five VHF/UHF antennas get game-usable ports: feed socket id 'feed', range_mhz. Run in shackvault/: python3 p1_22n.py"""
import json
rec=json.load(open('out/ShackVault.json')); D={r['id']:r for r in rec}
n=0
for i in ['diamond-x50n','diamond-x510n','diamond-rh770','nagoya-na-771','arrow-ii-146-437-10wbp']:
    r=D[i]
    for p in r['ports']:
        if p['sig']=='rf' and p['id']!='feed': p['id']='feed'; n+=1
    rf=r['rf']
    if 'range_mhz' not in rf:
        rf['range_mhz']=[[144,148],[430,450]]
        rf['range_note']='Assumed from the 2 m / 70 cm band list (IARU Region 1 segments with margin); the makers publish no exact frequency range on the pages read.'
json.dump(rec,open('out/ShackVault.json','w'),ensure_ascii=False,indent=2)
open('out/CHANGELOG-2.2.md','a').write('''
## 2.2 Beş VHF/UHF anten oyunda kullanılabilir

- `diamond-x50n`, `diamond-x510n`, `diamond-rh770`, `nagoya-na-771`, `arrow-ii-146-437-10wbp`: besleme soketinin kimliği `feed` yapıldı (etiket aynı kaldı), `rf.range_mhz` eklendi (2 m ve 70 cm bant listesinden varsayım; üreticilerin okunan sayfalarında kesin aralık yok).
''')
print(n)
