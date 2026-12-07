/* RUSH 가 끝날 때 나오는 TOTAL 화면의 숫자를 이번 RUSH 의 실제 값으로 바꿔 보여 줌 (사용자 2026-12-07).
   영상은 그대로 두고, 액정 위 층(#lcdUi)의 캔버스에 ① 글자가 뜨기 직전의 빈 배경 조각으로 영상에 박힌 숫자를 덮고 ② 우리 숫자를 얹음.
   TOTAL 영상이 재생되는 동안에만 보이고, 통상 화면으로 넘어가는 흰 번쩍임에 맞춰 사라짐. 1500 으로 끝나는 통상 쪽은 건드리지 않음.
   대상: emilia TOTAL(live29_00776.50) · oni/rem TOTAL(live02_00491.03) · petelgeus TOTAL(live03_00881.27). TOTALtear 는 안 건드림.
   재료·배치표: assets/total/ (src/oni2_total_assets.py 가 만듦 — 자리·시각을 바꾸려면 그 파일을 고치고 다시 돌림).
   숫자: 큰 숫자 = 첫 당첨 + RUSH 총 획득 · RUSH TIME = 이 RUSH 를 돌린 시간(분:초:1/100초) · 위 × = 連(S.chain) · 아래 × = 6000 횟수
   (6000 줄: petelgeus 는 0 번이면 실기처럼 줄째 가림 · emilia 는 가릴 빈 배경이 없어 ×00 · oni 영상엔 6000 줄이 없어 안 나옴) */
(() => {
  'use strict';
  const E = typeof ENG !== 'undefined' ? ENG : window.ENG, ui = document.getElementById('lcdUi'); if (!E || !ui) return;
  const V = '?v=' + (window.BUILD || ''), DIR = 'assets/total/';
  const cv = document.createElement('canvas'); cv.id = 'totCv'; cv.width = 960; cv.height = 720; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none;pointer-events:none';
  ui.insertBefore(cv, ui.firstChild); const g = cv.getContext('2d');
  let CFG = null, cfgP = null, r6 = 0, t0 = 0, val = null, on = false, lastN = 0, base = 0; const IM = {};
  const img = n => IM[n] || (IM[n] = Object.assign(new Image(), { src: DIR + n + V })), ok = i => i && i.complete && i.naturalWidth;
  const load = () => { if (!cfgP) cfgP = fetch(DIR + 'cfg.json' + V).then(r => r.json()).then(j => { CFG = j; for (const k in j) { const m = j[k].mode; img(m + '_plate.webp'); img(m + '_digits.webp'); img(m + '_bigG.webp'); if (j[k].row2) img(m + '_row2.webp'); } }).catch(() => { cfgP = null; }); };
  const H = E.HOOK, oIn = H.rushIn, oPaid = H.paid, oNow = H.now;
  H.rushIn = function () { base = lastN; r6 = base >= 6000 ? 1 : 0; t0 = Date.now(); load();      /* 실기 TOTAL 은 첫 당첨(RUSH 에 들어온 보너스)도 합쳐 셈: 15045pt = 6000 + 1500×6, ×07 → 바로 앞에 받은 출옥을 더함 */ return oIn && oIn.apply(this, arguments); };
  H.paid = function (n, what) { lastN = n; if (n >= 6000 && /^RUSH /.test(what || '')) r6++; return oPaid && oPaid.apply(this, arguments); };
  H.now = function (label) { if (/^TOTAL: /.test(label || '')) begin(); return oNow && oNow.apply(this, arguments); };
  const cur = () => { const p = E.playing; if (!p || !CFG || !/^TOTAL: /.test(p.label || '')) return null; const f = String(p.clip.file); for (const k in CFG) if (f.indexOf(k) >= 0) return { p, c: CFG[k] }; return null; };
  const p2 = n => (n < 10 ? '0' : '') + n;
  const RB_PT = 30000, RBC = ['#ff3b3b', '#ff9b1f', '#ffe83c', '#52f25c', '#34d4ff', '#4f6bff', '#d64fff'], oc = document.createElement('canvas'); oc.width = 960; oc.height = 720; const og = oc.getContext('2d'), mc = document.createElement('canvas'); mc.width = 960; mc.height = 720; const mg = mc.getContext('2d');
  /* 회색 숫자 위에 비스듬한 무지개 띠를 곱해 칠함 — 초당 0.5 바퀴 오른쪽으로 흐름 */
  function rainbow(t) { const per = 560, x0 = -((t * .5) % 1) * per, gr = og.createLinearGradient(x0, 120, x0 + per * 3, 420), n = RBC.length * 3; for (let i = 0; i <= n; i++) gr.addColorStop(i / n, RBC[i % RBC.length]); og.globalCompositeOperation = 'multiply'; og.fillStyle = gr; og.fillRect(0, 0, 960, 720); og.globalCompositeOperation = 'source-over'; }
  function begin() { load(); const S = E.S, ms = t0 ? Math.max(0, Date.now() - t0) : 0, m = Math.min(99, Math.floor(ms / 60000));
    val = { pt: String(Math.max(0, Math.round((S.rushPt || 0) + base))), tm: p2(m) + ':' + p2(Math.floor(ms / 1000) % 60) + ':' + p2(Math.floor(ms / 10) % 100), n1: p2(S.chain || 0), n2: p2(r6) };
    if (!on) { on = true; requestAnimationFrame(loop); } }
  const roll = (t, k) => { const x = Math.sin((Math.floor(t * 24) + 1) * 12.9898 + k * 78.233) * 43758.5453; return Math.floor((x - Math.floor(x)) * 10); };      /* 도는 동안의 숫자(초당 24번 바뀜) */
  /* 숫자 한 줄: 영상 속 자릿수(n0)보다 적으면 오른쪽(pt 쪽)에 붙이고, 많으면 왼쪽으로 늘리다가 xmin 에 닿으면 가로로 좁힘. dy = 한 칸마다 올라가는 기울기(oni) */
  function row(c, sh, str, t, fix, k, x, y, pitch, s, n0, xmin, dy, G) { G = G || g; const n = str.length, xr = x + n0 * pitch, p = n > n0 ? Math.min(pitch, (xr - xmin) / n) : pitch, sx = p / pitch, x0 = xr - n * p, P = c.P, B = c.bigC;
    for (let i = 0; i < n; i++) { const d = t < fix ? roll(t, k * 10 + i) : +str[i], px = x0 + i * p; G.drawImage(sh, d * B[0], 0, B[0], B[1], px - P * s * sx, y + dy * (px - x) / pitch - P * s, B[0] * s * sx, B[1] * s); } }
  function draw(c, t) { g.clearRect(0, 0, 960, 720); const T = c.T, pl = img(c.mode + '_plate.webp'), sh = img(c.mode + '_digits.webp'); if (t < T.tin || t >= T.o1 || !val || !ok(pl) || !ok(sh)) return false;
    g.globalAlpha = t > T.o0 ? (T.o1 - t) / (T.o1 - T.o0) : 1; g.drawImage(pl, c.plate[0], c.plate[1]); const P = c.P, b = c.big, m = c.tm, W = c.whC, C = c.colC;
    { const gs = img(c.mode + '_bigG.webp'); if (+val.pt > RB_PT && ok(gs)) { og.clearRect(0, 0, 960, 720); const R_ = G2 => row(c, gs, val.pt, t, T.fb, 0, b.x, b.y, b.pitch, 1, b.n0, b.xmin, b.dy, G2); R_(og); mg.clearRect(0, 0, 960, 720); mg.drawImage(oc, 0, 0); rainbow(t); og.globalCompositeOperation = 'destination-in'; og.drawImage(mc, 0, 0); og.globalCompositeOperation = 'source-over'; g.drawImage(oc, 0, 0); }      /* 글자 모양 자르기는 줄 전체(mc)로 한 번에 — 글자마다 하면 앞 글자가 지워짐 */
      else row(c, sh, val.pt, t, T.fb, 0, b.x, b.y, b.pitch, 1, b.n0, b.xmin, b.dy); }      /* 30000pt 넘으면 큰 숫자를 무지개로 흐르게(사용자 2026-12-08) */
    if (t >= T.ttm) { let x = m.x; for (let i = 0; i < val.tm.length; i++) { const ch = val.tm[i]; if (ch === ':') { g.drawImage(sh, C[0], C[1], C[2], C[3], x + (m.cx != null ? m.cx : 5) - P, m.y + Math.floor(m.h * .3) - P, C[2], C[3]); x += m.col; } else { const d = t < T.ftm ? roll(t, 50 + i) : +ch; g.drawImage(sh, d * W[0], c.bigC[1], W[0], W[1], x - P, m.y - P, W[0], W[1]); x += m.pitch; } } }
    if (t >= T.tn1) row(c, sh, val.n1, t, T.fn1, 1, c.n1.x, c.n1.y, c.n1.pitch, c.n1.s, 2, c.n1.x - 40, 0);
    if (c.n2) { const r2 = c.row2 && +val.n2 === 0 ? img(c.mode + '_row2.webp') : null; if (r2) { if (ok(r2)) g.drawImage(r2, c.row2[0], c.row2[1]); } else if (t >= T.tn2) row(c, sh, val.n2, t, T.fn2, 2, c.n2.x, c.n2.y, c.n2.pitch, c.n2.s, 2, c.n2.x - 40, 0); }
    g.globalAlpha = 1; return true; }
  function loop() { const q = cur(); if (!q) { if (E.playing && /^TOTAL: /.test(E.playing.label || '') && !CFG) return void requestAnimationFrame(loop);      /* 배치표를 아직 받는 중 */ on = false; cv.style.display = 'none'; return; }
    let show = false; try { show = draw(q.c, q.p.v.currentTime - (q.p.toff || 0)); } catch (e) { }
    cv.style.display = show ? 'block' : 'none'; requestAnimationFrame(loop); }
  if (E.S && (E.S.state === 'rush' || E.S.state === 'rushwin')) load();
  window.ONI2TOT = { begin, load, get val() { return val; }, set(v) { val = v; } };      /* 시험용 */
})();
