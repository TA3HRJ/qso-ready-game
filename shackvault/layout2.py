import json, sys
out = sys.argv[1]
D = json.load(open(out + '/ShackVault.json')); T = json.load(open(out + '/ShackVault.taxonomy.json'))
EXTRA = {
 'icom-ic-705': {"keyrows": [{"y": 0.9, "x0": 0.22, "x1": 0.66, "n": 5}]},
 'yaesu-ft-891': {"keyrows": [{"y": 0.82, "x0": 0.27, "x1": 0.67, "n": 6}], "rear_fins": [0.62, 0.97]},
 'motorola-gm660': {"keyrows": [{"y": 0.6, "x0": 0.24, "x1": 0.7, "n": 4}, {"y": 0.82, "x0": 0.24, "x1": 0.7, "n": 4}], "rear_fins": [0.6, 0.97]},
}
for r in D:
    if r['id'] in EXTRA: r['look']['layout'].update(EXTRA[r['id']])
T['schema_2_1']['look'] += " layout.keyrows [{y, x0, x1, n}] rows of keys on the front (0-1); layout.rear_fins [x0, x1] heatsink span on the rear."
json.dump(D, open(out + '/ShackVault.json', 'w'), ensure_ascii=False, indent=2)
json.dump(T, open(out + '/ShackVault.taxonomy.json', 'w'), ensure_ascii=False, indent=2)
ids = ['icom-ic-705', 'yaesu-ft-891', 'motorola-gm660']
keep = ('id', 'brand', 'model', 'ports', 'look', 'power_in', 'tx_power_max_w')
devs = [{k: r[k] for k in keep if k in r} for i in ids for r in D if r['id'] == i]
used = {p['conn'] for d in devs for p in d['ports']}
conn = {c['code']: {k: c[k] for k in ('en', 'tr', 'shape', 'gender')} for c in T['connectors']['items'] if c['code'] in used}
json.dump({"devices": devs, "conn": conn, "sig": T['signals']}, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':'))
print(sorted(used))
