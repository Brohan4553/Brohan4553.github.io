/* Looks at one photo and says which of 101 dishes it most resembles. Runs here, in a worker: the photo never leaves the phone.
   Model: MobileNetV2 trained on Food-101 (github.com/WuQiangJP/food-prediction, weights by AlexKoff88). */
let M, wait;
const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u };
const load = () => wait ||= fetch('data/model.json').then(r => { if (!r.ok) throw Error('model ' + r.status); return r.json() }).then(d => {
  const w = new Int8Array(bytes(d.w).buffer), f = new Float32Array(bytes(d.f).buffer); let a = 0, b = 0;
  M = d.ops.map(o => { if (o[0] !== 'c' && o[0] !== 'd') return { o };
    const n = o[3], m = o[0] === 'c' ? o[4] * o[5] * o[5] : o[4], W = new Float32Array(n * m); for (let i = 0; i < n; i++) { const s = f[b + i]; for (let j = 0; j < m; j++) W[i * m + j] = w[a + i * m + j] * s }
    const B = f.slice(b + n, b + 2 * n); a += n * m; b += 2 * n; return { o, W, B } }); return true }).catch(e => { wait = null; throw e });

const conv = (x, { o, W, B }) => {
  const [, , , n, ci, k, s, relu] = o, { c, h, w, d } = x, H = Math.ceil(h / s), V = Math.ceil(w / s), out = new Float32Array(n * H * V), L = H * V, clip = (p, b) => { for (let i = p; i < p + L; i++) { let v = out[i] + b; if (relu) v = v < 0 ? 0 : v > 6 ? 6 : v; out[i] = v } };
  if (k === 1) { for (let q = 0; q < n; q++) { const O = out.subarray(q * L, q * L + L), z = q * ci; let i = 0;
    for (; i + 3 < ci; i += 4) { const w0 = W[z + i], w1 = W[z + i + 1], w2 = W[z + i + 2], w3 = W[z + i + 3], a = i * L, b = a + L, e = b + L, g = e + L; for (let j = 0; j < L; j++) O[j] += w0 * d[a + j] + w1 * d[b + j] + w2 * d[e + j] + w3 * d[g + j] }
    for (; i < ci; i++) { const w0 = W[z + i], a = i * L; for (let j = 0; j < L; j++) O[j] += w0 * d[a + j] } clip(q * L, B[q]) } return { c: n, h: H, w: V, d: out } }
  for (let q = 0; q < n; q++) { for (let i = 0; i < ci; i++) { const S = (ci === 1 ? q : i) * h * w, z = (q * ci + i) * 9;
      const a = W[z], b = W[z + 1], e = W[z + 2], g = W[z + 3], m = W[z + 4], r = W[z + 5], t = W[z + 6], u = W[z + 7], v = W[z + 8];
      for (let y = 0; y < H; y++) { const Y = y * s, R = S + Y * w, up = Y > 0, dn = Y + 1 < h, P = q * L + y * V;
        for (let l = 0; l < V; l++) { const X = l * s, lf = X > 0, rt = X + 1 < w, p = R + X; let A = g * (lf ? d[p - 1] : 0) + m * d[p] + (rt ? r * d[p + 1] : 0);
          if (up) A += (lf ? a * d[p - w - 1] : 0) + b * d[p - w] + (rt ? e * d[p - w + 1] : 0); if (dn) A += (lf ? t * d[p + w - 1] : 0) + u * d[p + w] + (rt ? v * d[p + w + 1] : 0); out[P + l] += A } } }
    clip(q * L, B[q]) } return { c: n, h: H, w: V, d: out } };

const run = d => { const V = [{ c: 3, h: 224, w: 224, d }], last = {}; M.forEach(({ o }, i) => { last[o[1]] = i; if (o[0] === 'a') last[o[2]] = i });
  let out; M.forEach((m, i) => { const o = m.o, x = V[o[1]];
    if (o[0] === 'c') V[o[2]] = conv(x, m);
    else if (o[0] === 'a') { const y = V[o[2]].d, z = new Float32Array(y.length); for (let j = 0; j < z.length; j++) z[j] = x.d[j] + y[j]; V[o[3]] = { ...x, d: z } }
    else if (o[0] === 'g') { const L = x.h * x.w, z = new Float32Array(x.c); for (let q = 0; q < x.c; q++) { let s = 0; for (let j = q * L; j < q * L + L; j++) s += x.d[j]; z[q] = s / L } V[o[2]] = { c: x.c, h: 1, w: 1, d: z } }
    else { const [, , , n, k] = o; out = new Float32Array(n); for (let q = 0; q < n; q++) { let s = m.B[q]; for (let j = 0; j < k; j++) s += m.W[q * k + j] * x.d[j]; out[q] = s } }
    for (const k of [o[1], o[0] === 'a' ? o[2] : -1]) if (last[k] === i) V[k] = null }); return out };

/* rgba 224x224 in, chances out */
const prep = px => { const d = new Float32Array(3 * 50176), m = [.485, .456, .406], s = [.229, .224, .225]; for (let c = 0; c < 3; c++) for (let i = 0; i < 50176; i++) d[c * 50176 + i] = (px[i * 4 + c] / 255 - m[c]) / s[c]; return d };
const soft = v => { const m = Math.max(...v), e = v.map(x => Math.exp(x - m)), t = e.reduce((a, b) => a + b, 0); return e.map(x => x / t) };

if (typeof importScripts === 'function') onmessage = async ({ data: { id, px } }) => { try { await load(); if (!px) return postMessage({ id, ready: true }); const t = performance.now(), p = soft(run(prep(px))); postMessage({ id, ms: performance.now() - t, top: [...p].map((v, i) => [i, v]).sort((a, b) => b[1] - a[1]).slice(0, 6) }) } catch (e) { postMessage({ id, error: String(e) }) } };
