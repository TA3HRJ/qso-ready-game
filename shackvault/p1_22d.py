"""ShackVault 2.2 – additions for QSO Ready mission 4 (link slot): computer, USB cables, the radios' USB side and menu items,
Digirig Mobile sockets and USB side, WSJT-X settings. Approved by the user ("devam et"). No passwords or keys are stored."""
import json, sys
out = sys.argv[1]
D = json.load(open(out + '/ShackVault.json')); T = json.load(open(out + '/ShackVault.taxonomy.json'))
def rec(i): return next(r for r in D if r['id'] == i)
def put(r):
    D[:] = [x for x in D if x['id'] != r['id']]; D.append(r)

# ---------- taxonomy: two new types and their categories, new optional blocks ----------
for t in ({"order": 14, "code": "computer", "en": "Computer", "tr": "Bilgisayar"}, {"order": 15, "code": "software", "en": "Software", "tr": "Yazılım"}):
    if not any(x['code'] == t['code'] for x in T['types']): T['types'].append(t)
for c in ({"order": 31, "code": "PC-LAPTOP", "type": "computer", "en": "Laptop", "tr": "Dizüstü bilgisayar"},
          {"order": 32, "code": "SW-DIGI", "type": "software", "en": "Digital-mode software", "tr": "Sayısal mod yazılımı"}):
    if not any(x['code'] == c['code'] for x in T['categories']): T['categories'].append(c)
S22 = T['schema_2_2']
S22['usb'] = ("Object. What a computer sees when the device's USB port is connected with a data cable: chip (driver family), driver (name), "
              "serial [{id, name, role (cat|ptt|aux)}] the virtual COM ports and their Windows names, audio the Windows name of a built-in USB sound card "
              "(omitted when there is none), unknown_name the name shown under 'Other devices' before the driver is installed, ptt the line that keys "
              "the transmitter where fixed; verified, src, verify.")
S22['menu'] = "Array. Radio menu items a mission uses: {id, label, path, options [], default, unit, note, verified, src, verify}."
S22['cable.data'] = "false for a USB cable that carries power only (no D+/D− lines). Omitted when the cable carries data."
S22['pc'] = "Computers: {os, audio (built-in sound device name), verified, src}."
S22['software'] = "Software records: settings the program offers and how its controls behave, from its user guide."

# ---------- computer (game type record) ----------
PC = "Game type record: a typical Windows laptop, not a specific brand"
put({"id": "generic-laptop", "brand": "Generic", "model": "Laptop (Windows)", "type": "computer", "category": "PC-LAPTOP", "segment": "general", "status": "active",
     "ports": [{"id": "usb%d" % (i + 1), "label": "USB %d" % (i + 1), "conn": "usb-a", "sig": "usb", "face": "right", "pos": [x, 0.5], "verified": False, "src": PC}
               for i, x in enumerate((0.3, 0.45, 0.6))],
     "pc": {"os": "Windows", "audio": "Realtek(R) Audio", "verified": False, "src": PC},
     "look": {"dims_mm": [330, 20, 230], "verified": False, "src": PC, "port_layout": {"verified": False, "src": PC},
              "layout": {"template": "laptop", "verified": False, "src": PC}}})

# ---------- USB cables (game type records) ----------
U = "Game type record: a typical USB cable; plugs per the USB specification. A charge-only cable has no data lines (D+/D−)"
for i, m, ends, data in (('generic-usb-microb-a-1m', 'USB cable micro-B – A 1 m', ['usb-micro-m', 'usb-a-m'], True),
                         ('generic-usb-microb-a-charge-1m', 'USB charge cable micro-B – A 1 m (power only)', ['usb-micro-m', 'usb-a-m'], False),
                         ('generic-usb-b-a-1m', 'USB cable B – A 1 m', ['usb-b-m', 'usb-a-m'], True),
                         ('generic-usb-c-a-1m', 'USB cable C – A 1 m', ['usb-c-m', 'usb-a-m'], True)):
    cb = {"kind": "usb", "ends": ends, "len_m": 1, "verified": False, "src": U}
    if not data: cb["data"] = False
    put({"id": i, "brand": "Generic", "model": m, "type": "cable", "category": "CBL-CTL", "segment": "general", "status": "active", "cable": cb})

# ---------- Icom IC-705: USB side and two menu items ----------
B705 = "Icom IC-705 Basic Manual"
r = rec('icom-ic-705')
r['usb'] = {"chip": "icom", "driver": "Icom USB Driver",
            "serial": [{"id": "A", "name": "IC-705 Serial Port A (CI-V)", "role": "cat"}, {"id": "B", "name": "IC-705 Serial Port B", "role": "aux"}],
            "audio": "USB Audio CODEC", "unknown_name": "IC-705", "verified": True,
            "src": B705 + ", p. 8-16 (USB SEND/Keying tip: a USB cable gives 2 COM ports; USB (B) Function: 'USB (A) is used for programming, or CI-V operation', port names once the USB driver is installed) and p. 13-2 (USB driver and installation guide from the Icom website)",
            "verify": "The audio name 'USB Audio CODEC' is not in the Icom manual: it is the Windows name of the built-in CODEC as users report it (the WSJT-X User Guide, Audio, notes the TI PCM2900-series CODEC used in many radios). The 'Other devices' name before the driver is installed is assumed.",
            "cat_baud": "The Basic Manual's SET > Connectors > CI-V lists CI-V Address (A4), CI-V Transceive and CI-V USB Echo Back; it has no USB baud-rate item."}
r['menu'] = [
    {"id": "usb_send", "label": "USB SEND", "path": "SET > Connectors > USB SEND/Keying", "options": ["OFF", "USB (A) DTR", "USB (A) RTS", "USB (B) DTR", "USB (B) RTS"], "default": "OFF",
     "note": "Sets the USB terminal of the transceiver to receive the SEND signal from the software on the PC. Select the same terminal as the terminal set by the software.",
     "verified": True, "src": B705 + ", p. 8-16", "verify": "The option names are not printed in the Basic Manual; they follow its USB (A) / USB (B) terms and the DTR / RTS lines."},
    {"id": "data_mod", "label": "DATA MOD", "path": "SET > Connectors > MOD Input", "options": ["MIC", "USB", "MIC,USB", "WLAN"], "default": "USB",
     "note": "In the SSB, AM or FM mode, selects the connector(s) to input the modulation signal when the Data mode is ON.",
     "verified": True, "src": B705 + ", p. 8-15", "verify": "The option list is not printed in the Basic Manual: MIC, USB and MIC,USB appear as the defaults of DATA MOD and DATA OFF MOD, WLAN as the 'WLAN MOD Level' input."}]

# ---------- Yaesu FT-891: USB side and three menu items ----------
O891 = "Yaesu FT-891 Operating Manual"
r = rec('yaesu-ft-891')
r['usb'] = {"chip": "cp210x", "driver": "Yaesu USB driver (Virtual COM Port)",
            "serial": [{"id": "enh", "name": "Silicon Labs Dual CP2105 USB to UART Bridge: Enhanced COM Port", "role": "cat"},
                       {"id": "std", "name": "Silicon Labs Dual CP2105 USB to UART Bridge: Standard COM Port", "role": "ptt"}],
            "unknown_name": "CP2105 Dual USB to UART Bridge Controller", "verified": False,
            "src": O891 + ", p. 26 (USB jack: 'To control the transceiver remotely from the computer, a USB driver is required'); port names and roles as described for Yaesu's virtual COM port driver (Enhanced: CAT, Standard: TX control), github-wiki-see.page/m/rfrht/FT-991A/wiki/The-Standard-COM-Port---what-is-that-and-its-use (same CP2105 bridge)",
            "verify": "Manual p. 26 also says audio input and output 'can also be done from the computer'. Digirig's FT-891 setup manual and user reports say the FT-891 has no USB sound card: its USB carries CAT and TX control, audio goes through the DATA jack. ShackVault follows the second; no audio entry."}
r['menu'] = [
    {"id": "cat_rate", "label": "CAT RATE", "path": "Menu 05-06", "options": ["4800", "9600", "19200", "38400"], "default": "4800", "unit": "bps", "verified": True, "src": O891 + ", p. 52 (menu table)"},
    {"id": "data_in", "label": "DATA IN SELECT", "path": "Menu 08-09", "options": ["MIC", "REAR"], "default": "REAR", "verified": True, "src": O891 + ", p. 53 (menu table)"},
    {"id": "data_ptt", "label": "DATA PTT SELECT", "path": "Menu 08-10", "options": ["DAKY", "RTS", "DTR"], "default": "DAKY", "verified": True, "src": O891 + ", p. 53 (menu table)",
     "note": "DAKY keys from the RTTY/DATA jack (pin 4 PTT, p. 26); RTS and DTR from the computer's virtual COM port.",
     "verify": "Which virtual COM port carries RTS/DTR is not in the menu table; Yaesu's driver notes give the Standard COM Port."}]

# ---------- Digirig Mobile: socket faces and USB side ----------
DGS = "Digirig getting-started page, digirig.net/getting-started-with-digirig-mobile/"
r = rec('digirig-mobile'); P = {p['id']: p for p in r['ports']}
P['usb'].update(face='left', pos=[0.5, 0.5]); P['audio'].update(face='right', pos=[0.3, 0.5]); P['cat'].update(face='right', pos=[0.7, 0.5])
r['look']['port_layout'] = {"verified": False, "src": "Digirig Mobile product image (digirig.net)", "verify": "USB-C on one end, the AUDIO and CAT jacks on the other; positions approximate."}
r['usb'] = {"chip": "cp210x", "driver": "Silicon Labs CP210x VCP", "serial": [{"id": "s", "name": "Silicon Labs CP210x USB to UART Bridge", "role": "ptt"}],
            "audio": "USB PnP Sound Device", "ptt": "RTS", "unknown_name": "CP2102 USB to UART Bridge Controller", "verified": True,
            "src": DGS + ": the sound card shows as 'USB PnP Sound Device', the serial port as a Silicon Labs CP210x COM port (may need the CP210x driver); PTT is keyed by RTS on that port; Windows may make the Digirig the default sound device",
            "verify": "The 'Other devices' name before the driver is installed is assumed."}
r = rec('digirig-dr-891-audio')
r['cable']['note'] = "Digirig AUDIO jack (TRRS: audio in/out and PTT) to the FT-891 RTTY/DATA jack (pin 2 DATA OUT, 4 PTT, 5 GND, 6 DATA IN)."
r['cable']['src'] = r['cable']['src'] + "; " + O891 + ", p. 26 (RTTY/DATA pin-out)"

# ---------- WSJT-X ----------
UG = "WSJT-X User Guide (doc/user_guide/en in the WSJT-X source): settings-radio, settings-audio, controls-functions-main-window"
put({"id": "wsjt-x", "brand": "WSJT-X", "model": "WSJT-X", "type": "software", "category": "SW-DIGI", "segment": "amateur", "status": "active",
     "software": {"radio": {"rig": "Radio type from the Rig list, or None for no CAT control",
                            "serial_port": "The COM port name that refers to the radio's virtual serial port or CAT interface",
                            "baud": [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200],
                            "ptt_method": ["VOX", "CAT", "DTR", "RTS"], "ptt_port": "For DTR or RTS: the serial port, which may be the same one as used for CAT",
                            "mode": ["None", "USB", "Data/Pkt"],
                            "test_cat": "Turns green when communication is established; red with an error message on failure",
                            "test_ptt": "Turns red if the rig has been keyed"},
                  "audio": {"input": "Soundcard input device", "output": "Soundcard output device",
                            "note": "If the output is also the computer's default audio device, turn off system sounds so they are not transmitted."},
                  "tune": "Toggles the program into Tx mode with an unmodulated carrier; the button is red while Tune is active."},
     "verified": True, "src": UG, "verify": "The baud list is the program's Radio tab, not printed in the guide.",
     "links": {"official_page": "https://wsjt.sourceforge.io/wsjtx.html", "scope": "product", "verified": True}})

# ---------- checks ----------
codes = {c['code']: c for c in T['connectors']['items']}
ids = {x['id'] for x in D}; types = {t['code'] for t in T['types']}; cats = {c['code'] for c in T['categories']}
for x in D:
    assert x['type'] in types and x['category'] in cats, x['id']
    for p in x.get('ports', []):
        assert p['conn'] in codes and p['sig'] in T['signals'], (x['id'], p)
        if 'pos' in p: assert all(0 <= v <= 1 for v in p['pos']), (x['id'], p['id'])
    for k in x.get('controls', []): assert k['face'] in ('front','rear','left','right','top','bottom') and all(0 <= v <= 1 for v in k['pos'])
    c = x.get('cable', {})
    for e in c.get('ends', []): assert e in codes, (x['id'], e)
    if 'base' in c: assert c['base'] in ids, x['id']
    for m in x.get('menu', []): assert m['default'] in m['options'], (x['id'], m['id'])
assert len(ids) == len(D)
assert ': null' not in json.dumps(D)
json.dump(D, open(out + '/ShackVault.json', 'w'), ensure_ascii=False, indent=2)
json.dump(T, open(out + '/ShackVault.taxonomy.json', 'w'), ensure_ascii=False, indent=2)
print(len(D), 'records')
