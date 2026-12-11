"""Keep one row per bore across data/bores_<block>.json.

Model blocks overlap by a buffer, so export_web writes a bore near a block edge into each overlapping
block's file (v17: 108,008 rows for 90,052 bores, 3,455 classed differently between blocks).
Keep the row from the block whose sheet holds the bore; a bore outside every sheet keeps its first row.
Usage: python3 dedupe_bores.py <site dir>   (rewrites the bore files in place; safe to rerun)
"""
import json, os, sys

def dedupe(site):
    I = json.load(open(os.path.join(site, 'data/index.json')))
    S = [(m['sheet'], m['block']) for m in I['sheets']]
    def own(la, lo):
        for (W, Sx, E, N), b in S:
            if W <= lo < E and Sx <= la < N: return b
    F = {f: json.load(open(os.path.join(site, f))) for f in I['bore_files']}
    keep = {}
    for f, d in F.items():
        c = d['cols']; blk = f.split('bores_')[1][:-5]; ri, la, lo = c.index('ref'), c.index('lat'), c.index('lon')
        for n, r in enumerate(d['rows']):
            k = (r[ri], f"{r[la]:.5f}", f"{r[lo]:.5f}"); o = keep.get(k); ob = own(r[la], r[lo])
            if o is None or (o[2] != ob and blk == ob): keep[k] = (f, n, blk)
    win = {(f, n) for f, n, _ in keep.values()}
    tot = 0
    for f, d in F.items():
        tot += len(d['rows']); d['rows'] = [r for n, r in enumerate(d['rows']) if (f, n) in win]
        with open(os.path.join(site, f), 'w') as fh: json.dump(d, fh, separators=(',', ':'))
    print(f'bores: {tot} rows -> {len(win)} (one per bore)')

if __name__ == '__main__':
    dedupe(sys.argv[1])
