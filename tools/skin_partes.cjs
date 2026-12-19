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
  /* cor neutra por dica (couro = sombra do rosto): nao conta para achar o rosto */
  const neutroL = (opt.neutro || []).map((pt) => { const [sx, sy, r = 0, c = 0, tol = 8] = pt; const j = ((r * FH + sy) * W + c * FW + sx) * 4; return [lab(px[j], px[j + 1], px[j + 2]), tol]; });
  const eNeutro = (r, g, b) => { if (!neutroL.length) return false; const L = lab(r, g, b); return L[0] >= (opt.neutroLmin || 0) && neutroL.some(([L0, tol]) => Math.hypot(L[0] - L0[0], L[1] - L0[1], L[2] - L0[2]) <= tol); };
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
        for (let x = x0; x <= x1; x++) { if (!m[y * FW + x]) continue; const j = ((cy + y) * W + cx + x) * 4; if (peleRosto(px[j], px[j + 1], px[j + 2]) && !eNeutro(px[j], px[j + 1], px[j + 2])) xs.push(x); }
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
  for (const pt of opt.cabelo || []) {
    const t = perto(pt, pt[4] || 10);
    for (const o of B.values()) {
      if (!t(o) || nucleo.includes(o) || o.cls === R.ESCURO) continue;
      /* a dica vale para o cabelo na cabeca. Cor que mora no corpo (calca,
         jaqueta da mesma familia do cabelo) continua roupa. */
      if (o.head < 0.28 && o.cls === R.ROUPA) continue;
      o.cls = R.CABELO; o.pele = false;
    }
  }
  const naFaixa = (e, o) => { const [h, s2, l2] = Skins._hsl(o.r / 255, o.g / 255, o.bl / 255); const hOk = e[0] <= e[1] ? h >= e[0] && h <= e[1] : h >= e[0] || h <= e[1]; return hOk && s2 >= e[2] && l2 >= e[3] && l2 <= (e[4] == null ? 1 : e[4]); };
  /* roupa por dica (ponto ou faixa HSL): vale mesmo colada no rosto (luva de boxe na guarda) */
  for (const pt of opt.roupa || []) { const t = perto(pt, pt[4] || 8); for (const o of B.values()) if (t(o) && o.cls !== R.ESCURO) { o.cls = R.ROUPA; o.pele = false; o.dica = true; } }
  for (const e of opt.roupaHSL || []) for (const o of B.values()) if (o.cls !== R.ESCURO && naFaixa(e, o)) { o.cls = R.ROUPA; o.pele = false; o.dica = true; }
  for (const pt of opt.pele || []) { const t = perto(pt, pt[4] || 8); for (const o of B.values()) if (t(o) && o.cls !== R.ESCURO) { o.cls = R.PELE; o.pele = true; o.dica = false; } }
  /* metal e arma (braco robotico, fuzil): faixa HSL [h0, h1, s min, l min, l max, s max] que nao e roupa,
     fica com a cor do desenho em toda skin (so a roupa muda) */
  for (const e of opt.metalHSL || []) for (const o of B.values()) { if (o.cls === R.ESCURO) continue; const [h, s2, l2] = Skins._hsl(o.r / 255, o.g / 255, o.bl / 255); const hOk = e[0] <= e[1] ? h >= e[0] && h <= e[1] : h >= e[0] || h <= e[1]; if (hOk && s2 >= e[2] && s2 <= (e[5] == null ? 1 : e[5]) && l2 >= e[3] && l2 <= (e[4] == null ? 1 : e[4])) { o.cls = R.PELE; o.pele = true; o.dica = false; o.metal = true; } }
  /* cor que e pele num lugar e roupa em outro (couro marrom = sombra do
     rosto): nao vira semente de nada, o crescimento decide pelo vizinho
     (no meio da jaqueta vira jaqueta, colada no rosto vira rosto) */
  for (const pt of opt.neutro || []) { const t = perto(pt, pt[4] || 8); for (const o of B.values()) if (t(o) && o.L[0] >= (opt.neutroLmin || 0) && o.cls !== R.ESCURO && !nucleo.includes(o)) { o.cls = R.VAZIO; o.pele = true; o.dica = false; o.neutro = true; } }
  for (const e of opt.cabeloHSL || []) for (const o of B.values()) { if (nucleo.includes(o) || o.cls === R.ESCURO) continue; const [h, s2, l2] = Skins._hsl(o.r / 255, o.g / 255, o.bl / 255); const hOk = e[0] <= e[1] ? h >= e[0] && h <= e[1] : h >= e[0] || h <= e[1]; if (hOk && s2 >= e[2] && s2 <= (e[5] == null ? 1 : e[5]) && l2 >= e[3] && l2 <= (e[4] == null ? 1 : e[4])) { o.cls = R.CABELO; o.pele = false; } }
  for (const e of opt.efeito || []) for (const o of B.values()) { const [h, s2, l2] = Skins._hsl(o.r / 255, o.g / 255, o.bl / 255); const hOk = e[0] <= e[1] ? h >= e[0] && h <= e[1] : h >= e[0] || h <= e[1]; if (hOk && s2 >= e[2] && l2 >= e[3] && l2 <= (e[4] == null ? 1 : e[4])) { o.cls = R.EFEITO; o.pele = false; } }
  const Bv = new Array(NB); for (const o of B.values()) Bv[o.b] = o;
  const binCls = new Uint8Array(NB), binL = new Float32Array(NB * 3), binDica = new Uint8Array(NB), binNeutro = new Uint8Array(NB);
  for (const o of B.values()) { binCls[o.b] = o.cls; if (o.dica) binDica[o.b] = 1; if (o.neutro) binNeutro[o.b] = 1; binL[o.b * 3] = o.L[0]; binL[o.b * 3 + 1] = o.L[1]; binL[o.b * 3 + 2] = o.L[2]; }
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
      if (!c.pe && majLbl[bi] && cl !== R.ESCURO && !binNeutro[bi]) push(k, 0, majLbl[bi]);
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
          /* pele entra em cor neutra so bem perto (a roupa em volta ganha) */
          push(nk, d + 1 + Math.round(de * 0.7) + (lab2[k] === R.PELE && binNeutro[nb] ? (opt.neutroPeso || 10) : 0), lab2[k]); } }
      }
    }
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const k = y * FW + x, p = (cy + y) * W + cx + x, bi = binPx[p];
      if (bi < 0 || !m[k]) continue;
      if (binCls[bi] === R.EFEITO || binCls[bi] === R.SOLTO) continue;
      let l = lab2[k] || R.ROUPA;
      /* rosto: pele (ate a bem clara) dentro da caixa do rosto fica sempre */
      if (face && y >= face.topo && y < face.fim && x >= face.fx0 - 1 && x <= face.fx1 + 1 && !binDica[bi] && !binNeutro[bi]) { const j = p * 4; if (peleRosto(px[j], px[j + 1], px[j + 2])) l = R.PELE; }
      /* roupa escura da cor do cabelo no tronco (em pe): abaixo de vMin e na faixa
         u do meio vira roupa. escuroRoupa: true = vMin 0.3 sem faixa; objeto
         { v, u: [u0, u1] } ajusta (top preto colado no cabelo comprido) */
      const ER = opt.escuroRoupa, erV = ER ? (ER.v != null ? ER.v : 0.3) : 0.38;
      const erU = (u) => (ER && ER.u ? u > ER.u[0] && u < ER.u[1] : ER ? true : u > 0.3 && u < 0.7);
      if (c.pe && l === R.CABELO && binCls[bi] !== R.ESCURO && Bv[bi].L[0] < 30) {
        const u = (x - c.x0) / bw, vv = (y - y0) / bh;
        if (vv > erV && erU(u)) l = R.ROUPA;
      }
      if (binCls[bi] === R.ESCURO) {
        /* escuro: tecido preto se o miolo for escuro (8 vizinhos escuros), senao contorno */
        let viz = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= FW || ny >= FH) continue; const q = binPx[(cy + ny) * W + cx + nx]; if (q >= 0 && binCls[q] === R.ESCURO) viz++; }
        /* roupa preta no meio do tronco que o cabelo/bone "pegou" por ser da mesma cor */
        const u = (x - c.x0) / bw, vv = (y - y0) / bh;
        const doTronco = c.pe && l === R.CABELO && vv > erV && erU(u);
        const herda = !c.pe && escMaj[bi] >= 0.35; /* preto que em pe era roupa */
        l = (l === R.ROUPA || doTronco || herda) && viz >= 8 && (!c.pe || vv > Math.min(0.3, erV)) ? R.ESCURO : R.CONTORNO;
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
  /* barba da cor da roupa (so por dica, opt.barba): pixel escuro de roupa
     no meio do cabelo/barba (metade ou mais dos vizinhos e cabelo) e barba.
     Tres passadas: a barba fecha, a gola encostada nela fica roupa */
  if (opt.barba) for (let passo = 0; passo < 3; passo++) {
    const vira = [];
    for (const c of cels) {
      const { cx, cy, m } = c;
      for (let y = 1; y < FH - 1; y++) for (let x = 1; x < FW - 1; x++) {
        const p = (cy + y) * W + cx + x; if (!m[y * FW + x] || (lbl[p] !== R.ROUPA && lbl[p] !== R.ESCURO)) continue;
        let ca = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && lbl[p + dy * W + dx] === R.CABELO) ca++;
        if (ca < 4) continue;
        const j = p * 4; if (lab(px[j], px[j + 1], px[j + 2])[0] < 35) vira.push(p);
      }
    }
    for (const p of vira) lbl[p] = R.CABELO;
    if (!vira.length) break;
  }
  /* pele "ilhada" (so por dica, opt.peleIlhada): mancha escura cor de pele
     no meio da roupa, sem encostar no fundo e abaixo da cabeca (brilho de
     jaqueta de couro, calca marrom) e roupa. Nao vale para todos: antebraco
     na frente do corpo tambem e ilha, e e pele; por isso o limite de luz
     (mao acesa pelo fogo e pele clara ficam) e de tamanho. */
  /* ilha com metal (opt.metalHSL: braco robotico, fuzil) usa os limites
     padrao, mais apertados: o braco de metal nao vira roupa; so o brilho
     cinza pequeno no meio da calca vira */
  const ehMetal = (p) => { const o = binPx[p] >= 0 ? Bv[binPx[p]] : null; return !!(o && o.metal); };
  if (opt.peleIlhada) for (const c of cels) {
    const { cx, cy, m, bh, y0, face } = c, vis = new Uint8Array(FW * FH);
    const eP = (l) => l === R.PELE || l === R.ROSTO;
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const k = y * FW + x, p = (cy + y) * W + cx + x;
      if (vis[k] || !m[k] || !eP(lbl[p])) continue;
      const lista = [k]; vis[k] = 1; let roupa = 0, outro = 0, fundo = 0, sL = 0, sy = 0, noRosto = false, nMetal = 0;
      for (let t = 0; t < lista.length; t++) {
        const q = lista[t], qx = q % FW, qy = (q - qx) / FW, j = ((cy + qy) * W + cx + qx) * 4;
        if (ehMetal((cy + qy) * W + cx + qx)) nMetal++;
        sL += lab(px[j], px[j + 1], px[j + 2])[0]; sy += qy;
        if (face && qy >= face.topo && qy < face.fim && qx >= face.fx0 - 2 && qx <= face.fx1 + 2) noRosto = true;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue; const nx = qx + dx, ny = qy + dy;
          if (nx < 0 || ny < 0 || nx >= FW || ny >= FH) { fundo++; continue; }
          const nk = ny * FW + nx; if (!m[nk]) { fundo++; continue; }
          const l = lbl[(cy + ny) * W + cx + nx];
          if (eP(l)) { if (!vis[nk]) { vis[nk] = 1; lista.push(nk); } }
          else if (l === R.ROUPA || l === R.ESCURO) roupa++;
          else if (l !== R.CONTORNO) outro++;
        }
      }
      const n = lista.length, vv = (sy / n - y0) / bh;
      const oi = nMetal > n * 0.1 ? { vMin: opt.peleIlhada.vMin, todas: opt.peleIlhada.todas } : opt.peleIlhada;
      if (fundo > (roupa + outro + fundo) * (oi.fundo || 0) || noRosto || n > (oi.max || 600) || sL / n > (oi.luz || 45) || ((c.pe || oi.todas) && vv < (oi.vMin || 0.3)) || roupa < (roupa + outro) * 0.6) continue;
      for (const q of lista) lbl[(cy + Math.floor(q / FW)) * W + cx + (q % FW)] = R.ROUPA;
    }
  }
  /* contorno da pele pego pela roupa (so por dica, opt.contornoPele): linha
     fina de "roupa" entre a pele e o fundo, mais escura que a pele ao lado,
     e o contorno do braco/cabeca quando a calca tem a mesma cor marrom.
     Fica como esta (sem isso, numa skin clara o braco ganha borda branca). */
  /* cabelo "solto" no meio da roupa (so por dica, opt.cabeloSolto): mancha
     da cor do cabelo (brilho da jaqueta de couro) que nao encosta no rosto e
     e cercada de roupa vira roupa. So para cabelo curto: cabelo comprido
     caindo no ombro tambem e cercado de roupa */
  if (opt.cabeloSolto) for (const c of cels) {
    const { cx, cy, m, bh, y0, face } = c, vis = new Uint8Array(FW * FH);
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const k = y * FW + x, p = (cy + y) * W + cx + x;
      if (vis[k] || !m[k] || lbl[p] !== R.CABELO) continue;
      const lista = [k]; vis[k] = 1; let roupa = 0, outro = 0, rosto = false, sy = 0;
      for (let t = 0; t < lista.length; t++) {
        const q = lista[t], qx = q % FW, qy = (q - qx) / FW; sy += qy;
        if (face && qy >= face.topo - 2 && qy < face.fim + 2 && qx >= face.fx0 - 3 && qx <= face.fx1 + 3) rosto = true;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue; const nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= FW || ny >= FH) continue;
          const nk = ny * FW + nx; if (!m[nk]) continue; const l = lbl[(cy + ny) * W + cx + nx];
          if (l === R.CABELO) { if (!vis[nk]) { vis[nk] = 1; lista.push(nk); } }
          else if (l === R.ROSTO) rosto = true;
          else if (l === R.ROUPA || l === R.ESCURO) roupa++;
          else if (l !== R.CONTORNO) outro++;
        }
      }
      const vv = (sy / lista.length - y0) / bh;
      if (rosto || lista.length > (opt.cabeloSolto.max || 800) || (c.pe && vv < (opt.cabeloSolto.vMin || 0.25)) || roupa < (roupa + outro) * 0.6) continue;
      for (const q of lista) lbl[(cy + Math.floor(q / FW)) * W + cx + (q % FW)] = R.ROUPA;
    }
  }
  /* sombra da pele da cor da roupa (so por dica, opt.contornoPele): pixel
     de "roupa" encostado na pele de verdade (pedaco grande e aceso de pele:
     braco, rosto) com a mesma cor dela (diferenca < 10 em Lab) e a pele em
     sombra (braco do lado do tronco). Tres passadas */
  if (opt.contornoPele) {
    const real = new Uint8Array(total), eP = (l) => l === R.PELE || l === R.ROSTO;
    for (const c of cels) {
      const { cx, cy, m } = c, vis = new Uint8Array(FW * FH);
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
        const k = y * FW + x, p = (cy + y) * W + cx + x; if (vis[k] || !m[k] || !eP(lbl[p])) continue;
        const lista = [k]; vis[k] = 1; let sL = 0;
        for (let t = 0; t < lista.length; t++) {
          const q = lista[t], qx = q % FW, qy = (q - qx) / FW, j = ((cy + qy) * W + cx + qx) * 4; sL += lab(px[j], px[j + 1], px[j + 2])[0];
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= FW || ny >= FH) continue; const nk = ny * FW + nx; if (vis[nk] || !m[nk] || !eP(lbl[(cy + ny) * W + cx + nx])) continue; vis[nk] = 1; lista.push(nk); }
        }
        if (lista.length >= 150 && sL / lista.length >= 45) for (const q of lista) real[(cy + Math.floor(q / FW)) * W + cx + (q % FW)] = 1;
      }
    }
    for (let passo = 0; passo < 3; passo++) {
      const vira = [];
      for (const c of cels) {
        const { cx, cy, m } = c;
        for (let y = 1; y < FH - 1; y++) for (let x = 1; x < FW - 1; x++) {
          const k = y * FW + x, p = (cy + y) * W + cx + x;
          if (!m[k] || (lbl[p] !== R.ROUPA && lbl[p] !== R.ESCURO)) continue;
          const j = p * 4, Lp = lab(px[j], px[j + 1], px[j + 2]); if (Lp[0] < 26) continue;
          let pele = 0, perto = false;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue; const q = p + dy * W + dx; if (!m[k + dy * FW + dx] || !real[q]) continue;
            pele++;
            const jq = q * 4, Lq = lab(px[jq], px[jq + 1], px[jq + 2]);
            if (Math.hypot(Lp[0] - Lq[0], Lp[1] - Lq[1], Lp[2] - Lq[2]) < 10) perto = true;
          }
          if (perto && pele >= 2) vira.push(p);
        }
      }
      for (const p of vira) { lbl[p] = R.PELE; real[p] = 1; }
      if (!vira.length) break;
    }
  }
  if (opt.contornoPele) {
    const vira = [], RC = 3, FINO = opt.contornoPele.fino || 16;
    for (const c of cels) {
      const { cx, cy, m } = c;
      for (let y = RC; y < FH - RC; y++) for (let x = RC; x < FW - RC; x++) {
        const k = y * FW + x, p = (cy + y) * W + cx + x;
        if (!m[k] || (lbl[p] !== R.ROUPA && lbl[p] !== R.ESCURO)) continue;
        const j = p * 4, Lp = lab(px[j], px[j + 1], px[j + 2])[0]; if (Lp >= 35) continue;
        let pel = 0, bg = 0, rp = 0, sL = 0;
        for (let dy = -RC; dy <= RC; dy++) for (let dx = -RC; dx <= RC; dx++) {
          if (!dx && !dy) continue;
          if (!m[k + dy * FW + dx]) { bg++; continue; }
          const q = p + dy * W + dx, l = lbl[q];
          if (l === R.PELE || l === R.ROSTO) { pel++; const jq = q * 4; sL += lab(px[jq], px[jq + 1], px[jq + 2])[0]; }
          else if (l === R.ROUPA || l === R.ESCURO) rp++;
        }
        if (!bg || pel < 4 || rp > FINO || Lp > sL / pel - 10) continue;
        vira.push(p);
      }
    }
    for (const p of vira) lbl[p] = R.CONTORNO;
  }
  if (opt.cabecaRoupa) for (let p = 0; p < total; p++) if (lbl[p] === R.CABELO) lbl[p] = R.ROUPA;
  return { lbl, B, cels, binPx, nucleo };
}

/* PECAS da roupa: agrupa as cores da roupa (ROUPA + ESCURO) por proximidade
   em Lab (luminosidade pesa menos: a sombra de uma peca e a mesma peca).
   Devolve slot por pixel (1..N, 0 = nao e roupa) e as pecas com cor media,
   faixa de luz e se ficam em cima, embaixo ou no corpo inteiro. */
/* CABECAS: onde fica a cabeca em cada celula em pe. A mediana da pele do rosto
   falha em rosto escuro, caveira e capuz, e a do cabelo puxava a jaqueta preta
   (Tomba). Aqui a cabeca da pose parada (0:0) vira um modelo de cor e cada
   celula em pe procura o lugar mais parecido (diferenca de cor em meia
   resolucao e depois ajuste fino de 2 px). */
/* em pe para a divisao por cintura: o teste da analise (altura > 0,9 da
   largura) chama de deitado a investida larga, o soco agachado e a rasteira,
   que sao de pe; deitado mesmo (nocaute) e bem mais largo que alto */
const emPe = (c) => c.pe || c.bh >= 0.58 * c.bw;
function cabecaParada(c, A, W) {
  /* pose parada: a cabeca esta no topo da silhueta; o rosto (mancha de pele
     no alto mais perto desse topo) acerta o centro quando ha arma ou cabelo
     alto do lado (Rafael). Sem rosto (caveira, mascara): o proprio topo */
  const FW = 320, FH = 260, bh = c.y1 - c.y0 + 1, xs = [], { m, cx, cy } = c;
  for (let k = 0; k < m.length; k++) if (m[k] && (k - k % FW) / FW <= c.y0 + 0.2 * bh) xs.push(k % FW);
  xs.sort((u, v) => u - v);
  const topo = { hx: xs[xs.length >> 1], hy: Math.round(c.y0 + 0.11 * bh), bh };
  const ehRosto = (x, y) => A.lbl[(cy + y) * W + cx + x] === R.ROSTO, vis = new Uint8Array(FW * FH);
  let melhor = null;
  for (let k0 = 0; k0 < FW * FH; k0++) {
    if (vis[k0] || !m[k0] || !ehRosto(k0 % FW, (k0 - k0 % FW) / FW)) continue;
    const f = [k0]; vis[k0] = 1;
    for (let t = 0; t < f.length; t++) {
      const k = f[t], x = k % FW, y = (k - x) / FW;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= FW || ny >= FH) continue;
        const q = ny * FW + nx; if (vis[q] || !m[q] || !ehRosto(nx, ny)) continue; vis[q] = 1; f.push(q);
      }
    }
    if (f.length < 20) continue;
    const fx = f.map((k) => k % FW).sort((u, v) => u - v), fy = f.map((k) => (k - k % FW) / FW).sort((u, v) => u - v);
    const mx = fx[fx.length >> 1], my = fy[fy.length >> 1];
    if (my > c.y0 + 0.35 * bh) continue;
    const d = Math.hypot(mx - topo.hx, my - topo.hy);
    if (!melhor || d < melhor.d) melhor = { d, hx: mx, hy: my };
  }
  return melhor && melhor.d < 0.2 * bh ? { hx: melhor.hx, hy: melhor.hy, bh } : topo;
}
function cabecas(px, W, A) {
  const FW = 320, FH = 260, res = new Map();
  const par = A.cels.find((c) => c.cx === 0 && c.cy === 0 && c.pe) || A.cels.find((c) => c.pe);
  if (!par) return res;
  const h0 = cabecaParada(par, A, W), s = Math.max(20, Math.round(0.16 * h0.bh)), s2 = s >> 1, LAM = 120;
  const at = (c, x, y) => ((c.cy + y) * W + c.cx + x) * 4;
  /* modelo em varias escalas e inclinacoes (a folha pode ter a pose parada
     maior, de frente, e o resto menor, de lado; levando golpe a cabeca vai
     para tras). Corpo do modelo em cima de fundo custa muito; fundo do modelo
     em cima de corpo tambem custa (a cabeca tem fundo em volta, o peito nao) */
  const modelo = (sc, ang, passo) => {
    const L = [], S = Math.round(s * sc), co = Math.cos(ang), si = Math.sin(ang), c0 = (S - 1) / 2;
    for (let v = 0; v < S; v += passo) for (let u = 0; u < S; u += passo) {
      const du = (u - c0) / sc, dv = (v - c0) / sc;
      const x = Math.round(h0.hx + du * co + dv * si), y = Math.round(h0.hy - du * si + dv * co);
      if (x < 0 || y < 0 || x >= FW || y >= FH) continue;
      if (!par.m[y * FW + x]) { L.push([u, v, -1]); continue; }
      const i = at(par, x, y); L.push([u, v, px[i], px[i + 1], px[i + 2]]);
    }
    return { L, S, sc, ang };
  };
  const ESC = [0.6, 0.7, 0.8, 0.9, 1, 1.1].map((sc) => modelo(sc, 0, 2));
  const custo = (c, X, Y, L) => {
    let soma = 0, n = 0;
    for (const t of L) {
      const x = X + t[0], y = Y + t[1], dentro = x >= 0 && y >= 0 && x < FW && y < FH && c.m[y * FW + x];
      if (t[2] < 0) { if (dentro) soma += 120; continue; }
      n++;
      if (!dentro) { soma += 300; continue; }
      const i = at(c, x, y); soma += Math.abs(px[i] - t[2]) + Math.abs(px[i + 1] - t[3]) + Math.abs(px[i + 2] - t[4]);
    }
    return soma / Math.max(1, n);
  };
  for (const c of A.cels) {
    if (!emPe(c)) continue;
    if (c === par) { res.set(c, { hx: h0.hx, hy: h0.hy }); continue; }
    /* a cabeca fica no alto do corpo: centro ate 45% da altura da caixa, e
       quanto mais alto melhor (um pouco) */
    const bh = c.y1 - c.y0 + 1, yLim = c.y0 + 0.45 * bh;
    let best = null;
    for (const E of ESC) {
      const S2 = E.S >> 1;
      for (let Y = c.y0 - S2; Y + S2 <= yLim; Y += 2) for (let X = c.x0 - S2; X <= c.x1 - S2; X += 2) {
        const v = custo(c, X, Y, E.L) + LAM * (Y + S2 - c.y0) / bh; if (!best || v < best.v) best = { v, X, Y, E };
      }
    }
    /* ajuste fino: inclinacao e posicao perto do melhor */
    let fin = null;
    for (const g of [0, -20, 20, -40, 40]) {
      const F1 = modelo(best.E.sc, g * Math.PI / 180, 1), S2 = F1.S >> 1;
      for (let Y = best.Y - 4; Y <= best.Y + 4; Y += 2) for (let X = best.X - 4; X <= best.X + 4; X += 2) {
        const v = custo(c, X, Y, F1.L) + LAM * (Y + S2 - c.y0) / bh; if (!fin || v < fin.v) fin = { v, hx: X + S2, hy: Y + S2 };
      }
    }
    res.set(c, { hx: fin.hx, hy: fin.hy });
  }
  return res;
}
/* DIVIDIR EM PE (regioes): roupa de cima ate a cintura, calca abaixo.
   Linha da cintura = fracao cin do eixo da cabeca ate a roupa mais baixa.
   Nas linhas de chute a perna levantada sobe acima dessa linha e ficava com
   a cor da jaqueta. Para achar a perna:
   - componentes de preenchimento: a roupa sem as linhas escuras do desenho
     (ROUPA, 4 vizinhos). O contorno que o desenhista passou entre a perna e o
     tronco separa a perna da jaqueta mesmo quando uma esta na frente da outra;
   - pe levantado (automatico so no chute alto): a roupa mais longe do
     quadril, na frente dele, acima da cintura, fora da cabeca, sem sair reto
     para cima (tronco), perna comprida e fina perto do pe, com o segmento
     quadril-pe por dentro do corpo e sem cruzar pele ou cabelo. Joelho
     levantado e chute medio vem da dica (ponto, ou poligono da coxa quando
     ela cobre a camiseta sem linha): o automatico confundia punho, notebook
     e camiseta com perna;
   - componente com metade ou mais da parte de cima da cintura na capsula
     quadril-pe e perna; o fecho convexo da perna pega a faixa de sombra da
     borda; perna mista (camiseta e calca sem linha) so dentro da capsula; as
     linhas escuras ficam com o componente mais perto. */
function dividirEmPe(c, A, slot, W, cab, cin, tudo, chute, peDica, punho) {
  const FW = 320, FH = 260, N = FW * FH, { m, cx, cy } = c, lbl = A.lbl;
  const pOf = (k) => (cy + (k - k % FW) / FW) * W + cx + k % FW;
  const S1 = (k) => { if (!m[k]) return false; const s = slot[pOf(k)]; return s && (tudo || s === 1); };
  let yMax = -1;
  for (let k = 0; k < N; k++) if (m[k] && slot[pOf(k)]) { const y = (k - k % FW) / FW; if (y > yMax) yMax = y; }
  if (yMax < 0) return null;
  const { hx, hy } = cab, h = Math.max(1, yMax - hy), tv = (y) => (y - hy) / h;
  const md = (a) => { a.sort((u, v) => u - v); return a[a.length >> 1]; };
  const out = new Uint8Array(N); /* 1 cima, 2 baixo */
  const viz4 = (k) => { const x = k % FW; return [x > 0 ? k - 1 : -1, x < FW - 1 ? k + 1 : -1, k - FW, k + FW]; };
  /* componentes de preenchimento (roupa sem as linhas escuras, 4 vizinhos):
     cada pedaco desenhado (jaqueta, coxa, canela) fica de um lado so, pela
     maioria; o que atravessa a cintura de longe (jaqueta e calca coladas sem
     linha) e misto e corta pixel a pixel */
  const comp = new Int32Array(N).fill(-1), info = [];
  for (let k0 = 0; k0 < N; k0++) {
    if (comp[k0] >= 0 || !S1(k0) || lbl[pOf(k0)] !== R.ROUPA) continue;
    const f = [k0]; comp[k0] = info.length;
    for (let t = 0; t < f.length; t++) for (const q of viz4(f[t])) {
      if (q < 0 || q >= N || comp[q] >= 0 || !S1(q) || lbl[pOf(q)] !== R.ROUPA) continue; comp[q] = info.length; f.push(q);
    }
    let nB = 0, longeA = 0, longeB = 0;
    for (const k of f) { const t = tv((k - k % FW) / FW); if (t >= cin) nB++; if (t < cin - 0.1) longeA++; else if (t > cin + 0.1) longeB++; }
    const misto = longeA >= 0.15 * f.length && longeB >= 0.15 * f.length;
    info.push({ px: f, n: f.length, perna: false, lado: misto ? 0 : nB >= 0.5 * f.length ? 2 : 1 });
  }
  /* punho (dica): pedaco com 45% ou mais da borda encostada em pele (ate
     2 px) e munhequeira ou luva entre a mao e o antebraco, fica com a roupa
     de cima mesmo com o braco caido abaixo da cintura; a calca quase nao
     encosta em pele. So por dica: sapato claro tambem parece pele */
  if (punho) for (const ci of info) {
    if (ci.n < 25) continue; let bd = 0, bp = 0;
    for (const k of ci.px) {
      const x = k % FW, y = (k - x) / FW; let borda = false;
      for (const q of viz4(k)) if (q < 0 || q >= N || comp[q] !== comp[k]) borda = true;
      if (!borda) continue; bd++; let pele = false;
      for (let dy = -2; dy <= 2 && !pele; dy++) for (let dx = -2; dx <= 2; dx++) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= FW || ny >= FH || !m[ny * FW + nx]) continue;
        const l = lbl[pOf(ny * FW + nx)]; if (l === R.PELE || l === R.ROSTO) { pele = true; break; }
      }
      if (pele) bp++;
    }
    if (ci.lado !== 1 && bd && bp >= 0.45 * bd) ci.lado = 1;
  }
  let F = null, ANC = [];
  /* dica em poligono (lista de pontos): a coxa levantada na frente da
     camiseta, sem linha entre as duas, e exatamente a regiao marcada */
  const poli = Array.isArray(peDica) && Array.isArray(peDica[0]) ? peDica : null;
  const dentroPoli = (x, y) => {
    let d = false;
    for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
      const [xi, yi] = poli[i], [xj, yj] = poli[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d;
    }
    return d;
  };
  if (!poli && (chute || Array.isArray(peDica))) {
    const xs = [];
    for (let k = 0; k < N; k++) if (S1(k)) { const t = tv((k - k % FW) / FW); if (t >= cin && t <= cin + 0.1) xs.push(k % FW); }
    const HP = [xs.length ? md(xs) : hx, hy + (cin + 0.03) * h];
    const segOk = (a, f) => {
      let n = 0, pc = 0;
      for (let s = 0; s <= 40; s++) {
        const k = Math.round(a[1] + (f[1] - a[1]) * s / 40) * FW + Math.round(a[0] + (f[0] - a[0]) * s / 40);
        if (m[k]) { n++; const l = lbl[pOf(k)]; if (l === R.PELE || l === R.ROSTO || l === R.CABELO) pc++; }
      }
      return n >= 33 && pc <= 2;
    };
    /* perna e fina perto do pe: largura do corpo na perpendicular ao
       segmento, a 85% do caminho ate o pe */
    const largura = (a, f) => {
      const vx = f[0] - a[0], vy = f[1] - a[1], L = Math.hypot(vx, vy) || 1, nx = -vy / L, ny = vx / L;
      const px0 = a[0] + 0.85 * vx, py0 = a[1] + 0.85 * vy; let n = 0;
      for (const sg of [1, -1]) for (let s = sg === 1 ? 0 : 1; s < 200; s++) {
        const x = Math.round(px0 + sg * s * nx), y = Math.round(py0 + sg * s * ny);
        if (x < 0 || y < 0 || x >= FW || y >= FH || !m[y * FW + x]) break; n++;
      }
      return n / h;
    };
    const cintura = (f) => { /* ponto da faixa da cintura mais perto do pe */
      let rz = null, bd = Infinity;
      for (let k = 0; k < N; k++) {
        if (!S1(k)) continue; const x = k % FW, y = (k - x) / FW, t = tv(y);
        if (t < cin - 0.03 || t > cin + 0.06) continue;
        const d = Math.hypot(x - f[0], y - f[1]); if (d < bd) { bd = d; rz = [x, y]; }
      }
      return rz;
    };
    if (Array.isArray(peDica)) {
      /* joelho ou pe marcado na dica (joelho levantado, chute medio): o
         automatico confundia punho, notebook e camiseta com perna */
      const f = [peDica[0], peDica[1], Math.hypot(peDica[0] - HP[0], peDica[1] - HP[1])], rz = cintura(f);
      F = f; ANC = [HP].concat(rz && Math.hypot(f[0] - rz[0], f[1] - rz[1]) >= 0.25 * h ? [rz] : []).filter((a) => segOk(a, f));
      if (!ANC.length) ANC = [HP];
    } else if (peDica === undefined) {
      /* automatico so para o chute alto: o pe mais longe do quadril, na
         frente dele e acima da cintura, perna comprida (>= 55% da altura) e
         fina perto do pe. Joelho levantado e chute medio vao por dica */
      const perto = new Uint8Array(N); /* ate 6 px de pele: punho e mao, nao pe */
      for (let k = 0; k < N; k++) {
        if (!m[k]) continue; const l = lbl[pOf(k)]; if (l !== R.PELE && l !== R.ROSTO) continue;
        const x = k % FW, y = (k - x) / FW;
        for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < FW && ny < FH) perto[ny * FW + nx] = 1; }
      }
      const cand = [];
      for (let k = 0; k < N; k++) {
        if (!m[k] || perto[k] || !slot[pOf(k)]) continue;
        const x = k % FW, y = (k - x) / FW;
        if (tv(y) >= cin - 0.05 || x <= HP[0] + 0.05 * h) continue;
        if (Math.hypot(x - hx, y - hy) < 0.3 * h && x < hx + 0.12 * h) continue; /* cabeca; na frente do rosto pode */
        if (y < hy && Math.abs(x - hx) < 0.2 * h) continue; /* cabelo e capuz em cima da cabeca */
        const d = Math.hypot(x - HP[0], y - HP[1]); if (d < 0.55 * h) continue;
        if (y < HP[1] && x - HP[0] < 0.33 * (HP[1] - y)) continue;
        cand.push([x, y, d]);
      }
      cand.sort((a, b) => b[2] - a[2]);
      for (let i = 0; i < cand.length && i < 400; i += i < 40 ? 1 : 8) {
        const f = cand[i], rz = cintura(f);
        const anc = [HP].concat(rz ? [rz] : []).filter((a) => Math.hypot(f[0] - a[0], f[1] - a[1]) >= 0.4 * h && segOk(a, f) && largura(a, f) <= 0.35);
        if (anc.length) { F = f; ANC = anc; break; }
      }
    }
  }
  const r = 0.12 * h;
  const naSeg = (a, x, y, rad, t1) => {
    const vx = F[0] - a[0], vy = F[1] - a[1], L2 = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(t1, ((x - a[0]) * vx + (y - a[1]) * vy) / L2));
    return Math.hypot(x - a[0] - t * vx, y - a[1] - t * vy) <= rad;
  };
  const acima = (k) => tv((k - k % FW) / FW) < cin;
  let casco = null;
  if (F) {
    for (const ci of info) {
      if (ci.n < 25) continue; let a = 0, ia = 0;
      for (const k of ci.px) if (acima(k)) { a++; const x = k % FW; if (ANC.some((p) => naSeg(p, x, (k - x) / FW, r, 1))) ia++; }
      if (a >= 10 && ia >= 0.5 * a) ci.perna = true;
    }
    const pts = [];
    for (const ci of info) if (ci.perna) for (const k of ci.px) if (acima(k)) pts.push([k % FW, (k - k % FW) / FW]);
    if (pts.length >= 30) {
      pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lo = [], hi = [];
      for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
      casco = lo.slice(0, -1).concat(hi.slice(0, -1));
      if (casco.length < 3) casco = null;
    }
  }
  const noCasco = (x, y, tol) => {
    if (!casco) return false; let dmin = Infinity, dentro = true;
    for (let i = 0; i < casco.length; i++) {
      const a = casco[i], b = casco[(i + 1) % casco.length];
      if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) dentro = false;
      const vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy || 1;
      const t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / L2));
      dmin = Math.min(dmin, Math.hypot(x - a[0] - t * vx, y - a[1] - t * vy));
    }
    return dentro || dmin <= tol;
  };
  if (casco) for (const ci of info) {
    if (ci.n < 25 || ci.perna) continue; let a = 0, ic = 0;
    for (const k of ci.px) if (acima(k)) { a++; const x = k % FW; if (noCasco(x, (k - x) / FW, 2.5)) ic++; }
    if (a >= 10 && ic >= 0.6 * a) ci.perna = true;
  }
  /* rotulo de cada componente grande: perna (chute) e baixo; senao a maioria;
     misto fica 0 (corte pixel a pixel). Linhas escuras e componentes pequenos
     ficam com o componente grande mais perto (ate 3 px; a perna, tambem dentro
     da capsula ou do fecho) */
  /* poligono da dica: componente com metade ou mais dentro dele e perna
     inteira (a coxa desce para a canela da perna de apoio sem linha) */
  if (poli) for (const ci of info) {
    if (ci.n < 25) continue; let d = 0;
    for (const k of ci.px) { const x = k % FW; if (dentroPoli(x, (k - x) / FW)) d++; }
    if (d >= 0.5 * ci.n && ci.lado !== 0) ci.perna = true;
  }
  /* rotulo por pixel de componente grande: perna inteira e baixo; perna
     mista (camiseta e calca sem linha entre elas) so dentro da capsula, do
     fecho ou abaixo da cintura; o resto pela maioria ou, misto, pela cintura */
  const rotPx = (k) => {
    const ci = info[comp[k]], x = k % FW, y = (k - x) / FW, corte = tv(y) >= cin ? 2 : 1;
    if (poli && dentroPoli(x, y)) return 2;
    if (ci.perna) return ci.lado !== 0 || corte === 2 || ANC.some((p) => naSeg(p, x, y, r, 1)) || noCasco(x, y, 2.5) ? 2 : 1;
    return ci.lado || corte;
  };
  const lab = new Uint8Array(N), dist = new Uint8Array(N).fill(255), fila = [];
  for (let k = 0; k < N; k++) if (comp[k] >= 0 && info[comp[k]].n >= 25) { lab[k] = rotPx(k); dist[k] = 0; fila.push(k); }
  for (let t = 0; t < fila.length; t++) {
    const k = fila[t];
    for (const q of viz4(k)) { if (q < 0 || q >= N || dist[q] !== 255 || !S1(q)) continue; dist[q] = Math.min(254, dist[k] + 1); lab[q] = lab[k]; fila.push(q); }
  }
  for (let k = 0; k < N; k++) {
    if (!S1(k)) continue;
    const x = k % FW, y = (k - x) / FW, grande = comp[k] >= 0 && info[comp[k]].n >= 25;
    const corte = tv(y) >= cin ? 2 : 1;
    if (poli && dentroPoli(x, y)) { out[k] = 2; continue; }
    if (grande) { out[k] = lab[k]; continue; }
    if (F && ((lab[k] === 2 && (ANC.some((p) => naSeg(p, x, y, r + 3, 1.08)) || noCasco(x, y, 7))) || noCasco(x, y, 2.5)) && corte === 1) { out[k] = 2; continue; }
    out[k] = dist[k] <= 3 && lab[k] ? lab[k] : corte;
  }
  return out;
}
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
  const st = gr.map(() => ({ n: 0, nPe: 0, baixo: 0, cima: 0, vs: 0, tr: 0, lg: 0, Ls: [] }));
  for (let p = 0; p < total; p++) {
    const l = lbl[p]; if (l !== R.ROUPA && l !== R.ESCURO) continue;
    const b = binPx[p]; let s = slotBin.get(b);
    if (!s) { const o = cnt.get(b); let bd = 1e9; gr.forEach((g, i) => { const d = dist(o, g); if (d < bd) { bd = d; s = i + 1; } }); slotBin.set(b, s); }
    slot[p] = s;
    const e = st[s - 1]; e.n++;
    if (vInfo[p] >= 0) { e.nPe++; e.vs += vInfo[p]; if (vInfo[p] >= 0.2 && vInfo[p] < 0.52) e.tr++; else if (vInfo[p] >= 0.58 && vInfo[p] < 0.97) e.lg++; if (vInfo[p] > 0.55) e.baixo++; else if (vInfo[p] < 0.45) e.cima++; }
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
  /* SOMBRA DA PECA VIZINHA (so por dica, opt.sombraVizinha): pixel escuro
     (L < 25) de uma peca que tem parte acesa, sem pixel aceso da propria
     peca a 3 px, fica com a peca acesa mais perto (andando pela roupa, ate
     10 px). A sombra funda da regata vermelha tem a cor da calca marrom,
     mas e da regata: sem isso vira mancha branca numa skin de calca clara */
  if (opt.sombraVizinha) {
    const FW = 320, FH = 260, LIT = 25, nk = FW * FH;
    const l90 = st.map((e) => { const a = e.Ls.slice().sort((x, y) => x - y); return a.length ? a[Math.floor(a.length * 0.9)] : 0; });
    const dist = new Int16Array(nk), dono = new Uint8Array(nk), fila = new Int32Array(nk), Lc = new Float32Array(nk);
    const novoS = new Uint8Array(total);
    for (const c of cels) {
      const { cx, cy } = c; dist.fill(-1); dono.fill(0); let h = 0, t = 0;
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
        const k = y * FW + x, p = (cy + y) * W + cx + x, sl = slot[p]; if (!sl) continue;
        const i = p * 4; Lc[k] = lab(px[i], px[i + 1], px[i + 2])[0];
        if (Lc[k] >= LIT && l90[sl - 1] >= LIT) { dist[k] = 0; dono[k] = sl; fila[t++] = k; }
      }
      while (h < t) {
        const k = fila[h++]; if (dist[k] >= 10) continue; const x = k % FW, y = (k - x) / FW;
        for (let d = 0; d < 4; d++) {
          const nx = x + (d === 0 ? 1 : d === 1 ? -1 : 0), ny = y + (d === 2 ? 1 : d === 3 ? -1 : 0);
          if (nx < 0 || ny < 0 || nx >= FW || ny >= FH) continue;
          const q = ny * FW + nx; if (dist[q] >= 0 || !slot[(cy + ny) * W + cx + nx]) continue;
          dist[q] = dist[k] + 1; dono[q] = dono[k]; fila[t++] = q;
        }
      }
      for (let y = 3; y < FH - 3; y++) for (let x = 3; x < FW - 3; x++) {
        const k = y * FW + x, p = (cy + y) * W + cx + x, sl = slot[p];
        if (!sl || Lc[k] >= LIT || l90[sl - 1] < LIT || !dono[k] || dono[k] === sl) continue;
        let proprio = false;
        for (let dy = -3; dy <= 3 && !proprio; dy++) for (let dx = -3; dx <= 3; dx++) if (slot[p + dy * W + dx] === sl && Lc[k + dy * FW + dx] >= LIT) { proprio = true; break; }
        if (!proprio) novoS[p] = dono[k];
      }
    }
    for (let p = 0; p < total; p++) if (novoS[p]) slot[p] = novoS[p];
  }
  /* REGIOES (so por dica, opt.regioes = { cintura, cinturaKO, tudo, calcaLisa,
     chute }): roupa de cima e de baixo da mesma cor escura (colete e calca do
     soldado, jaqueta e jeans) virava uma peca so e a skin pintava um macacao.
     Aqui a peca 1 (ou, com tudo, a roupa toda) vira duas pela posicao no corpo:
     a de cima (ate a cintura) fica 1 e a de baixo (calca e bota) vira uma peca
     nova. Em pe: cintura = fracao do eixo da cabeca (achada pelo modelo da pose
     parada, ver cabecas) ate a roupa mais baixa, com a perna levantada dos
     chutes achada em dividirEmPe; deitado (nocaute): eixo da cabeca ate a roupa
     mais longe dela, fracao cinturaKO. A peca nova sai marcada na tabela da
     mascara: [7] = 2 (calca; o traje pinta o material nela e poe o cinto no
     cos) ou 1 com calcaLisa (calca tatica lisa, so o Rafael). */
  if (opt.regioes && (opt.regioes.tudo || gr.length < 6)) {
    const cin = opt.regioes.cintura || 0.42, cinKO = opt.regioes.cinturaKO || cin, tudo = !!opt.regioes.tudo;
    const chutes = opt.regioes.chute || [5, 7, 9]; /* linhas de chute da folha */
    const NOVA = tudo ? 2 : gr.length + 1;
    const FW = 320, FH = 260, med = (a) => { a.sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };
    /* cabeca por modelo (padrao) ou pela pele do rosto (cabeca: 'pele', para
       quem tem arma com tom de pele por cima da cabeca e braco nu) */
    const pelePura = opt.regioes.cabeca === 'pele', CAB = pelePura ? null : cabecas(px, W, A);
    const cabPele = (c) => {
      const rx = [], ry = [], kx = [], ky = [];
      for (let k = 0; k < FW * FH; k++) {
        if (!c.m[k]) continue; const x = k % FW, y = (k - x) / FW, l = lbl[(c.cy + y) * W + c.cx + x];
        if (l === R.ROSTO) { rx.push(x); ry.push(y); } else if (l === R.CABELO) { kx.push(x); ky.push(y); }
      }
      if (rx.length >= 30) return { hx: med(rx), hy: med(ry) };
      if (kx.length >= 20) return { hx: med(kx), hy: med(ky) };
      return { hx: (c.x0 + c.x1) / 2, hy: c.y0 };
    };
    const CALCA = opt.regioes.calca || {};
    const dentro = (pol, x, y) => {
      let d = false;
      for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
        const [xi, yi] = pol[i], [xj, yj] = pol[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d;
      }
      return d;
    };
    const CABELO = opt.regioes.cabelo || {};
    for (const c of cels) {
      const { cx, cy, m } = c;
      /* cabelo preto colado na roupa preta (cabeca baixa no soco agachado):
         a dica traz o poligono do cabelo, que sai da roupa */
      const pcab = CABELO[cy / FH + ':' + cx / FW];
      if (pcab) for (let k = 0; k < FW * FH; k++) {
        if (!m[k]) continue; const x = k % FW, y = (k - x) / FW, p = (cy + y) * W + cx + x;
        if (slot[p] && dentro(pcab, x, y)) slot[p] = 0;
      }
      /* queda e tombo (corpo de lado ou de cabeca para baixo): nem a cintura
         em pe nem o eixo deitado servem; a dica traz o poligono da calca */
      const pol = CALCA[cy / FH + ':' + cx / FW];
      if (pol) {
        for (let k = 0; k < FW * FH; k++) {
          if (!m[k]) continue; const x = k % FW, y = (k - x) / FW, p = (cy + y) * W + cx + x;
          if (!slot[p] || (!tudo && slot[p] !== 1)) continue;
          slot[p] = dentro(pol, x, y) ? NOVA : 1;
        }
        continue;
      }
      if (emPe(c)) {
        const cab = pelePura ? cabPele(c) : CAB.get(c); if (!cab) continue;
        const chave = cy / FH + ':' + cx / FW, PE = opt.regioes.pe || {};
        const o = dividirEmPe(c, A, slot, W, cab, cin, tudo, chutes.includes(cy / FH), Object.prototype.hasOwnProperty.call(PE, chave) ? PE[chave] : undefined, !!opt.regioes.punho); if (!o) continue;
        for (let k = 0; k < FW * FH; k++) if (o[k]) slot[(cy + (k - k % FW) / FW) * W + cx + k % FW] = o[k] === 2 ? NOVA : 1;
        continue;
      }
      /* deitado (nocaute): eixo da cabeca (rosto, ou cabelo) ate a roupa mais
         longe dela; cinKO = fracao desse eixo */
      const rx = [], ry = [], kx = [], ky = [];
      let yMax = -1;
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
        if (!m[y * FW + x]) continue;
        const p = (cy + y) * W + cx + x, l = lbl[p];
        if (l === R.ROSTO) { rx.push(x); ry.push(y); } else if (l === R.CABELO) { kx.push(x); ky.push(y); }
        if (slot[p] && y > yMax) yMax = y;
      }
      if (yMax < 0) continue;
      let hx, hy;
      if (rx.length >= 30) { hx = med(rx); hy = med(ry); } else {
        /* rosto pouco (deitado, o rosto sai do terco de cima da caixa): a
           cabeca e a ponta do corpo (quarto da esquerda ou da direita) com
           mais pele e cabelo; a outra ponta tem os pes */
        const bw = c.x1 - c.x0 + 1, zs = [[], []];
        for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
          if (!m[y * FW + x]) continue; const l = lbl[(cy + y) * W + cx + x];
          if (l !== R.PELE && l !== R.ROSTO && l !== R.CABELO) continue;
          if (x < c.x0 + 0.25 * bw) zs[0].push([x, y]); else if (x > c.x1 - 0.25 * bw) zs[1].push([x, y]);
        }
        const z = zs[0].length >= zs[1].length ? zs[0] : zs[1];
        if (z.length >= 20) { hx = med(z.map((q) => q[0])); hy = med(z.map((q) => q[1])); }
        else if (kx.length >= 20) { hx = med(kx); hy = med(ky); } else { hx = (c.x0 + c.x1) / 2; hy = c.y0; }
      }
      const ds = [];
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (m[y * FW + x] && slot[(cy + y) * W + cx + x]) ds.push([(x - hx) * (x - hx) + (y - hy) * (y - hy), x, y]);
      ds.sort((a, b) => b[0] - a[0]);
      const k4 = Math.max(1, Math.floor(ds.length * 0.04)); let fx = 0, fy = 0;
      for (let k = 0; k < k4; k++) { fx += ds[k][1]; fy += ds[k][2]; }
      const ax = fx / k4 - hx, ay = fy / k4 - hy, L2 = ax * ax + ay * ay || 1;
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
        const p = (cy + y) * W + cx + x; if (!slot[p] || (!tudo && slot[p] !== 1)) continue;
        slot[p] = ((x - hx) * ax + (y - hy) * ay) / L2 >= cinKO ? NOVA : 1;
      }
    }
    const nP = tudo ? 2 : gr.length + 1;
    const reg = Array.from({ length: nP }, () => ({ n: 0, s: [0, 0, 0], Ls: [], nPe: 0, baixo: 0, cima: 0, vs: 0, tr: 0, lg: 0 }));
    for (let p = 0; p < total; p++) {
      if (!slot[p]) continue;
      const e = reg[slot[p] - 1], Lp = lab(px[p * 4], px[p * 4 + 1], px[p * 4 + 2]);
      e.n++; e.s[0] += Lp[0]; e.s[1] += Lp[1]; e.s[2] += Lp[2];
      if ((p & 7) === 0) e.Ls.push(Lp[0]);
      if (vInfo[p] >= 0) { e.nPe++; e.vs += vInfo[p]; if (vInfo[p] >= 0.2 && vInfo[p] < 0.52) e.tr++; else if (vInfo[p] >= 0.58 && vInfo[p] < 0.97) e.lg++; if (vInfo[p] > 0.55) e.baixo++; else if (vInfo[p] < 0.45) e.cima++; }
    }
    const info = reg.map((e, k) => {
      if (!e.n) return null;
      e.Ls.sort((a, b) => a - b);
      const q = (f) => (e.Ls.length ? e.Ls[Math.min(e.Ls.length - 1, Math.floor(e.Ls.length * f))] : e.s[0] / e.n);
      const fb = e.nPe ? e.baixo / e.nPe : 0, fc = e.nPe ? e.cima / e.nPe : 0;
      const parte = k === 0 ? 'cima' : k === NOVA - 1 ? 'baixo' : fb > 0.7 ? 'baixo' : fc > 0.7 ? 'cima' : 'inteiro';
      return { n: e.n, L: e.s.map((v) => Math.round(v / e.n * 10) / 10), l10: Math.round(q(0.1)), l90: Math.round(q(0.9)), parte, liso: k === NOVA - 1 && !!opt.regioes.calcaLisa, calca: k === NOVA - 1, v: e.nPe ? Math.round(e.vs / e.nPe * 100) / 100 : 0.5, tr: e.tr, lg: e.lg };
    });
    /* peca vazia (nao deve acontecer): tira e renumera */
    if (info.some((x) => !x)) {
      const novo = []; const mapa = new Uint8Array(nP + 1);
      info.forEach((x, k) => { if (x) { novo.push(x); mapa[k + 1] = novo.length; } });
      for (let p = 0; p < total; p++) if (slot[p]) slot[p] = mapa[slot[p]];
      return { slot, info: novo };
    }
    return { slot, info };
  }
  const info = gr.map((g, i) => {
    const e = st[i]; e.Ls.sort((a, b) => a - b);
    const q = (f) => (e.Ls.length ? e.Ls[Math.min(e.Ls.length - 1, Math.floor(e.Ls.length * f))] : g.L[0]);
    const fb = e.nPe ? e.baixo / e.nPe : 0, fc = e.nPe ? e.cima / e.nPe : 0;
    return { n: e.n, L: g.L.map((v) => Math.round(v * 10) / 10), l10: Math.round(q(0.1)), l90: Math.round(q(0.9)), parte: fb > 0.7 ? 'baixo' : fc > 0.7 ? 'cima' : 'inteiro', v: e.nPe ? Math.round(e.vs / e.nPe * 100) / 100 : 0.5, tr: e.tr, lg: e.lg };
  });
  return { slot, info };
}
/* LINHAS DA PECA: pixel escuro que ficou de fora da roupa (contorno, dobra,
   costura, textura da roupa preta) mas esta DENTRO de uma peca: longe do
   fundo (o contorno da silhueta fica), sem pele, rosto, cabelo ou efeito
   encostado (a linha que separa a roupa da pele fica) e com roupa em volta.
   Vira peca*16 + 8: no jogo e pintado como linha escura da cor nova, em vez
   de ficar preto puro (roupa clara cheia de pontinhos pretos). */
function linhas(px, W, H, m, lbl, opt) {
  opt = opt || {};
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
    if (tot < 6) continue;
    /* entre roupa dos dois lados (num eixo): dobra/costura/pontinho. A borda
       de uma mancha escura grossa (barba encostada na gola) nao e linha */
    const temR = (dx, dy) => (m[p + dy * W + dx] >> 4) > 0 || (m[p + 2 * dy * W + 2 * dx] >> 4) > 0;
    if (!((temR(1, 0) && temR(-1, 0)) || (temR(0, 1) && temR(0, -1)) || (temR(1, 1) && temR(-1, -1)) || (temR(1, -1) && temR(-1, 1)))) continue;
    let best = 1; for (let s = 2; s < 8; s++) if (cnt[s] > cnt[best]) best = s;
    novo[p] = (best << 4) | 8; n++;
  }
  for (let p = 0; p < W * H; p++) if (novo[p]) m[p] = novo[p];
  /* BORDA ESCURA da peca: contorno escuro que entrou na peca (cor de sombra
     da roupa). Colado na pele/cabelo fica como esta (contorno do braco); na
     borda da silhueta vira linha da peca. Senao a skin clara pinta o
     contorno de claro e o lutador ganha um aro branco em volta. */
  novo.fill(0);
  for (let p = 0; p < W * H; p++) {
    const v = m[p]; if (v < 16 || (v & 8)) continue;
    const i = p * 4; if (px[i + 3] < 8) continue;
    const x = p % W, y = (p - x) / W, cx = x % FW, cy = y % FH;
    if (cx < 1 || cy < 1 || cx >= FW - 1 || cy >= FH - 1) continue;
    const Lb = lab(px[i], px[i + 1], px[i + 2]); if (Lb[0] > 30) continue;
    let pele = false, fundo = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const q = p + dy * W + dx;
      if (px[q * 4 + 3] < 8) { fundo = true; continue; }
      const lq = lbl[q]; if (lq === R.PELE || lq === R.ROSTO || lq === R.CABELO || m[q] === 1) pele = true;
    }
    /* colado na pele: so contorno de verdade (preto ou pouco saturado) fica
       como esta; sombra escura da cor da roupa (vermelho escuro na cava da
       regata) vira linha da peca, senao ficava da cor antiga na skin */
    const contorno = Lb[0] <= 18 || Math.hypot(Lb[1], Lb[2]) <= 25;
    if (pele) novo[p] = contorno ? 255 : v | 8; else if (fundo) novo[p] = v | 8;
  }
  for (let p = 0; p < W * H; p++) if (novo[p]) { m[p] = novo[p] === 255 ? 0 : novo[p]; n++; }
  /* PEDACO SOLTO de peca escura (so por dica, opt.contornoPele): pixel
     escuro de uma peca sem corpo dela em volta (menos de 8 vizinhos da peca
     no 5x5), no vao entre o braco e o tronco: se encosta numa peca acesa
     vira linha dela; se encosta na pele, ou e contorno preto, fica como esta */
  if (opt.contornoPele) {
    novo.fill(0);
    for (let p = 0; p < W * H; p++) {
      const v = m[p]; if (v < 16 || (v & 8)) continue;
      const i = p * 4; if (px[i + 3] < 8) continue;
      const x = p % W, y = (p - x) / W, cx = x % FW, cy = y % FH;
      if (cx < 2 || cy < 2 || cx >= FW - 2 || cy >= FH - 2) continue;
      const Lp = lab(px[i], px[i + 1], px[i + 2])[0]; if (Lp >= 36) continue;
      const s = v >> 4; let prop = 0, pele = false; cnt.fill(0);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (!dx && !dy) continue; const q = p + dy * W + dx, vq = m[q];
        if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) { const lq = lbl[q]; if (lq === R.PELE || lq === R.ROSTO) pele = true; }
        if (vq < 16 || (vq & 8) || px[q * 4 + 3] < 8) continue;
        if ((vq >> 4) === s) prop++; else { const j = q * 4; if (lab(px[j], px[j + 1], px[j + 2])[0] >= 25) cnt[vq >> 4]++; }
      }
      if (prop >= 8) continue;
      let best = 0; for (let t = 1; t < 8; t++) if (cnt[t] > cnt[best]) best = t;
      if (best && cnt[best] >= 4) novo[p] = (best << 4) | 8;
      else if (pele || Lp < 22) novo[p] = 255;
    }
    for (let p = 0; p < W * H; p++) if (novo[p]) { m[p] = novo[p] === 255 ? 0 : novo[p]; n++; }
  }
  return n;
}

module.exports = { analisar, pecas, linhas, R, lab, binOf, cabecas };
