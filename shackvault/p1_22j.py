"""ShackVault 2.2 -> a second long coax feed line (10 m) so one radio can feed two antennas through a duplexer. Run in shackvault/: python3 p1_22j.py"""
import json, copy
rec=json.load(open('out/ShackVault.json')); D={r['id']:r for r in rec}
if 'generic-coax-rg213-pl259-pl259-10m' not in D:
    c=copy.deepcopy(D['generic-coax-rg213-pl259-pl259-15m']); c['id']='generic-coax-rg213-pl259-pl259-10m'; c['model']='Coax feed line RG-213 PL-259–PL-259 10 m'; c['cable']['len_m']=10
    rec.append(c)
json.dump(rec,open('out/ShackVault.json','w'),ensure_ascii=False,indent=2)
open('out/CHANGELOG-2.2.md','a').write('''
## 2.2 İkinci uzun koaks (Görev 10: duplexer ile iki anten)

- `generic-coax-rg213-pl259-pl259-10m`: 15 m'lik besleme kablosunun 10 m'lik kopyası (oyun tipi kayıt). Bir telsizin iki antene gitmesi için ikinci uzun kablo gerekiyordu.
''')
print(len(rec))
