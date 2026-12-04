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
    if (k === 'lever') setAuto(ai + 1 >= SP.length ? -1 : ai + 1);
    else if (k === 'stop') { if (ai >= 0) setAuto(-1); else machAuto(); }
    else if (k === 'ok') ENG.okPress();
    else if (k === 'take') { if (window.RANK && RANK.on()) RANK.openSet(); }
  };
  window.Sim.lcdSel = true;      /* 고르기 중 액정 클릭은 이 파일(아래 hookMach)이 처리 — 기기 그림 쪽은 안 함(두 번 넘어가지 않게) */
  q('wAuto').onclick = () => { q('wAuto').blur(); if (!started) return; setAuto(ai + 1 >= SP.length ? -1 : ai + 1); };
  q('wSkip').onclick = () => { q('wSkip').blur(); if (started) ENG.pressSkip(); };

  /* ── 아이콘: 소리 · 다크/라이트 · 진동 ── */
  let QK = LS('oni2Qk') || {};
  const IC = {
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" stroke="none"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18.3 6.3a8 8 0 0 1 0 11.4"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" stroke="none"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.6A8.2 8.2 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6z" fill="currentColor"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>'
  };
  function qkPaint() { H_.classList.toggle('lightm', !!QK.light); B.classList.toggle('novib', !!QK.novib); q('qkT').innerHTML = QK.light ? IC.sun : IC.moon; q('qkV').classList.toggle('off', !!QK.novib); q('qkS').innerHTML = ENG.muted || !ENG.VOL ? IC.off : IC.on; LS('oni2Qk', QK); }
  q('qkT').onclick = () => { QK.light = !QK.light; qkPaint(); };
  q('qkV').onclick = () => { QK.novib = !QK.novib; qkPaint(); };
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
  addEventListener('pointerdown', e => { if (VP.classList.contains('on') && !VP.contains(e.target) && e.target !== anchor && !(anchor && anchor.contains(e.target))) VP.classList.remove('on'); }, true);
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
  function gDraw() {
    if (fold.b) return; const T = ENG.T, c = q('gCv'), x = c.getContext('2d'), W = c.width, Hh = c.height, g = (T.g && T.g.length ? T.g : [[0, 0]]), pl = 6, pr = 6, pt = 24, pb = 8;
    let x1 = Math.max(1, g[g.length - 1][0]), lo = 0, hi = 0; for (const p of g) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; } if (hi - lo < 1000) { hi += 500; lo -= 500; }
    const X = v => pl + (W - pl - pr) * v / x1, Y = v => pt + (Hh - pt - pb) * (hi - v) / (hi - lo); x.clearRect(0, 0, W, Hh);
    x.strokeStyle = '#3a3a3a'; x.lineWidth = 1; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(pl, Y(0)); x.lineTo(W - pr, Y(0)); x.stroke(); x.setLineDash([]);
    let st = 1000; for (const s of [1000, 2500, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000]) { st = s; if ((hi - lo) / s <= 6) break; }
    x.font = '600 12px "Malgun Gothic",system-ui,sans-serif'; x.textAlign = 'left';
    for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) { if (!v) continue; x.strokeStyle = v > 0 ? 'rgba(255,210,122,.38)' : 'rgba(127,196,255,.38)'; x.beginPath(); x.moveTo(pl, Y(v) + .5); x.lineTo(W - pr, Y(v) + .5); x.stroke(); x.fillStyle = v > 0 ? 'rgba(255,210,122,.8)' : 'rgba(127,196,255,.8)'; x.fillText((v > 0 ? '+' : '') + v.toLocaleString(), pl + 2, Y(v) - 3); }
    x.strokeStyle = '#ff9a3c'; x.lineWidth = 2; x.lineJoin = 'round'; x.beginPath(); g.forEach((p, i) => i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))); x.stroke();
    const f = v => (v > 0 ? '+' : '') + Math.round(v).toLocaleString(), cu = g[g.length - 1][1]; x.font = '700 19px "Malgun Gothic",system-ui,sans-serif';
    x.textAlign = 'left'; x.fillStyle = cu >= 0 ? '#ffd27a' : '#7fc4ff'; x.fillText('총 수지 ' + f(cu), pl, 17);
    x.textAlign = 'right'; x.fillStyle = '#8a8a8a'; x.font = '600 14px "Malgun Gothic",system-ui,sans-serif'; x.fillText('최고 ' + f(Math.max(0, ...g.map(p => p[1]))) + '  최저 ' + f(Math.min(...g.map(p => p[1]))), W - pr, 16);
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
  q('wRankB').onclick = () => { q('wRankB').blur(); if (window.RANK) RANK.openRank(); };

  /* ── 화면: 전체 기기 → 액정 확대 → 최대 화면. 휠 · 두 손가락 = 확대, 끌기 = 시점 이동, 두 번 클릭 = 원래대로 ── */
  const cab = q('cab'), LCDY = .3618;   /* 액정 가운데의 세로 위치(기기 그림 높이 비율) */
  const VW = [['full', '전체', 1], ['zoom', '액정 확대', 2.1], ['max', '최대 화면', 1.55]];
  let vi = Math.max(0, VW.findIndex(v => v[0] === LS('oni2View'))), Z = { s: 1, x: 0, y: 0 };
  const baseZ = () => { const s = VW[vi][2], h = cab.offsetHeight; return { s, x: 0, y: s > 1 ? (.5 - LCDY) * h * s : 0 }; };
  const clampZ = () => { const w = cab.offsetWidth * Z.s, h = cab.offsetHeight * Z.s, mx = Math.max(0, (w - innerWidth) / 2), my = Math.max(0, (h - innerHeight) / 2);      /* 확대 안 했을 땐 위아래·좌우 모두 고정, 확대했을 땐 기기 안쪽만 둘러봄(사용자 2026-12-05: 여유 80px 없앰) */ Z.x = Math.max(-mx, Math.min(mx, Z.x)); Z.y = Math.max(-my, Math.min(my, Z.y)); };
  let zr = 0; const applyZ = () => { if (zr) return; zr = requestAnimationFrame(() => { zr = 0; clampZ(); cab.style.transform = 'translate(' + Z.x.toFixed(1) + 'px,' + Z.y.toFixed(1) + 'px) scale(' + Z.s.toFixed(4) + ')'; }); };
  const setView = () => { Z = baseZ(); q('wView').textContent = VW[vi][1]; LS('oni2View', VW[vi][0]); applyZ(); };
  q('wView').onclick = () => { q('wView').blur(); vi = (vi + 1) % VW.length; setView(); };
  addEventListener('resize', () => { Z = baseZ(); applyZ(); });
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
    const inLcd = e => { const c = cvEl(); if (!c) return false; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 778, y = (e.clientY - r.top) / r.height * 1200; return x > 141.5 && x < 604.7 && y > 222 && y < 646.1; };
    w.addEventListener('wheel', e => { e.preventDefault(); const p = toTop(e); zoomAt(p[0], p[1], Math.exp(-e.deltaY * .0015)); }, { passive: false });
    const pts = new Map(); let pd = null, pinch = null; try { const d = w.document; for (const k of ['gesturestart', 'gesturechange', 'gestureend']) d.addEventListener(k, e => e.preventDefault(), { passive: false }); d.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false }); const st = d.createElement('style'); st.textContent = 'html,body,canvas{touch-action:none;-webkit-user-select:none;user-select:none}'; d.head.appendChild(st); } catch (e) { }      /* 기기 그림 안: 브라우저 자체 확대(핀치·두 번 두드림) 막기 — 999lite 와 같음 */
    w.addEventListener('pointerdown', e => { acKick(); pts.set(e.pointerId, toTop(e)); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: Z.s }; pd = null; return; } pd = { id: e.pointerId, p: toTop(e), x: Z.x, y: Z.y, m: false, lcd: inLcd(e), mxy: mXY(e) }; }, true);
    w.addEventListener('pointermove', e => { if (pts.has(e.pointerId)) pts.set(e.pointerId, toTop(e)); if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (pinch.s * d / pinch.d) / Z.s); return; }
      if (!pd || pd.id !== e.pointerId) return; const p = toTop(e), dx = p[0] - pd.p[0], dy = p[1] - pd.p[1]; if (!pd.m && Math.hypot(dx, dy) < 6) return; pd.m = true; Z.x = pd.x + dx; Z.y = pd.y + dy; applyZ(); }, true);
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pd || pd.id !== e.pointerId) return; const was = pd; pd = null;
      if (!was.m && started && selOn() && was.mxy) { const [x, y] = was.mxy; if (inPoly(SELB.L, x, y)) return ENG.selKey('ArrowLeft'); if (inPoly(SELB.R, x, y)) return ENG.selKey('ArrowRight'); if (was.lcd) return window.Sim.selClick((x * 778 - 141.5) / (604.7 - 141.5)); }      /* 고르기 중: ◀ ▶ 버튼, 액정 왼쪽 30%·오른쪽 30% = 넘기기, 가운데 = 결정 */
      if (!was.m && was.lcd && started && !ENG.sel && S.state === 'normal') ENG.spin(); };
    w.addEventListener('pointerup', up, true); w.addEventListener('pointercancel', up, true);
    w.addEventListener('dblclick', e => { Z = baseZ(); applyZ(); }, true);
    /* 기기 그림 안에서 친 키도 이 페이지의 키로 (기기 그림 자체의 Space=PUSH 대신 999 처럼 SKIP/PUSH) */
    w.addEventListener('keydown', e => { onKey(e); e.stopPropagation(); }, true);
  }
  mach.addEventListener('load', () => { hookMach(); machAuto(); }); hookMach();
  /* 기기 버튼(PUSH): 할 일이 없으면 통상에선 한 번 회전 */
  { const p0 = window.Sim.push; window.Sim.push = () => { if (!started) return; if (!p0() && S.state === 'normal') ENG.spin(); }; }
  setView();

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
    else if (e.repeat) return;
    else if (k === 'p') window.Sim.push();
    else if (k === 'a') q('wAuto').click();
    else if (k === 'm') { ENG.setMuted(!ENG.muted); }
    else if (k === 'r') recToggle();
  }
  addEventListener('keydown', onKey);

  /* ── 조작법 ── */
  { const b = q('helpBox'), T = b.querySelectorAll('.tabs button'), P = b.querySelectorAll('.pane'); T.forEach(t => t.onclick = () => { T.forEach(x => x.classList.toggle('on', x === t)); P.forEach(p => { p.hidden = p.dataset.p !== t.dataset.t; }); t.blur(); });
    q('wHelp').onclick = e => { e.currentTarget.blur(); b.hidden = !b.hidden; }; q('helpX').onclick = () => { b.hidden = true; }; b.addEventListener('pointerdown', e => { if (e.target === b) b.hidden = true; }); }
  document.querySelectorAll('.rbox').forEach(bx => bx.addEventListener('pointerdown', e => { if (e.target === bx && bx.id !== 'rRes') bx.hidden = true; }));

  /* ── 설정 창: RUSH 모드 고정 · 확률 배수 · 강제 당첨 · RUSH 직행 · 연출 바로 보기 · 녹화 ── */
  const selMode = q('selMode'); selMode.value = LS('oni2Mode') || ''; S.fixMode = selMode.value;
  selMode.onchange = () => { S.fixMode = selMode.value; LS('oni2Mode', selMode.value); };
  const segM = q('segMult'); const paintMult = () => segM.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.v === S.mult));
  segM.querySelectorAll('button').forEach(b => b.onclick = () => { b.blur(); if (window.RANK && RANK.on()) return; S.mult = +b.dataset.v; paintMult(); });
  q('bForce').onclick = () => { q('bForce').blur(); if (window.RANK && RANK.on()) return; S.force = !S.force; q('bForce').classList.toggle('on', S.force); };
  q('bRush').onclick = () => { q('bRush').blur(); if (window.RANK && RANK.on()) return; if (S.state !== 'normal' || S.busy) { cfgNote('통상 대기 중에만 쓸 수 있어요'); return; } q('rCfg').hidden = true; ENG.rushDirect(); };
  { const o = [], add = (v, t) => o.push('<option value="' + v + '">' + t + '</option>');
    add('gwin', '통상 당첨 (무작위)'); add('glose', '통상 꽝 리치 (무작위)'); add('judge', 'judge intro 부터'); add('rezero', 're:zero bonus → RUSH'); add('challenge', 'challenge bonus → last chance'); add('rushIntro', 'rush intro → 모드 고르기');
    for (const m of RZR.MODES) { add('rush:' + m, 'RUSH ' + ENG.MNAME[m] + ' (144회부터)'); for (const k of ['6000', '1500', '300', 'restart']) add('rwin:' + m + ':' + k, '　RUSH ' + m + ' ' + k + ' 당첨'); }
    q('selStart').innerHTML = o.join(''); }
  q('bStart').onclick = () => { q('bStart').blur(); if (window.RANK && RANK.on()) return; if (!started) return; q('rCfg').hidden = true; if (S.state === 'select') return; ENG.startAt(q('selStart').value); };
  const cfgNote = t => { q('cfgNote').textContent = t || ''; };
  function openCfg() { const on = window.RANK && RANK.on(); document.querySelectorAll('#rCfg .cfgDev button,#rCfg .cfgDev select').forEach(e => e.disabled = !!on); cfgNote(on ? '오니 챌린지 중에는 확률 · 시험 · 연출 바로 보기를 쓸 수 없어요.' : ''); paintMult(); q('bForce').classList.toggle('on', S.force); q('rCfg').hidden = false; }
  /* 커스텀(통상 모드 1개 + 켜고 끄기, RUSH 켜고 끄기) — 확률은 그대로, 연출만 바뀜 */
  /* 커스텀 표기: 일본어(실기 이름) / 한국어(뜻을 풀어 씀). [일본어 이름, 한국어 이름, 일본어 설명, 한국어 설명] */
  const CUL = {
    mode: { normal: ['ノーマル', '노멀'], sakibare: ['先バレ', '선바레(입상 때 버튼 예고)'], sakiyomiChance: ['先読みチャンス', '선읽기 찬스'], sakiyomiNone: ['先読み無し', '선읽기 없음'] },
    N: { premium: ['プレミア', '프리미엄 업', 'プレミアム演出の出現率アップ', '프리미엄 연출(3000+RUSH 濃厚)이 더 자주 나옴'], merihari: ['メリハリ', '강약 조절', '金予告は大当り濃厚・赤系の信頼度アップ', '금색 예고는 당첨 확정 · 빨강 계열 신뢰도 업 · 선읽기 신뢰도 업'], ochiburu: ['落ちブル', '버튼 낙하 업', '落ちブル予告の出現率アップ', '버튼 낙하 예고(3000 濃厚)가 더 자주 나옴'] },
    R: { sakibare: ['先バレ', '선바레', '入賞時に先バレ予告発生で超激アツ', '당첨 직전 버튼이 빨강(당첨 확정) · 무지개(6000)'], btnSakibare: ['ボタン先バレ', '버튼 선바레', 'ボタンを押して先バレ予告発生で超激アツ', 'PUSH 를 누르면 선바레가 나올 수 있음'], kirisaki: ['切り裂き', '베어 가르기', 'ボタンを押して切り裂き発生で全演出スキップ＆6000BONUS濃厚', 'PUSH → 화면을 가르면 연출을 건너뛰고 6000'], ochiburu: ['落ちブル', '버튼 낙하', '落ちブル予告の出現率アップ (6000BONUS濃厚)', '버튼 낙하 예고(6000 濃厚)가 더 자주 나옴'], nashi: ['予告無し', '예고 없음', '基本的に大当り時は予告がない・予告発生で6000BONUS濃厚', '가짜 예고 없음 · 예고가 나오면 6000'], iwakan: ['違和感', '위화감 업', '違和感演出の出現率アップ', '램프 소등·화면 모노크롬/노이즈·미니 렘 떨림 같은 위화감이 더 자주 나옴(나오면 당첨)'] }
  };
  let cuJa = LS('oni2CuLang') !== 'ko';
  function paintLang() { const k = cuJa ? 0 : 1; q('cuLang').textContent = cuJa ? '日本語' : '한국어';
    [...q('cuMode').options].forEach(o => { const t = CUL.mode[o.value]; if (t) o.textContent = t[k]; });
    document.querySelectorAll('#cuN button').forEach(b => { const t = CUL.N[b.dataset.k]; if (t) { b.textContent = t[k]; b.title = t[2 + k]; } });
    document.querySelectorAll('#cuR button').forEach(b => { const t = CUL.R[b.dataset.k]; if (t) { b.textContent = t[k]; b.title = t[2 + k]; } }); }
  q('cuLang').onclick = () => { q('cuLang').blur(); cuJa = !cuJa; LS('oni2CuLang', cuJa ? 'ja' : 'ko'); paintLang(); };
  paintLang();
  function paintCust() { const C = ENG.CU; q('cuMode').value = C.nMode; document.querySelectorAll('#cuN button').forEach(b => b.classList.toggle('on', !!C[b.dataset.k])); document.querySelectorAll('#cuR button').forEach(b => b.classList.toggle('on', !!C.r[b.dataset.k])); }
  q('cuMode').onchange = () => { ENG.setCust({ nMode: q('cuMode').value }); paintCust(); };
  document.querySelectorAll('#cuN button').forEach(b => b.onclick = () => { b.blur(); ENG.setCust({ [b.dataset.k]: !ENG.CU[b.dataset.k] }); paintCust(); });
  document.querySelectorAll('#cuR button').forEach(b => b.onclick = () => { b.blur(); ENG.setCust({ r: { [b.dataset.k]: !ENG.CU.r[b.dataset.k] } }); paintCust(); });
  paintCust();
  q('wCfg').onclick = () => { q('wCfg').blur(); openCfg(); }; q('cfgX').onclick = q('cfgOk').onclick = () => { q('rCfg').hidden = true; };
  q('bRec').onclick = () => { q('bRec').blur(); recToggle(); };
  /* 녹화: 브라우저의 화면 공유로 이 탭을 화면+소리째 webm 으로 저장 */
  let rec = null;
  async function recToggle() {
    if (rec) { rec.stop(); return; }
    try { const st = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true, preferCurrentTab: true }), ch = []; rec = new MediaRecorder(st, { mimeType: 'video/webm' });
      rec.ondataavailable = e => e.data.size && ch.push(e.data); rec.onstop = () => { st.getTracks().forEach(t => t.stop()); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(ch, { type: 'video/webm' })); a.download = 'oni2_' + Date.now() + '.webm'; a.click(); rec = null; q('bRec').classList.remove('on'); q('bRec').textContent = '⏺ 녹화'; };
      st.getVideoTracks()[0].onended = () => rec && rec.stop(); rec.start(); q('bRec').classList.add('on'); q('bRec').textContent = '⏹ 녹화 중'; } catch (e) { rec = null; }
  }

  /* ── 휴대폰 아래 막대 ── */
  if (mob) B.classList.add('mHide');
  const tap = (id, f) => q(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); f(); });
  tap('mPlay', () => { B.classList.toggle('mHide'); q('mPlay').classList.toggle('on', !B.classList.contains('mHide')); redraw(); });
  tap('mAuto', () => q('wAuto').click()); tap('mSkip', () => { if (started) ENG.pressSkip(); }); tap('m5Skip', () => { if (started) ENG.seek5(); }); tap('mReal', () => q('wReal').click());

  /* ── 다크 모드의 기기 둘레 빛: 당첨·RUSH 중엔 더 밝게 ── */
  setInterval(() => { const st = S.state, a = /win|bonus|rush|select/.test(st) ? .42 : st === 'reach' ? .3 : .2, h = st === 'rush' || st === 'rushwin' ? 330 : 24; H_.style.setProperty('--gla', a); H_.style.setProperty('--glh', h); }, 300);
  const acKick = () => { if (ENG.acWake) ENG.acWake(); };      /* 기기 그림(iframe) 안의 터치도 소리 장치를 깨움 */

  /* ── 시작: 자료를 불러오면 바로 대기 화면 ── */
  const so = q('start');
  ENG.load().then(() => { if (started) return; started = true; so.remove(); ENG.setMuted(ENG.muted); ENG.begin(); if (window.RANK) RANK.started(); })      /* 사용자 요청: '누르면 시작' 화면 없이 바로 대기 화면(대기 영상은 원래 소리 없음, 첫 조작 뒤부터 소리) */
    .catch(e => { console.error(e); so.classList.add('err'); so.innerHTML = '불러오지 못했어요<small>' + String(e && e.message || e).replace(/</g, '&lt;') + '</small>'; });

  /* ── 새 판 확인: 5분마다 version.txt, 대기 상태로 20초 지나면 새로고침 ── */
  { let nv = null, idle0 = 0; const chk = () => fetch('version.txt?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => { t = (t || '').trim(); if (/^oni2-\d{12}$/.test(t) && t !== window.BUILD) nv = t;      /* 공용 Wi-Fi 로그인 화면 같은 엉뚱한 응답으로 새로고침을 되풀이하지 않게 */ }).catch(() => { });
    setTimeout(chk, 30000); setInterval(chk, 300000);
    let lrot = -1; setInterval(() => { if (!nv) return; const idle = !started || (S.state === 'normal' && !S.busy && !S.auto && S.rot === lrot && document.querySelectorAll('.rbox:not([hidden])').length === 0 && q('helpBox').hidden); lrot = S.rot; if (!idle) { idle0 = 0; return; } if (!idle0) idle0 = Date.now(); else if (Date.now() - idle0 > 20000) { try { ENG.save(); } catch (e) { } location.reload(); } }, 1000); }      /* 회전 수가 그대로일 때만 · 새로고침 전에 기록 저장 */

  return { draw, gDraw, redraw, setAuto, get started() { return started; }, LS, mob, inC };
})();

/* ── 영상 미리 받기: 서비스 워커(sw.js)가 받아 둔 영상을 저장소에서 꺼내 줌. 휴대폰은 처음에 안내, PC 는 PLAY 창의 버튼 ── */
(async () => {
  const q = id => document.getElementById(id), CN = 'oni2-v1';
  if (!/^https?:$/.test(location.protocol) || !('serviceWorker' in navigator) || !window.caches) return;
  const box = q('dl'), bar = q('dlBar').firstChild, txt = q('dlTxt'), mb = n => (n / 1048576).toFixed(0);
  const ready = (async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(r => { navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }); setTimeout(r, 3000); }); })().catch(e => { console.warn('sw', e); });
  let rep = null; for (let k = 0; k < 40 && !rep; k++) { await new Promise(r => setTimeout(r, 500)); try { if (ENG.EXP.length) rep = ENG.EXP; } catch (e) { } }
  if (!rep) return;
  /* MSE(이어 붙이기 재생)를 쓰면 그 영상 묶음(videos_mse265 의 .mp4 + .m3u8)을, 아니면 videos 를 받음. 주소는 영상 저장소(VBASE, 배포판은 R2) 기준 */
  const MSEON = !!(ENG.MX && ENG.MX.on), names = [...new Set(rep.map(e => e.file.split('/').pop().replace(/\.mp4$/, '')))];
  if (!MSEON) return;      /* MSE265 만 지원: 못 쓰는 브라우저는 미리 받기도 없음(안내는 엔진이 띄움) */
  const files = names.map(n => 'videos_mse265/' + n + '.mp4');      /* 위치표(_index.json)는 저장하지 않음: 재생기가 매번 새로 받음 */
  /* 지금 영상의 크기(위치표의 마지막 조각 끝) — 같은 이름으로 다시 인코딩된 영상은 크기가 달라 지우고 새로 받음 */
  let SZ = {}; try { const B = await fetch(new URL((window.VBASE || '') + 'videos_mse265/_index.json', location.href).href, { cache: 'no-store' }).then(r => r.ok ? r.json() : {}); for (const k in B) { const g = B[k][2], e = g[g.length - 1]; SZ['videos_mse265/' + k + '.mp4'] = e[3] + e[2]; } } catch (e) { }
  const abs = f => new URL((window.VBASE || '') + (f.startsWith('videos/') ? window.VDIR + f.slice(7) : f), location.href).href;
  const SK = 'oni2Seen2', mobile = UI.mob; let seen = !!UI.LS(SK);      /* 2: 이어 붙이기 영상(MSE)으로 바뀜 → 다시 안내 */
  const missCount = async () => { const c = await caches.open(CN); let n = 0; for (const f of files) if (!(await c.match(abs(f)))) n++; return n; };
  let pcBtn = null;
  try { await ready; } catch (e) { }
  /* 받아 둔 영상 정리(999 와 같음): 지금 목록에 없는 예전 영상(일반 영상 · 바뀐 영상)은 저장소에서 지움 */
  try { const c = await caches.open(CN), keep = new Map(files.map(f => [abs(f), SZ[f]])), ks = await c.keys(); let n = 0; for (const r of ks) { const u = r.url.split('?')[0]; let bad = !keep.has(u); if (!bad && keep.get(u)) { const h = await c.match(r); bad = !h || +h.headers.get('X-Size') !== keep.get(u); } if (bad) { await c.delete(r); n++; } } if (n) { try { navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage('refresh'); } catch (e) { } } } catch (e) { }
  const miss = await missCount().catch(() => 0);
  if (!miss) return;
  if (!mobile) { pcBtn = document.createElement('button'); pcBtn.className = 'wide'; pcBtn.id = 'wDl'; pcBtn.textContent = '⬇ 영상 미리 받기 (' + miss + '개)'; pcBtn.title = '영상을 전부 받아 두면 끊김 없이 재생돼요'; q('wReal').after(pcBtn);
    pcBtn.onclick = () => { pcBtn.blur(); if (ENG.busy && UI.started) return; q('dlSkip').textContent = '취소'; box.classList.add('on'); run(); }; return; }
  if (seen) { box.classList.add('on'); run(); return; }      /* 휴대폰: 한 번 안내를 본 뒤로는 열 때마다 아직 안 받은 영상을 이어서 받음(999 와 같음, 받지 않고 시작도 가능) */
  /* 휴대폰 첫 방문: 안내 → 내려받기(용량 표시) / 바로 시작 */
  q('dlMsg').innerHTML = '영상을 기기에 받아 두면 끊김 없이 재생돼요.<br>(Wi-Fi 권장 · 영상 ' + files.length + '개)'; q('dlNow').style.display = ''; q('dlBar').style.display = 'none'; txt.style.display = 'none';
  q('dlSkip').onclick = () => { UI.LS(SK, 1); box.classList.remove('on'); }; q('dlNow').onclick = () => { UI.LS(SK, 1); q('dlNow').style.display = 'none'; q('dlBar').style.display = ''; txt.style.display = ''; run(); };
  box.classList.add('on');
  (async () => { try { const c = await caches.open(CN); let t = 0; await Promise.all(files.map(async f => { if (await c.match(abs(f))) return; try { const r = await fetch(abs(f), { method: 'HEAD', cache: 'no-store' }); if (r.ok) t += +r.headers.get('content-length') || 0; } catch (e) { } })); if (t) q('dlNow').textContent = '⬇ 내려받기 (' + mb(t) + ' MB)'; } catch (e) { } })();
  async function run() {
    let stop = false; const done = () => { box.classList.remove('on'); try { navigator.serviceWorker && navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage('refresh'); } catch (e) { } };      /* 서비스 워커가 미리 받은 영상 목록을 새로 읽게 함 */ q('dlSkip').style.display = ''; q('dlGo').style.display = 'none'; bar.style.width = '0%'; txt.textContent = '준비 중…';
    q('dlMsg').innerHTML = '게임 영상을 기기에 내려받는 중이에요.<br>한 번 받아 두면 다음부터는 바로 시작돼요.'; q('dlGo').onclick = done;
    try {
      await ready; try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
      const cache = await caches.open(CN), need = []; let total = 0, got = 0, fail = 0;
      await Promise.all(files.map(async f => { if (await cache.match(abs(f))) return; try { const r = await fetch(abs(f), { method: 'HEAD', cache: 'no-store' }); if (!r.ok) return; const n = +r.headers.get('content-length') || 0; total += n; need.push([f, n]); } catch (e) { } }));
      if (!need.length) { if (pcBtn) pcBtn.remove(); done(); return; }
      const paint = () => { bar.style.width = (total ? Math.min(100, got / total * 100) : 0) + '%'; txt.textContent = mb(got) + ' / ' + mb(total) + ' MB'; }; paint();
      const acs = new Set(); q('dlSkip').onclick = () => { stop = true; acs.forEach(a => a.abort()); done(); };
      const one = async ([f]) => { for (let k = 0; k < 3 && !stop; k++) { let mine = 0; const ac = new AbortController(); acs.add(ac);
        try { const r = await fetch(abs(f), { cache: 'no-store', signal: ac.signal }); if (!r.ok || !r.body) throw 0; const exp = SZ[f] || +r.headers.get('content-length') || 0, [s1, s2] = r.body.tee(), put = cache.put(abs(f), new Response(s1, { headers: { 'Content-Type': 'video/mp4', 'X-Size': String(exp) } })), rd = s2.getReader();
          for (; ;) { const { done: d, value } = await rd.read(); if (d) break; mine += value.length; got += value.length; paint(); }
          await put; if (exp && mine !== exp) throw 0;      /* 2026-12-05 고침: 받은 크기가 기대 크기와 다르면(끊김 등) 저장하지 않음 → 지우고 다시 받음. 같을 때만 남기므로 X-Size = 실제 크기 */
          if (!exp) { const h = await cache.match(abs(f)), bl = h && await h.blob(); if (!bl || bl.size !== mine) throw 0; await cache.put(abs(f), new Response(bl, { headers: { 'Content-Type': 'video/mp4', 'X-Size': String(bl.size) } })); }      /* 크기를 미리 모를 때: 받은 그대로의 크기를 적어 다시 저장 */
          acs.delete(ac); return; } catch (e) { acs.delete(ac); got -= mine; paint(); try { await cache.delete(abs(f)); } catch (_) { } if (!stop) await new Promise(r => setTimeout(r, 800)); } }
        if (!stop) fail++; };
      need.sort((a, b) => a[1] - b[1]); let i = 0; await Promise.all([0, 1].map(async () => { while (i < need.length && !stop) await one(need[i++]); }));
      if (stop) return;
      q('dlMsg').innerHTML = fail ? '받지 못한 파일이 ' + fail + '개 있어요. 그 영상은 재생할 때 내려받아요.' : '모두 받았어요.'; if (!fail && pcBtn) pcBtn.remove();
      q('dlGo').style.display = ''; q('dlSkip').style.display = 'none';
    } catch (e) { q('dlMsg').innerHTML = '미리 받기를 쓸 수 없어서 바로 시작해요.'; setTimeout(done, 1200); }
  }
})();
