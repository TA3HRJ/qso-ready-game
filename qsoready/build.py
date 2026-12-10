"""Build QSO Ready: embed a ShackVault slice into the game page.
usage: python3 build.py <ShackVault out dir>"""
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
def fonts():  # self-hosted fonts (SIL OFL 1.1, qsoready/fonts/OFL-*.txt), embedded so the page asks no third party
    css = []
    for f in json.load(open(H + '/fonts/faces.json', encoding='utf-8')):
        b64 = base64.b64encode(open(H + '/fonts/' + f['file'], 'rb').read()).decode()
        w = str(f['w'][0]) if f['w'][0] == f['w'][1] else '%d %d' % tuple(f['w'])
        css.append("@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}" % (f['family'], w, b64, f['range']))
    return '<style>' + ''.join(css) + '</style>'
HEAD = open(H + '/src/head.html', encoding='utf-8').read()
assert '<!--FONTS' in HEAD
HEAD = HEAD[:HEAD.index('<!--FONTS')] + fonts() + HEAD[HEAD.index('-->', HEAD.index('<!--FONTS')) + 3:]
page = HEAD + 'const CAT=' + json.dumps(CAT, ensure_ascii=False, separators=(',', ':')) + ';\n' \
       + open(H + '/src/game.js').read() + '}\n</script>\n'
open(H + '/qso-ready.html', 'w', encoding='utf-8', newline='\n').write(page)
print('qso-ready.html', len(page), 'bytes;', len(dev), 'records;', len(conn), 'connectors; schema', CAT['ver'])
# published copy (qsoready.aprsagent.com): a full document. qso-ready.html stays a fragment, its host and the tests add this wrapper themselves
os.makedirs(H + '/../docs', exist_ok=True)
doc = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>' + page + '</body></html>\n'
open(H + '/../docs/index.html', 'w', encoding='utf-8', newline='\n').write(doc)
