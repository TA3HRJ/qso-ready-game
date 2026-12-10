"""ShackVault 2.2 -> USB/CAT data for IC-7300, IC-7610, IC-9700 (driver, COM port, audio device, three menu items). Run in shackvault/: python3 p1_22i.py"""
import json
rec=json.load(open('out/ShackVault.json')); D={r['id']:r for r in rec}
HRD73='Ham Radio Deluxe support: IC-7300 USB Setup Configuration (support.hamradiodeluxe.com, article 51000054679)'
HRD76='Ham Radio Deluxe support: IC-7610 USB Setup Configuration (support.hamradiodeluxe.com, article 51000083466)'
NOPORT='The sources used do not give the COM port name or count; one CI-V port named like Silicon Labs\' CP210x bridge is what users report. The name before the driver is installed is assumed.'
def usb(src,verify):
    return {'chip':'icom','driver':'Icom USB Driver','serial':[{'id':'A','name':'Silicon Labs CP210x USB to UART Bridge','role':'cat'}],
      'audio':'USB Audio CODEC','unknown_name':'CP2102 USB to UART Bridge Controller','verified':False,'src':src,'verify':verify,
      'cat_baud':'CI-V USB Baud Rate defaults to Auto: the game accepts any WSJT-X speed unless the menu is set to a fixed rate.'}
def menu(src,mod_label,mod_path,mod_default,mod_ok,civ_ok,sendok):
    return [
     {'id':'usb_send','label':'USB SEND','path':'SET > Connectors > USB SEND','options':['OFF','DTR','RTS'],'default':'OFF','verified':False,'src':src,
      'verify':('The page only says "USB Send = OFF"; the option names DTR and RTS are assumed from the USB keying items.' if sendok else 'Assumed to work like the IC-7300 item; not read from a manual.'),
      'note':'Lets the PC key the radio with the RTS or DTR line of the USB port. Off for CAT keying.'},
     {'id':'data_mod','label':mod_label,'path':mod_path,'options':['MIC','ACC','MIC,ACC','USB'],'default':mod_default,'verified':mod_ok,'src':src,
      'verify':'The default and the USB value come from the page; the other option names are assumed.' if mod_ok else 'Default and option names are assumed; the page only says the value to set is USB.'},
     {'id':'civ_baud','label':'CI-V USB BAUD RATE','path':'SET > Connectors > CI-V > CI-V USB Baud Rate','options':['Auto','4800','9600','19200','38400','115200'],'default':'Auto','verified':civ_ok,'src':src,
      'verify':'Auto is the default on the IC-7300 page; the fixed speeds listed are assumed.' if civ_ok else 'Default Auto assumed from the IC-7300; the page only gives 115200 as the value to set.'}]
if 'usb' not in D['icom-ic-7300']:
    D['icom-ic-7300']['usb']=usb(HRD73,NOPORT)
    D['icom-ic-7300']['menu']=menu(HRD73,'DATA MOD','SET > Connectors > MOD Input > DATA MOD','ACC',True,True,True)
    D['icom-ic-7610']['usb']=usb(HRD76,NOPORT)
    D['icom-ic-7610']['menu']=menu(HRD76,'DATA1 MOD','SET > Connectors > MOD Input > DATA1 MOD','MIC,ACC',False,False,True)
    D['icom-ic-9700']['usb']=usb('Icom IC-9700 USB connection assumed to work like the IC-7610 (not read from a manual or support page)','Everything here is assumed from the IC-7610 and IC-7300; recheck against the IC-9700 Basic Manual. '+NOPORT)
    D['icom-ic-9700']['menu']=menu('Icom IC-9700 assumed like the IC-7610 (not read from a manual)','DATA1 MOD','SET > Connectors > MOD Input > DATA1 MOD','MIC,ACC',False,False,False)
    for k in ('icom-ic-7300','icom-ic-7610','icom-ic-9700'):
        D[k]['features']['usb_verified']=False
json.dump(rec,open('out/ShackVault.json','w'),ensure_ascii=False,indent=2)
open('out/CHANGELOG-2.2.md','a').write('''
## 2.2 USB/CAT: IC-7300, IC-7610, IC-9700 (kullanıcı isteğiyle)

- Üç telsize `usb` bloğu (Icom USB Driver, tek CI-V COM portu, "USB Audio CODEC") ve üç menü maddesi (USB SEND, DATA MOD / DATA1 MOD, CI-V USB BAUD RATE) eklendi.
- Kaynak: HRD destek makaleleri (IC-7300: 51000054679, IC-7610: 51000083466). DATA MOD varsayılanı ACC, USB SEND = OFF, CI-V USB Baud Rate varsayılanı Auto IC-7300 sayfasından. COM port adı/sayısı ve seçenek listeleri doğrulanmadı. IC-9700 tamamen IC-7610'dan varsayıldı.
''')
print(len(rec))
