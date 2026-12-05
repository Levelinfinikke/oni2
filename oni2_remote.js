/* Oni2 리모컨(2026-12-06 사용자: 기기 그림의 OK 버튼·계기판이 너무 작음 → 따로 크게)
   휴대폰: 하단 바 '오니 챌린지' 오른쪽 OK 아이콘 → 아래에서 리모컨이 밀려 올라옴 · PC: '커스텀' 오른쪽 OK 아이콘 → PLAY 창 옆으로 밀려 나옴
   리모컨 그림 = icons/remote.webp(사용자가 준 실기 리모컨). 버튼: 가운데 = OK(기기 OK 와 같음: 누르기·꾹 누르기 → 떼면 렘 램프) · ◀▶ = RUSH 모드 고르기 넘기기 ·
   ▲▼ = AUTO 배속 올리기/내리기 · 왼쪽 ☀ +/− = 기기 밝기(가운데 ☀ = 원래대로) · 오른쪽 ♪ +/− = 소리 크기(가운데 ♪ = 소리 끄기/켜기)
   계기판 = 정면으로 새로 그린 計数 패널(사진은 비스듬해서 사용자 결정): 빨간 7세그 = 보유 구슬, 왼쪽 흰 버튼 = TAKE(오니 챌린지 익절 창) */
(() => {
  const q = id => document.getElementById(id);
  const css = document.createElement('style');
  css.textContent =
    '#okPanel{position:fixed;z-index:140;box-sizing:border-box;user-select:none;-webkit-user-select:none;touch-action:none;transition:transform .32s cubic-bezier(.32,.72,0,1),opacity .25s;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 12px 12px;border-radius:16px;background:rgba(10,6,14,.86);box-shadow:0 10px 34px rgba(0,0,0,.55),0 0 0 1px rgba(150,110,255,.25) inset}' +
    '#okPanel.mob{left:50%;bottom:calc(44px + env(safe-area-inset-bottom));width:min(96vw,440px);transform:translate(-50%,calc(100% + 60px));opacity:0}#okPanel.mob.on{transform:translate(-50%,0);opacity:1}' +
    '#okPanel.pc{top:70px;width:330px;transform:translateX(-24px);opacity:0;pointer-events:none}#okPanel.pc.on{transform:none;opacity:1;pointer-events:auto}' +
    '#okPanel .hd{align-self:stretch;display:flex;align-items:center;gap:8px;color:#cdb8ff;font:700 12px system-ui,sans-serif;letter-spacing:.06em}#okPanel .hd span{flex:1}#okPanel .hd button{background:none;border:0;color:#cdb8ff;font:700 16px system-ui;cursor:pointer;padding:0 4px}' +
    '#okRem{position:relative;width:100%;aspect-ratio:565/353;background:url(icons/remote.webp) center/contain no-repeat;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#okRem i{position:absolute;pointer-events:none;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.55),rgba(190,150,255,.0) 70%);opacity:0;transition:opacity .18s}#okRem i.on{opacity:1;transition:none}' +
    '#okLv{min-height:1.2em;color:#e9dcff;font:600 12px system-ui,sans-serif;text-align:center}' +
    '#okCnt{width:100%;display:block}#okCnt .tk{cursor:pointer}#okCnt .tk:active circle.b{filter:brightness(.8)}' +
    '#machDim{position:absolute;inset:0;z-index:6;pointer-events:none;background:#000;opacity:0;transition:opacity .2s}' +
    '#wOkRow{display:flex;gap:6px}#wOkRow>#wCfg{flex:1;min-width:0}#wOk{flex:none;width:44px;display:flex;align-items:center;justify-content:center;padding:0}#wOk svg,#mOk svg{width:20px;height:20px;display:block}#wOk.on,#mOk.on{color:#fff;background:var(--orT2,rgba(255,140,60,.42))!important}';
  document.head.appendChild(css);
  /* OK 아이콘(리모컨 모양: 둘레 고리 + 가운데 흰 원) */
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.6" fill="currentColor"/><path d="M12 3.6l1.6 1.9h-3.2zM12 20.4l1.6-1.9h-3.2zM3.6 12l1.9-1.6v3.2zM20.4 12l-1.9-1.6v3.2z" fill="currentColor"/></svg>';
  const P = document.createElement('div'); P.id = 'okPanel';
  P.innerHTML = '<div class="hd"><span>리모컨 · 계기판</span><button id="okX" title="닫기">✕</button></div><svg id="okCnt" viewBox="0 0 620 150" aria-label="계기판"></svg>' +
    '<div id="okRem" title="리모컨"><i id="okFx"></i></div><div id="okLv"></div>';      /* 계기판이 위(사용자 2026-12-06) */
  /* 계기판(정면): 검은 나비넥타이 모양 판 + 보랏빛 테두리 선 + 왼쪽 흰 버튼(TAKE) + 빨간 7세그 숫자 + 計数 문구 */
  const CNT = '<defs><linearGradient id="cB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1424"/><stop offset="1" stop-color="#07050b"/></linearGradient>' +
    '<radialGradient id="cW" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e3dcf3"/><stop offset="1" stop-color="#9c93b6"/></radialGradient>' +
    '<filter id="cG" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>' +
    '<path d="M74 2 C120 2 140 4 170 6 L300 30 C360 18 420 6 470 3 L604 3 Q616 3 617 14 L618 70 Q618 84 606 100 L572 140 Q566 147 556 147 L470 147 C420 140 360 128 300 116 L170 142 C140 146 120 148 74 148 A73 73 0 0 1 74 2 Z" fill="url(#cB)" stroke="#2a1f3c" stroke-width="2"/>' +
    '<path d="M172 14 L300 40 C365 27 430 14 600 12 M560 138 L470 138 C420 132 360 120 300 107 L172 132" fill="none" stroke="#7a52e0" stroke-width="2.2" opacity=".75"/>' +
    '<path d="M560 20 L545 56 L565 80 L548 112" fill="none" stroke="#8a64f0" stroke-width="2" opacity=".65"/>' +
    '<rect x="214" y="44" width="330" height="44" rx="6" fill="#0a0306" stroke="#3a2030" stroke-width="1.5"/>' +
    '<g id="cDig"></g>' +
    '<text x="190" y="128" fill="#e0263e" font-size="22" font-weight="900" font-family="system-ui,sans-serif">計数</text>' +
    '<text x="548" y="110" text-anchor="end" fill="#f1ecff" font-size="15" font-weight="700" font-family="system-ui,sans-serif">クレジットを貸出ユニットへ転送</text>' +
    '<text x="548" y="130" text-anchor="end" fill="#d9d0f2" font-size="13" font-weight="600" font-family="system-ui,sans-serif">長押しで高速転送</text>' +
    '<g class="tk" id="cTk"><circle cx="74" cy="75" r="62" fill="#0d0a13" stroke="#3b3150" stroke-width="3"/><circle class="b" cx="74" cy="75" r="46" fill="url(#cW)" stroke="#c9c1de" stroke-width="2"/><text x="74" y="142" text-anchor="middle" fill="#bfb3e0" font-size="11" font-weight="700" font-family="system-ui,sans-serif" opacity=".0">TAKE</text></g>';
  /* 7세그 숫자(비스듬한 각진 획 — 기기 그림 seg7 과 같은 모양) */
  const SEG = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g' };
  function seg7(str, x, y, h) { const w = h * .52, t = h * .13, sk = h * .1, gp = t * .25, adv = w + h * .22; let out = '', off = '';
    const P2 = (px, py) => (x + px + sk * (1 - py / h)).toFixed(1) + ',' + (y + py).toFixed(1);
    const bar = (x0, y0, x1, y1, hz) => hz ? [P2(x0 + gp, y0), P2(x0 + gp + t / 2, y0 - t / 2), P2(x1 - gp - t / 2, y1 - t / 2), P2(x1 - gp, y1), P2(x1 - gp - t / 2, y1 + t / 2), P2(x0 + gp + t / 2, y0 + t / 2)].join(' ')
      : [P2(x0, y0 + gp), P2(x0 + t / 2, y0 + gp + t / 2), P2(x1 + t / 2, y1 - gp - t / 2), P2(x1, y1 - gp), P2(x1 - t / 2, y1 - gp - t / 2), P2(x0 - t / 2, y0 + gp + t / 2)].join(' ');
    const S = { a: [0, 0, w, 0, 1], g: [0, h / 2, w, h / 2, 1], d: [0, h, w, h, 1], f: [0, 0, 0, h / 2, 0], b: [w, 0, w, h / 2, 0], e: [0, h / 2, 0, h, 0], c: [w, h / 2, w, h, 0] };
    for (const ch of str) { const on = SEG[ch] || ''; for (const k in S) { const pts = bar(...S[k]); if (on.includes(k)) out += '<polygon points="' + pts + '"/>'; else off += '<polygon points="' + pts + '"/>'; } x += adv; }
    return { out, off }; }
  let lastN = null;
  function paintDigits() { const g = q('cDig'); if (!g) return; let n = 0; try { n = Math.round(window.Sim ? Sim.balls : 0); } catch (e) { } if (n === lastN) return; lastN = n;
    const t = n < 0 ? '-' + String(Math.min(99999, -n)).padStart(5, '0') : String(Math.min(999999, n)).padStart(6, '0'), h = 30, wd = t.length * (h * .52 + h * .22) - h * .22, r = seg7(t, 379 - wd / 2, 51, h);
    g.innerHTML = '<g fill="rgba(255,40,50,.09)">' + r.off + '</g><g fill="#ff3a2a" filter="url(#cG)" opacity=".85">' + r.out + '</g><g fill="#ff5240">' + r.out + '</g>'; }
  /* 리모컨 버튼 자리(그림 565x353 기준 비율): 가운데 원 · 둘레 고리(4방향) · 왼쪽/오른쪽 +/가운데/− */
  const W = 565, H = 353, CX = 282 / W, CY = 172 / H;
  function hit(x, y) {      /* x,y = 0~1 */
    const dx = (x - CX) * W, dy = (y - CY) * H, r = Math.hypot(dx, dy);
    if (r < 64) return 'ok';
    if (r < 152) { const a = Math.atan2(dy, dx) * 180 / Math.PI; return a > -135 && a <= -45 ? 'up' : a > -45 && a <= 45 ? 'right' : a > 45 && a <= 135 ? 'down' : 'left'; }
    const px = x * W, py = y * H; if (py < 60 || py > 285) return null;
    const row = py < 148 ? 'p' : py < 197 ? 'c' : 'm';
    if (px < 160) return 'L' + row; if (px > 405) return 'R' + row; return null; }
  const FXPOS = { ok: [282, 172, 130], up: [282, 78, 90], down: [282, 268, 90], left: [178, 172, 90], right: [388, 172, 90], Lp: [85, 108, 80], Lc: [80, 172, 60], Lm: [85, 236, 80], Rp: [478, 108, 80], Rc: [485, 172, 60], Rm: [478, 236, 80] };
  function flash(k, on) { const f = q('okFx'), p = FXPOS[k]; if (!f || !p) return; f.style.left = (p[0] - p[2] / 2) / W * 100 + '%'; f.style.top = (p[1] - p[2] / 2) / H * 100 + '%'; f.style.width = p[2] / W * 100 + '%'; f.style.height = p[2] / H * 100 + '%'; f.classList.toggle('on', on); }
  let lvT = 0; const lv = t => { const e = q('okLv'); if (!e) return; e.textContent = t; clearTimeout(lvT); lvT = setTimeout(() => { e.textContent = ''; }, 1600); };
  /* 기기 밝기: 기기 위에 검은 막(가벼움 — 필터는 휴대폰에서 매 프레임 다시 계산됨) */
  const BR = [.4, .5, .6, .7, .8, .9, 1]; let bi = BR.indexOf(+(localStorage.getItem('oni2Br') || 1)); if (bi < 0) bi = BR.length - 1;
  function applyBr() { let d = q('machDim'); const m = q('machine'); if (!d && m) { d = document.createElement('div'); d.id = 'machDim'; m.appendChild(d); } if (d) d.style.opacity = (1 - BR[bi]).toFixed(2); try { localStorage.setItem('oni2Br', BR[bi]); } catch (e) { } }
  const machWin = () => { try { return q('mach').contentWindow; } catch (e) { return null; } };
  const E = () => (typeof ENG !== 'undefined' && ENG) || null, U = () => (typeof UI !== 'undefined' && UI) || null;
  function act(k) {
    const eng = E(), ui = U(); if (!eng) return;
    if (k === 'left' || k === 'right') { if (!eng.selKey(k === 'left' ? 'ArrowLeft' : 'ArrowRight')) lv('◀ ▶ 는 RUSH 모드를 고를 때 써요'); }
    else if (k === 'up' || k === 'down') { if (eng.sel) { eng.selKey(k === 'up' ? 'ArrowRight' : 'ArrowLeft'); return; } if (!ui || !ui.setAuto) return; const i = ui.autoIdx, n = k === 'up' ? Math.min(3, i + 1) : Math.max(-1, i - 1); if (n !== i) ui.setAuto(n); lv(n < 0 ? 'AUTO 끔' : 'AUTO x' + [1, 5, 10, 50][n]); }
    else if (k === 'Lp' || k === 'Lm') { bi = Math.max(0, Math.min(BR.length - 1, bi + (k === 'Lp' ? 1 : -1))); applyBr(); lv('밝기 ' + Math.round(BR[bi] * 100) + '%'); }
    else if (k === 'Lc') { bi = BR.length - 1; applyBr(); lv('밝기 100%'); }
    else if (k === 'Rp' || k === 'Rm') { if (!ui || !ui.setV) return; const c = eng.muted ? 0 : eng.VOL; ui.setV(Math.round((c + (k === 'Rp' ? .1 : -.1)) * 10) / 10); lv('소리 ' + Math.round((eng.muted ? 0 : eng.VOL) * 100)); }
    else if (k === 'Rc') { eng.setMuted(!eng.muted); try { if (ui && ui.setV) ui.setV(eng.muted ? 0 : (eng.VOL || .5)); } catch (e) { } lv(eng.muted ? '소리 끔' : '소리 켬'); }
  }
  /* 누르기: OK 는 누르는 동안 꾹(기기 OK 와 같음), 나머지는 누르는 순간 한 번 · ±·▲▼ 는 꾹 누르면 반복 */
  let downK = null, rep = 0, rep2 = 0;
  function onDown(e) { const r = q('okRem').getBoundingClientRect(), k = hit((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (!k) return; e.preventDefault(); downK = k; flash(k, true); try { q('okRem').setPointerCapture(e.pointerId); } catch (_) { }
    try { if (E() && E().acWake) E().acWake(); } catch (_) { } try { if (navigator.vibrate && !document.body.classList.contains('novib')) navigator.vibrate(12); } catch (_) { }
    if (k === 'ok') { const w = machWin(); if (w && w.okBtn) w.okBtn(true); else try { Sim.onMachine('ok'); } catch (_) { } return; }
    act(k); if (/^(L|R)[pm]$|^(up|down)$/.test(k)) { clearTimeout(rep); rep = setTimeout(() => { rep2 = setInterval(() => act(k), 180); }, 450); } }
  function onUp() { if (!downK) return; const k = downK; downK = null; flash(k, false); clearTimeout(rep); clearInterval(rep2); if (k === 'ok') { const w = machWin(); if (w && w.okBtn) w.okBtn(false); } }
  /* 열기·닫기 */
  let mob = false;
  function place() { mob = matchMedia('(max-width:760px),(pointer:coarse)').matches; P.classList.toggle('mob', mob); P.classList.toggle('pc', !mob); if (!mob) { const c = q('wcol'), r = c ? c.getBoundingClientRect() : null; P.style.left = ((r ? r.right : 280) + 10) + 'px'; } else P.style.left = ''; }
  let tk = 0;
  function setOpen(on) { place(); P.classList.toggle('on', on); for (const b of [q('wOk'), q('mOk')]) if (b) b.classList.toggle('on', on); clearInterval(tk); if (on) { lastN = null; paintDigits(); tk = setInterval(paintDigits, 200); } else onUp(); try { localStorage.setItem('oni2Remote', on ? 1 : 0); } catch (e) { } }
  const toggle = () => setOpen(!P.classList.contains('on'));
  function mount() {
    document.body.appendChild(P); q('okCnt').innerHTML = CNT; applyBr();
    const R = q('okRem'); R.addEventListener('pointerdown', onDown); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) R.addEventListener(ev, onUp); R.addEventListener('contextmenu', e => e.preventDefault());
    q('okX').onclick = () => setOpen(false);
    q('cTk').addEventListener('pointerdown', e => { e.preventDefault(); try { Sim.onMachine('take'); } catch (_) { } const w = machWin(); try { if (window.RANK && !RANK.on()) lv('TAKE(익절)는 오니 챌린지 중에 써요'); } catch (_) { } });
    /* PC: '커스텀' 오른쪽 */
    const cfg = q('wCfg'); if (cfg && !q('wOk')) { const row = document.createElement('div'); row.id = 'wOkRow'; cfg.parentNode.insertBefore(row, cfg); row.appendChild(cfg); const b = document.createElement('button'); b.id = 'wOk'; b.type = 'button'; b.title = '리모컨 · 계기판 (OK 버튼 크게)'; b.innerHTML = ICON; b.onclick = () => { b.blur(); toggle(); }; row.appendChild(b); }
    /* 휴대폰: '오니 챌린지' 오른쪽 */
    const mr = q('mReal'); if (mr && !q('mOk')) { const b = document.createElement('button'); b.id = 'mOk'; b.type = 'button'; b.title = '리모컨 · 계기판'; b.innerHTML = ICON; mr.after(b); b.onclick = () => { b.blur(); toggle(); }; }
    addEventListener('resize', () => { if (P.classList.contains('on')) place(); });
    place();
  }
  window.oni2Remote = setOpen;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
