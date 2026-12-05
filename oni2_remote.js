/* Oni2 리모컨(2026-12-06 사용자: 기기 그림의 OK 버튼·계기판이 너무 작음 → 따로 크게)
   휴대폰: 하단 바 '오니 챌린지' 오른쪽 OK 아이콘 → 아래에서 리모컨이 밀려 올라옴 · PC: '커스텀' 오른쪽 OK 아이콘 → PLAY 창 옆으로 밀려 나옴
   리모컨 그림 = icons/remote.webp(사용자가 준 실기 리모컨). 버튼: 가운데 = OK(기기 OK 와 같음: 누르기·꾹 누르기 → 떼면 렘 램프) · ◀▶ = RUSH 모드 고르기 넘기기 ·
   ▲▼ = AUTO 배속 올리기/내리기 · 왼쪽 ☀ +/− = 기기 밝기(가운데 ☀ = 원래대로) · 오른쪽 ♪ +/− = 소리 크기(가운데 ♪ = 소리 끄기/켜기)
   계기판 = 정면으로 새로 그린 計数 패널(사진은 비스듬해서 사용자 결정): 빨간 7세그 = 보유 구슬, 왼쪽 흰 버튼 = TAKE(오니 챌린지 익절 창) */
(() => {
  const q = id => document.getElementById(id);
  const css = document.createElement('style');
  css.textContent =
    '#okPanel{position:fixed;z-index:140;box-sizing:border-box;width:172px;user-select:none;-webkit-user-select:none;touch-action:none;display:none;flex-direction:column;gap:3px;padding:3px 5px 5px;border-radius:12px;background:rgba(8,5,12,.5);box-shadow:0 4px 18px rgba(0,0,0,.45),0 0 0 1px rgba(150,110,255,.22) inset;opacity:.9}' +
    '#okPanel.on{display:flex}#okPanel.pc{width:230px}#okPanel.drag{opacity:1}' +
    '#okPanel .hd{display:flex;align-items:center;gap:4px;height:15px;color:#cdb8ff;font:700 9.5px system-ui,sans-serif;letter-spacing:.04em;cursor:grab;opacity:.8}#okPanel .hd span{flex:1}#okPanel .hd button{background:none;border:0;color:#cdb8ff;font:700 12px system-ui;cursor:pointer;padding:0 2px;line-height:1}' +
    '#okRem{position:relative;width:100%;aspect-ratio:565/353;background:url(icons/remote.webp) center/contain no-repeat;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#okRem i{position:absolute;pointer-events:none;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.55),rgba(190,150,255,.0) 70%);opacity:0;transition:opacity .18s}#okRem i.on{opacity:1;transition:none}' +
    '#okLv{position:absolute;left:0;right:0;bottom:3px;pointer-events:none;color:#fff;font:700 10px system-ui,sans-serif;text-align:center;text-shadow:0 0 4px #000,0 0 2px #000}' +
    '#okCnt{width:100%;display:block}#okCnt .tk{cursor:pointer}#okCnt .tk:active circle.b{filter:brightness(.8)}' +
    '#machDim{position:absolute;inset:0;z-index:6;pointer-events:none;background:#000;opacity:0;transition:opacity .2s}' +
    '#wOkRow{display:flex;gap:6px}#wOkRow>#wCfg{flex:1;min-width:0}#wOk{flex:none;width:44px;display:flex;align-items:center;justify-content:center;padding:0}#wOk svg,#mOk svg{width:20px;height:20px;display:block}#wOk.on,#mOk.on{color:#fff;background:var(--orT2,rgba(255,140,60,.42))!important}';
  document.head.appendChild(css);
  /* OK 아이콘(리모컨 모양: 둘레 고리 + 가운데 흰 원) */
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.6" fill="currentColor"/><path d="M12 3.6l1.6 1.9h-3.2zM12 20.4l1.6-1.9h-3.2zM3.6 12l1.9-1.6v3.2zM20.4 12l-1.9-1.6v3.2z" fill="currentColor"/></svg>';
  const P = document.createElement('div'); P.id = 'okPanel';
  P.innerHTML = '<div class="hd" id="okHd" title="끌어서 옮기기"><span>⠿ 리모컨</span><button id="okX" title="닫기">✕</button></div><svg id="okCnt" viewBox="0 0 400 120" aria-label="계기판"></svg>' +
    '<div id="okRem" title="리모컨"><i id="okFx"></i><div id="okLv"></div></div>';      /* 계기판이 위(사용자 2026-12-06) */
  /* 계기판(정면): 검은 나비넥타이 모양 판 + 보랏빛 테두리 선 + 왼쪽 흰 버튼(TAKE) + 빨간 7세그 숫자 + 計数 문구 */
  /* 계기판(정면, 사용자 2026-12-06: 곡선 대신 둥근 직사각형 · 숫자 크게): 검은 판 + 보랏빛 선 + 왼쪽 흰 버튼(TAKE) + 큰 빨간 7세그 숫자 + 計数 문구 */
  const CNT = '<defs><linearGradient id="cB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1528"/><stop offset="1" stop-color="#07050b"/></linearGradient>' +
    '<radialGradient id="cW" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e3dcf3"/><stop offset="1" stop-color="#9c93b6"/></radialGradient>' +
    '<filter id="cG" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>' +
    '<rect x="2" y="2" width="396" height="116" rx="22" fill="url(#cB)" stroke="#3a2a58" stroke-width="3"/><rect x="9" y="9" width="382" height="102" rx="16" fill="none" stroke="#7a52e0" stroke-width="1.6" opacity=".55"/>' +
    '<rect x="106" y="14" width="282" height="68" rx="9" fill="#0a0306" stroke="#3a2030" stroke-width="1.5"/><g id="cDig"></g>' +
    '<text x="110" y="104" fill="#e0263e" font-size="17" font-weight="900" font-family="system-ui,sans-serif">計数</text>' +
    '<text x="386" y="103" text-anchor="end" fill="#e9e2fb" font-size="11.5" font-weight="700" font-family="system-ui,sans-serif">クレジットを貸出ユニットへ転送</text>' +
    '<g class="tk" id="cTk"><circle cx="56" cy="60" r="43" fill="#0d0a13" stroke="#3b3150" stroke-width="3"/><circle class="b" cx="56" cy="60" r="32" fill="url(#cW)" stroke="#c9c1de" stroke-width="2"/></g>';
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
    const t = n < 0 ? '-' + String(Math.min(99999, -n)).padStart(5, '0') : String(Math.min(999999, n)).padStart(6, '0'), h = 50, wd = t.length * (h * .52 + h * .22) - h * .22, r = seg7(t, 245 - wd / 2, 23, h);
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
  const posKey = () => 'oni2RemPos' + (mob ? 'M' : 'P');
  function clampTo(x, y) { const r = P.getBoundingClientRect(), w = r.width || 172, h = r.height || 200; x = Math.max(2, Math.min(innerWidth - w - 2, x)); y = Math.max(2, Math.min(innerHeight - h - 2, y)); P.style.left = x + 'px'; P.style.top = y + 'px'; return [x, y]; }
  function place() { mob = matchMedia('(max-width:760px),(pointer:coarse)').matches; P.classList.toggle('mob', mob); P.classList.toggle('pc', !mob); P.style.right = ''; P.style.bottom = '';
    let sv = null; try { sv = JSON.parse(localStorage.getItem(posKey()) || 'null'); } catch (e) { }
    if (sv) return void clampTo(sv[0], sv[1]);
    if (mob) clampTo(6, innerHeight - (P.getBoundingClientRect().height || 230) - 56);      /* 휴대폰 기본: 왼쪽 아래(하단 바 위) */
    else { const m = q('mach'), mr = m ? m.getBoundingClientRect() : null, c = q('wcol'), r = c ? c.getBoundingClientRect() : null, w = P.getBoundingClientRect().width || 230;
      if (mr && mr.right + 12 + w < innerWidth) clampTo(mr.right + 12, mr.top + mr.height * .5); else clampTo((r ? r.right : 220) + 8, Math.max(70, innerHeight - (P.getBoundingClientRect().height || 240) - 20)); } }      /* PC 기본: 기기 오른쪽 빈 곳(없으면 PLAY 창 옆 아래) — 액정을 가리지 않게 */
  /* 머리줄을 끌어서 옮김(그래프 꺼내기 창과 같음) */
  function drag(e) { if (e.target.closest('button')) return; e.preventDefault(); const r = P.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top; P.classList.add('drag'); const hd = q('okHd'); try { hd.setPointerCapture(e.pointerId); } catch (_) { }
    const mv = ev => clampTo(ev.clientX - ox, ev.clientY - oy), up = () => { P.classList.remove('drag'); hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', up); const rr = P.getBoundingClientRect(); try { localStorage.setItem(posKey(), JSON.stringify([Math.round(rr.left), Math.round(rr.top)])); } catch (_) { } };
    hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up); }
  let tk = 0;
  function setOpen(on) { P.classList.toggle('on', on); if (on) place(); for (const b of [q('wOk'), q('mOk')]) if (b) b.classList.toggle('on', on); clearInterval(tk); if (on) { lastN = null; paintDigits(); tk = setInterval(paintDigits, 200); } else onUp(); try { localStorage.setItem('oni2Remote', on ? 1 : 0); } catch (e) { } }
  const toggle = () => setOpen(!P.classList.contains('on'));
  function mount() {
    document.body.appendChild(P); q('okCnt').innerHTML = CNT; applyBr();
    const R = q('okRem'); R.addEventListener('pointerdown', onDown); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) R.addEventListener(ev, onUp); R.addEventListener('contextmenu', e => e.preventDefault());
    q('okX').onclick = () => setOpen(false); q('okHd').addEventListener('pointerdown', drag); q('okHd').addEventListener('dblclick', () => { try { localStorage.removeItem(posKey()); } catch (_) { } place(); });      /* 두 번 누르면 원래 자리 */
    q('cTk').addEventListener('pointerdown', e => { e.preventDefault(); try { Sim.onMachine('take'); } catch (_) { } const w = machWin(); try { if (window.RANK && !RANK.on()) lv('TAKE(익절)는 오니 챌린지 중에 써요'); } catch (_) { } });
    /* PC: '커스텀' 오른쪽 */
    const cfg = q('wCfg'); if (cfg && !q('wOk')) { const row = document.createElement('div'); row.id = 'wOkRow'; cfg.parentNode.insertBefore(row, cfg); row.appendChild(cfg); const b = document.createElement('button'); b.id = 'wOk'; b.type = 'button'; b.title = '리모컨 · 계기판 (OK 버튼 크게)'; b.innerHTML = ICON; b.onclick = () => { b.blur(); toggle(); }; row.appendChild(b); }
    /* 휴대폰: '오니 챌린지' 오른쪽 */
    const mr = q('mReal'); if (mr && !q('mOk')) { const b = document.createElement('button'); b.id = 'mOk'; b.type = 'button'; b.title = '리모컨 · 계기판'; b.innerHTML = ICON; mr.after(b); b.onclick = () => { b.blur(); toggle(); }; }
    addEventListener('resize', () => { if (P.classList.contains('on')) place(); });
  }
  window.oni2Remote = setOpen;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
