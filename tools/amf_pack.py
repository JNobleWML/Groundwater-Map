#!/usr/bin/env python3
"""Pack the cleaned Abandoned Mine Features CSV (from amf_prep) into compact web tiles.
Row = [lat*1e5, lon*1e5, group, siteNo, wabminesNo, code1, code2, ...] with trailing zeros trimmed;
code k = index into index.json dict[k] (0 = blank). (c) State of WA (DMPE) 2026, CC BY 4.0."""
import sys, os, json, collections, shutil
import pandas as pd
TILE, BIN = 0.5, 0.05
d = pd.read_csv(sys.argv[1], dtype=str, keep_default_na=False)
G = ['ug', 'col', 'oc', 'sw', 'dump', 'inf', 'reh']
lat = pd.to_numeric(d.LATITUDE); lon = pd.to_numeric(d.LONGITUDE)
coded = [c for c in d.columns if c not in ('LATITUDE', 'LONGITUDE', 'GROUP', 'Site code', 'WABMINES no')]
dicts = {c: [''] + sorted(v for v in d[c].unique() if v != '') for c in coded}
idx = {c: {v: i for i, v in enumerate(dicts[c])} for c in coded}
codes = pd.DataFrame({c: d[c].map(idx[c]) for c in coded})
out = 'data/amf'; shutil.rmtree(out, ignore_errors=True); os.makedirs(out + '/t')
ix = ((lon - 112) // TILE).astype(int); iy = ((lat + 36) // TILE).astype(int)
gi = d.GROUP.map({g: i for i, g in enumerate(G)})
site = d['Site code'].str.lstrip('S').astype(int)
tiles = {}
for (a, b), rows in d.groupby([ix, iy]).groups.items():
    R = []
    for i in rows:
        c = codes.loc[i].tolist()
        while c and c[-1] == 0: c.pop()
        R.append([round(lat[i] * 1e5), round(lon[i] * 1e5), int(gi[i]), int(site[i]), d.at[i, 'WABMINES no']] + [int(x) for x in c])
    json.dump(R, open(f'{out}/t/{a}_{b}.json', 'w'), separators=(',', ':'))
    tiles[f'{a}_{b}'] = len(R)
bx = ((lon - 112) // BIN).astype(int); by = ((lat + 36) // BIN).astype(int)
ov = collections.Counter(zip(bx, by, gi))
ovl = [[round(-36 + (y + .5) * BIN, 3), round(112 + (x + .5) * BIN, 3), int(g), n] for (x, y, g), n in ov.items()]
meta = dict(groups=G, fields=coded, dict=dicts, tile=TILE, bin=BIN, tiles=tiles, count=len(d),
            byGroup={g: int((d.GROUP == g).sum()) for g in G}, observed='1999-2011', extract='04/11/2019',
            attribution='Abandoned Mines Inventory: based on Department of Mines, Petroleum and Exploration material, © State of Western Australia 2026, CC BY 4.0')
json.dump(meta, open(f'{out}/index.json', 'w'), separators=(',', ':'))
json.dump(ovl, open(f'{out}/ov.json', 'w'), separators=(',', ':'))
sz = sum(os.path.getsize(f'{out}/t/' + f) for f in os.listdir(out + '/t'))
print(f'{len(d):,} features, {len(tiles)} tiles, {sz/1e6:.1f} MB tiles, largest {max(tiles.values()):,} rows, index {os.path.getsize(out+"/index.json")/1e3:.0f} kB, overview {len(ovl):,} cells')
