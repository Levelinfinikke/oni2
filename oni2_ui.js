/* Oni2 화면 — 999lite v.3 의 PLAY/RECORD 위젯 · 아이콘 · 소리 막대 · 조작법 · 화면 확대 · 영상 미리 받기 · 휴대폰 막대를 ReZero 엔진(ENG)에 붙임 */
'use strict';
const UI = (function () {
  const q = id => document.getElementById(id), S = ENG.S, B = document.body, H_ = document.documentElement;
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const mob = matchMedia('(max-width:760px),(pointer:coarse)').matches;
  let started = false;

  /* ── 회전율 ── */
  const inC = q('inCost'); if (LS('oni2Cost')) inC.value = LS('oni2Cost');
  inC.addEventListener('change', () => { inC.value = Math.min(60, Math.max(5, Math.round(+inC.value || 17))); LS('oni2Cost', +inC.value); });
  { const bump = d => { if (inC.disabled) return; inC.value = Math.min(60, Math.max(5, Math.round(+inC.value || 17) + d)); inC.dispatchEvent(new Event('change')); };
    let t = 0, u = 0; const stop = () => { clearTimeout(t); clearInterval(u); }, hold = d => e => { e.preventDefault(); e.stopPropagation(); bump(d); stop(); t = setTimeout(() => { u = setInterval(() => bump(d), 80); }, 420); };
    for (const [b, d] of [[q('rtM'), -1], [q('rtP'), 1]]) { b.addEventListener('pointerdown', hold(d)); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, stop); b.addEventListener('click', e => { e.preventDefault(); b.blur(); }); } }

  /* ── AUTO: x1 → x5 → x10 → x50 → 끄기 ── */
  const SP = [1, 5, 10, 50]; let ai = -1;
  function setAuto(i) { ai = i; if (ai < 0) { S.auto = false; S.spd = 1; } else { S.auto = true; S.spd = SP[ai]; if (started && S.state === 'normal' && !S.busy) ENG.spin(); } paintAuto(); }
  function paintAuto() { if (!S.auto && ai >= 0) { ai = -1; S.spd = 1; } const t = ai < 0 ? 'AUTO OFF' : 'AUTO x' + SP[ai]; q('wAuto').textContent = t; q('wAuto').classList.toggle('sel', ai >= 0); q('mAuto').classList.toggle('on', ai >= 0); q('mAutoX').textContent = ai < 0 ? '' : 'x' + SP[ai]; machAuto(); }
  /* 기기 핸들의 AUTO 표시를 맞춤(기기 그림 led_preview 의 setAutoIdx) */
  function machAuto() { try { const w = q('mach').contentWindow; if (w && w.setAutoIdx) w.setAutoIdx(ai); } catch (e) { } }
  /* 기기 그림의 조작부: 핸들 클릭 = AUTO 다음 단계(PLAY 창 AUTO 와 같음) · STOP/핸들 끌기 = 끄기 · OK = RUSH 중 모드 바꾸기 · TAKE = 챌린지 익절 창 */
  window.Sim.onMachine = k => {
    if (!started) { machAuto(); return; }
    if (ENG.sel && (k === 'lever' || /^auto:/.test(k))) { if (k === 'lever') ENG.selKey('ArrowRight'); machAuto(); return; }      /* RUSH 선택 화면이 떠 있으면 핸들은 카드 넘기기(AUTO 속도를 바꾸지 않음, 2026-12-06) */
    if (k === 'lever') setAuto(ai + 1 >= SP.length ? -1 : ai + 1);
    else if (/^auto:-?\d$/.test(k)) { const i = +k.slice(5); if (i !== ai) setAuto(i); }      /* 핸들을 끌어 돌린 각도의 배속 */
    else if (k === 'stop') { if (ai >= 0) setAuto(-1); else machAuto(); }
    else if (k === 'ok') ENG.okPress();
    else if (k === 'take') { if (window.RANK && RANK.on()) RANK.openSet(); }
  };
  window.Sim.lcdSel = true;      /* 고르기 중 액정 클릭은 이 파일(아래 hookMach)이 처리 — 기기 그림 쪽은 안 함(두 번 넘어가지 않게) */
  q('wAuto').onclick = () => { q('wAuto').blur(); if (!started) return; setAuto(ai + 1 >= SP.length ? -1 : ai + 1); };
  const handleStep = () => { if (!started) return; setAuto(ai + 1 >= SP.length ? -1 : ai + 1); };      /* ↓ 키 = 핸들 */
  q('wSkip').onclick = () => { q('wSkip').blur(); if (started) ENG.pressSkip(); };

  /* ── 아이콘: 소리 · 다크/라이트 · 진동 ── */
  let QK = LS('oni2Qk') || {};
  const IC = {
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" stroke="none"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18.3 6.3a8 8 0 0 1 0 11.4"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" stroke="none"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.6A8.2 8.2 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6z" fill="currentColor"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>'
  };
  function qkPaint() { window.HYPER = !!QK.hyper; window.SKIPNOLOSE = !!QK.noLose; { const nl = q('wNoLose'); if (nl) { nl.classList.toggle('sel', !!QK.noLose); nl.classList.toggle('on', !!QK.noLose); nl.textContent = QK.noLose ? 'ON' : 'OFF'; } }      /* SKIP 시 꽝 분기 삭제(2026-12-07): 기본 OFF = 꽝 전투도 섞임 */ const hy = q('wHyp'); if (hy) { hy.classList.toggle('sel', !!QK.hyper); hy.classList.toggle('on', !!QK.hyper); } H_.classList.toggle('lightm', !!QK.light); B.classList.toggle('novib', !!QK.novib); B.classList.toggle('noled', !!QK.noled); { const l = q('qkL'); if (l) l.classList.toggle('off', !!QK.noled); } q('qkT').innerHTML = QK.light ? IC.sun : IC.moon; q('qkV').classList.toggle('off', !!QK.novib); q('qkS').innerHTML = ENG.muted || !ENG.VOL ? IC.off : IC.on; LS('oni2Qk', QK); }
  q('qkT').onclick = () => { QK.light = !QK.light; qkPaint(); };
  q('qkV').onclick = () => { QK.novib = !QK.novib; qkPaint(); };
  q('qkL').onclick = () => { QK.noled = !QK.noled; qkPaint(); };      /* LED 켜기/끄기(999 와 같음) */
  { const nl = q('wNoLose'); if (nl) nl.onclick = () => { nl.blur(); QK.noLose = !QK.noLose; qkPaint(); }; }
  q('wHyp').onclick = () => { q('wHyp').blur(); QK.hyper = !QK.hyper; qkPaint(); };      /* HYPER: 진동 2배 · LED 더 요란하게 (999lite 와 같음) */
  q('qkS').onclick = e => { e.currentTarget.blur(); volPop(q('qkS')); };
  ENG.HOOK.mute = () => { qkPaint(); volPaint(); };
  /* 소리 막대: 음소거 단추 + 0~100. 바깥을 누르면 닫힘 */
  const VP = document.createElement('div'); VP.id = 'volPop'; VP.innerHTML = '<button type="button" id="volM" title="음소거 (M)"></button><div><div id="volR" role="slider" tabindex="0" aria-label="볼륨" aria-valuemin="0" aria-valuemax="100"><i></i><b></b><u></u></div></div><output id="volO"></output>'; B.appendChild(VP);
  const VR = VP.querySelector('#volR'), VO = VP.querySelector('#volO'), VM = VP.querySelector('#volM');
  function volPaint() { const v = Math.round(ENG.VOL * 100), show = ENG.muted ? 0 : v; VR.setAttribute('aria-valuenow', show); VR.querySelector('b').style.width = show + '%'; VR.querySelector('u').style.left = show + '%'; VO.textContent = show; VM.innerHTML = ENG.muted || !v ? IC.off : IC.on; }
  let anchor = null; const vplace = () => { if (!anchor) return; const r = anchor.getBoundingClientRect(), w = VP.offsetWidth, h = VP.offsetHeight; let x = r.left + r.width / 2 - w / 2, y = r.bottom + 8; if (y + h > innerHeight - 6) y = r.top - h - 8; x = Math.max(6, Math.min(innerWidth - w - 6, x)); VP.style.left = x + 'px'; VP.style.top = y + 'px'; };
  function volPop(b) { if (VP.classList.contains('on') && anchor === b) { VP.classList.remove('on'); return; } anchor = b; volPaint(); VP.classList.add('on'); vplace(); }
  const setV = v => { v = Math.max(0, Math.min(1, v)); if (ENG.muted && v > 0) ENG.setMuted(false); ENG.setVol(v); if (v === 0 && !ENG.muted) ENG.setMuted(true); volPaint(); qkPaint(); };
  const fromX = e => { const r = VR.getBoundingClientRect(); setV(Math.round((e.clientX - r.left) / r.width * 100) / 100); }; let vdrag = false;
  VR.addEventListener('pointerdown', e => { e.preventDefault(); vdrag = true; try { VR.setPointerCapture(e.pointerId); } catch (_) { } VR.focus(); fromX(e); }); VR.addEventListener('pointermove', e => { if (vdrag) fromX(e); }); VR.addEventListener('pointerup', () => { vdrag = false; }); VR.addEventListener('pointercancel', () => { vdrag = false; });
  VR.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); setV((ENG.muted ? 0 : ENG.VOL) + (e.deltaY < 0 ? .05 : -.05)); }, { passive: false });
  VR.addEventListener('keydown', e => { const k = e.key, c = ENG.muted ? 0 : ENG.VOL; if (k === 'ArrowRight' || k === 'ArrowUp') setV(c + .05); else if (k === 'ArrowLeft' || k === 'ArrowDown') setV(c - .05); else if (k === 'Home') setV(0); else if (k === 'End') setV(1); else return; e.preventDefault(); e.stopPropagation(); });
  VM.onclick = e => { e.stopPropagation(); if (!ENG.muted && !(ENG.VOL > 0)) ENG.setVol(.7); ENG.setMuted(!ENG.muted); volPaint(); qkPaint(); };
  addEventListener('pointerdown', e => { if (VP.classList.contains('on') && !VP.contains(e.target) && e.target !== anchor && !(anchor && anchor.contains(e.target))) VP.classList.remove('on'); }, true); addEventListener('blur', () => VP.classList.remove('on'));      /* 기기 그림(iframe)을 누르면 소리 막대 닫기 */
  addEventListener('resize', vplace);
  qkPaint();

  /* ── 위젯 접기·끌기 (제목 줄: 누르면 접기, 끌면 이동, 두 번 누르면 원래 자리) ── */
  const fold = Object.assign({ a: false, b: false }, LS('oni2Fold') || {});
  const setFold = () => { B.classList.toggle('aOff', fold.a); B.classList.toggle('bOff', fold.b); q('wAh').lastChild.textContent = fold.a ? '▸' : '◂'; q('wBh').lastChild.textContent = fold.b ? '▸' : '◂'; LS('oni2Fold', fold); };
  setFold();
  let POS = LS('oni2Pos') || {};
  const keepIn = el => { if (!el.classList.contains('free')) return; const r = el.getBoundingClientRect(); el.style.left = Math.max(0, Math.min(innerWidth - Math.min(r.width, 80), r.left)) + 'px'; el.style.top = Math.max(0, Math.min(innerHeight - 28, r.top)) + 'px'; };
  const setFree = (el, x, y) => { el.classList.add('free'); el.style.left = x + 'px'; el.style.top = y + 'px'; };
  if (POS.wA && !mob) { setFree(q('wA'), POS.wA[0], POS.wA[1]); keepIn(q('wA')); }
  for (const [hd, key] of [['wAh', 'a'], ['wBh', 'b']]) {
    const el = q('wA'), h = q(hd); let sx = 0, sy = 0, ox = 0, oy = 0, down = false, moving = false, lastTap = 0;
    h.addEventListener('pointerdown', e => { if (e.button) return; down = true; moving = false; sx = e.clientX; sy = e.clientY; const r = el.getBoundingClientRect(); ox = r.left; oy = r.top; try { h.setPointerCapture(e.pointerId); } catch (_) { } });
    h.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (!moving && Math.hypot(dx, dy) < 6) return; if (!moving) { moving = true; setFree(el, ox, oy); el.classList.add('drag'); } el.style.left = Math.max(0, Math.min(innerWidth - 80, ox + dx)) + 'px'; el.style.top = Math.max(0, Math.min(innerHeight - 28, oy + dy)) + 'px'; });
    const up = () => { if (!down) return; down = false; el.classList.remove('drag'); if (moving) { POS.wA = [parseFloat(el.style.left), parseFloat(el.style.top)]; LS('oni2Pos', POS); return; }
      const now = performance.now(); if (now - lastTap < 380) { lastTap = 0; delete POS.wA; LS('oni2Pos', POS); el.classList.remove('free'); el.style.left = el.style.top = ''; } else { lastTap = now; fold[key] = !fold[key]; setFold(); draw(); gDraw(); } };
    h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  }
  addEventListener('resize', () => keepIn(q('wA')));

  /* ── RECORD: 7세그먼트 숫자 · 히스토리 · 수지 그래프 ── */
  let HIST = LS('oni2Hist') || [];   /* [시작 회전수, 연속(당첨 수), 0=RUSH / 1=단발] */
  const saveH = () => LS('oni2Hist', HIST.slice(-60));
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd', '-': 'g', ' ': '' };
  function seg(x, X, Y, w, h, ch, on, off) {
    const t = Math.max(2, w * .17), sk = h * .09, P = { a: [[t, 0], [w - t, 0], [w - t * 1.6, t], [t * 1.6, t]], g: [[t, h / 2 - t / 2], [w - t, h / 2 - t / 2], [w - t, h / 2 + t / 2], [t, h / 2 + t / 2]], d: [[t * 1.6, h - t], [w - t * 1.6, h - t], [w - t, h], [t, h]],
      f: [[0, t * .6], [t, t * 1.5], [t, h / 2 - t * .6], [0, h / 2 - t * .1]], b: [[w, t * .6], [w, h / 2 - t * .1], [w - t, h / 2 - t * .6], [w - t, t * 1.5]], e: [[0, h / 2 + t * .1], [t, h / 2 + t * .6], [t, h - t * 1.5], [0, h - t * .6]], c: [[w, h / 2 + t * .1], [w, h - t * .6], [w - t, h - t * 1.5], [w - t, h / 2 + t * .6]] };
    const lit = SEG[ch] || ''; for (const k in P) { x.fillStyle = lit.includes(k) ? on : off; x.beginPath(); P[k].forEach((p, i) => { const px = X + p[0] + (h - p[1]) / h * sk, py = Y + p[1]; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); x.fill(); }
  }
  function num(x, X, Y, str, n, w, h, on) {
    const off = H_.classList.contains('lightm') ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.07)', gap = w * .3; let cx = X + n * (w + gap) - gap, k = 0;
    for (const ch of String(str).split('').reverse()) {
      if (ch === '.') { x.fillStyle = on; x.fillRect(cx + gap * .2, Y + h - w * .22, w * .22, w * .22); continue; }
      cx -= w; if (ch === '/') { x.strokeStyle = on; x.lineWidth = w * .2; x.beginPath(); x.moveTo(cx + w * .1, Y + h); x.lineTo(cx + w * .95, Y); x.stroke(); } else seg(x, cx, Y, w, h, ch, on, off); cx -= gap; k++;
    }
    for (; k < n; k++) { cx -= w; seg(x, cx, Y, w, h, ' ', on, off); cx -= gap; }
  }
  const ORN = '#ff7a1a', GRN = '#4dffa6';
  function draw() {
    if (fold.b) return; const T = ENG.T, c = q('wData'), x = c.getContext('2d'), W = c.width; x.clearRect(0, 0, W, c.height);
    const lab = (t, X, Y) => { x.fillStyle = '#e8e8e8'; x.font = '700 19px "Malgun Gothic","Noto Sans KR",sans-serif'; x.textAlign = 'left'; x.fillText(t, X, Y); };
    lab('대박', 8, 20); num(x, 10, 28, Math.min(9999, T.hits), 4, 24, 46, ORN);
    lab('대박 확률', 196, 20); num(x, 196, 28, T.first ? ('1/' + Math.min(9999.9, T.tot / T.first).toFixed(1)) : '-/---.-', 6, 24, 46, ORN);
    x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(0, 86, W, 1);
    lab('시작', 8, 108); num(x, 10, 116, Math.min(9999, S.rot), 4, 24, 46, GRN);
    lab('총 회전수', 196, 108); num(x, 196, 116, Math.min(999999, T.tot), 6, 24, 46, GRN);
    x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(0, 174, W, 24); x.fillStyle = '#fff'; x.font = '700 15px "Malgun Gothic","Noto Sans KR",sans-serif'; x.textAlign = 'center'; x.fillText('히스토리', W / 2, 191);
    x.font = '700 12px "Malgun Gothic",sans-serif'; x.textAlign = 'right'; x.fillStyle = '#19f29a'; x.fillText('■ RUSH', W - 56, 190); x.fillStyle = '#3aa8ff'; x.fillText('■ 단발', W - 8, 190);
    const L = HIST.slice(-10).reverse(), n = 10, x0 = 34, cw = (W - x0 - 6) / n, y0 = 206, rh = 13;
    for (let r = 0; r < 10; r++) { x.fillStyle = '#8a8a8a'; x.font = '600 9px sans-serif'; x.textAlign = 'center'; x.fillText(10 - r, 16, y0 + r * rh + 9);
      for (let i = 0; i < n; i++) { const e = L[i], on = e && Math.min(10, Math.ceil(e[0] / 100)) >= 10 - r; x.fillStyle = on ? (e[2] ? '#3aa8ff' : '#19f29a') : 'rgba(255,255,255,.09)'; x.fillRect(x0 + i * cw + 2, y0 + r * rh, cw - 4, rh - 3); } }
    x.fillStyle = '#bbb'; x.font = '600 12px sans-serif'; x.fillText('連続', 17, y0 + 10 * rh + 14);
    L.forEach((e, i) => { const cx = x0 + i * cw + cw / 2; x.fillStyle = e[2] ? '#7cc6ff' : '#fff'; x.font = 'italic 700 17px sans-serif'; x.fillText(e[1] || 1, cx, y0 + 10 * rh + 15); x.fillStyle = '#ddd'; x.font = 'italic 600 13px sans-serif'; x.fillText(e[0], cx, y0 + 10 * rh + 32); });
  }
  /* PLAY 그래프(2026-12-06 999 웹판과 같게): 오니 챌린지 중에는 챌린지 그래프(챌린지 회전 기준, RANK.R.g 엔 → 구슬)를 그리고, DAY 마다 그날 시작점 대비 초록/빨강 + D2·D3… 점선.
     보기: 최근 7일(7 DAY 폭, 가로로 끌어 지난 날) / 전체(DAY 15개 넘으면 7일마다만) — 스위치·끌기는 oni2_rank.js(window.ONI2_GV), 지금 보는 구간은 window.ONI2_GW */
  const gAt = (g, v) => { let y = g[0][1]; for (const p of g) { if (p[0] > v) break; y = p[1]; } return y; };
  function gDraw() {
    if (fold.b) return; const T = ENG.T, c = q('gCv'), x = c.getContext('2d'), W = c.width, Hh = c.height, pl = 6, pr = 6, pt = 38, pb = 8;      /* 2026-12-08: 윗여백 24→38, 오른쪽 위 7D/ALL 스위치가 그래프와 안 겹치게 */
    const RK = window.RANK, CH = !!(RK && RK.on && RK.on() && RK.R && RK.R.g && RK.R.g.length), full = CH ? RK.R.g.map(p => [p[0], p[1] / 4]) : (T.g && T.g.length ? T.g : [[0, 0]]), days = CH ? (RK.R.days || []).map(d => d[0]) : [];
    const GV = window.ONI2_GV || { v: '7d', off: 0 }, DN = 4000; let g = full, xa = 0, Wn = null;
    if (!CH) { const xe0 = full[full.length - 1][0]; for (let d = DN; d < xe0; d += DN) days.push(d); }      /* 통상: 4,000회전마다 하루로 쳐서 선만 그음(구간 색은 0 기준) */
    if (GV.v === '7d') { const xe = full[full.length - 1][0], Wd = 7 * DN; if (xe > Wd) { const max = xe - Wd, off = Math.min(GV.off || 0, max), xb = xe - off; xa = xb - Wd; Wn = { xa, xb, max }; g = [[xa, gAt(full, xa)]].concat(full.filter(p => p[0] > xa && p[0] < xb), [[xb, gAt(full, xb)]]); } }
    window.ONI2_GW = Wn; c.classList.toggle('gv7', !!Wn);
    let x1 = Math.max(xa + 1, g[g.length - 1][0]), lo = 0, hi = 0; for (const p of g) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; } if (hi - lo < 1000) { hi += 500; lo -= 500; }
    const X = v => pl + (W - pl - pr) * (v - xa) / (x1 - xa), Y = v => pt + (Hh - pt - pb) * (hi - v) / (hi - lo); x.clearRect(0, 0, W, Hh);
    x.strokeStyle = '#3a3a3a'; x.lineWidth = 1; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(pl, Y(0)); x.lineTo(W - pr, Y(0)); x.stroke(); x.setLineDash([]);
    let st = 1000; for (const s of [1000, 2500, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000]) { st = s; if ((hi - lo) / s <= 6) break; }
    x.font = '600 12px "Malgun Gothic",system-ui,sans-serif'; x.textAlign = 'left';
    for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) { if (!v) continue; x.strokeStyle = v > 0 ? 'rgba(255,210,122,.38)' : 'rgba(127,196,255,.38)'; x.beginPath(); x.moveTo(pl, Y(v) + .5); x.lineTo(W - pr, Y(v) + .5); x.stroke(); x.fillStyle = v > 0 ? 'rgba(255,210,122,.8)' : 'rgba(127,196,255,.8)'; x.fillText((v > 0 ? '+' : '') + v.toLocaleString(), pl + 2, Y(v) - 3); }
    const path = () => { x.beginPath(); g.forEach((p, i) => i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))); };
    {      /* 챌린지: DAY 마다 그날 시작점 대비 위 = 초록, 아래 = 빨강 / 통상: 0 대비 (999 와 같음) */
      const b0 = CH ? days.filter(d => d <= xa).pop() : null, B = [xa].concat(CH ? days.filter(d => d > xa && d < x1) : []), segs = B.map((a, k) => [a, k + 1 < B.length ? B[k + 1] : x1, k ? gAt(full, a) : (b0 != null ? gAt(full, b0) : 0)]);
      segs.forEach(([a, b, base], k) => { const xa2 = k ? X(a) : 0, xb2 = k < segs.length - 1 ? X(b) + .5 : W, y0 = Y(base); let mx = base, mn = base; for (const p of g) if (p[0] >= a && p[0] <= b) { if (p[1] > mx) mx = p[1]; if (p[1] < mn) mn = p[1]; }
        const area = (top, bot, far, rgb) => { if (Math.abs(far - y0) < 2) return; x.save(); x.beginPath(); x.rect(xa2, top, xb2 - xa2, bot - top); x.clip(); const gr = x.createLinearGradient(0, y0, 0, far); gr.addColorStop(0, 'rgba(' + rgb + ',.04)'); gr.addColorStop(1, 'rgba(' + rgb + ',.8)'); x.fillStyle = gr; path(); x.lineTo(X(g[g.length - 1][0]), y0); x.lineTo(X(g[0][0]), y0); x.closePath(); x.fill(); x.restore(); };
        area(pt, y0, Y(mx), '70,210,130'); area(y0, Hh - pb, Y(mn), '255,70,90');
        if (segs.length > 1) { x.save(); x.setLineDash([4, 4]); x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 1; x.beginPath(); x.moveTo(xa2, y0); x.lineTo(xb2, y0); x.stroke(); x.restore(); }
        const sk = (top, bot, col) => { x.save(); x.beginPath(); x.rect(xa2, top, xb2 - xa2, bot - top); x.clip(); x.lineWidth = 2.5; x.lineJoin = 'round'; x.strokeStyle = col; path(); x.stroke(); x.restore(); };
        sk(pt - 2, y0, '#7fe0a8'); sk(y0, Hh, '#ff8a9a'); });
      const many = GV.v === 'all'; x.save();      /* ALL: 빨간 선은 7일마다(D8, D15, …)만 (사용자 2026-12-08) */ x.setLineDash([5, 5]); x.strokeStyle = '#ff5364'; x.fillStyle = '#ff9aa6'; x.lineWidth = 1.2; x.font = '600 12px sans-serif'; x.textAlign = 'left'; x.textBaseline = 'top';
      days.forEach((d, i) => { const n = i + 2; if (many && (n - 1) % 7) return; if (d < xa || d > x1) return; const px = X(d); x.beginPath(); x.moveTo(px, pt); x.lineTo(px, Hh - pb); x.stroke(); x.fillText('D' + n, px + 3, pt + 1); }); x.restore(); x.textBaseline = 'alphabetic';
    }
    const f = v => (v > 0 ? '+' : '') + Math.round(v).toLocaleString(), cu = full[full.length - 1][1]; x.font = '700 19px "Malgun Gothic",system-ui,sans-serif';      /* 맨 위 글씨는 전체 기록 기준 */
    x.textAlign = 'left'; x.fillStyle = cu >= 0 ? '#ffd27a' : '#7fc4ff'; x.fillText('총 수지 ' + f(cu), pl, 17);
    if (g.length > 2) {      /* 2026-12-08 사용자: 최고/최저는 오른쪽 위 글씨 대신 그래프 안 그 점에 직접(보이는 구간 기준) */
      let a = g[0], b = g[0]; for (const p of g) { if (p[1] > a[1]) a = p; if (p[1] < b[1]) b = p; }
      const one = (p, col, txt, up) => { const px = X(p[0]), py = Y(p[1]); x.save(); x.fillStyle = col; x.beginPath(); x.arc(px, py, 4.5, 0, 7); x.fill(); x.font = '700 18px "Malgun Gothic",system-ui,sans-serif'; const tw = x.measureText(txt).width, tx = Math.min(Math.max(px - tw / 2, pl), W - pr - tw); let ty = up ? py - 10 : py + 24; if (up && ty - 16 < pt) ty = py + 24; if (!up && ty > Hh - pb) ty = py - 10; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = 'rgba(0,0,0,.85)'; x.strokeText(txt, tx, ty); x.fillText(txt, tx, ty); x.restore(); };
      if (a[1] > 0) one(a, '#ffd76a', '최고 ' + f(a[1]), true); if (b[1] < 0) one(b, '#7fc4ff', '최저 ' + f(b[1]), false); }
  }
  let dirty = true; const redraw = () => { dirty = true; };
  setInterval(() => { if (dirty) { dirty = false; draw(); gDraw(); } }, 200);
  /* 당첨 흐름(첫 당첨 → 통상으로 돌아와 다시 돌릴 때까지): 히스토리 한 칸 · 액정 오른쪽 아래 TOTAL */
  let seqOn = false;      /* 액정 TOTAL 표시는 없앰(사용자 요청) — 기기 카운터(보유 구슬)가 대신함 */
  const payPaint = () => { };
  const H0 = ENG.HOOK;
  H0.first = kind => { HIST.push([S.rot, 0, 1]); saveH(); seqOn = true; payPaint(); redraw(); };
  H0.rushIn = () => { const e = HIST[HIST.length - 1]; if (e) { e[2] = 0; saveH(); } redraw(); };
  H0.paid = () => { const e = HIST[HIST.length - 1]; if (e && seqOn) { e[1]++; saveH(); } payPaint(); redraw(); if (window.RANK) RANK.paid(); };
  H0.spent = n => { if (seqOn && S.state === 'normal') { seqOn = false; payPaint(); } redraw(); if (window.RANK) RANK.spent(n); };
  H0.reset = () => { HIST = []; saveH(); seqOn = false; payPaint(); redraw(); };
  H0.state = st => { redraw(); paintAuto(); if (window.RANK) RANK.state(st); };
  H0.seqEnd = () => { if (window.RANK) RANK.seqEnd(); };
  /* 기록 초기화: 한 번 누르면 '한 번 더 누르면 초기화', 3초 안에 다시 */
  let rsArm = 0; q('wReset').onclick = () => { const b = q('wReset'); b.blur(); if (window.RANK && RANK.on()) { RANK.toast('챌린지 중에는 초기화할 수 없어요'); return; }
    if (!rsArm) { rsArm = setTimeout(() => { rsArm = 0; b.classList.remove('arm'); b.textContent = '기록 초기화'; }, 3000); b.classList.add('arm'); b.textContent = '한 번 더 누르면 초기화'; return; }
    clearTimeout(rsArm); rsArm = 0; b.classList.remove('arm'); b.textContent = '기록 초기화'; ENG.resetStats(); };

  /* ── 화면: 전체 기기 → 액정 확대 → 최대 화면. 휠 · 두 손가락 = 확대, 끌기 = 시점 이동, 두 번 클릭 = 원래대로 ── */
  const cab = q('cab'), LCDY = .3618;   /* 액정 가운데의 세로 위치(기기 그림 높이 비율) */
  const VW = [['full', '전체', 1], ['zoom', '액정 확대', 2.1], ['max', '최대 화면', 1.55]];
  let vi = Math.max(0, VW.findIndex(v => v[0] === LS('oni2View'))), Z = { s: 1, x: 0, y: 0 };
  const baseZ = () => { const s = VW[vi][2], h = cab.offsetHeight; return { s, x: 0, y: s > 1 ? (.5 - LCDY) * h * s : 0 }; };
  const clampZ = () => { const w = cab.offsetWidth * Z.s, h = cab.offsetHeight * Z.s, mx = Math.max(0, (w - innerWidth) / 2), my = Math.max(0, (h - innerHeight) / 2);      /* 확대 안 했을 땐 위아래·좌우 모두 고정, 확대했을 땐 기기 안쪽만 둘러봄(사용자 2026-12-05: 여유 80px 없앰) */ Z.x = Math.max(-mx, Math.min(mx, Z.x)); Z.y = Math.max(-my, Math.min(my, Z.y)); };
  let zr = 0; const applyZ = () => { if (zr) return; zr = requestAnimationFrame(() => { zr = 0; clampZ(); cab.style.transform = 'translate(' + Z.x.toFixed(1) + 'px,' + Z.y.toFixed(1) + 'px) scale(' + Z.s.toFixed(4) + ')'; }); };
  vi = 0; const setView = () => { Z = baseZ(); applyZ(); };      /* 화면 버튼(전체·액정 확대·최대 화면)은 없앰(사용자 2026-12-05) — 확대는 휠 · 두 손가락 */
  { let zw = innerWidth; addEventListener('resize', () => { const b = baseZ(); if (innerWidth === zw && Z.s > b.s + .01) return void applyZ(); zw = innerWidth; Z = b; applyZ(); }); }      /* 확대해 둔 채 높이만 바뀌면(주소창·키보드) 확대를 풀지 않음(2026-12-07) */
  /* 화면 좌표(cx,cy)를 중심으로 배율 k 만큼 */
  function zoomAt(cx, cy, k) { const r = cab.getBoundingClientRect(), ox = r.left + r.width / 2, oy = r.top + r.height / 2, ns = Math.max(1, Math.min(4.5, Z.s * k)), kk = ns / Z.s; Z.x += (cx - ox) * (1 - kk); Z.y += (cy - oy) * (1 - kk); Z.s = ns; applyZ(); }
  addEventListener('wheel', e => { if (e.target.closest && e.target.closest('#wcol,.rbox,#helpBox,#volPop,#dl')) return; e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * .0015)); }, { passive: false });
  /* 기기 그림(iframe) 안의 조작: 끌기 = 이동(6px 넘으면), 액정 클릭 = 한 번 회전, 휠 = 확대. 버튼 누름(PUSH)은 기기 그림이 직접 parent.Sim.push 를 부름 */
  const mach = q('mach');
  function hookMach() {
    let w; try { w = mach.contentWindow; if (!w || !w.document) return; } catch (e) { return; }
    const cvEl = () => w.document.getElementById('cv');
    const toTop = (e) => { const r = mach.getBoundingClientRect(), k = r.width / Math.max(1, mach.clientWidth); return [r.left + e.clientX * k, r.top + e.clientY * k]; };
    /* RUSH 모드 고르기 ◀ ▶ : 기기 그림의 PUSH 오른쪽 작은 버튼 두 개(사용자가 그린 구역, 기기 그림 기준 0~1 좌표) */
    const SELB = { L: [[0.7087, 0.6903], [0.745, 0.6881], [0.7447, 0.6847], [0.7644, 0.6846], [0.7609, 0.6917], [0.7644, 0.701], [0.748, 0.701], [0.709, 0.6986], [0.7035, 0.6938]], R: [[0.7981, 0.6916], [0.7931, 0.6848], [0.8368, 0.6839], [0.844, 0.6994], [0.7979, 0.7003]] }, inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
    const mXY = e => { const c = cvEl(); if (!c) return null; const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }, selOn = () => q('sel').style.display === 'block';
    const inLcd = e => { const c = cvEl(); if (!c) return false; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 778, y = (e.clientY - r.top) / r.height * 1200; return x > 141.5 && x < 586.2 && y > 222 && y < 646.1; };
    w.addEventListener('wheel', e => { e.preventDefault(); const p = toTop(e); zoomAt(p[0], p[1], Math.exp(-e.deltaY * .0015)); }, { passive: false });
    const pts = new Map(); let pd = null, pinch = null; try { const d = w.document; for (const k of ['gesturestart', 'gesturechange', 'gestureend']) d.addEventListener(k, e => e.preventDefault(), { passive: false }); d.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false }); const st = d.createElement('style'); st.textContent = 'html,body,canvas{touch-action:none;-webkit-user-select:none;user-select:none}'; d.head.appendChild(st); } catch (e) { }      /* 기기 그림 안: 브라우저 자체 확대(핀치·두 번 두드림) 막기 — 999lite 와 같음 */
    w.addEventListener('pointerdown', e => { acKick(); pts.set(e.pointerId, toTop(e)); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: Z.s }; pd = null; return; } pd = { id: e.pointerId, p: toTop(e), x: Z.x, y: Z.y, m: false, lcd: inLcd(e), mxy: mXY(e) }; }, true);
    w.addEventListener('pointermove', e => { if (pts.has(e.pointerId)) pts.set(e.pointerId, toTop(e)); if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (pinch.s * d / pinch.d) / Z.s); return; }
      if (!pd || pd.id !== e.pointerId) return; const p = toTop(e), dx = p[0] - pd.p[0], dy = p[1] - pd.p[1]; if (!pd.m && Math.hypot(dx, dy) < 6) return; pd.m = true; Z.x = pd.x + dx; Z.y = pd.y + dy; applyZ(); }, true);
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pd || pd.id !== e.pointerId) return; const was = pd; pd = null;
      if (!was.m && started && selOn() && was.mxy) { const [x, y] = was.mxy; if (inPoly(SELB.L, x, y)) return ENG.selKey('ArrowLeft'); if (inPoly(SELB.R, x, y)) return ENG.selKey('ArrowRight'); if (was.lcd) return window.Sim.selClick((x * 778 - 141.5) / (586.2 - 141.5)); }      /* 고르기 중: ◀ ▶ 버튼, 액정 왼쪽 30%·오른쪽 30% = 넘기기, 가운데 = 결정 */
      if (!was.m && was.lcd && started && !ENG.sel && S.state === 'normal') ENG.spin(); };
    w.addEventListener('pointerup', up, true); w.addEventListener('pointercancel', up, true);
    w.addEventListener('dblclick', e => { Z = baseZ(); applyZ(); }, true);
    /* 기기 그림 안에서 친 키도 이 페이지의 키로 (기기 그림 자체의 Space=PUSH 대신 999 처럼 SKIP/PUSH) */
    w.addEventListener('keydown', e => { onKey(e); e.stopPropagation(); }, true);
  }
  /* 한 곳의 오류가 화면 준비 전체를 막지 않게(2026-12-09 아이폰 신고: 하단 바가 왼쪽 위에 깨진 채로 · 액정 검음 · 아무 버튼도 안 먹음) — 오류는 진단 창·신고 기록(ONI2_ERR)에 남기고 다음 단계로 */
  const safe = (k, f) => { try { f(); } catch (e) { console.error('[Oni2] UI ' + k, e); try { (window.ONI2_ERR = window.ONI2_ERR || []).push(new Date().toTimeString().slice(0, 8) + ' UI ' + k + ': ' + (e && e.message || e)); } catch (_) { } } };
  mach.addEventListener('load', () => { safe('hookMach', hookMach); machAuto(); }); if (!mach.getAttribute('src')) mach.src = mach.dataset.src; safe('hookMach', hookMach);      /* 기기 그림은 엔진(Sim)이 준비된 뒤에 엶 — 먼저 열리면 단독 미리보기 화면(회색)으로 떴음(2026-12-05) */
  /* 기기 버튼(PUSH): 할 일이 없으면 통상에선 한 번 회전 */
  { const p0 = window.Sim.push; window.Sim.push = () => { if (!started) return; if (!p0() && S.state === 'normal') ENG.queueSpin(); }; }      /* 연타: 쌓아서 이어 돌림 */
  let upHT = 0; addEventListener('keyup', e => { if (e.key === 'ArrowUp') { clearTimeout(upHT); window.Sim.hold(false); try { const mw = q('mach').contentWindow; if (mw.btnVis) mw.btnVis(false); } catch (_) { } } });
  { let hp = null; window.Sim.hold = on => { if (!started) return; if (on) { if (hp == null && S.state === 'normal') { hp = ai; setAuto(SP.length - 1); } } else if (hp != null) { const k = hp; hp = null; setAuto(k); } }; }      /* 기기 버튼 꾹 = 누르는 동안 50배속(999 와 같음), 떼면 원래 AUTO 로 */
  safe('setView', setView);

  /* ── 키 ── */
  function onKey(e) {
    if (e.target && e.target.matches && e.target.matches('input,select,textarea')) return;
    if (!q('helpBox').hidden || [...document.querySelectorAll('.rbox')].some(b => !b.hidden)) { if (e.key === 'Escape') { q('helpBox').hidden = true; document.querySelectorAll('.rbox').forEach(b => b.hidden = true); } return; }
    if (e.key === '?') { q('helpBox').hidden = false; return; }
    if (!started) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); q('start').click(); } return; }
    const k = e.key.toLowerCase();
    if (e.code === 'Space') { e.preventDefault(); if (e.repeat) return; ENG.pressSkip(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (S.state === 'normal') ENG.spin(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); if (!ENG.selKey(e.key) && e.key === 'ArrowRight') ENG.seek5(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) { try { const mw = q('mach').contentWindow; if (mw.btnVis) mw.btnVis(true); } catch (_) { } window.Sim.push(); clearTimeout(upHT); upHT = setTimeout(() => window.Sim.hold(true), 450); } }      /* ↑ 꾹 = 기기 버튼 꾹 */      /* ↑ = PUSH (기기 버튼) */
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (!e.repeat) handleStep(); }      /* ↓ = 핸들(AUTO 배속) */
    else if (e.repeat) return;
    else if (k === 'm') { ENG.setMuted(!ENG.muted); }
  }
  addEventListener('keydown', onKey);

  /* ── 조작법 ── */
  { const b = q('helpBox'), T = b.querySelectorAll('.tabs button'), P = b.querySelectorAll('.pane'); T.forEach(t => t.onclick = () => { T.forEach(x => x.classList.toggle('on', x === t)); P.forEach(p => { p.hidden = p.dataset.p !== t.dataset.t; }); t.blur(); });
    q('wHelp').onclick = e => { e.currentTarget.blur(); b.hidden = !b.hidden; }; q('helpX').onclick = () => { b.hidden = true; }; b.addEventListener('pointerdown', e => { if (e.target === b) b.hidden = true; }); }
  document.querySelectorAll('.rbox').forEach(bx => bx.addEventListener('pointerdown', e => { if (e.target === bx && bx.id !== 'rRes') bx.hidden = true; }));

  /* ── 커스텀 창 (사용자 2026-12-05: RUSH 모드 고정 · 확률 배수 · 시험 · 연출 바로 보기 · 녹화는 없앰) ── */
  S.fixMode = ''; try { localStorage.removeItem('oni2Mode'); } catch (e) { }
  function openCfg() { paintCust(); q('rCfg').hidden = false; }
  /* 커스텀(통상 모드 1개 + 켜고 끄기, RUSH 켜고 끄기) — 확률은 그대로, 연출만 바뀜 */
  /* 커스텀 표기: 일본어(실기 이름) / 한국어(뜻을 풀어 씀). [일본어 이름, 한국어 이름, 일본어 설명, 한국어 설명] */
  const CUL = {
    mode: { normal: ['ノーマル', '노멀'], sakibare: ['先バレ', '선바레(입상 때 버튼 예고)'], sakiyomiChance: ['先読みチャンス', '선읽기 찬스'], sakiyomiNone: ['先読み無し', '선읽기 없음'] },
    N: { prem3: ['プレミアム演出アップ', '프리미엄 연출 업', '', ''], premium: ['プレミア', '프리미엄 업', 'プレミアム演出の出現率アップ', '프리미엄 연출(3000+RUSH 濃厚)이 더 자주 나옴'], merihari: ['メリハリ', '강약 조절', '金予告は大当り濃厚・赤系の信頼度アップ', '금색 예고는 당첨 확정 · 빨강 계열 신뢰도 업 · 선읽기 신뢰도 업'], ochiburu: ['落ちブル', '버튼 낙하 업', '落ちブル予告の出現率アップ', '버튼 낙하 예고(3000 濃厚)가 더 자주 나옴'] },
    R: { sakibare: ['先バレ', '선바레', '入賞時に先バレ予告発生で超激アツ', '당첨 직전 버튼이 빨강(당첨 확정) · 무지개(6000)'], btnSakibare: ['ボタン先バレ', '버튼 선바레', 'ボタンを押して先バレ予告発生で超激アツ', 'PUSH 를 누르면 선바레가 나올 수 있음'], ochiburu: ['落ちブル', '버튼 낙하', '落ちブル予告の出現率アップ (6000BONUS濃厚)', '버튼 낙하 예고(6000 濃厚)가 더 자주 나옴'], nashi: ['予告無し', '예고 없음', '基本的に大当り時は予告がない・予告発生で6000BONUS濃厚', '가짜 예고 없음 · 예고가 나오면 6000'], iwakan: ['違和感', '위화감 업', '違和感演出の出現率アップ', '램프 소등·화면 모노크롬/노이즈·미니 렘 떨림 같은 위화감이 더 자주 나옴(나오면 당첨)'] }
  };
  /* 옵션마다 아래에 붙는 쉬운 설명(999lite 커스텀 창처럼) */
  const CUD = {
    mode: { normal: '기본. 예고가 골고루 나와요.', sakibare: '구슬이 들어갈 때 \'뽀큥\' 소리와 함께 버튼이 빨갛게 빛나면 기회(약 40%). 무지개로 빛나면 3000 + RUSH 확정. 빛날 때 버튼을 누르면 진동(기회 업), 한 번 더 누르면 버튼이 떨어질 수 있어요.', sakiyomiChance: '회전 중 \'딱딱\' 소리가 나면 기회. 이 소리가 더 자주 나와요.', sakiyomiNone: '\'딱딱\' 소리가 나오지 않아요.' },
    N: { prem3: '실기에 없는 옵션. 프리미엄 연출이 3배로 자주 나와요.', premium: '프리미엄 연출이 더 자주 나와요. 프리미엄 소리가 나면 3000 + RUSH 확정.', merihari: '금색 예고가 나오면 당첨 확정. 빨강 예고와 \'딱딱\' 소리를 더 믿을 수 있어요.', ochiburu: '버튼이 떨어지는 예고가 더 자주 나와요. 떨어지면 3000 확정.' },
    R: { sakibare: '당첨 직전에 버튼이 빛나요. 빨강 = 당첨 확정, 무지개 = 6000.', btnSakibare: '버튼을 누르면 버튼이 빛날 수 있어요. 빨강 = 당첨 확정.', ochiburu: '버튼이 떨어지면 6000 확정.', nashi: '가짜 예고가 나오지 않아요. 예고가 나오면 6000.', iwakan: '램프가 꺼지거나 화면이 흑백·노이즈가 되는 등 이상한 일이 더 자주 생겨요. 생기면 당첨 확정.' }
  };
  let cuJa = LS('oni2CuLang') !== 'ko';
  function paintLang() { const k = cuJa ? 0 : 1; q('cuLang').textContent = cuJa ? '日本語' : '한국어';
    [...q('cuMode').options].forEach(o => { const t = CUL.mode[o.value]; if (t) o.textContent = t[k]; });
    document.querySelectorAll('#rCfg .cuL').forEach(s => { const t = CUL[s.dataset.g][s.dataset.k]; if (t) s.textContent = t[k]; });
    document.querySelectorAll('#rCfg .cuD').forEach(p => { p.textContent = CUD[p.dataset.g][p.dataset.k] || ''; }); }
  q('cuLang').onclick = () => { q('cuLang').blur(); cuJa = !cuJa; LS('oni2CuLang', cuJa ? 'ja' : 'ko'); paintLang(); };
  safe('paintLang', paintLang);
  function paintCust() { const C = ENG.CU; q('cuMode').value = C.nMode; q('cuModeD').textContent = CUD.mode[C.nMode] || '';
    document.querySelectorAll('#rCfg .cuT').forEach(sg => { const on = !!(sg.dataset.g === 'R' ? C.r[sg.dataset.k] : C[sg.dataset.k]); sg.querySelectorAll('button').forEach(b => b.classList.toggle('on', (b.dataset.v === '1') === on)); }); }
  q('cuMode').onchange = () => { ENG.setCust({ nMode: q('cuMode').value }); paintCust(); };
  document.querySelectorAll('#rCfg .cuT button').forEach(b => b.onclick = () => { b.blur(); const sg = b.parentNode, v = b.dataset.v === '1', k = sg.dataset.k; const XG = ['sakibare', 'btnSakibare', 'iwakan', 'nashi'], o = { [k]: v }; if (sg.dataset.g === 'R' && v && XG.includes(k)) for (const x of XG) if (x !== k) o[x] = false; ENG.setCust(sg.dataset.g === 'R' ? { r: o } : o); paintCust(); });      /* 묶음(.xg) 안은 하나만 켬 — 하나를 켜면 나머지는 꺼짐 */
  safe('paintCust', paintCust);
  q('wCfg').onclick = () => { q('wCfg').blur(); openCfg(); }; q('cfgX').onclick = q('cfgOk').onclick = () => { q('rCfg').hidden = true; };
  /* ── 휴대폰 아래 막대(999lite 최신판과 같음, 2026-12-06): 위젯 묶음(wcol)을 막대 안으로 옮겨 말풍선처럼 염 — 설정(PLAY) · 통계(숫자 기록) · 그래프 중 하나만.
     접기 버튼 3단계(전부 → 설정 묶음 접힘 → 전부 접힘). 통계 · 그래프 창을 끌면 작게 꺼내짐. 화면을 확대해도 보이는 화면 오른쪽 아래에 같은 크기 ── */
  const tap = (id, f) => q(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); f(); });
  tap('mSkip', () => { if (started) ENG.pressSkip(); }); tap('m5Skip', () => { if (started) ENG.seek5(); });
  safe('mobileBar', () => { if (mob) {
    const bar = q('mBar'), wc = q('wcol'), MG = 6; fold.a = false; fold.b = false; setFold(); bar.appendChild(wc);
    const place = () => { const vv = window.visualViewport, k = vv ? 1 / vv.scale : 1, w = vv ? vv.width : innerWidth, h = vv ? vv.height : innerHeight, ox = vv ? vv.offsetLeft : 0, oy = vv ? vv.offsetTop : 0, vt = w > h, mi = q('mIn');
      bar.classList.toggle('vert', vt); bar.style.setProperty('--bw', mi.offsetWidth + 'px'); bar.style.setProperty('--bh', mi.offsetHeight + 'px');
      wc.style.setProperty('max-height', Math.max(140, vt ? h / k - 2 * MG : h / k - mi.offsetHeight - 8 - 2 * MG) + 'px', 'important');
      bar.style.transform = `translate(${(ox + w - MG * k).toFixed(1)}px,${(oy + h - MG * k).toFixed(1)}px) scale(${k.toFixed(4)})`; };
    place(); addEventListener('resize', place); if (window.visualViewport) { visualViewport.addEventListener('resize', place); visualViewport.addEventListener('scroll', place); }
    const mv = { w: '', f: Math.min(2, +(LS('oni2Bar3') || 0)) };
    const content = w => { B.classList.toggle('mA0', w !== 'a'); B.classList.toggle('mB0', w !== 'b' && w !== 'c'); B.classList.toggle('mBc', w === 'c'); B.classList.toggle('mBg', w === 'b'); };
    const origin = w => { const bt = q({ a: 'mPlay', b: 'mRec', c: 'mStat' }[w]), br = bt.getBoundingClientRect(), ar = bar.getBoundingClientRect(), k = window.visualViewport ? 1 / visualViewport.scale : 1, W = wc.offsetWidth, H = wc.offsetHeight, vt = bar.classList.contains('vert'), mi = q('mIn'), bw = mi.offsetWidth, bh = mi.offsetHeight, G = 8, dx = (br.left + br.width / 2 - ar.left) / k, dy = (br.top + br.height / 2 - ar.top) / k; wc.style.transformOrigin = (vt ? W + G + bw + dx : W + dx).toFixed(1) + 'px ' + (vt ? H + dy : H + G + bh + dy).toFixed(1) + 'px'; };
    const paintB = () => { q('mPlay').classList.toggle('on', mv.w === 'a'); q('mRec').classList.toggle('on', mv.w === 'b'); q('mStat').classList.toggle('on', mv.w === 'c'); bar.classList.toggle('fold', mv.f === 2); bar.classList.toggle('half', mv.f === 1); };
    let tm = 0; const show = w => { clearTimeout(tm); if (w !== 'a') try { if (window.mFloatIs(w)) window.mFloat(w, false); } catch (_) { }
      const cur = mv.w, go = () => { content(w); place(); origin(w); void wc.offsetWidth; wc.classList.add('open'); mv.w = w; paintB(); if (w !== 'a') try { draw(); gDraw(); } catch (_) { } };
      if (cur === w) { origin(w); wc.classList.remove('open'); mv.w = ''; paintB(); return; } if (cur) { origin(cur); wc.classList.remove('open'); mv.w = ''; paintB(); tm = setTimeout(go, 190); } else go(); };
    /* 통계 · 그래프 창을 끌면 창은 닫히고 작은 위젯이 손가락을 따라 나옴. 막대의 그 버튼을 다시 누르면 작은 위젯은 들어가고 창이 열림 */
    let dg = null; const fl = k => q(k === 'c' ? 'sFloat' : 'gFloat');
    wc.addEventListener('pointerdown', e => { if (mv.w !== 'b' && mv.w !== 'c') return; if (e.target.closest && e.target.closest('button')) return; dg = { x: e.clientX, y: e.clientY, w: mv.w, id: e.pointerId, on: false }; }, true);
    addEventListener('pointermove', e => { if (!dg || e.pointerId !== dg.id) return; if (!dg.on) { if (Math.hypot(e.clientX - dg.x, e.clientY - dg.y) < 12) return; dg.on = true; try { window.mFloat(dg.w, true); } catch (_) { } const f = fl(dg.w); f.classList.add('pop'); origin(dg.w); wc.classList.remove('open'); mv.w = ''; paintB(); requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('pop'))); }
      e.preventDefault(); const f = fl(dg.w), x = Math.max(0, Math.min(innerWidth - f.offsetWidth, e.clientX - f.offsetWidth / 2)), y = Math.max(0, Math.min(innerHeight - f.offsetHeight, e.clientY - f.offsetHeight / 2)); f.style.left = x + 'px'; f.style.top = y + 'px'; f.style.right = 'auto'; dg.p = [x, y]; }, { passive: false });
    const dEnd = e => { if (!dg || (e && e.pointerId !== dg.id)) return; if (dg.on && dg.p) LS(dg.w === 'c' ? 'oni2SFp' : 'oni2GFp', dg.p); dg = null; }; addEventListener('pointerup', dEnd); addEventListener('pointercancel', dEnd);
    tap('mPlay', () => show('a')); tap('mRec', () => show('b')); tap('mStat', () => show('c'));
    tap('mFold', () => { mv.f = mv.f === 0 ? 1 : mv.f === 1 ? 2 : 0; if (mv.f && mv.w) { origin(mv.w); wc.classList.remove('open'); mv.w = ''; } paintB(); LS('oni2Bar3', mv.f); });
    let lastA = ''; const syncA = () => { const m = /x(\d+)/.exec(q('wAuto').textContent || ''), t = m ? 'x' + m[1] : ''; if (t === lastA) return; lastA = t; q('mAuto').classList.toggle('sel', !!t); q('mAutoX').textContent = t; }; setInterval(syncA, 250);
    tap('mAuto', () => { q('wAuto').click(); syncA(); }); tap('mReal', () => q('wReal').click()); setInterval(() => { const r = q('wReal'); q('mReal').classList.toggle('sel', !!(r && r.classList.contains('act'))); }, 400);
    setTimeout(() => { const a = q('wA'); a.classList.remove('free'); a.style.left = a.style.top = ''; syncA(); place(); }, 0); content('a'); paintB();
  } else { tap('mAuto', () => q('wAuto').click()); tap('mReal', () => q('wReal').click()); tap('mPlay', () => { }); tap('mRec', () => { }); tap('mStat', () => { }); tap('mFold', () => { }); } });

  /* ── 다크 모드의 기기 둘레 빛: 당첨·RUSH 중엔 더 밝게 ── */
  /* PC(2026-12-05, 999 처럼): 번짐 색이 기기 테두리 LED 의 지금 색·밝기를 따라감. 휴대폰은 부하 때문에 예전처럼 고정 색 */
  const glC = document.createElement('canvas').getContext('2d'), glHsl = c => { glC.fillStyle = '#000'; glC.fillStyle = c; const m = /^#([0-9a-f]{6})$/i.exec(glC.fillStyle), r = /rgba?\(([^)]+)\)/.exec(glC.fillStyle); let R, G, Bb; if (m) { const n = parseInt(m[1], 16); R = n >> 16; G = n >> 8 & 255; Bb = n & 255; } else if (r) [R, G, Bb] = r[1].split(',').map(Number); else return null; R /= 255; G /= 255; Bb /= 255; const mx = Math.max(R, G, Bb), mn = Math.min(R, G, Bb), d = mx - mn; let h = 0; if (d) h = mx === R ? ((G - Bb) / d) % 6 : mx === G ? (Bb - R) / d + 2 : (R - G) / d + 4; return [Math.round(h * 60 + 360) % 360, d ? Math.round(d / (1 - Math.abs(mx + mn - 1)) * 100) : 0]; };
  let glSm = null;
  setInterval(() => { const st = S.state; if (mob || QK.light || QK.noled) { const a = /win|bonus|rush|select/.test(st) ? .42 : st === 'reach' ? .3 : .2, h = st === 'rush' || st === 'rushwin' ? 330 : 24; H_.style.setProperty('--gla', a); H_.style.setProperty('--glh', h); H_.style.setProperty('--gls', '90%'); return; }
    let cv = null; try { cv = q('mach').contentWindow.document.getElementById('cv'); } catch (e) { } if (!cv || !cv.width) return;
    try { const sm = glSm || (glSm = document.createElement('canvas')); sm.width = 50; sm.height = 50; const x = sm.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0, 50, 50); const D = x.getImageData(0, 0, 50, 50).data; let R = 0, G = 0, Bb = 0, n = 0;      /* 그래픽 카드에서 읽는 건 한 번만(예전엔 8번씩 120ms 마다 → 렉) — 작게 줄인 그림에서 같은 자리를 봄 */
      for (const [px, py] of [[.955, .14], [.96, .24], [.962, .34], [.962, .44], [.958, .54], [.045, .24], [.04, .34], [.04, .44]]) { const i = (Math.min(49, Math.round(py * 50)) * 50 + Math.min(49, Math.round(px * 50))) * 4; if (D[i + 3] < 128) continue; R += D[i]; G += D[i + 1]; Bb += D[i + 2]; n++; }
      if (!n) return; R /= n; G /= n; Bb /= n; const mx = Math.max(R, G, Bb), mn = Math.min(R, G, Bb), sat = mx ? (mx - mn) / mx : 0, hs = glHsl('rgb(' + Math.round(R) + ',' + Math.round(G) + ',' + Math.round(Bb) + ')');
      if (hs && sat > .18) { H_.style.setProperty('--glh', hs[0]); H_.style.setProperty('--gls', Math.round(40 + sat * 55) + '%'); }
      H_.style.setProperty('--gla', Math.max(.06, Math.min(.6, (mx / 255) * .35 + sat * .3)).toFixed(2)); } catch (e) { } }, 300);      /* 기기 양옆 테두리 LED 자리의 지금 색(999 의 오른쪽 기둥 LED 와 같은 방식) */
  const acKick = () => { if (ENG.acWake) ENG.acWake(); };      /* 기기 그림(iframe) 안의 터치도 소리 장치를 깨움 */

  /* ── 시작: 자료를 불러오면 바로 대기 화면 ── */
  const so = q('start');
  ENG.load().then(() => { if (started) return; started = true; so.remove(); ENG.setMuted(ENG.muted); ENG.begin(); if (window.RANK) RANK.started(); })      /* 사용자 요청: '누르면 시작' 화면 없이 바로 대기 화면(대기 영상은 원래 소리 없음, 첫 조작 뒤부터 소리) */
    .catch(e => { console.error(e); so.classList.add('err'); so.innerHTML = '불러오지 못했어요<small>' + String(e && e.message || e).replace(/</g, '&lt;') + '</small>'; });

  /* ── 새 판 확인: 5분마다 version.txt, 대기 상태로 20초 지나면 새로고침 ── */
  { let nv = null, idle0 = 0; const chk = () => fetch('version.txt?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => { t = (t || '').trim(); if (/^oni2-\d{12}$/.test(t) && t !== window.BUILD) nv = t;      /* 공용 Wi-Fi 로그인 화면 같은 엉뚱한 응답으로 새로고침을 되풀이하지 않게 */ }).catch(() => { });
    setTimeout(chk, 30000); setInterval(chk, 300000);
    let lrot = -1; setInterval(() => { if (!nv) return; const idle = !started || (S.state === 'normal' && !S.busy && !S.auto && S.rot === lrot && document.querySelectorAll('.rbox:not([hidden])').length === 0 && q('helpBox').hidden); lrot = S.rot; if (!idle) { idle0 = 0; return; } if (!idle0) idle0 = Date.now(); else if (Date.now() - idle0 > 20000) { try { ENG.save(); } catch (e) { } location.reload(); } }, 1000); }      /* 회전 수가 그대로일 때만 · 새로고침 전에 기록 저장 */

  /* ── 999 최신판과 같음(2026-12-06): H.265 를 못 트는 브라우저 안내 · 휴대폰에서 통계·그래프를 작게 꺼내 두기 ── */
  if (/^https?:$/.test(location.protocol) && !(ENG.MX && ENG.MX.on) && !/[?&]nomse/.test(location.search)) setTimeout(() => { if ((ENG.MX && ENG.MX.on) || document.getElementById('noMse')) return;      /* 엔진의 가운데 안내(#noMse)가 이미 떴으면 겹쳐 띄우지 않음 */ const d = document.createElement('div'); d.id = 'codecWarn'; d.innerHTML = '<u>✕</u><b>이 브라우저에서는 게임 영상이 나오지 않아요.</b><br>크롬·엣지 최신판(PC·안드로이드) 또는 사파리(아이폰·맥)로 열어 주세요.'; document.body.appendChild(d); d.querySelector('u').onclick = () => d.remove(); }, 1500);
  if (matchMedia('(max-width:760px),(pointer:coarse)').matches) {
    const rw = q('wReset').parentNode, mkB = (id, t) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = t; rw.appendChild(b); return b; };
    const sb = mkB('wSf', '통계 꺼내기'), gb = mkB('wGf', '그래프 꺼내기'), sf = document.createElement('div'), gf = document.createElement('canvas'); sf.id = 'sFloat'; gf.id = 'gFloat'; gf.width = 248; gf.height = 142; document.body.append(sf, gf);
    let SF = LS('oni2SF') === 1, GF = LS('oni2GF') === 1; const n = v => Math.round(v || 0).toLocaleString();
    const paintS = () => { if (!SF) return; const T = ENG.T; sf.innerHTML = '<b>' + n(T.hits) + '</b><i>대박</i><span>' + (T.first ? '1/' + (T.tot / T.first).toFixed(1) : '-') + '</span><br><em>' + n(S.rot) + '</em><i>/</i><em>' + n(T.tot) + '</em>'; };
    const paintG = () => { if (!GF) return; const T = ENG.T, g = T.g && T.g.length ? T.g : [[0, 0]], x = gf.getContext('2d'), W = gf.width, H = gf.height, pl = 4, pr = 4, pt = 30, pb = 30, x1 = Math.max(1, g[g.length - 1][0]); let lo = 0, hi = 0; for (const p of g) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; } if (hi - lo < 1000) { hi += 500; lo -= 500; }
      const X = v => pl + (W - pl - pr) * v / x1, Y = v => pt + (H - pt - pb) * (hi - v) / (hi - lo); x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(0,0,0,.38)'; x.beginPath(); if (x.roundRect) x.roundRect(0, 0, W, H, 12); else x.rect(0, 0, W, H); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1; x.setLineDash([5, 5]); x.beginPath(); x.moveTo(pl, Y(0)); x.lineTo(W - pr, Y(0)); x.stroke(); x.setLineDash([]);
      x.strokeStyle = '#ff9a3c'; x.lineWidth = 3; x.lineJoin = 'round'; x.beginPath(); g.forEach((p, i) => i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))); x.stroke();
      const cu = g[g.length - 1][1], tx = (t, X0, Y0, al, col) => { x.font = '700 21px "Malgun Gothic",system-ui,sans-serif'; x.textAlign = al; x.lineWidth = 5; x.strokeStyle = 'rgba(0,0,0,.75)'; x.strokeText(t, X0, Y0); x.fillStyle = col; x.fillText(t, X0, Y0); };
      tx((cu > 0 ? '+' : '') + Math.round(cu).toLocaleString(), 8, 24, 'left', cu >= 0 ? '#ffd27a' : '#7fc4ff'); tx(n(S.rot) + ' / ' + n(T.tot), W - 8, H - 9, 'right', '#fff'); };
    const up = () => { sb.textContent = SF ? '통계 넣기' : '통계 꺼내기'; gb.textContent = GF ? '그래프 넣기' : '그래프 꺼내기'; sb.classList.toggle('on', SF); gb.classList.toggle('on', GF); sf.classList.toggle('on', SF); gf.classList.toggle('on', GF); paintS(); paintG(); };
    window.mFloat = (k, on) => { if ((k === 'c' ? SF : GF) !== !!on) (k === 'c' ? sb : gb).onclick(); }; window.mFloatIs = k => k === 'c' ? SF : GF;      /* 막대의 끌어서 꺼내기가 부름(버튼은 숨김, 999 최신판과 같음) */
    sb.onclick = () => { sb.blur(); SF = !SF; LS('oni2SF', SF ? 1 : 0); up(); }; gb.onclick = () => { gb.blur(); GF = !GF; LS('oni2GF', GF ? 1 : 0); up(); }; setInterval(() => { paintS(); paintG(); }, 500); up();
    for (const [el, key] of [[sf, 'oni2SFp'], [gf, 'oni2GFp']]) {      /* 끌어서 옮김(자리 기억) */
      const put = (x, y) => { x = Math.max(0, Math.min(innerWidth - el.offsetWidth, x)); y = Math.max(0, Math.min(innerHeight - el.offsetHeight, y)); el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.right = 'auto'; return [x, y]; };
      const p0 = LS(key); if (p0 && p0.length === 2) setTimeout(() => put(p0[0], p0[1]), 0); let d = null;
      el.addEventListener('pointerdown', e => { e.preventDefault(); const r = el.getBoundingClientRect(); d = { dx: e.clientX - r.left, dy: e.clientY - r.top }; el.classList.add('drag'); el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', e => { if (d) put(e.clientX - d.dx, e.clientY - d.dy); });
      const end = () => { if (!d) return; d = null; el.classList.remove('drag'); const r = el.getBoundingClientRect(); LS(key, [r.left, r.top]); }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); }
  }
  return { draw, gDraw, redraw, setAuto, setV, get autoIdx() { return ai; }, get started() { return started; }, LS, mob, inC };      /* setV·autoIdx: 리모컨(oni2_remote.js)이 소리 크기·AUTO 단계를 바꿈 */
})();

/* ── 영상 미리 받기: 서비스 워커(sw.js)가 받아 둔 영상을 저장소에서 꺼내 줌. 휴대폰은 처음에 안내, PC 는 PLAY 창의 버튼 ──
   2026-12-06 고침(아이폰 웹 앱에서 저장소가 응답하지 않아 대기 영상부터 안 나왔음): 아이폰(WebKit)은 저장소 일을 하나씩 줄 세워 처리 →
   예전엔 열 때마다 받아 둔 416개를 하나씩 꺼내 크기 검사 + 416개 동시 '있나?' + 2개 동시 저장을 해서 재생에 필요한 꺼내기가 한참 막혔음.
   이제: 목록은 한 번만 읽음 · 크기 검사는 영상 목록이 바뀌었을 때만 · 저장은 하나씩·시간 제한 · 시작 전에 저장 공간 확인 · 저장이 안 끝나거나 공간이 모자라면 자동 받기를 멈춤.
   상태는 window.ONI2DL(진단 창이 보여 줌) */
(async () => {
  const q = id => document.getElementById(id), CN = 'oni2-v1';
  if (!/^https?:$/.test(location.protocol) || !('serviceWorker' in navigator) || !window.caches) return;
  const D = window.ONI2DL = { state: '준비', got: 0, total: 0, err: '', keysMs: null };
  const TO = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error((what || '저장소') + ' 응답 없음')), ms))]);
  const box = q('dl'), bar = q('dlBar').firstChild, txt = q('dlTxt'), mb = n => (n / 1048576).toFixed(0);
  const ready = (async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(r => { navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }); setTimeout(r, 3000); }); })().catch(e => { console.warn('sw', e); });
  let rep = null; for (let k = 0; k < 40 && !rep; k++) { await new Promise(r => setTimeout(r, 500)); try { if (ENG.EXP.length) rep = ENG.EXP; } catch (e) { } }
  if (!rep) return;
  /* MSE(이어 붙이기 재생) 영상 묶음(videos_mse265 의 .mp4)을 받음. 주소는 영상 저장소(VBASE, 배포판은 R2) 기준 */
  const MSEON = !!(ENG.MX && ENG.MX.on), names = [...new Set(rep.map(e => e.file.split('/').pop().replace(/\.mp4$/, '')))];
  if (!MSEON) { D.state = 'MSE 없음'; return; }      /* MSE265 만 지원: 못 쓰는 브라우저는 미리 받기도 없음(안내는 엔진이 띄움) */
  const files = names.map(n => 'videos_mse265/' + n + '.mp4');      /* 위치표(_index.json)는 저장하지 않음: 재생기가 매번 새로 받음 */
  /* 지금 영상의 크기(위치표의 마지막 조각 끝) — 같은 이름으로 다시 인코딩된 영상은 크기가 달라 지우고 새로 받음 */
  let SZ = {}; try { const B = await fetch(new URL((window.VBASE || '') + 'videos_mse265/_index.json', location.href).href, { cache: 'no-store' }).then(r => r.ok ? r.json() : {}); for (const k in B) { const g = B[k][2], e = g[g.length - 1]; SZ['videos_mse265/' + k + '.mp4'] = e[3] + e[2]; } } catch (e) { }
  const abs = f => new URL((window.VBASE || '') + (f.startsWith('videos/') ? window.VDIR + f.slice(7) : f), location.href).href;
  const sig = files.length + ':' + files.reduce((t, f) => t + (SZ[f] || 0), 0);      /* 영상 목록·크기가 바뀌면 달라짐 */
  const SK = 'oni2Seen2', mobile = UI.mob; let seen = !!UI.LS(SK);      /* 2: 이어 붙이기 영상(MSE)으로 바뀜 → 다시 안내 */
  const swRefresh = () => { try { navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage('refresh'); } catch (e) { } };
  let have = new Set(); const miss = () => files.filter(f => !have.has(abs(f)));
  let pcBtn = null, DLRUN = null;
  try { await ready; } catch (e) { }
  /* 목록 한 번 읽기 + 정리(목록에 없는 예전 영상 지움). 영상마다 꺼내 보는 크기 검사는 영상 목록이 바뀌었을 때만 */
  try { const t0 = performance.now(), c = await TO(caches.open(CN), 5000), ks = await TO(c.keys(), 8000); D.keysMs = Math.round(performance.now() - t0); have = new Set(ks.map(r => r.url.split('?')[0]));
    const keep = new Map(files.map(f => [abs(f), SZ[f]])), chk = UI.LS('oni2DLsig') !== sig; let n = 0;
    for (const r of ks) { const u = r.url.split('?')[0]; let bad = !keep.has(u); if (!bad && chk && keep.get(u)) { const h = await TO(c.match(r), 5000); bad = !h || +h.headers.get('X-Size') !== keep.get(u); } if (bad) { await TO(c.delete(r), 5000); have.delete(u); n++; } }
    if (chk) UI.LS('oni2DLsig', sig); if (n) swRefresh(); }
  catch (e) { D.state = '저장소 멈춤'; D.err = String(e && e.message || e); console.warn('[Oni2] 저장소', e); return; }      /* 저장소가 응답하지 않으면 미리 받기를 하지 않음(영상은 받으며 재생 · 서비스 워커도 그동안 저장소를 안 씀) */
  const left = miss(), leftMB = left.reduce((t, f) => t + (SZ[f] || 0), 0); D.state = left.length ? '남음 ' + left.length + '개' : '다 받음 ' + files.length + '개';
  if (!left.length) return;
  const stopped = UI.LS('oni2DLstop') === sig || !!UI.LS('oni2DLno');      /* oni2DLno(2026-12-07): 사용자가 '받지 않고 시작'·직접 멈춤을 고름 → 영상 목록이 바뀌어도 자동으로 받지 않고 설정 창의 버튼으로만 */      /* 저장이 안 끝나거나 공간이 모자라 멈춘 적 있음(같은 영상 목록이면 자동으로 다시 하지 않음) */
  if (!mobile || stopped) { if (stopped) D.state += ' · 자동 받기 멈춤'; pcBtn = document.createElement('button'); pcBtn.className = 'wide'; pcBtn.id = 'wDl'; pcBtn.textContent = '⬇ 영상 미리 받기 (' + left.length + '개)'; pcBtn.title = '영상을 전부 받아 두면 끊김 없이 재생돼요'; const wr = q('wReal'); if (wr) wr.after(pcBtn);
    pcBtn.onclick = () => { pcBtn.blur(); if (DLRUN) { DLRUN.stop(); return; } UI.LS('oni2DLstop', ''); UI.LS('oni2DLno', ''); run(true); }; return; }      /* PC(2026-12-05): 창을 띄우지 않고 게임하는 동안 뒤에서 받음 · 진행도는 버튼에 · 다시 누르면 멈춤 */
  if (seen) { box.classList.add('on'); run(); return; }      /* 휴대폰: 한 번 안내를 본 뒤로는 열 때마다 아직 안 받은 영상을 이어서 받음(999 와 같음, 받지 않고 시작도 가능) */
  /* 휴대폰 첫 방문: 안내 → 내려받기(용량 표시) / 바로 시작 */
  q('dlMsg').innerHTML = '영상을 기기에 받아 두면 끊김 없이 재생돼요.<br>(Wi-Fi 권장 · 영상 ' + files.length + '개)'; q('dlNow').style.display = ''; q('dlBar').style.display = 'none'; txt.style.display = 'none';
  if (leftMB) q('dlNow').textContent = '⬇ 내려받기 (' + mb(leftMB) + ' MB)';
  q('dlSkip').onclick = () => { UI.LS(SK, 1); if (mobile) UI.LS('oni2DLno', 1); box.classList.remove('on'); }; q('dlNow').onclick = () => { UI.LS(SK, 1); q('dlNow').style.display = 'none'; q('dlBar').style.display = ''; txt.style.display = ''; run(); };
  box.classList.add('on');
  async function run(inline) {
    let stop = false; const done = () => { DLRUN = null; if (!inline) box.classList.remove('on'); swRefresh(); };      /* 서비스 워커가 미리 받은 영상 목록을 새로 읽게 함 */ q('dlSkip').style.display = ''; q('dlGo').style.display = 'none'; bar.style.width = '0%'; txt.textContent = '준비 중…';
    q('dlMsg').innerHTML = '게임 영상을 기기에 내려받는 중이에요.<br>한 번 받아 두면 다음부터는 바로 시작돼요.'; q('dlGo').onclick = done;
    if (inline && pcBtn) { pcBtn.textContent = '⬇ 준비 중… (누르면 멈춤)'; DLRUN = { stop: () => { stop = true; DLRUN = null; if (pcBtn) pcBtn.textContent = '⬇ 영상 미리 받기'; } }; }
    try {
      await ready; try { if (navigator.storage && navigator.storage.persist) await TO(navigator.storage.persist(), 3000); } catch (e) { }
      const need = miss().map(f => [f, SZ[f] || 0]); let total = need.reduce((t, x) => t + x[1], 0), got = 0, fail = 0; D.total = total; D.got = 0; D.state = '받는 중';
      if (!need.length) { if (pcBtn) pcBtn.remove(); D.state = '다 받음'; done(); return; }
      /* 저장 공간 확인: 모자라면 시작하지 않음(아이폰은 공간이 모자랄 때 저장이 끝나지 않고 멈추기도 함) */
      try { const es = await TO(navigator.storage.estimate(), 3000); D.quota = es.quota; D.usage = es.usage; if (es.quota && es.quota - es.usage < total * 1.1 + 52428800) { UI.LS('oni2DLstop', sig); throw new Error('저장 공간이 모자라요(남은 ' + mb(es.quota - es.usage) + 'MB · 필요 ' + mb(total) + 'MB)'); } } catch (e) { if (/모자라요/.test(e.message)) throw e; }
      const cache = await TO(caches.open(CN), 5000);
      const paint = () => { const pc = total ? Math.min(100, got / total * 100) : 0; bar.style.width = pc + '%'; txt.textContent = mb(got) + ' / ' + mb(total) + ' MB'; if (inline && pcBtn) { pcBtn.textContent = '⬇ 받는 중 ' + Math.floor(pc) + '% · ' + mb(got) + '/' + mb(total) + 'MB'; pcBtn.title = '누르면 멈춤'; pcBtn.style.background = 'linear-gradient(90deg,var(--orT) ' + pc.toFixed(1) + '%,rgba(255,255,255,.06) ' + pc.toFixed(1) + '%)'; } }; paint();
      const acs = new Set(), stopAll = () => { stop = true; acs.forEach(a => a.abort()); done(); D.state = '멈춤(직접)'; if (mobile) UI.LS('oni2DLno', 1); if (inline && pcBtn) { pcBtn.style.background = ''; pcBtn.textContent = '⬇ 영상 미리 받기 (' + miss().length + '개 남음)'; pcBtn.title = '영상을 전부 받아 두면 끊김 없이 재생돼요'; } }; q('dlSkip').onclick = stopAll; DLRUN = { stop: stopAll };
      /* 하나 받기: 다 받은 뒤 크기를 확인하고 한 번에 저장(예전 tee 로 받으면서 저장하던 방식은 저장이 길게 저장소를 붙잡았음) */
      const one = async ([f, exp]) => { for (let k = 0; k < 3 && !stop; k++) { let mine = 0; const ac = new AbortController(); acs.add(ac);
        try { const r = await fetch(abs(f), { cache: 'no-store', signal: ac.signal }); if (!r.ok || !r.body) throw new Error('받기 ' + r.status);
          const rd = r.body.getReader(), parts = []; for (; ;) { const { done: d, value } = await rd.read(); if (d) break; parts.push(value); mine += value.length; got += value.length; D.got = got; paint(); }
          const bl = new Blob(parts, { type: 'video/mp4' }); if (exp && bl.size !== exp) throw new Error('크기 다름');
          await TO(cache.put(abs(f), new Response(bl, { headers: { 'Content-Type': 'video/mp4', 'X-Size': String(bl.size) } })), 60000, '저장');
          have.add(abs(f)); acs.delete(ac); return; }
        catch (e) { acs.delete(ac); got -= mine; D.got = got; paint(); if (e && (e.name === 'QuotaExceededError' || /저장 응답 없음/.test(e.message || ''))) { UI.LS('oni2DLstop', sig); throw new Error(e.name === 'QuotaExceededError' ? '저장 공간이 모자라요' : '저장이 끝나지 않아요(저장소 멈춤)'); } if (!stop) await new Promise(r => setTimeout(r, 800)); } }
        if (!stop) fail++; };
      need.sort((a, b) => a[1] - b[1]); for (const x of need) { if (stop) break; await one(x); if (have.size % 20 === 0) swRefresh(); }      /* 한 번에 하나씩(아이폰 저장소는 일을 하나씩 처리 — 동시에 저장하면 재생이 더 오래 막힘) */
      if (stop) return;
      D.state = fail ? '못 받음 ' + fail + '개' : '다 받음';
      if (inline) { DLRUN = null; if (pcBtn) { pcBtn.style.background = ''; pcBtn.textContent = fail ? '⬇ 못 받은 영상 ' + fail + '개 · 다시 받기' : '✓ 영상을 모두 받았어요'; if (!fail) setTimeout(() => { if (pcBtn) { pcBtn.remove(); pcBtn = null; } }, 4000); } swRefresh(); return; }
      q('dlMsg').innerHTML = fail ? '받지 못한 파일이 ' + fail + '개 있어요. 그 영상은 재생할 때 내려받아요.' : '모두 받았어요.'; if (!fail && pcBtn) pcBtn.remove();
      q('dlGo').style.display = ''; q('dlSkip').style.display = 'none'; swRefresh();
    } catch (e) { D.state = '멈춤'; D.err = String(e && e.message || e); swRefresh(); if (inline) { DLRUN = null; if (pcBtn) { pcBtn.style.background = ''; pcBtn.textContent = '⬇ 미리 받기 멈춤: ' + D.err; } return; } q('dlMsg').innerHTML = '미리 받기를 멈췄어요: ' + D.err.replace(/</g, '&lt;') + '<br>영상은 받으며 재생해요.'; q('dlGo').style.display = ''; q('dlSkip').style.display = 'none'; setTimeout(done, 2500); }
  }
})();
/* 창 크기를 바꿔 휴대폰/PC 화면 기준(760px)을 넘나들면 조작부가 사라졌음(화면 구성은 처음 한 번만 정함) → 통상 대기일 때 저장하고 새로고침(2026-12-07) */
(() => { try { const mq = matchMedia('(max-width:760px),(pointer:coarse)'); let t = 0; mq.addEventListener('change', () => { if (t || mq.matches === UI.mob) return; t = setInterval(() => { if (mq.matches === UI.mob) { clearInterval(t); t = 0; return; } const S = window.Sim && Sim.S; if (S && S.state === 'normal' && !S.busy) { clearInterval(t); try { ENG.save(); } catch (e) { } location.reload(); } }, 500); }); } catch (e) { } })();
