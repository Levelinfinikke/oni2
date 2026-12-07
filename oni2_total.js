/* RUSH 가 끝날 때 나오는 TOTAL 화면의 숫자를 이번 RUSH 의 실제 값으로 바꿔 보여 줌 (사용자 2026-12-07).
   영상은 그대로 두고, 액정 위 층(#lcdUi)의 캔버스에 ① 글자가 뜨기 직전의 빈 배경 조각으로 영상에 박힌 숫자를 덮고 ② 우리 숫자를 얹음.
   TOTAL 영상이 재생되는 동안에만 보이고, 통상 화면으로 넘어가는 흰 번쩍임 직전에 사라짐. 1500 으로 끝나는 통상 쪽은 건드리지 않음.
   지금은 emilia TOTAL(live29_00776.50) 만. 재료: assets/total/ (src/oni2_total_assets.py 가 만듦).
   숫자: 큰 숫자 = RUSH 총 획득(S.rushPt) · RUSH TIME = 이 RUSH 를 돌린 시간(분:초:1/100초) · 위 × = 連(S.chain) · 아래 × = 6000 횟수 */
(() => {
  'use strict';
  const E = typeof ENG !== 'undefined' ? ENG : window.ENG, ui = document.getElementById('lcdUi'); if (!E || !ui) return;
  const FILE = 'live29_00776.50', BB = [130, 145], P = 16, BIG = [153, 179], WH = [78, 92], COL = [780, 179, 49, 70];
  const T_IN = .6, T_OUT0 = 8.55, T_OUT1 = 8.75;      /* 글자 등장 · 흰 번쩍임 시작 · 다 가려짐 (영상 안 시각, 초) */
  const cv = document.createElement('canvas'); cv.id = 'totCv'; cv.width = 960; cv.height = 720; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none;pointer-events:none';
  ui.insertBefore(cv, ui.firstChild); const g = cv.getContext('2d');
  let plate = null, sheet = null, r6 = 0, t0 = 0, val = null, on = false, lastN = 0, base = 0;
  const img = n => { const i = new Image(); i.src = 'assets/total/' + n + '?v=' + (window.BUILD || ''); return i; };
  const load = () => { if (!plate) { plate = img('emilia_plate.webp'); sheet = img('emilia_digits.webp'); } };
  const ready = () => plate && sheet && plate.complete && sheet.complete && plate.naturalWidth && sheet.naturalWidth;
  const H = E.HOOK, oIn = H.rushIn, oPaid = H.paid, oNow = H.now;
  H.rushIn = function () { base = lastN; r6 = base >= 6000 ? 1 : 0; t0 = Date.now(); load();      /* 실기 TOTAL 은 첫 당첨(RUSH 에 들어온 보너스)도 합쳐 셈: 15045pt = 6000 + 1500×6, ×07 → 바로 앞에 받은 출옥을 더함 */ return oIn && oIn.apply(this, arguments); };
  H.paid = function (n, what) { lastN = n; if (n >= 6000 && /^RUSH /.test(what || '')) r6++; return oPaid && oPaid.apply(this, arguments); };
  H.now = function (label) { if (/^TOTAL: /.test(label || '')) begin(); return oNow && oNow.apply(this, arguments); };
  const cur = () => { const p = E.playing; return p && /^TOTAL: /.test(p.label || '') && String(p.clip.file).indexOf(FILE) >= 0 ? p : null; };
  const p2 = n => (n < 10 ? '0' : '') + n;
  function begin() { load(); const S = E.S, ms = t0 ? Math.max(0, Date.now() - t0) : 0, m = Math.min(99, Math.floor(ms / 60000));
    val = { pt: String(Math.max(0, Math.round((S.rushPt || 0) + base))), tm: p2(m) + ':' + p2(Math.floor(ms / 1000) % 60) + ':' + p2(Math.floor(ms / 10) % 100), n1: p2(S.chain || 0), n2: p2(r6) };
    if (!on) { on = true; requestAnimationFrame(loop); } }
  const roll = (t, k) => { const x = Math.sin((Math.floor(t * 24) + 1) * 12.9898 + k * 78.233) * 43758.5453; return Math.floor((x - Math.floor(x)) * 10); };      /* 도는 동안의 숫자(초당 24번 바뀜) */
  const big = (d, x, y, s, sx) => g.drawImage(sheet, d * BIG[0], 0, BIG[0], BIG[1], x - P * s * sx, y - P * s, BIG[0] * s * sx, BIG[1] * s);
  function row(str, t, fix, k, x, y, pitch, s) { const n = str.length, sx = n > (k ? 2 : 5) ? (k ? 2 : 5) / n : 1; if (!k && n < 5) x += (5 - n) * pitch;      /* 자릿수가 모자라면 pt 쪽(오른쪽)으로 붙임 · 넘치면 가로로 좁힘 */
    for (let i = 0; i < n; i++) big(t < fix ? roll(t, k * 10 + i) : +str[i], x + i * pitch * sx, y, s, sx); }
  function draw(t) { g.clearRect(0, 0, 960, 720); if (t < T_IN || t >= T_OUT1 || !ready() || !val) return false;
    g.globalAlpha = t > T_OUT0 ? (T_OUT1 - t) / (T_OUT1 - T_OUT0) : 1; g.drawImage(plate, BB[0], BB[1]);
    row(val.pt, t, 1.6, 0, 160, 188, 119, 1);
    if (t >= .95) { let x = 350; for (let i = 0; i < val.tm.length; i++) { const c = val.tm[i]; if (c === ':') { g.drawImage(sheet, COL[0], COL[1], COL[2], COL[3], x - 4 - P, 383 - P, COL[2], COL[3]); x += 29; } else { const d = t < 1.15 ? roll(t, 50 + i) : +c; g.drawImage(sheet, d * WH[0], BIG[1], WH[0], WH[1], x - P, 366 - P, WH[0], WH[1]); x += 48; } } }
    if (t >= 1.2) row(val.n1, t, 1.5, 1, 578, 468, 54, .449);
    if (t >= 1.33) row(val.n2, t, 1.6, 2, 590, 606, 66, .594);
    g.globalAlpha = 1; return true; }
  function loop() { const p = cur(); if (!p) { on = false; cv.style.display = 'none'; return; }
    let show = false; try { show = draw(p.v.currentTime - (p.toff || 0)); } catch (e) { }
    cv.style.display = show ? 'block' : 'none'; requestAnimationFrame(loop); }
  if (E.S && (E.S.state === 'rush' || E.S.state === 'rushwin')) load();
  window.ONI2TOT = { begin, get val() { return val; }, set(v) { val = v; }, draw };      /* 시험용 */
})();
