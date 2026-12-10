"""ShackVault 2.2 – verification pass against the makers' manuals (run after p1_22.py)."""
import json, sys
out = sys.argv[1]
D = json.load(open(out + '/ShackVault.json')); T = json.load(open(out + '/ShackVault.taxonomy.json'))
def rec(i): return next(r for r in D if r['id'] == i)
def port(r, i): return next(p for p in r['ports'] if p['id'] == i)

T['schema_2_2']['faces'] += " On the top and bottom faces the front edge is at the bottom (y=1), as seen from above while standing in front of the unit."

# ---------- IC-705: Basic Manual p. 2-1 (front panel) and p. 2-3 (side panels figure) ----------
M705 = "Icom IC-705 Basic Manual, p. 2-3 (side panels figure and callouts 1-9)"
r = rec('icom-ic-705')
pos = {  # measured from the figure; right side: SEND/ALC, TUNER, KEY, microUSB in one column near the front, DC 13.8 V further back
 'send': [0.29, 0.2], 'tuner': [0.29, 0.33], 'key': [0.29, 0.66], 'usb': [0.29, 0.86], 'dc': [0.56, 0.68],
 # left side: ANT top rear, SP/MIC under one cover near the front, GND below ANT
 'ant': [0.66, 0.26], 'sp': [0.21, 0.36], 'mic': [0.21, 0.5], 'gnd': [0.57, 0.74]}
for p in r['ports']:
    if p['id'] in pos:
        p['pos'] = pos[p['id']]; p['verified'] = True; p['src'] = M705
        p.pop('verify', None)
port(r, 'send')['src'] += "; connector information p. 13-3 (3.5 mm plug)"
for i in ('sp', 'mic'):
    port(r, i)['verify'] = "SP (3.5 mm) and MIC (2.5 mm) sit together under one cover marked SP/MIC; their order inside the cover is drawn, not measured."
r['look']['port_layout'] = {"verified": True, "src": M705 + ". The microSD card slot (callout 9, left side) is not a cable port and is not listed.",
                            "verify": "Positions measured from the manual drawing, about ±0.05."}
r['controls'] = [{"id": "power", "label": "POWER", "kind": "push", "action": "power", "face": "front", "pos": [0.07, 0.42],
                  "note": "Push to switch on; hold for 1 second to switch off. The POWER indicator above it lights green while on.",
                  "verified": True, "src": "Icom IC-705 Basic Manual, p. 2-1 (front panel, callouts 2-3)"}]

# ---------- FT-891: Operating Manual p. 17 (front/top), p. 24-26 (rear panel figure and callouts 1-10) ----------
M891 = "Yaesu FT-891 Operating Manual, p. 24-26 (rear panel figure and callouts 1-10)"
r = rec('yaesu-ft-891')
if not any(p['id'] == 'rem' for p in r['ports']):
    r['ports'].append({"id": "rem", "label": "REM/ALC", "conn": "jack35", "sig": "ctl", "face": "rear"})
pos = {  # top row left→right: GND, firmware switch, TUN/LIN, DATA, USB, REM/ALC, KEY, EXT SPKR; ANT bottom left; DC IN bottom right
 'gnd': [0.08, 0.28], 'tuner': [0.25, 0.28], 'data': [0.37, 0.28], 'usb': [0.49, 0.28], 'rem': [0.6, 0.28],
 'key': [0.68, 0.28], 'ext-sp': [0.76, 0.28], 'ant': [0.14, 0.61], 'dc': [0.89, 0.67]}
for p in r['ports']:
    if p['id'] in pos:
        p['pos'] = pos[p['id']]; p['verified'] = True; p['src'] = M891; p.pop('verify', None)
port(r, 'tuner')['src'] += " (8-pin mini-DIN pin list: TX INH, RESET, BAND C, RX D, TX D, GND, TX GND, +13 V OUT)"
port(r, 'data')['src'] += " (6-pin mini-DIN RTTY/DATA)"
port(r, 'key')['src'] += " ('3.5 mm, 3-contact jack'; inserting or removing the key plug while on may switch the radio to transmit)"
port(r, 'ext-sp')['src'] += " (mono jack, 4-8 Ω; plugging in mutes the internal speaker)"
port(r, 'rem')['src'] = M891 + " (optional FH-2 keypad, or external ALC input from a linear amplifier; 3.5 mm plug)"
port(r, 'rem')['verified'] = True
d = port(r, 'dc'); d['conn'] = 'dc-4pin'
d['src'] = M891 + " (4-pin DC IN, two − pins on the left and two + pins on the right; 'at least 23 A @ 13.8 VDC')"
port(r, 'ant')['src'] += " (M-type / SO-239, 50 Ω, HF and 50 MHz)"
order = ['ant', 'dc', 'gnd', 'tuner', 'data', 'usb', 'rem', 'key', 'ext-sp', 'mic']
r['ports'].sort(key=lambda p: order.index(p['id']) if p['id'] in order else 99)
r['look']['port_layout'] = {"verified": True, "src": M891 + ". The firmware update switch (callout 2, between GND and TUN/LIN) is not a cable port and is not listed.",
                            "verify": "Positions measured from the manual drawing, about ±0.05. The front MIC jack position is still approximate."}
r['controls'] = [{"id": "power", "label": "PWR/LOCK", "kind": "hold", "action": "power", "face": "top", "pos": [0.87, 0.9],
                  "note": "Press and hold to switch on or off. A short press locks the main dial.",
                  "verified": True, "src": "Yaesu FT-891 Operating Manual, p. 17 (front panel controls, callout 3: top of the body, right side)"}]
pi = r['power_in']
pi['psu_min_a'] = 23
pi['src'] = pi['src'].replace("at least 25 A", "at least 23 A").replace("('at least 25 A @ 13.8 VDC'; 25 A blade fuse)", "")
pi['notes'] = pi['notes'].replace("Requires a 25 A fuse.", "The supplied DC cable carries a 25 A fuse (spare 25 A fuse in the box, p. 4).")

c = rec('yaesu-ft-891-dc')['cable']
c['ends'][0] = 'dc-4pin-m'; c['verified'] = True
c['src'] = "FT-891 Operating Manual p. 4 (supplied 'DC power cable w/Fuse', spare 25 A fuse) and p. 26 (4-pin DC IN); red lead to +"
c['fuse_a'] = 25; c['verify'] = "Part number and length not found yet."

# ---------- checks ----------
codes = {c['code']: c for c in T['connectors']['items']}
for x in D:
    for p in x.get('ports', []):
        assert p['conn'] in codes and p['sig'] in T['signals'], (x['id'], p)
        if 'pos' in p: assert all(0 <= v <= 1 for v in p['pos']), (x['id'], p['id'])
    for k in x.get('controls', []): assert k['face'] in ('front','rear','left','right','top','bottom') and all(0 <= v <= 1 for v in k['pos'])
    for e in x.get('cable', {}).get('ends', []): assert e in codes, (x['id'], e)
assert ': null' not in json.dumps(D)
json.dump(D, open(out + '/ShackVault.json', 'w'), ensure_ascii=False, indent=2)
json.dump(T, open(out + '/ShackVault.taxonomy.json', 'w'), ensure_ascii=False, indent=2)
print(len(D), 'records; IC-705 ports', len(rec('icom-ic-705')['ports']), '; FT-891 ports', len(rec('yaesu-ft-891')['ports']))
