// Build coarse overview sheets for fast first paint: every packed sheet (data/<name>.bin, see pack_sheets.py)
// is decoded, sampled every F-th cell (the cell nearest each F x F block centre, so values stay real model values),
// and re-packed in the same GW1 format to data/ov/<name>.bin. Adds "ov": {data, nx, ny, px} to each sheet in data/index.json.
// Usage: node tools/overview.mjs <site dir> [factor=4]
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
const site = process.argv[2], F = +(process.argv[3] || 4), KEY = F === 4 ? 'ov' : 'ov' + F, DIR = 'data/' + KEY;   // F=8 -> data/ov8, key "ov8" (phones)
const P = path.join(site, 'data/index.json'), I = JSON.parse(fs.readFileSync(P));
fs.mkdirSync(path.join(site, DIR), { recursive: true });

function decode(buf, nx, ny) {                       // same as the page's worker decoder
  let b = buf[0] === 0x1f && buf[1] === 0x8b ? zlib.gunzipSync(buf) : buf;
  const n = nx * ny, dv = new DataView(b.buffer, b.byteOffset, b.byteLength), Fl = []; let o = 3;
  for (let k = 0; k < 7; k++) { const L = dv.getUint32(o, true); Fl.push(b.subarray(o + 4, o + 4 + L)); o += 4 + L }
  const nd = new Uint8Array(n); let V = 0; for (let i = 0; i < n; i++) { nd[i] = Fl[0][i >> 3] >> (7 - (i & 7)) & 1; V += 1 - nd[i] }
  const dec = p => { const Pn = p.length / V, a = new Int32Array(n); let k = 0, i = 0;
    for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++, i++) { if (nd[i]) continue;
      const W = c ? a[i - 1] : 0, N = r ? a[i - nx] : 0, NW = r && c ? a[i - nx - 1] : 0, hi = W > N ? W : N, lo = W > N ? N : W,
        z = Pn > 2 ? p[k] | p[k + V] << 8 | p[k + 2 * V] << 16 : p[k] | p[k + V] << 8; k++;
      a[i] = (NW >= hi ? lo : NW <= lo ? hi : W + N - NW) + ((z >>> 1) ^ -(z & 1)) } return a };
  const dm = dec(Fl[1]), d2 = dec(Fl[2]), dx = dec(Fl[3]), g = dec(Fl[4]), sd = new Uint8Array(n), fl = new Uint8Array(n);
  for (let i = 0, k = 0; i < n; i++) if (!nd[i]) { sd[i] = Fl[5][k]; fl[i] = Fl[6][k++]; d2[i] += dm[i]; dx[i] += dm[i] }   // d2000, dmax back to absolute
  return { nd, dm, d2, dx, g, sd, fl };
}

function encode(A, nx, ny) {                         // mirror of pack_sheets.py
  const n = nx * ny, valid = []; for (let i = 0; i < n; i++) if (!A.nd[i]) valid.push(i);
  const V = valid.length, mask = Buffer.alloc(Math.ceil(n / 8));
  for (let i = 0; i < n; i++) if (A.nd[i]) mask[i >> 3] |= 128 >> (i & 7);
  const planes = a => { const z = new Float64Array(V); let big = false;
    for (let j = 0; j < V; j++) { const i = valid[j], r = Math.floor(i / nx), c = i % nx;
      const W = c ? a[i - 1] : 0, N = r ? a[i - nx] : 0, NW = r && c ? a[i - nx - 1] : 0, hi = Math.max(W, N), lo = Math.min(W, N);
      const e = a[i] - (NW >= hi ? lo : NW <= lo ? hi : W + N - NW), zz = e >= 0 ? 2 * e : -2 * e - 1; z[j] = zz; if (zz >= 65536) big = true }
    const np_ = big ? 3 : 2, out = Buffer.alloc(V * np_);
    for (let j = 0; j < V; j++) { const zz = z[j]; out[j] = zz & 255; out[j + V] = (zz >> 8) & 255; if (big) out[j + 2 * V] = (zz >> 16) & 255 }
    return out };
  const z0 = a => { const b = new Int32Array(n); for (let i = 0; i < n; i++) b[i] = A.nd[i] ? 0 : a[i]; return b };
  const d2d = new Int32Array(n), dxd = new Int32Array(n); for (let i = 0; i < n; i++) { d2d[i] = A.d2[i] - A.dm[i]; dxd[i] = A.dx[i] - A.dm[i] }
  const sd = Buffer.from(valid.map(i => A.sd[i])), fl = Buffer.from(valid.map(i => A.fl[i]));
  const fields = [mask, planes(z0(A.dm)), planes(z0(d2d)), planes(z0(dxd)), planes(z0(A.g)), sd, fl];
  const parts = [Buffer.from('GW1')]; for (const f of fields) { const L = Buffer.alloc(4); L.writeUInt32LE(f.length); parts.push(L, f) }
  return zlib.gzipSync(Buffer.concat(parts), { level: 9 });
}

let before = 0, after = 0;
for (const m of I.sheets) {
  const buf = fs.readFileSync(path.join(site, m.data)); before += buf.length;
  const A = decode(buf, m.nx, m.ny), onx = Math.ceil(m.nx / F), ony = Math.ceil(m.ny / F), n = onx * ony, h = F >> 1;
  const B = { nd: new Uint8Array(n).fill(1), dm: new Int32Array(n), d2: new Int32Array(n), dx: new Int32Array(n), g: new Int32Array(n), sd: new Uint8Array(n), fl: new Uint8Array(n) };
  for (let r = 0; r < ony; r++) for (let c = 0; c < onx; c++) {
    const R = Math.min(r * F + h, m.ny - 1), C = Math.min(c * F + h, m.nx - 1), j = r * onx + c;
    let i = R * m.nx + C;
    if (A.nd[i]) {                                   // centre is nodata (often just outside the sheet edge): use the valid cell nearest the centre,
      let bd = 1e9; i = -1;                          // otherwise sheet edges show as hairline gaps in the coarse map
      for (let rr = r * F; rr < Math.min(r * F + F, m.ny); rr++) for (let cc = c * F; cc < Math.min(c * F + F, m.nx); cc++) {
        const q = rr * m.nx + cc; if (A.nd[q]) continue; const dd = (rr - R) ** 2 + (cc - C) ** 2; if (dd < bd) { bd = dd; i = q } }
      if (i < 0) continue }
    B.nd[j] = 0; for (const k of ['dm', 'd2', 'dx', 'g', 'sd', 'fl']) B[k][j] = A[k][i] }
  const out = encode(B, onx, ony), fn = DIR + '/' + path.basename(m.data);
  fs.writeFileSync(path.join(site, fn), out); after += out.length;
  const C = decode(out, onx, ony);                    // round-trip check
  for (let j = 0; j < n; j++) if (C.nd[j] !== B.nd[j] || (!B.nd[j] && (C.dm[j] !== B.dm[j] || C.g[j] !== B.g[j] || C.dx[j] !== B.dx[j] || C.sd[j] !== B.sd[j]))) throw new Error('round trip ' + m.name);
  m[KEY] = { data: fn, nx: onx, ny: ony, px: m.px * F };
}
fs.writeFileSync(P, JSON.stringify(I));
console.log(`${I.sheets.length} sheets: full ${(before / 1e6).toFixed(1)} MB, overview ${(after / 1e6).toFixed(1)} MB (1/${F} cells per side, round trip ok)`);
