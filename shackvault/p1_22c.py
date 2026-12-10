"""ShackVault 2.2 – additions for QSO Ready mission 3 (antenna): coax jumpers with fitted ends, SWR meter sockets and power key."""
import json, sys
out = sys.argv[1]
D = json.load(open(out + '/ShackVault.json')); T = json.load(open(out + '/ShackVault.taxonomy.json'))
def rec(i): return next(r for r in D if r['id'] == i)

# ---------- Surecom SW-102 / SW-102HF: sockets on the side faces, not on top ----------
M102 = "Surecom SW-102 user manual (up to V2.02): front picture and the TX / ANT side-panel pictures; 'TX: connect to radio RF output, ANT: connect to antenna or 50 Ω dummy load'"
for i, ok in (('surecom-sw-102', True), ('surecom-sw-102hf', False)):
    r = rec(i); P = {p['id']: p for p in r['ports']}
    P['tx'].update(face='left', pos=[0.5, 0.28]); P['ant'].update(face='right', pos=[0.5, 0.28]); P['usb'].update(face='right', pos=[0.5, 0.75])
    for p in r['ports']:
        p['verified'] = ok
        p['src'] = M102 if ok else M102 + " (same housing assumed for the HF model; its own sheet was not found)"
    if i == 'surecom-sw-102':
        for k in ('tx', 'ant'):
            P[k]['conn'] = 'uhf-f'
            P[k]['verify'] = "N and SO-239 versions exist; the station's unit is the SO-239 version (see data_notes)."
    r['look']['port_layout'] = {"verified": ok, "src": M102 if ok else M102 + " (HF model assumed to share the housing)",
                                "verify": "TX on the left side, ANT and micro-USB on the right side; positions measured from the pictures, about ±0.05."}
    r['look']['layout'].update(display={"kind": "lcd-mono", "rect": [0.12, 0.1, 0.62, 0.45]},
                               buttons=[{"pos": [0.24, 0.78], "color": "red", "label": "POWER / ENTER"},
                                        {"pos": [0.5, 0.78], "color": "blue", "label": "◄ / −"},
                                        {"pos": [0.76, 0.78], "color": "yellow", "label": "► / +"}])
    r['controls'] = [{"id": "power", "label": "POWER", "kind": "hold", "action": "power", "face": "front", "pos": [0.24, 0.78],
                      "note": "Red key: push and hold to switch on (manual, trouble-shooting 1). A user report gives 5-6 s. Auto power-off time is set in the menu.",
                      "verified": ok, "src": "Surecom SW-102 user manual (up to V2.02), trouble-shooting 1; DK8AR notes (DARC OV H33), p. 4"}]
    r['rf']['min_w'] = 0.5
    r['rf']['notes'] = (r['rf'].get('notes', '') + " Needs at least 0.5 W to read (manual, trouble-shooting 3 and 5).").strip()

# ---------- coax jumpers with fitted ends (game type records) ----------
STD = "Game type record: a typical ready-made coax jumper; ends per connector standards (IEC 61169 family; MIL-STD-348 for UHF)"
new = [
 ('generic-coax-rg58-pl259-pl259-1m', 'Coax jumper RG-58 PL-259–PL-259 1 m', 'generic-rg-58', ['uhf-m', 'uhf-m'], 1),
 ('generic-coax-rg58-bnc-pl259-1m', 'Coax jumper RG-58 BNC–PL-259 1 m', 'generic-rg-58', ['bnc-m', 'uhf-m'], 1),
 ('generic-coax-rg213-pl259-pl259-15m', 'Coax feed line RG-213 PL-259–PL-259 15 m', 'generic-rg-213', ['uhf-m', 'uhf-m'], 15)]
for i, m, base, ends, L in new:
    D[:] = [x for x in D if x['id'] != i]
    D.append({"id": i, "brand": "Generic", "model": m, "type": "cable", "category": "CBL-COAX", "segment": "amateur", "status": "active",
              "cable": {"kind": "coax", "base": base, "ends": ends, "len_m": L, "verified": False, "src": STD}})

# ---------- checks ----------
codes = {c['code']: c for c in T['connectors']['items']}
ids = {x['id'] for x in D}
for x in D:
    for p in x.get('ports', []):
        assert p['conn'] in codes and p['sig'] in T['signals'], (x['id'], p)
        if 'pos' in p: assert all(0 <= v <= 1 for v in p['pos']), (x['id'], p['id'])
    for k in x.get('controls', []): assert k['face'] in ('front','rear','left','right','top','bottom') and all(0 <= v <= 1 for v in k['pos'])
    c = x.get('cable', {})
    for e in c.get('ends', []): assert e in codes, (x['id'], e)
    if 'base' in c: assert c['base'] in ids, x['id']
assert len(ids) == len(D)
assert ': null' not in json.dumps(D)
json.dump(D, open(out + '/ShackVault.json', 'w'), ensure_ascii=False, indent=2)
print(len(D), 'records')
