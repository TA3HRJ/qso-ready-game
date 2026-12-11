"""Build QSO Ready: embed a ShackVault slice into the game page.
usage: python3 build.py <ShackVault out dir>"""
import re
import json, sys, os
H = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1]
D = {r['id']: r for r in json.load(open(out + '/ShackVault.json'))}
T = json.load(open(out + '/ShackVault.taxonomy.json'))

# every record a mission uses (missions live in src/game.js)
USED = ['icom-ic-705', 'yaesu-ft-891', 'generic-psu-13v8-10a', 'generic-psu-13v8-25a', 'icom-opc-2421', 'yaesu-ft-891-dc', 'generic-dc-pp-6',
        'diamond-cp-vu8', 'surecom-sw-102', 'surecom-sw-102hf', 'generic-coax-rg58-pl259-pl259-1m', 'generic-coax-rg58-bnc-pl259-1m',
        'generic-coax-rg213-pl259-pl259-15m', 'generic-rg-58', 'generic-rg-213',
        'generic-laptop', 'digirig-mobile', 'digirig-dr-891-audio', 'generic-usb-microb-a-1m', 'generic-usb-microb-a-charge-1m', 'generic-usb-b-a-1m',
        'generic-usb-c-a-1m', 'wsjt-x',
        'icom-ic-7300', 'kenwood-tm-v71a', 'icom-ic-7300-dc', 'kenwood-pg-20', 'comet-gp-9', 'hustler-6btv', 'diamond-mx-62m', 'diamond-mx-2000',
        'icom-ic-7610', 'icom-ic-9700', 'icom-ic-7610-dc', 'icom-ic-9700-dc', 'generic-router-wifi', 'generic-lan-cat5e-2m',
        'yaesu-ftm-300dr', 'icom-ic-2730a', 'anytone-at-778uv', 'yaesu-ftm-300dr-dc', 'icom-ic-2730a-dc', 'anytone-at-778uv-dc',
        'icom-ah-705', 'icom-ah705-coax', 'generic-atu-auto', 'generic-endfed-wire', 'generic-coax-rg213-pl259-pl259-10m', 'generic-vertical-2m', 'generic-vertical-70cm', 'diamond-gzv4000', 'diamond-cx-210a', 'generic-coax-tee-uhf',
        'diamond-x50n', 'diamond-x510n', 'diamond-rh770', 'nagoya-na-771', 'arrow-ii-146-437-10wbp',
        'adapter-bnc-f-bnc-f', 'adapter-n-f-pl259', 'adapter-n-m-so239', 'adapter-pl259-pl259', 'adapter-pl259-bnc-f', 'adapter-sma-f-bnc-f', 'adapter-sma-m-bnc-f', 'adapter-so239-so239', 'adapter-so239-bnc-m', 'icom-ic-7300mk2', 'icom-ic-7300mk2-dc']
KEEP = ['id', 'src', 'brand', 'model', 'type', 'ports', 'controls', 'power_in', 'output', 'cable', 'tx_power_max_w', 'rf', 'bands', 'usb', 'menu', 'pc', 'software', 'specs', 'network']
def slim(r):
    o = {k: r[k] for k in KEEP if k in r}
    if 'look' in r:
        lk = r['look']; o['look'] = {k: lk[k] for k in ('dims_mm', 'layout', 'port_layout', 'height_m') if k in lk}
    return o
dev = {i: slim(D[i]) for i in USED}

codes = set()
for r in dev.values():
    codes |= {p['conn'] for p in r.get('ports', [])}
    codes |= set(r.get('cable', {}).get('ends', []))
items = {c['code']: c for c in T['connectors']['items']}
codes |= {items[c]['mates'] for c in list(codes)}
conn = {c: {k: items[c][k] for k in ('mates', 'gender', 'tr', 'en')} for c in sorted(codes)}

# the whole database rides along as a browsable catalog (slim rows); only USED records are playable
def row(r):
    o={'id':r['id'],'b':r['brand'],'m':r['model'],'t':r['type']}
    if r.get('bands'):o['bd']=r['bands']
    w=r.get('tx_power_max_w')
    if w:o['w']=w
    if r.get('release_year'):o['y']=r['release_year']
    if r.get('form_factor'):o['ff']=r['form_factor']
    ln=(r.get('links') or {}).get('official_page')
    if ln and ln.startswith('https://'):o['u']=ln
    if r.get('notes'):o['n']=r['notes'] if isinstance(r['notes'],str) else None
    if any(p.get('pos') for p in r.get('ports',[])):o['full']=1
    return o
ALL=[row(D[i]) for i in sorted(USED)]# only records the game can play: half-filled ones would confuse
hrd = sorted({(r['brand'] + ' ' + r['model']) for r in D.values() if r['type'] == 'transceiver'})
CAT = {'src': 'ShackVault', 'ver': T['schema_version'], 'dev': dev, 'conn': conn, 'hrd': hrd, 'all': ALL}
import base64
# aprsagent.com family look: assets/family.css (copy of _shared/aprsagent-site-standardi, standard 1.6) and the APRS-Agent mark
# are inlined, because the server hands out index.html only and the page must ask no other host
HEAD = open(H + '/src/head.html', encoding='utf-8').read()
assert '<!--FAMILY-->' in HEAD and '__MARK__' in HEAD
HEAD = HEAD.replace('<!--FAMILY-->', open(H + '/assets/family.css', encoding='utf-8').read().strip())
HEAD = HEAD.replace('__MARK__', 'data:image/svg+xml;base64,' + base64.b64encode(open(H + '/assets/aprsagent-mark.svg', 'rb').read()).decode())
page = HEAD + 'const CAT=' + json.dumps(CAT, ensure_ascii=False, separators=(',', ':')) + ';\n' \
       + open(H + '/src/game.js').read() + '}\n</script>\n'
open(H + '/qso-ready.html', 'w', encoding='utf-8', newline='\n').write(page)
print('qso-ready.html', len(page), 'bytes;', len(dev), 'records;', len(conn), 'connectors; schema', CAT['ver'])
# published copy (qsoready.aprsagent.com): a full document. qso-ready.html stays a fragment, its host and the tests add this wrapper themselves
os.makedirs(H + '/../docs', exist_ok=True)
# v46: the fragment's leading <title>/<meta>/<link> lines go into <head>: Chrome ignores icon links inside <body>
lead = re.match(r'(?:<(?:title>[^<]*</title|meta [^>]*|link [^>]*)>\n)+', page)
assert lead and 'rel="icon"' in lead.group(0), 'head tags must lead head.html'
doc = '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f6f3ea">\n' + lead.group(0) + '</head><body>' + page[lead.end():] + '</body></html>\n'
open(H + '/../docs/index.html', 'w', encoding='utf-8', newline='\n').write(doc)
