/* PARTES DO SPRITE para as skins (roda offline, tools/build_skin_mascaras.cjs).
   Em cada quadro 320x260 separa pele, cabelo, rosto, efeito e ROUPA sem
   linha de corte: cada cor da folha ganha estatisticas (onde aparece no
   corpo, se encosta no rosto, se fica solta), as cores certas viram
   sementes e o resto cresce por distancia geodesica (passo + diferenca de
   cor). Depois a roupa e dividida em PECAS por cor (jaqueta, calca, gola),
   para cada peca ganhar a sua cor na skin. Dicas por lutador corrigem os
   casos dificeis (rosto claro, capuz, fogo). */
const path = require('path');
const { Skins } = require(path.join(__dirname, '..', 'js', 'data', 'skins.js'));
const FW = 320, FH = 260;
const R = { VAZIO: 0, CONTORNO: 1, PELE: 2, CABELO: 3, ROUPA: 4, SOLTO: 5, ROSTO: 6, EFEITO: 7, ESCURO: 8 };
const lab = (r, g, b) => {
  const f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const Rr = f(r), G = f(g), B = f(b);
  const X = (Rr * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = Rr * 0.2126 + G * 0.7152 + B * 0.0722, Z = (Rr * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const q = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = q(X), fy = q(Y), fz = q(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
};
const binOf = (r, g, b) => ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
const peleT = (r, g, b) => Skins.isSkinTone(r, g, b) || Skins._isSkinPx(r, g, b, null);
/* rosto: aceita pele bem clara (anime, maquiagem branca) */
const peleRosto = (r, g, b) => {
  if (peleT(r, g, b)) return true;
  const [h, s, l] = Skins._hsl(r / 255, g / 255, b / 255);
  return (h <= 50 || h >= 330) && s >= 0.08 && l >= 0.55 && l <= 0.96 && r >= b;
};

function analisar(px, W, H, opt) {
  opt = opt || {};
  const NB = 32768, total = W * H;
  const n = new Float32Array(NB), nPe = new Float32Array(NB), top = new Float32Array(NB), vS = new Float32Array(NB);
  const borda = new Float32Array(NB), rosto = new Float32Array(NB), solto = new Float32Array(NB), sr = new Float32Array(NB), sg = new Float32Array(NB), sb = new Float32Array(NB);
  const binPx = new Int32Array(total).fill(-1), n0 = new Float32Array(NB);
  for (let i = 0, p = 0; p < total; p++, i += 4) if (px[i + 3] > 40) binPx[p] = binOf(px[i], px[i + 1], px[i + 2]);
  const cels = [], facePx = [];
  const corpo = new Uint16Array(FW * FH), pilha = new Int32Array(FW * FH);
  /* 1) corpo e rosto de cada celula */
  for (let cy = 0; cy + FH <= H; cy += FH) for (let cx = 0; cx + FW <= W; cx += FW) {
    corpo.fill(0); const tam = [0];
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const k = y * FW + x; if (corpo[k] || binPx[(cy + y) * W + cx + x] < 0) continue;
      const id = tam.length; let c = 0, sp = 0; pilha[sp++] = k; corpo[k] = id;
      while (sp) { const q = pilha[--sp]; c++; const qx = q % FW, qy = (q - qx) / FW;
        for (let dy = -1; dy <= 1; dy++) { const ny = qy + dy; if (ny < 0 || ny >= FH) continue; for (let dx = -1; dx <= 1; dx++) { const nx = qx + dx; if (nx < 0 || nx >= FW) continue; const nk = ny * FW + nx; if (!corpo[nk] && binPx[(cy + ny) * W + cx + nx] >= 0) { corpo[nk] = id; pilha[sp++] = nk; } } } }
      tam.push(c);
    }
    if (tam.length < 2) continue;
    const maior = Math.max(...tam), fica = tam.map((c) => c >= maior * 0.35);
    let x0 = FW, x1 = -1, y0 = FH, y1 = -1;
    const m = new Uint8Array(FW * FH);
    for (let k = 0; k < FW * FH; k++) if (corpo[k] && fica[corpo[k]]) { m[k] = 1; const x = k % FW, y = (k - x) / FW; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, pe = bh > bw * 0.9;
    const cel = { cx, cy, m, x0, x1, y0, y1, bw, bh, pe, face: null };
    cels.push(cel);
    if (pe) {
      const lim = y0 + bh * 0.34; let topo = -1, fx0 = 1e9, fx1 = -1;
      const meio = (x0 + x1) / 2;
      for (let y = y0; y < lim; y++) {
        const xs = [];
        for (let x = x0; x <= x1; x++) { if (!m[y * FW + x]) continue; const j = ((cy + y) * W + cx + x) * 4; if (peleRosto(px[j], px[j + 1], px[j + 2])) xs.push(x); }
        if (xs.length < 3) continue;
        const runs = []; let a = xs[0], b = xs[0];
        for (let t = 1; t <= xs.length; t++) { if (t < xs.length && xs[t] - b <= 3) { b = xs[t]; continue; } runs.push([a, b]); if (t < xs.length) a = b = xs[t]; }
        let best = null;
        for (const r of runs) { const d = r[0] <= meio && r[1] >= meio ? 0 : Math.min(Math.abs(r[0] - meio), Math.abs(r[1] - meio)); if (r[1] - r[0] >= 2 && (!best || d < best.d)) best = { r, d }; }
        if (!best || best.d > bw * 0.3) continue;
        if (topo < 0) topo = y;
        if (y - topo < bh * 0.08) { if (best.r[0] < fx0) fx0 = best.r[0]; if (best.r[1] > fx1) fx1 = best.r[1]; }
      }
      if (topo >= 0 && fx1 >= fx0) { const larg = Math.max(8, fx1 - fx0 + 1); cel.face = { topo, fim: Math.min(lim, topo + larg * 1.15), fx0, fx1 }; }
    }
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const p = (cy + y) * W + cx + x, bi = binPx[p]; if (bi < 0) continue;
      const i = p * 4; n[bi]++; if (!cx && !cy) n0[bi]++; sr[bi] += px[i]; sg[bi] += px[i + 1]; sb[bi] += px[i + 2];
      if (!m[y * FW + x]) { solto[bi]++; continue; }
      let bd = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= FW || ny >= FH || binPx[(cy + ny) * W + cx + nx] < 0) { bd = 1; break; } }
      borda[bi] += bd;
      if (pe) { const v = (y - y0) / bh; nPe[bi]++; vS[bi] += v; if (v < 0.2) top[bi]++; }
    }
    /* rosto por semente (dica do lutador): flood por cor parecida a partir do ponto */
    if (opt.rosto && cx === 0 && cy === 0) {
      let [sx, sy] = opt.rosto, melhor = -1;
      /* semente: o pixel de pele (ou o mais claro) mais perto do ponto dado */
      for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
        const x = opt.rosto[0] + dx, y = opt.rosto[1] + dy, j = ((cy + y) * W + cx + x) * 4; if (px[j + 3] < 200) continue;
        const lum = px[j] * 0.3 + px[j + 1] * 0.59 + px[j + 2] * 0.11; if (lum < 60) continue;
        let viz = 0;
        for (let vy = -2; vy <= 2; vy++) for (let vx = -2; vx <= 2; vx++) { const k = ((cy + y + vy) * W + cx + x + vx) * 4; if (px[k + 3] > 200 && peleRosto(px[k], px[k + 1], px[k + 2])) viz++; }
        const sc = opt.rostoClaro ? lum - Math.hypot(dx, dy) * 6 : (peleRosto(px[j], px[j + 1], px[j + 2]) ? 1000 : 0) + viz * 30 - Math.hypot(dx, dy) * 6;
        if (sc > melhor) { melhor = sc; sx = x; sy = y; }
      }
      const j0 = ((cy + sy) * W + cx + sx) * 4, L0 = lab(px[j0], px[j0 + 1], px[j0 + 2]);
      const vis = new Uint8Array(FW * FH); let sp = 0, fx0 = 1e9, fx1 = -1, ty = 1e9, by = -1;
      vis[sy * FW + sx] = 1; pilha[sp++] = sy * FW + sx;
      while (sp) {
        const q = pilha[--sp], qx = q % FW, qy = (q - qx) / FW, jq = ((cy + qy) * W + cx + qx) * 4;
        rosto[binPx[(cy + qy) * W + cx + qx]] += 1; facePx.push(px[jq], px[jq + 1], px[jq + 2]);
        if (qx < fx0) fx0 = qx; if (qx > fx1) fx1 = qx; if (qy < ty) ty = qy; if (qy > by) by = qy;
        const Lc = lab(px[jq], px[jq + 1], px[jq + 2]);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = qx + dx, ny = qy + dy; if (Math.abs(nx - sx) > 30 || Math.abs(ny - sy) > 30) continue; const nk = ny * FW + nx; if (vis[nk] || !m[nk]) continue; const j = ((cy + ny) * W + cx + nx) * 4; const Lq = lab(px[j], px[j + 1], px[j + 2]);
          /* parecido com o vizinho (sombra do rosto) e nao longe demais da semente */
          const dS = Math.hypot(Lq[0] - L0[0], Lq[1] - L0[1], Lq[2] - L0[2]), dV = Math.hypot(Lq[0] - Lc[0], Lq[1] - Lc[1], Lq[2] - Lc[2]);
          const [hq, sq, lq] = Skins._hsl(px[j] / 255, px[j + 1] / 255, px[j + 2] / 255);
          const quente = (hq <= 50 || hq >= 330) && sq >= 0.15 && lq < 0.9; /* pele de qualquer tom; branco/cinza da roupa nao */
          const ok = dS <= (opt.rostoTol || 22) || (quente && dV <= 14 && dS <= 48 && Lq[0] > 18) || (!opt.rostoClaro && quente && peleRosto(px[j], px[j + 1], px[j + 2]) && dS <= 48);
          if (!ok) continue; vis[nk] = 1; pilha[sp++] = nk; }
      }
      cel.face = { topo: ty, fim: by + 1, fx0, fx1, semente: true };
    }
    /* rosto: so nas linhas idle/walk, e so a pele ligada ao topo do rosto */
    const f = opt.rosto ? null : cel.face;
    if (f) {
      const vis = new Uint8Array(FW * FH); let sp = 0;
      for (let x = f.fx0; x <= f.fx1; x++) { const k = f.topo * FW + x, j = ((cy + f.topo) * W + cx + x) * 4; if (m[k] && peleRosto(px[j], px[j + 1], px[j + 2])) { vis[k] = 1; pilha[sp++] = k; } }
      while (sp) {
        const q = pilha[--sp], qx = q % FW, qy = (q - qx) / FW;
        rosto[binPx[(cy + qy) * W + cx + qx]]++;
        { const j = ((cy + qy) * W + cx + qx) * 4; facePx.push(px[j], px[j + 1], px[j + 2]); }
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = qx + dx, ny = qy + dy; if (nx < f.fx0 - 2 || nx > f.fx1 + 2 || ny < f.topo || ny >= f.fim) continue; const nk = ny * FW + nx; if (vis[nk] || !m[nk]) continue; const j = ((cy + ny) * W + cx + nx) * 4; if (!peleRosto(px[j], px[j + 1], px[j + 2])) continue; vis[nk] = 1; pilha[sp++] = nk; }
      }
    }
  }
  /* 2) classes por cor */
  const B = new Map();
  for (let b = 0; b < NB; b++) if (n[b]) {
    const r = sr[b] / n[b], g = sg[b] / n[b], bb = sb[b] / n[b], L = lab(r, g, bb);
    B.set(b, { b, n: n[b], r, g, bl: bb, L, C: Math.hypot(L[1], L[2]), head: nPe[b] ? top[b] / nPe[b] : 0, vm: nPe[b] ? vS[b] / nPe[b] : 0.5, rosto: rosto[b], rr: nPe[b] ? rosto[b] / nPe[b] : 0, solto: solto[b] / n[b], borda: borda[b] / Math.max(1, n[b] - solto[b]), nPe: nPe[b], pele: peleT(r, g, bb), cls: 0 });
  }
  /* pele: NUCLEO = cores que cobrem 80% do rosto (L >= 18); depois as cores de
     pele (teste generico) cuja razao g/r e b/r bate com alguma cor do nucleo */
  const doRosto = [...B.values()].filter((o) => o.rosto > 0 && o.L[0] >= 18 && (!opt.rosto || (o.rosto >= n0[o.b] * 0.1 && (opt.rostoClaro || Skins._hsl(o.r / 255, o.g / 255, o.bl / 255)[1] >= 0.1)))).sort((a, b) => b.rosto - a.rosto);
  const totR = doRosto.reduce((a, o) => a + o.rosto, 0);
  const nucleo = []; let acc = 0;
  for (const o of doRosto) { if (acc >= totR * 0.8 || o.rosto < 3) break; nucleo.push(o); acc += o.rosto; }
  const razaoOk = (o) => nucleo.some((c) => Math.abs(o.g / Math.max(1, o.r) - c.g / Math.max(1, c.r)) < 0.11 && Math.abs(o.bl / Math.max(1, o.r) - c.bl / Math.max(1, c.r)) < 0.11);
  const quenteO = (o) => { const [h, s2, l2] = Skins._hsl(o.r / 255, o.g / 255, o.bl / 255); return (h <= 50 || h >= 330) && s2 >= 0.12 && l2 < 0.93; };
  const naPele = (o) => (nucleo.length >= (opt.rosto ? 1 : 3) ? (nucleo.includes(o) || ((peleT(o.r, o.g, o.bl) || peleRosto(o.r, o.g, o.bl) || (opt.rosto && o.L[0] > 15 && quenteO(o))) && razaoOk(o))) : peleT(o.r, o.g, o.bl));
  for (const o of B.values()) {
    o.pele = false;
    if (o.L[0] < 10) o.cls = R.ESCURO;
    else if (o.solto >= 0.25 && (o.C >= 35 || o.L[0] >= 85) && o.nPe > 0) o.cls = R.EFEITO;
    else if (((o.C >= 50 && o.L[0] >= 55) || (o.L[0] >= 88 && o.C >= 20)) && o.borda >= 0.4 && !o.pele) o.cls = R.EFEITO;
    else if (o.solto > 0.6) o.cls = R.SOLTO;
    else if (naPele(o)) { o.pele = true; o.cls = o.head <= 0.04 && o.nPe >= 20 && !nucleo.includes(o) && o.rr < 0.01 ? 0 : R.PELE; }
    else if (o.head >= 0.45 && o.nPe >= 20) o.cls = R.CABELO;
    else if (o.head <= 0.04 && o.nPe >= 20) o.cls = R.ROUPA;
    else o.cls = 0; /* ambiguo */
  }
  /* dicas do lutador: cores de cabelo/roupa por ponto (celula r,c), efeitos por faixa HSL */
  const perto = (pt, tol) => { const [sx, sy, r = 0, c = 0] = pt; const j = ((r * FH + sy) * W + c * FW + sx) * 4; const L0 = lab(px[j], px[j + 1], px[j + 2]); return (o) => Math.hypot(o.L[0] - L0[0], o.L[1] - L0[1], o.L[2] - L0[2]) <= tol; };
  for (const pt of opt.cabelo || []) { const t = perto(pt, pt[4] || 10); for (const o of B.values()) if (t(o) && !nucleo.includes(o) && o.cls !== R.ESCURO) { o.cls = R.CABELO; o.pele = false; } }
  const naFaixa = (e, o) => { const [h, s2, l2] = Skins._hsl(o.r / 255, o.g / 255, o.bl / 255); const hOk = e[0] <= e[1] ? h >= e[0] && h <= e[1] : h >= e[0] || h <= e[1]; return hOk && s2 >= e[2] && l2 >= e[3] && l2 <= (e[4] == null ? 1 : e[4]); };
  /* roupa por dica (ponto ou faixa HSL): vale mesmo colada no rosto (luva de boxe na guarda) */
  for (const pt of opt.roupa || []) { const t = perto(pt, pt[4] || 8); for (const o of B.values()) if (t(o) && o.cls !== R.ESCURO) { o.cls = R.ROUPA; o.pele = false; o.dica = true; } }
  for (const e of opt.roupaHSL || []) for (const o of B.values()) if (o.cls !== R.ESCURO && naFaixa(e, o)) { o.cls = R.ROUPA; o.pele = false; o.dica = true; }
  for (const pt of opt.pele || []) { const t = perto(pt, pt[4] || 8); for (const o of B.values()) if (t(o) && o.cls !== R.ESCURO) { o.cls = R.PELE; o.pele = true; o.dica = false; } }
  for (const e of opt.cabeloHSL || []) for (const o of B.values()) { if (nucleo.includes(o) || o.cls === R.ESCURO) continue; const [h, s2, l2] = Skins._hsl(o.r / 255, o.g / 255, o.bl / 255); const hOk = e[0] <= e[1] ? h >= e[0] && h <= e[1] : h >= e[0] || h <= e[1]; if (hOk && s2 >= e[2] && l2 >= e[3] && l2 <= (e[4] == null ? 1 : e[4])) { o.cls = R.CABELO; o.pele = false; } }
  for (const e of opt.efeito || []) for (const o of B.values()) { const [h, s2, l2] = Skins._hsl(o.r / 255, o.g / 255, o.bl / 255); const hOk = e[0] <= e[1] ? h >= e[0] && h <= e[1] : h >= e[0] || h <= e[1]; if (hOk && s2 >= e[2] && l2 >= e[3] && l2 <= (e[4] == null ? 1 : e[4])) { o.cls = R.EFEITO; o.pele = false; } }
  const Bv = new Array(NB); for (const o of B.values()) Bv[o.b] = o;
  const binCls = new Uint8Array(NB), binL = new Float32Array(NB * 3), binDica = new Uint8Array(NB);
  for (const o of B.values()) { binCls[o.b] = o.cls; if (o.dica) binDica[o.b] = 1; binL[o.b * 3] = o.L[0]; binL[o.b * 3 + 1] = o.L[1]; binL[o.b * 3 + 2] = o.L[2]; }
  /* 3) por celula: sementes + crescimento geodesico */
  const lbl = new Uint8Array(total);
  const dist = new Int32Array(FW * FH), lab2 = new Uint8Array(FW * FH);
  const MAXC = 4096; const buckets = Array.from({ length: MAXC }, () => []);
  /* primeiro os quadros em pe (rosto e tronco no lugar de sempre: dicas
     espaciais boas); os outros (chute, especial, queda) herdam a decisao
     por cor que saiu deles: cor que em pe foi 70% roupa e roupa no chute */
  const ordem = cels.filter((c) => c.pe).concat(cels.filter((c) => !c.pe));
  const majLbl = new Uint8Array(NB), escMaj = new Float32Array(NB);
  let majFeito = false;
  for (const c of ordem) {
    if (!c.pe && !majFeito) {
      majFeito = true;
      const cnt = new Float32Array(NB * 5); /* pele, cabelo, roupa, escuro, contorno */
      for (const e of cels) {
        if (!e.pe) continue;
        for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
          const p = (e.cy + y) * W + e.cx + x, bi = binPx[p]; if (bi < 0) continue;
          const l = lbl[p], k = l === R.PELE || l === R.ROSTO ? 0 : l === R.CABELO ? 1 : l === R.ROUPA ? 2 : l === R.ESCURO ? 3 : l === R.CONTORNO ? 4 : -1;
          if (k >= 0) cnt[bi * 5 + k]++;
        }
      }
      for (let b = 0; b < NB; b++) {
        const pe = cnt[b * 5], ca = cnt[b * 5 + 1], ro = cnt[b * 5 + 2] + cnt[b * 5 + 3], es = cnt[b * 5 + 3], co = cnt[b * 5 + 4];
        const t = pe + ca + ro;
        if (t >= 12) { if (pe >= t * 0.7) majLbl[b] = R.PELE; else if (ca >= t * 0.7) majLbl[b] = R.CABELO; else if (ro >= t * 0.7) majLbl[b] = R.ROUPA; }
        if (es + co + ca >= 12) escMaj[b] = es / (es + co + ca);
      }
    }
    const { cx, cy, m, x0, y0, bw, bh, face } = c;
    dist.fill(1e9); lab2.fill(0);
    let minB = MAXC;
    const push = (k, d, l) => { if (d >= dist[k]) return; dist[k] = d; lab2[k] = l; if (d < MAXC) { buckets[d].push(k); if (d < minB) minB = d; } };
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const k = y * FW + x, p = (cy + y) * W + cx + x, bi = binPx[p];
      if (bi < 0) continue;
      if (!m[k]) { lbl[p] = R.SOLTO; continue; }
      const cl = binCls[bi];
      if (cl === R.EFEITO || cl === R.SOLTO) { lbl[p] = R.EFEITO; continue; }
      if (!c.pe && majLbl[bi] && cl !== R.ESCURO) push(k, 0, majLbl[bi]);
      else if (cl === R.PELE || cl === R.CABELO || cl === R.ROUPA) push(k, 0, cl);
      /* topo da cabeca (acima do rosto) = cabelo/chapeu */
      else if (cl !== R.ESCURO) {
        const o = Bv[bi];
        if (face && y < face.topo + 2 && !(o.head <= 0.06 && o.nPe >= 40)) push(k, 0, R.CABELO);
        else if (c.pe && o.head < 0.15 && !o.pele) {
          const u = (x - c.x0) / bw, v = (y - y0) / bh;
          if ((u > 0.3 && u < 0.7 && v > 0.35 && v < 0.55) || (v > 0.72 && v < 0.92)) push(k, 0, R.ROUPA);
        }
      }
    }
    for (let d = minB; d < MAXC; d++) {
      const bk = buckets[d];
      while (bk.length) {
        const k = bk.pop(); if (dist[k] !== d) continue;
        const x = k % FW, y = (k - x) / FW, bi = binPx[(cy + y) * W + cx + x];
        for (let dy = -1; dy <= 1; dy++) { const ny = y + dy; if (ny < 0 || ny >= FH) continue; for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx; if (nx < 0 || nx >= FW) continue; const nk = ny * FW + nx; if (!m[nk]) continue; const nb = binPx[(cy + ny) * W + cx + nx]; const cl = binCls[nb]; if (cl === R.EFEITO || cl === R.SOLTO) continue;
          const de = Math.hypot(binL[bi * 3] - binL[nb * 3], binL[bi * 3 + 1] - binL[nb * 3 + 1], binL[bi * 3 + 2] - binL[nb * 3 + 2]);
          /* nao atravessa: pele so entra em cor de pele */
          if (lab2[k] === R.PELE && !Bv[nb].pele) continue;
          push(nk, d + 1 + Math.round(de * 0.7), lab2[k]); } }
      }
    }
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const k = y * FW + x, p = (cy + y) * W + cx + x, bi = binPx[p];
      if (bi < 0 || !m[k]) continue;
      if (binCls[bi] === R.EFEITO || binCls[bi] === R.SOLTO) continue;
      let l = lab2[k] || R.ROUPA;
      /* rosto: pele (ate a bem clara) dentro da caixa do rosto fica sempre */
      if (face && y >= face.topo && y < face.fim && x >= face.fx0 - 1 && x <= face.fx1 + 1 && !binDica[bi]) { const j = p * 4; if (peleRosto(px[j], px[j + 1], px[j + 2])) l = R.PELE; }
      if (c.pe && l === R.CABELO && binCls[bi] !== R.ESCURO && Bv[bi].L[0] < 30) {
        const u = (x - c.x0) / bw, vv = (y - y0) / bh;
        if (vv > (opt.escuroRoupa ? 0.3 : 0.38) && (opt.escuroRoupa || (u > 0.3 && u < 0.7))) l = R.ROUPA;
      }
      if (binCls[bi] === R.ESCURO) {
        /* escuro: tecido preto se o miolo for escuro (8 vizinhos escuros), senao contorno */
        let viz = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= FW || ny >= FH) continue; const q = binPx[(cy + ny) * W + cx + nx]; if (q >= 0 && binCls[q] === R.ESCURO) viz++; }
        /* roupa preta no meio do tronco que o cabelo/bone "pegou" por ser da mesma cor */
        const u = (x - c.x0) / bw, vv = (y - y0) / bh;
        const doTronco = c.pe && l === R.CABELO && vv > (opt.escuroRoupa ? 0.3 : 0.38) && (opt.escuroRoupa || (u > 0.3 && u < 0.7));
        const herda = !c.pe && escMaj[bi] >= 0.35; /* preto que em pe era roupa */
        l = (l === R.ROUPA || doTronco || herda) && viz >= 8 && (!c.pe || vv > 0.3) ? R.ESCURO : R.CONTORNO;
      }
      lbl[p] = l;
    }
    /* pedacinho cercado de pele (olho, boca, oculos, barba) */
    const vis = new Uint8Array(FW * FH);
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const k = y * FW + x, p = (cy + y) * W + cx + x;
      if (vis[k] || !m[k] || lbl[p] === R.PELE || lbl[p] === R.EFEITO) continue;
      let sp = 0, cnt = 0, bPele = 0, bOut = 0; const lista = [];
      pilha[sp++] = k; vis[k] = 1; let grande = false;
      while (sp) {
        const q = pilha[--sp]; cnt++; if (cnt > 600) grande = true; if (!grande) lista.push(q); const qx = q % FW, qy = (q - qx) / FW;
        for (let dy = -1; dy <= 1; dy++) { const ny = qy + dy; if (ny < 0 || ny >= FH) continue; for (let dx = -1; dx <= 1; dx++) { const nx = qx + dx; if (nx < 0 || nx >= FW) continue; const nk = ny * FW + nx; if (!m[nk]) { bOut++; continue; } const np = (cy + ny) * W + cx + nx; if (lbl[np] === R.PELE) { bPele++; continue; } if (!vis[nk]) { vis[nk] = 1; pilha[sp++] = nk; } } }
      }
      if (grande) continue;
      const lim = Math.max(80, bw * bh * 0.012);
      let my = 0; for (const q of lista) my += Math.floor(q / FW); my /= Math.max(1, lista.length);
      const naCabeca = c.pe ? (my - y0) / bh < 0.3 : cnt <= 40;
      if (naCabeca && cnt <= lim && bPele >= (bPele + bOut) * 0.5) for (const q of lista) { const qp = (cy + Math.floor(q / FW)) * W + cx + (q % FW); if (lbl[qp] === R.ROUPA || lbl[qp] === R.ESCURO) lbl[qp] = R.ROSTO; }
    }
  }
  /* olho, dente, lente: pedaco pequeno de roupa cujo entorno (3 px, sem contar contorno) e quase so pele */
  for (const c of cels) {
    const { cx, cy, m, bw, bh } = c, lim = Math.max(60, bw * bh * 0.006), vis = new Uint8Array(FW * FH);
    const eR = (p) => lbl[p] === R.ROUPA || lbl[p] === R.ESCURO;
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const k = y * FW + x, p = (cy + y) * W + cx + x;
      if (vis[k] || !m[k] || !eR(p)) continue;
      const lista = [k]; vis[k] = 1; let cnt = 0, grande = false;
      for (let t = 0; t < lista.length; t++) {
        const q = lista[t], qx = q % FW, qy = (q - qx) / FW; if (++cnt > lim) { grande = true; }
        for (let dy = -1; dy <= 1; dy++) { const ny = qy + dy; if (ny < 0 || ny >= FH) continue; for (let dx = -1; dx <= 1; dx++) { const nx = qx + dx; if (nx < 0 || nx >= FW) continue; const nk = ny * FW + nx; if (vis[nk] || !m[nk]) continue; if (!eR((cy + ny) * W + cx + nx)) continue; vis[nk] = 1; lista.push(nk); } }
      }
      if (grande) continue;
      const dentro = new Set(lista); let pel = 0, out = 0;
      for (const q of lista) { const qx = q % FW, qy = (q - qx) / FW;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= FW || ny >= FH) { out++; continue; } const nk = ny * FW + nx; if (dentro.has(nk)) continue; if (!m[nk]) { out++; continue; } const l2 = lbl[(cy + ny) * W + cx + nx]; if (l2 === R.PELE || l2 === R.ROSTO) pel++; else if (l2 !== R.CONTORNO) out++; } }
      /* so no rosto: em pe, o pedaco tem que estar na cabeca (short preto
         entre as coxas nao e olho); nas outras poses, so pedaco bem pequeno */
      let my = 0; for (const q of lista) my += Math.floor(q / FW); my /= lista.length;
      const naCabeca = c.pe ? (my - c.y0) / bh < 0.3 : lista.length <= 40;
      if (naCabeca && pel >= (pel + out) * 0.6) for (const q of lista) lbl[(cy + Math.floor(q / FW)) * W + cx + (q % FW)] = R.ROSTO;
    }
  }
  if (opt.cabecaRoupa) for (let p = 0; p < total; p++) if (lbl[p] === R.CABELO) lbl[p] = R.ROUPA;
  return { lbl, B, cels, binPx, nucleo };
}

/* PECAS da roupa: agrupa as cores da roupa (ROUPA + ESCURO) por proximidade
   em Lab (luminosidade pesa menos: a sombra de uma peca e a mesma peca).
   Devolve slot por pixel (1..N, 0 = nao e roupa) e as pecas com cor media,
   faixa de luz e se ficam em cima, embaixo ou no corpo inteiro. */
function pecas(px, W, H, A, opt) {
  opt = opt || {};
  const { lbl, binPx, cels } = A, total = W * H;
  const cnt = new Map();
  const vInfo = new Float32Array(total).fill(-1);
  for (const c of cels) {
    if (!c.pe) continue;
    for (let y = c.y0; y <= c.y1; y++) for (let x = c.x0; x <= c.x1; x++) vInfo[(c.cy + y) * W + c.cx + x] = (y - c.y0) / c.bh;
  }
  for (let p = 0; p < total; p++) {
    const l = lbl[p]; if (l !== R.ROUPA && l !== R.ESCURO) continue;
    const b = binPx[p]; let o = cnt.get(b);
    if (!o) { o = { b, n: 0, r: 0, g: 0, bl: 0, vh: new Float32Array(8) }; cnt.set(b, o); }
    o.n++; o.r += px[p * 4]; o.g += px[p * 4 + 1]; o.bl += px[p * 4 + 2];
    if (vInfo[p] >= 0) o.vh[Math.min(7, Math.floor(vInfo[p] * 8))]++;
  }
  const todos = [...cnt.values()].sort((a, b) => b.n - a.n);
  const totR = todos.reduce((a, o) => a + o.n, 0) || 1;
  for (const o of todos) { o.L = lab(o.r / o.n, o.g / o.n, o.bl / o.n); }
  const WL = opt.pesoLuz || 0.35, LIM = opt.limite || 16;
  /* mesma tinta em outra luz (o roxo de um moletom e a sombra dele, o branco
     de uma blusa e a sombra azulada dele) -> mesma peca. Separadas, a sombra
     ganhava outra cor da paleta e a roupa ficava manchada. So vale para cores
     na mesma altura do corpo (em pe): camisa vermelha e calca marrom tem o
     mesmo matiz, mas uma e em cima e a outra embaixo. */
  const mesmaAltura = (A1, B1) => {
    let sa = 0, sb = 0; for (let k = 0; k < 8; k++) { sa += A1.vh[k]; sb += B1.vh[k]; }
    if (sa < 30 || sb < 30) return true;
    let ov = 0; for (let k = 0; k < 8; k++) ov += Math.min(A1.vh[k] / sa, B1.vh[k] / sb);
    return ov >= 0.45;
  };
  let coocorrem = () => 0;
  const mediaV = (h) => { let s = 0, t = 0; for (let k = 0; k < 8; k++) { s += h[k]; t += h[k] * (k + 0.5) / 8; } return s >= 30 ? t / s : -1; };
  const mesmaMedia = (A1, B1) => { const a = mediaV(A1.vh), b = mediaV(B1.vh); return a >= 0 && b >= 0 && Math.abs(a - b) <= 0.06; };
  const dist = (A1, B1) => {
    const La = A1.L, Lb = B1.L;
    const d = Math.hypot((La[0] - Lb[0]) * WL, La[1] - Lb[1], La[2] - Lb[2]);
    if (opt.semMatiz || d <= 4) return d;
    const ca = Math.hypot(La[1], La[2]), cb = Math.hypot(Lb[1], Lb[2]);
    let sombra = 1e9;
    let dh = Math.abs(Math.atan2(La[2], La[1]) - Math.atan2(Lb[2], Lb[1])) * 180 / Math.PI;
    if (dh > 180) dh = 360 - dh;
    if (ca >= 15 && cb >= 15) {
      /* sombra escura costuma puxar o matiz (azul -> roxo): mais folga */
      if (dh <= (Math.min(La[0], Lb[0]) < 30 ? 32 : 14)) sombra = 4 + dh * 0.35;
    } else if (Math.min(ca, cb) >= 4 && Math.max(ca, cb) <= 45 && La[0] < 35 && Lb[0] < 35) {
      /* roupa escura (jaqueta azul-marinho): o lado claro tem cor, a sombra
         quase preta; so quando a sombra e bem maior ou bem menor */
      if (dh <= 20 && Math.min(A1.n, B1.n) <= Math.max(A1.n, B1.n) * 0.3) sombra = 4 + dh * 0.6;
    }
    if (sombra > 15 && Math.min(ca, cb) < 10 && Math.max(ca, cb) <= 32) {
      /* branco/cinza com sombra colorida clara */
      const [n, c] = ca < cb ? [La, Lb] : [Lb, La];
      if (n[0] >= 60 && c[0] >= n[0] - 40 && c[0] <= n[0] + 10) sombra = 10;
    }
    /* duas cores grandes do mesmo matiz: so viram uma peca se ficam na mesma
       altura media do corpo (luz e dobra da mesma calca); camisa vermelha em
       cima e calca marrom embaixo continuam duas pecas */
    if (sombra >= d) return d;
    if (opt.debugCo) console.log('  co?', A1.n, B1.n, La.map(Math.round).join('/'), Lb.map(Math.round).join('/'), coocorrem(A1, B1).toFixed(2));
    return coocorrem(A1, B1) >= (opt.coMin || 0.4) ? sombra : d;
  };
  let acc = 0; const base = [];
  for (const o of todos) { if (base.length >= 360 || acc >= totR * 0.985) break; base.push(o); acc += o.n; }
  let gr = base.map((o) => ({ n: o.n, L: o.L.slice(), vh: Float32Array.from(o.vh), bins: [o] }));
  const somaVh = (a, b) => { for (let k = 0; k < 8; k++) a.vh[k] += b.vh[k]; };
  /* aglomerativo: junta o par mais perto ate passar do limite. Primeiro so
     por cor (tons); depois tom com a sombra dele, ja com os tons inteiros
     (senao a sombra da camisa puxa a calca do mesmo matiz aos poucos) */
  const plana = (A1, B1) => Math.hypot((A1.L[0] - B1.L[0]) * WL, A1.L[1] - B1.L[1], A1.L[2] - B1.L[2]);
  /* blocos 12x12 dos quadros em pe: duas cores da mesma roupa (luz e dobra)
     aparecem juntas nos mesmos blocos; camisa e calca so se encostam na
     cintura (e no contorno fino, que pesa pouco no bloco) */
  const BS = 12, nbx = Math.ceil(FW / BS);
  const eRoupa = (l) => l === R.ROUPA || l === R.ESCURO;
  const blocos = [];
  const fazBlocos = () => {
    const tomBin = new Map();
    gr.forEach((g, k) => { g.tons = [k]; for (const o of g.bins) tomBin.set(o.b, k); });
    for (const c of cels) {
      if (!c.pe) continue;
      const cont = new Map();
      for (let y = c.y0; y <= c.y1; y++) for (let x = c.x0; x <= c.x1; x++) {
        const p = (c.cy + y) * W + c.cx + x, l = lbl[p];
        if (l !== R.ROUPA && l !== R.ESCURO) continue;
        /* so o miolo da roupa: o contorno escuro (que cai junto com a calca
           escura) encosta em todas as pecas e faria todas parecerem uma */
        if (!eRoupa(lbl[p - 1]) || !eRoupa(lbl[p + 1]) || !eRoupa(lbl[p - W]) || !eRoupa(lbl[p + W])) continue;
        const t = tomBin.get(binPx[p]); if (t === undefined) continue;
        const k = ((y / BS) | 0) * nbx + ((x / BS) | 0);
        let mm = cont.get(k); if (!mm) { mm = new Map(); cont.set(k, mm); }
        mm.set(t, (mm.get(t) || 0) + 1);
      }
      for (const mm of cont.values()) { let tot = 0; for (const v of mm.values()) tot += v; if (tot >= 16) blocos.push({ tot, mm }); }
    }
  };
  coocorrem = (A1, B1) => {
    if (!A1.tons || !B1.tons) return 0;
    let co = 0, na = 0, nb = 0;
    for (const bl of blocos) {
      let a = 0, b = 0;
      for (const t of A1.tons) a += bl.mm.get(t) || 0;
      for (const t of B1.tons) b += bl.mm.get(t) || 0;
      const lim = Math.max(4, bl.tot * 0.2), pa = a >= lim, pb = b >= lim;
      if (pa) na++; if (pb) nb++; if (pa && pb) co++;
    }
    return Math.min(na, nb) >= 3 ? co / Math.min(na, nb) : 0;
  };
  for (const df of [plana, dist]) {
    if (df === dist) fazBlocos();
    for (;;) {
      let bi = -1, bj = -1, bd = 1e9;
      for (let i = 0; i < gr.length; i++) for (let j = i + 1; j < gr.length; j++) { const d = df(gr[i], gr[j]); if (d < bd) { bd = d; bi = i; bj = j; } }
      if (bi < 0 || bd > LIM) break;
      const a = gr[bi], b = gr[bj], n = a.n + b.n;
      if (opt.debug && a.n > 3000 && b.n > 3000) console.log('junta', a.n, a.L.map(Math.round).join('/'), '+', b.n, b.L.map(Math.round).join('/'), 'd', bd.toFixed(1), df === dist ? 'co ' + coocorrem(a, b).toFixed(2) : '');
      a.L = [0, 1, 2].map((k) => (a.L[k] * a.n + b.L[k] * b.n) / n); a.n = n; a.bins = a.bins.concat(b.bins); somaVh(a, b);
      if (a.tons && b.tons) a.tons = a.tons.concat(b.tons);
      gr.splice(bj, 1);
    }
  }
  /* pecas pequenas (< 2,5% da roupa) entram na mais parecida; no maximo 6 */
  gr.sort((a, b) => b.n - a.n);
  const junta = (k) => { const s = gr[k]; let bj = -1, bd = 1e9; for (let j = 0; j < gr.length; j++) if (j !== k) { const d = dist(s, gr[j]); if (d < bd) { bd = d; bj = j; } } const t = gr[bj], n = t.n + s.n; t.L = [0, 1, 2].map((q) => (t.L[q] * t.n + s.L[q] * s.n) / n); t.n = n; t.bins = t.bins.concat(s.bins); somaVh(t, s); if (t.tons && s.tons) t.tons = t.tons.concat(s.tons); gr.splice(k, 1); };
  if (!opt.semJunta) for (let k = gr.length - 1; k >= 0 && gr.length > 1; k--) if (gr[k].n < totR * 0.025) junta(k);
  while (gr.length > (opt.maxPecas || 6)) junta(gr.length - 1);
  gr.sort((a, b) => b.n - a.n);
  const slotBin = new Map();
  gr.forEach((g, i) => g.bins.forEach((o) => slotBin.set(o.b, i + 1)));
  const slot = new Uint8Array(total);
  const st = gr.map(() => ({ n: 0, nPe: 0, baixo: 0, cima: 0, Ls: [] }));
  for (let p = 0; p < total; p++) {
    const l = lbl[p]; if (l !== R.ROUPA && l !== R.ESCURO) continue;
    const b = binPx[p]; let s = slotBin.get(b);
    if (!s) { const o = cnt.get(b); let bd = 1e9; gr.forEach((g, i) => { const d = dist(o, g); if (d < bd) { bd = d; s = i + 1; } }); slotBin.set(b, s); }
    slot[p] = s;
    const e = st[s - 1]; e.n++;
    if (vInfo[p] >= 0) { e.nPe++; if (vInfo[p] > 0.55) e.baixo++; else if (vInfo[p] < 0.45) e.cima++; }
    if ((p & 7) === 0) e.Ls.push(lab(px[p * 4], px[p * 4 + 1], px[p * 4 + 2])[0]);
  }
  /* sem pontilhado: cada pixel de roupa fica com a peca da maioria dos
     vizinhos (3x3), duas passadas. Pontilhado entre duas pecas viraria
     chuvisco de duas cores bem diferentes na skin. */
  for (let it = 0; it < 2; it++) {
    const ant = slot.slice();
    const cont = new Uint8Array(8);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const p = y * W + x; if (!ant[p]) continue;
      cont.fill(0); let tot = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = ant[p + dy * W + dx]; if (q) { cont[q]++; tot++; } }
      let best = ant[p], bc = cont[best];
      for (let k = 1; k < 8; k++) if (cont[k] > bc) { bc = cont[k]; best = k; }
      if (best !== ant[p] && bc >= 5) slot[p] = best;
    }
  }
  const info = gr.map((g, i) => {
    const e = st[i]; e.Ls.sort((a, b) => a - b);
    const q = (f) => (e.Ls.length ? e.Ls[Math.min(e.Ls.length - 1, Math.floor(e.Ls.length * f))] : g.L[0]);
    const fb = e.nPe ? e.baixo / e.nPe : 0, fc = e.nPe ? e.cima / e.nPe : 0;
    return { n: e.n, L: g.L.map((v) => Math.round(v * 10) / 10), l10: Math.round(q(0.1)), l90: Math.round(q(0.9)), parte: fb > 0.7 ? 'baixo' : fc > 0.7 ? 'cima' : 'inteiro' };
  });
  return { slot, info };
}
/* LINHAS DA PECA: pixel escuro que ficou de fora da roupa (contorno, dobra,
   costura, textura da roupa preta) mas esta DENTRO de uma peca: longe do
   fundo (o contorno da silhueta fica), sem pele, rosto, cabelo ou efeito
   encostado (a linha que separa a roupa da pele fica) e com roupa em volta.
   Vira peca*16 + 8: no jogo e pintado como linha escura da cor nova, em vez
   de ficar preto puro (roupa clara cheia de pontinhos pretos). */
function linhas(px, W, H, m, lbl) {
  const FW = 320, FH = 260, novo = new Uint8Array(W * H), cnt = new Int32Array(8);
  let n = 0;
  for (let p = 0; p < W * H; p++) {
    if (m[p] !== 0) continue;
    const i = p * 4; if (px[i + 3] < 8) continue;
    const l = lbl[p]; if (l !== R.CONTORNO && l !== R.ESCURO) continue;
    const [L, a, b] = lab(px[i], px[i + 1], px[i + 2]);
    if (L > 30 || Math.hypot(a, b) > 20) continue;
    const x = p % W, y = (p - x) / W, cx = x % FW, cy = y % FH;
    if (cx < 2 || cy < 2 || cx >= FW - 2 || cy >= FH - 2) continue;
    let ok = true;
    for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) {
      const q = p + dy * W + dx, lq = lbl[q];
      if (px[q * 4 + 3] < 8 || lq === R.PELE || lq === R.ROSTO || lq === R.CABELO || lq === R.EFEITO || lq === R.SOLTO || m[q] === 1 || m[q] === 2) { ok = false; break; }
    }
    if (!ok) continue;
    cnt.fill(0); let tot = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const s = m[p + dy * W + dx] >> 4; if (s) { cnt[s]++; tot++; } }
    if (tot < 8) continue;
    let best = 1; for (let s = 2; s < 8; s++) if (cnt[s] > cnt[best]) best = s;
    novo[p] = (best << 4) | 8; n++;
  }
  for (let p = 0; p < W * H; p++) if (novo[p]) m[p] = novo[p];
  return n;
}

module.exports = { analisar, pecas, linhas, R, lab, binOf };
