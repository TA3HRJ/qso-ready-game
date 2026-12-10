"""ShackVault 2.2 -> two single-band game-type antennas (2 m and 70 cm) for the 3-antenna triplexer mission. Run in shackvault/: python3 p1_22k.py"""
import json, copy
rec=json.load(open('out/ShackVault.json')); D={r['id']:r for r in rec}
def mk(i,model,band,rng,gain,note):
    if i in D: return
    c=copy.deepcopy(D['comet-gp-9']); c['id']=i; c['brand']='Generic'; c['model']=model
    c['bands']=[band]; r=c['rf']; r['bands']=[band]; r['range_mhz']=[rng]; r['gain_dbi']={band:gain}; r['max_w']=100
    r['verified']=False; r['src']='Game type record: a typical single-band base vertical, not a specific brand'
    r['notes']=note; r['verify']='Gain and SWR in the game are illustrative.'
    rec.append(c)
mk('generic-vertical-2m','V-2M','2m',[144,148],6.0,'Single-band 2 m base vertical, SO-239 feed. Used behind the MID port of a triplexer.')
mk('generic-vertical-70cm','V-70CM','70cm',[430,450],8.0,'Single-band 70 cm base vertical, SO-239 feed. Used behind the HIGH port of a triplexer.')
json.dump(rec,open('out/ShackVault.json','w'),ensure_ascii=False,indent=2)
open('out/CHANGELOG-2.2.md','a').write('''
## 2.2 İki tek bantlı anten (Görev 11: triplexer ile üç anten)

- `generic-vertical-2m` (V-2M) ve `generic-vertical-70cm` (V-70CM): oyun tipi kayıtlar, gerçek bir marka değil (verified:false). Üç ayrı anten (HF, 2 m, 70 cm) için gerekli; katalogda yalnız 2 m ya da yalnız 70 cm anten yoktu.
''')
print(len(rec))
