#!/usr/bin/env python3
"""Abandoned Mine Features (DMPE, DASC product 'AbandonedMines') -> web map data.

Usage:
  python3 -I tools/amf_build.py profile <csv-or-zip>            # step 1: report every field, fill rate, type values
  python3 -I tools/amf_build.py build <csv-or-zip> [groups.json] # step 2: write data/amf/ tiles + overview

Schema-agnostic: keeps every column, finds coordinates and the feature-type field
itself, and reports what it chose so the choice can be checked.
Licence: CC BY 4.0, (c) State of Western Australia (Department of Mines, Petroleum and Exploration).
"""
import sys, os, re, io, json, math, zipfile, collections
import pandas as pd

TILE = 0.5      # degrees per data tile
BIN = 0.05      # degrees per overview bin
WA = dict(lat=(-36.0, -13.0), lon=(112.0, 129.5))


def read_any(path):
    """Read a CSV, or the first/largest CSV inside a zip."""
    if path.lower().endswith('.zip'):
        z = zipfile.ZipFile(path)
        csvs = sorted([n for n in z.namelist() if n.lower().endswith('.csv')],
                      key=lambda n: z.getinfo(n).file_size, reverse=True)
        if not csvs:
            sys.exit('No CSV inside the zip: ' + ', '.join(z.namelist()[:20]))
        print('Reading', csvs[0], 'from zip (others:', csvs[1:], ')')
        raw = z.read(csvs[0])
    else:
        raw = open(path, 'rb').read()
    for enc in ('utf-8-sig', 'cp1252', 'latin-1'):
        try:
            return pd.read_csv(io.BytesIO(raw), dtype=str, encoding=enc, keep_default_na=False, low_memory=False)
        except UnicodeDecodeError:
            continue
    sys.exit('Could not decode the CSV')


def num(s):
    return pd.to_numeric(s.str.strip().replace('', None), errors='coerce')


def find_coords(df):
    """Return (lat Series, lon Series, note)."""
    cols = {c.lower(): c for c in df.columns}
    def pick(pats):
        for p in pats:
            for lc, c in cols.items():
                if re.fullmatch(p, lc):
                    return c
    la = pick([r'lat(itude)?(_?gda(2020|94))?', r'.*latitude.*', r'lat.*', r'y', r'.*_y'])
    lo = pick([r'lon(g|gitude)?(_?gda(2020|94))?', r'.*longitude.*', r'lon.*', r'long.*', r'x', r'.*_x'])
    if la and lo:
        a, b = num(df[la]), num(df[lo])
        ok = a.between(*WA['lat']) & b.between(*WA['lon'])
        if ok.mean() > 0.5:
            find_coords.used = {la, lo}
            return a, b, f'lat={la}, lon={lo} ({ok.mean():.1%} inside WA)'
    # fall back: easting/northing + zone (MGA)
    ea = pick([r'east(ing)?.*', r'.*easting.*', r'mga_?e.*'])
    no = pick([r'north(ing)?.*', r'.*northing.*', r'mga_?n.*'])
    zn = pick([r'.*zone.*'])
    if ea and no:
        from pyproj import Transformer
        e, n = num(df[ea]), num(df[no])
        z = num(df[zn]).fillna(50).astype(int) if zn else pd.Series(50, index=df.index)
        lat = pd.Series(math.nan, index=df.index); lon = lat.copy()
        for zz in sorted(z.dropna().unique()):
            m = (z == zz) & e.notna() & n.notna()
            t = Transformer.from_crs(f'EPSG:{7800 + int(zz)}', 'EPSG:7844', always_xy=True)  # MGA2020 -> GDA2020
            x, y = t.transform(e[m].values, n[m].values)
            lon[m], lat[m] = x, y
        return lat, lon, f'from {ea}/{no} zone {zn or "50 assumed"} (MGA2020 assumed)'
    sys.exit('No coordinate columns found. Columns: ' + ', '.join(df.columns))


def type_candidates(df):
    """Low-cardinality text columns whose name suggests a feature type/class."""
    out = []
    for c in df.columns:
        lc = c.lower()
        u = df[c].nunique()
        if 1 < u <= 400 and re.search(r'type|class|categ|feature|desc|kind|group|status|rehab|condition', lc):
            out.append((c, u))
    return sorted(out, key=lambda x: x[1])


def profile(path):
    df = read_any(path)
    lat, lon, note = find_coords(df)
    lines = [f'# Abandoned Mine Features profile', f'Source: {os.path.basename(path)}',
             f'Records: {len(df):,}', f'Coordinates: {note}',
             f'Located in WA: {(lat.between(*WA["lat"]) & lon.between(*WA["lon"])).sum():,}', '',
             '## Fields', '| Field | Filled | Distinct | Examples |', '|---|---|---|---|']
    for c in df.columns:
        s = df[c].str.strip()
        filled = (s != '').mean()
        ex = '; '.join(s[s != ''].drop_duplicates().head(4).str.slice(0, 40))
        lines.append(f'| {c} | {filled:.0%} | {s[s != ""].nunique():,} | {ex} |')
    for c, u in type_candidates(df):
        vc = df[c].str.strip().replace('', '(blank)').value_counts()
        lines += ['', f'## {c} ({u} values)', '| Value | Count |', '|---|---|']
        lines += [f'| {k} | {v:,} |' for k, v in vc.items()]
    out = 'amf_profile.md'
    open(out, 'w').write('\n'.join(lines) + '\n')
    print('\n'.join(lines[:12]))
    print(f'... full profile in {out}')


def build(path, groups_path=None):
    df = read_any(path)
    lat, lon, note = find_coords(df)
    keep = lat.between(*WA['lat']) & lon.between(*WA['lon'])
    print(f'{len(df):,} records; {keep.sum():,} located ({note})')
    df, lat, lon = df[keep], lat[keep].round(5), lon[keep].round(5)
    # group mapping: {"field": "<type column>", "map": {"value": "voids"|"waste"|"infra"|"rehab"|"other"}}
    G = json.load(open(groups_path)) if groups_path else {'field': None, 'map': {}}
    tf = G.get('field') or (type_candidates(df)[0][0] if type_candidates(df) else None)
    grp = df[tf].str.strip().map(lambda v: G['map'].get(v, 'other')) if tf else pd.Series('other', index=df.index)
    used = getattr(find_coords, 'used', set())
    fields = [c for c in df.columns if c not in used and (df[c].str.strip() != '').any()]
    os.makedirs('data/amf/t', exist_ok=True)
    for f in os.listdir('data/amf/t'):
        os.remove(os.path.join('data/amf/t', f))
    ix = ((lon - 112) // TILE).astype(int); iy = ((lat + 36) // TILE).astype(int)
    tiles = {}
    vals = df[fields].apply(lambda s: s.str.strip())
    for (a, b), idx in vals.groupby([ix, iy]).groups.items():
        rows = [[float(lat[i]), float(lon[i]), grp[i]] + [v for v in vals.loc[i].tolist()] for i in idx]
        name = f'{a}_{b}'
        json.dump({'r': rows}, open(f'data/amf/t/{name}.json', 'w'), separators=(',', ':'))
        tiles[name] = len(rows)
    bx = ((lon - 112) // BIN).astype(int); by = ((lat + 36) // BIN).astype(int)
    ov = collections.Counter(zip(bx, by, grp))
    ovl = [[round(-36 + (y + .5) * BIN, 4), round(112 + (x + .5) * BIN, 4), g, n] for (x, y, g), n in ov.items()]
    meta = dict(fields=fields, typeField=tf, groups=G.get('map', {}), tile=TILE, bin=BIN, tiles=tiles,
                count=int(keep.sum()), byGroup=grp.value_counts().to_dict(),
                source=os.path.basename(path),
                attribution='Based on Department of Mines, Petroleum and Exploration material. '
                            '© State of Western Australia (DMPE) 2026, CC BY 4.0')
    json.dump(meta, open('data/amf/index.json', 'w'), separators=(',', ':'))
    json.dump(ovl, open('data/amf/ov.json', 'w'), separators=(',', ':'))
    size = sum(os.path.getsize(os.path.join('data/amf/t', f)) for f in os.listdir('data/amf/t'))
    print(f'type field: {tf}; groups: {meta["byGroup"]}; {len(tiles)} tiles, {size/1e6:.1f} MB; overview {len(ovl):,} bins')


if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] not in ('profile', 'build'):
        sys.exit(__doc__)
    profile(sys.argv[2]) if sys.argv[1] == 'profile' else build(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
