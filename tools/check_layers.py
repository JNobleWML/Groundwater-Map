"""Nightly check that every SLIP map layer the site uses still exists.
Reads index.html and js/*.js, collects (service, layer id) pairs, asks SLIP for each layer's metadata
and prints a markdown summary. Exit code 1 if any layer is missing or erroring."""
import json, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

BASE = 'https://public-services.slip.wa.gov.au/public/rest/services/SLIP_Public_Services/'
SVC = r"(?:\.\./Land_Monitor/Land_Monitor|[A-Z][A-Za-z_]+)"
import glob, os
root = sys.argv[1] if len(sys.argv) > 1 else '.'
if os.path.isfile(root): root = os.path.dirname(root) or '.'
html = '\n'.join(open(f, encoding='utf-8').read() for f in [os.path.join(root, 'index.html')] + sorted(glob.glob(os.path.join(root, 'js', '*.js'))))
pairs = {}
def add(svc, ids, where):
    for i in str(ids).split(','):
        i = i.strip()
        if i.isdigit():
            pairs.setdefault((svc, int(i)), where)
# OVL/SWL style: 'Svc','1,2' or 'Svc',1  (QL style: 'Name','Svc',12,...)
for m in re.finditer(r"'(" + SVC + r")',\s*(?:'([\d,]+)'|(\d+))", html):
    svc = m.group(1)
    if svc in ('Water','Geology','Soils','Planning','Terrain','Imagery'): pass
    add(svc, m.group(2) or m.group(3), 'js')
# IMGS json: "Svc",[["label","ids"],...]
for m in re.finditer(r'"(' + SVC + r')",(\[\[.*?\]\])', html):
    try:
        for _, ids in json.loads(m.group(2)): add(m.group(1), ids, 'imagery')
    except Exception: pass
# OVL.push json: ["id","Group","Label","Svc","ids",...]
for m in re.finditer(r'\["\w+","[^"]+","[^"]+","(' + SVC + r')","([\d,]+)"', html):
    add(m.group(1), m.group(2), 'overlay')
# LQL soil-landscape land qualities: ['key',id,'Label','DPIRD-xxx']
for m in re.finditer(r"\['\w+',(\d+),'[^']+','DPIRD-\d{3}'\]", html):
    add('Soil_Landscape', m.group(1), 'land quality')
known = {'Industry_and_Mining','Geology_and_Soils_Map','Soil_Landscape','Soil_Risk_Map','Water','Environment','Property_and_Planning',
         'Places_and_Addresses','Imagery_and_Maps','Historic_Imagery','DMIRS_Imagery_Service','Terrain','Boundaries','People_and_Society',
         'Infrastructure_and_Utilities','Bush_Fire_Prone_Areas','Transport','../Land_Monitor/Land_Monitor'}
pairs = {k: v for k, v in pairs.items() if k[0] in known}

def check(k):
    svc, lid = k
    url = (f'{BASE}{svc}/MapServer/{lid}?f=json').replace('SLIP_Public_Services/../', '')
    for t in range(3):
        try:
            d = json.load(urllib.request.urlopen(url, timeout=60))
            if 'error' in d: return k, 'error: ' + str(d['error'].get('message'))
            return k, 'ok ' + d.get('name', '')
        except Exception as e:
            err = str(e); time.sleep(5 * (t + 1))
    return k, 'unreachable: ' + err

with ThreadPoolExecutor(6) as ex:
    res = sorted(ex.map(check, pairs))
bad = [(k, r) for k, r in res if not r.startswith('ok')]
print(f'# SLIP layer check\n\n{len(res)} layers checked, {len(bad)} problem(s).\n')
for (svc, lid), r in bad: print(f'- `{svc}/{lid}`: {r}')
sys.exit(1 if bad else 0)
