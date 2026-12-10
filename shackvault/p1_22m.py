"""ShackVault 2.2 -> coax T (UHF tee) added as the unfiltered-sharing trap for the damage model. Run in shackvault/: python3 p1_22m.py"""
import json
rec=json.load(open('out/ShackVault.json')); D={r['id']:r for r in rec}
if 'generic-coax-tee-uhf' not in D:
    S='Connector standards (UHF family, IEC 61169 / MIL-STD-348); a T adapter has no filter or switch, it joins its three ports directly'
    rec.append({'id':'generic-coax-tee-uhf','brand':'Generic','model':'UHF T adapter (SO-239 x3)','type':'adapter','category':'ADP-RF','segment':'amateur','status':'active',
     'bands':['HF','6m','2m','70cm'],
     'rf':{'tee':True,'range_mhz':[[0,300]],'split_loss_db':3,'isolation_db':0,'verified':False,'src':S,
       'verify':'A real UHF T has one PL-259 plug and two SO-239 sockets; the game draws three SO-239 so every cable end mates (like the MX pigtails). UHF connectors lose performance above about 300 MHz. Two radios on a T see each other at full strength: the game takes 3 dB split loss.'},
     'ports':[{'id':p,'label':l,'conn':'uhf-f','sig':'rf','face':'rear','verified':False,'src':S+'; game simplification: three SO-239'} for p,l in(('com','COM'),('p1','1'),('p2','2'))],
     'notes':'No filtering: power from one radio reaches the other radio at the full split level. A coax switch or a duplexer/triplexer (different bands) is what keeps two radios apart.'})
json.dump(rec,open('out/ShackVault.json','w'),ensure_ascii=False,indent=2)
open('out/CHANGELOG-2.2.md','a').write('''
## 2.2 Koaks T adaptörü (hasar modeli)

- `generic-coax-tee-uhf`: filtresiz T. İki telsiz aynı antene bunun üstünden bağlanırsa biri yayın yapınca öbürü tam gücün yarısını alır (3 dB bölünme). Oyundaki hasar modelinin tuzağı. Gerçek T'de bir PL-259 fiş ve iki SO-239 vardır; oyun üç SO-239 çizer (verified:false). 300 MHz üstünde UHF konnektör kötüleşir.
''')
print(len(rec))
