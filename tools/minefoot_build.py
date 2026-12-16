#!/usr/bin/env python3
"""Tang & Werner (2023) global mining footprint polygons -> WA web layer.

Source: Tang, L. & Werner, T.T. (2023) Global mining footprint mapped from high-resolution
satellite imagery. Communications Earth & Environment 4, 134. Data: zenodo.org/records/7894216, CC BY 4.0.
Input shapefile is EASE-Grid global cylindrical equal-area (metres). Output: data/minefoot.json,
[[commodity, area_ha, [[ring as flat lon,lat*1e5 ints], ...]], ...] clipped to WA land extent bbox.

Usage: python3 -I tools/minefoot_build.py "<path to 74548_projected polygons.shp>"
"""
import sys, json, os
import shapefile
from shapely.geometry import shape, box, mapping
from shapely.ops import transform
from pyproj import Transformer

shp = sys.argv[1]
SRC = ('+proj=cea +lon_0=0 +lat_ts=30 +x_0=0 +y_0=0 +datum=WGS84 +units=m +no_defs')  # matches the .prj
fwd = Transformer.from_crs('EPSG:4326', SRC, always_xy=True)
inv = Transformer.from_crs(SRC, 'EPSG:4326', always_xy=True)
wa = box(*fwd.transform(112.5, -35.6), *fwd.transform(129.01, -13.4))  # WA bbox in source metres (east edge 129 E)
r = shapefile.Reader(shp)
fields = [f[0] for f in r.fields[1:]]
out, n, tot = [], 0, 0
for sr in r.iterShapeRecords():
    tot += 1
    if not sr.shape.points:
        continue
    bb = sr.shape.bbox
    if not wa.intersects(box(*bb)):
        continue
    g = shape(sr.shape.__geo_interface__)
    if not g.is_valid:
        g = g.buffer(0)
    g = g.simplify(4, preserve_topology=True)  # 4 m tolerance in equal-area metres
    if g.is_empty:
        continue
    gl = transform(inv.transform, g)
    # keep only polygons whose centroid is west of the WA/NT-SA border (129 E)
    if gl.centroid.x > 129.0:
        continue
    a = dict(zip(fields, sr.record))
    polys = [gl] if gl.geom_type == 'Polygon' else list(gl.geoms)
    rings = []
    for p in polys:
        for ring in [p.exterior, *p.interiors]:
            flat = []
            for x, y in ring.coords:
                flat += [round(x * 1e5), round(y * 1e5)]
            rings.append(flat)
    out.append([str(a.get('Name', '')).strip(), round(float(a.get('Shape_Area', 0) or 0) / 1e4, 2), rings])
    n += 1
os.makedirs('data', exist_ok=True)
json.dump({'source': 'Tang & Werner (2023), Global mining footprint mapped from high-resolution satellite imagery, CC BY 4.0',
           'n': n, 'f': out}, open('data/minefoot.json', 'w'), separators=(',', ':'))
print(f'{tot:,} polygons read; {n:,} in WA; {os.path.getsize("data/minefoot.json")/1e6:.1f} MB')
