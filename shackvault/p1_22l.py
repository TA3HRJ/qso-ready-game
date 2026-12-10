"""ShackVault 2.2 -> Diamond GZV4000 rewritten from its manual; Diamond CX-210A coax switch added. Run in shackvault/: python3 p1_22l.py"""
import json
rec=json.load(open('out/ShackVault.json')); D={r['id']:r for r in rec}
MAN='Diamond GZV4000 manual (120 VAC version), https://www.diamondantenna.net/static/pdfdocs/GZV4000.pdf'
g=D['diamond-gzv4000']
g['accessory_socket']='Front: pair of 6 A snap-on terminals and a cigar-lighter jack. Rear: full-power screw-on terminals (40 A).'
g['specs'].update({'peak_current_a':40,'output_current_a_max':40,'ripple_noise_mv_rms':8,'input_fuse_a':12,'meter':'precision analog (volts or amps, slide selector)','weight_lb':6.5,'dims_in':'8.25 W x 4.25 H x 11.75 D',
  'front_outputs_not_modelled':'6 A snap-on pair and cigar-lighter jack are not modelled in the game: only the rear 40 A terminals are connectable.'})
g['output']={'v_nom':13.8,'v_adj':[5,15],'a_cont':40,'a_peak':40,'meter':'analog-va','protection':['current foldback','overheating'],'verified':True,'src':MAN+' (Specifications: output voltage 5-15 V, output current 40 A max, current foldback and overheating protection, precision analog meter)',
  'verify':'The manual gives only the 5-15 V range. v_nom 13.8 is the knob setting the game assumes (Deltron lists a fixed knob position around 13.8 V). The earlier 42 A peak came from a user review, not Diamond: the manual says 40 A max.'}
g['controls']=[{'id':'power','label':'POWER','kind':'rocker','action':'power','face':'front','pos':[0.08,0.62],'verified':True,'src':MAN+' (panel description: 1 power switch, lower left of the front panel)'}]
g['ports']=[
 {'id':'pos','label':'+','conn':'dc-term','sig':'dc','face':'rear','pol':'+','dir':'out','a_max':40,'pos':[0.2,0.3],'verified':True,'src':MAN+' (panel description: 10 screw-on output terminal, rear panel)'},
 {'id':'neg','label':'−','conn':'dc-term','sig':'dc','face':'rear','pol':'-','dir':'out','a_max':40,'pos':[0.2,0.7],'verified':True,'src':MAN+' (panel description: 10 screw-on output terminal, rear panel)'},
 {'id':'ac','label':'Mains cord','conn':'schuko-m','sig':'ac','face':'rear','dir':'in','captive':True,'pos':[0.88,0.72],'verified':False,'src':MAN+' (14 power cord); the plug type is the game\'s assumption, the manual covers the 120 VAC version only'}]
g['look']={'dims_mm':[210,108,298],'verified':True,'src':MAN+' (8.25 W x 4.25 H x 11.75 D in)',
 'layout':{'template':'psu-desk','color':'black','display':{'kind':'analog','rect':[0.3,0.12,0.4,0.62]},'verified':False,'src':'Manual panel drawing: analog meter in the middle, voltage knob on the right; the game draws its own simplified version'},
 'port_layout':{'verified':False,'src':'Manual panel drawing (rear view): + above -, fan grille, fuse, power cord at the lower right; positions approximate'}}
# coax switch
if 'diamond-cx-210a' not in D:
    S='Diamond CX-210A as listed by Walcott Radio (DC-1000 MHz, SO-239, insertion loss, isolation, size)'
    rec.append({'id':'diamond-cx-210a','brand':'Diamond','model':'CX-210A','type':'coax_switch','category':'COAX-SWITCH','segment':'amateur','status':'active','bands':['HF','6m','2m','70cm'],
     'rf':{'range_mhz':[[0,1000]],'max_w':1500,'insertion_loss_db':'< 0.05 dB DC-500 MHz, < 0.1 dB 500-1000 MHz','isolation_db':'> 70 dB DC-200 MHz, > 60 dB 200-1000 MHz','positions':2,'verified':False,'src':S,
       'verify':'Walcott lists 1.5 kW; other sellers give no power rating and one reviewer doubts the contacts. Which unused port is grounded is not stated.'},
     'ports':[
      {'id':'com','label':'COM','conn':'uhf-f','sig':'rf','face':'rear','pos':[0.5,0.5],'verified':False,'src':S+'; which SO-239 is common is the game\'s assumption'},
      {'id':'p1','label':'1','conn':'uhf-f','sig':'rf','face':'rear','pos':[0.2,0.5],'verified':False,'src':S+'; labels are the game\'s assumption'},
      {'id':'p2','label':'2','conn':'uhf-f','sig':'rf','face':'rear','pos':[0.8,0.5],'verified':False,'src':S+'; labels are the game\'s assumption'}],
     'controls':[{'id':'sel','label':'1 / 2','kind':'knob','action':'select','face':'front','pos':[0.5,0.5],'verified':False,'src':'Two-position switch; knob versus lever and labelling are not stated on the pages read'}],
     'look':{'dims_mm':[89,67,38],'verified':True,'src':S+' (3 1/2 x 2 5/8 x 1 1/2 in)','layout':{'template':'switch-2','color':'grey','verified':False,'src':'Game drawing'}},
     'links':{'verified':False,'scope':'category'}})
json.dump(rec,open('out/ShackVault.json','w'),ensure_ascii=False,indent=2)
open('out/CHANGELOG-2.2.md','a').write('''
## 2.2 GZV4000 kılavuzdan yeniden yazıldı + CX-210A koaks anahtarı

- `diamond-gzv4000`: kılavuza göre (5–15 V ayarlı, 40 A en çok, akım korumalı, analog metre, 12 A giriş sigortası, 8,25×4,25×11,75 in). Önceki 42 A tepe değeri bir kullanıcı yorumundandı; kılavuz 40 A max diyor, 40 yapıldı. 40 A'lık vidalı terminaller ARKADA; önde 6 A'lık snap-on çift ve çakmak yuvası var (oyunda yalnız arka terminaller bağlanabilir). v_nom 13,8 oyunun varsaydığı düğme ayarı.
- `diamond-cx-210a`: iki konumlu koaks anahtarı, 3 SO-239 (DC–1000 MHz, Walcott'a göre 1,5 kW). COM/1/2 etiketleri, düğme/kol ve boştaki portun topraklanıp topraklanmadığı kaynaklarda yok: varsayım (verified:false). 1,5 kW değerini yalnız bir satıcı veriyor.
''')
print(len(rec))
