"""Repack web-map sheet PNGs (a/b/c/d: dmin+sd, d2000+flags, dmax, ground) into one gzip file per sheet, losslessly.

Layout (inside gzip): b'GW1' then 7 fields, each uint32 little-endian byte length + bytes:
  mask   packbits of nodata (dmin == 65535), MSB first
  dmin   MED-predicted residuals, zigzag, byte planes (lo, hi[, h2]) over valid pixels only
  d2d    d2000 - dmin, same coding
  dxd    dmax - dmin, same coding
  ground ground (dm), same coding
  sd     raw bytes over valid pixels
  flags  raw bytes over valid pixels
Nodata pixels are 0 in the predictor. Usage: python3 pack_sheets.py <site dir>  (rewrites data/index.json, deletes a-d PNGs)
"""
import sys, os, json, gzip
import numpy as np
from PIL import Image

def med(a):
    W = np.zeros_like(a); N = np.zeros_like(a); NW = np.zeros_like(a)
    W[:, 1:] = a[:, :-1]; N[1:, :] = a[:-1, :]; NW[1:, 1:] = a[:-1, :-1]
    hi, lo = np.maximum(W, N), np.minimum(W, N)
    return a - np.where(NW >= hi, lo, np.where(NW <= lo, hi, W + N - NW))

def planes(a, valid):
    z = med(a)[valid]; z = ((z << 1) ^ (z >> 63)).astype(np.uint64)
    out = [(z & 255).astype(np.uint8), ((z >> 8) & 255).astype(np.uint8)]
    if (z >> 16).any(): out.append((z >> 16).astype(np.uint8))
    return b''.join(p.tobytes() for p in out)

def pack(site, m):
    A, B, C, D = [np.array(Image.open(os.path.join(site, f))).astype(np.int64) for f in m['file']]
    dmin = A[..., 0] << 8 | A[..., 1]; d2 = B[..., 0] << 8 | B[..., 1]; dx = C[..., 0] << 8 | C[..., 1]
    nd = dmin == 65535; valid = ~nd
    assert ((d2 == 65535) == nd).all() and ((dx == 65535) == nd).all(), m['name']
    z = lambda a: np.where(nd, 0, a)
    g = (D[..., 0] << 8 | D[..., 1]) - 32768
    fields = [np.packbits(nd).tobytes(), planes(z(dmin), valid), planes(z(d2 - dmin), valid), planes(z(dx - dmin), valid),
              planes(z(g), valid), A[..., 2][valid].astype(np.uint8).tobytes(), B[..., 2][valid].astype(np.uint8).tobytes()]
    raw = b'GW1' + b''.join(len(f).to_bytes(4, 'little') + f for f in fields)
    fn = f"data/{m['name'].replace(' ', '_')}.bin"
    with open(os.path.join(site, fn), 'wb') as fh: fh.write(gzip.compress(raw, 9, mtime=0))
    return fn

if __name__ == '__main__':
    site = sys.argv[1]; p = os.path.join(site, 'data/index.json'); I = json.load(open(p))
    before = after = 0
    for m in I['sheets']:
        if 'data' in m and 'file' not in m: continue          # already packed
        before += sum(os.path.getsize(os.path.join(site, f)) for f in m['file'])
        m['data'] = pack(site, m); after += os.path.getsize(os.path.join(site, m['data']))
        for f in m.pop('file'): os.remove(os.path.join(site, f))
        m.pop('layers', None)
    json.dump(I, open(p, 'w'), separators=(',', ':'))
    print(f'{len(I["sheets"])} sheets: {before/1e6:.1f} MB -> {after/1e6:.1f} MB')
