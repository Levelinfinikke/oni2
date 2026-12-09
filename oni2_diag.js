/* Oni2 휴대폰 진단 창 (2026-12-06, 아이폰 웹 앱에서만 검은 화면 — 개발자 도구를 못 여는 기기에서 상태를 화면으로 봄)
   열기: 영상이 10초 넘게 안 나오면 자동 · 화면 오른쪽 위 구석(가로 70px·세로 70px)을 1초 안에 세 번 누름. 닫기: ✕
   보여 주는 것: 판·실행 방식(웹 앱/브라우저) · 서비스 워커 · MSE 기록·상태 · 영상 재생기 · 받아 둔 영상 수 · 최근 오류 · 연출 전환 시간 */
(() => {
  const ERR = window.ONI2_ERR = []; const keep = t => { ERR.push(new Date().toTimeString().slice(0, 8) + ' ' + String(t).slice(0, 220)); if (ERR.length > 8) ERR.shift(); };
  addEventListener('error', e => keep((e.message || 'error') + (e.filename ? ' @' + e.filename.split('/').pop().split('?')[0] + ':' + e.lineno : '')), true);
  addEventListener('unhandledrejection', e => keep('promise: ' + (e.reason && (e.reason.message || e.reason.name) || e.reason)));
  const standalone = () => !!(navigator.standalone || (matchMedia && matchMedia('(display-mode: standalone)').matches));
  let box = null, tick = 0, cacheN = '?', QE = '';
  const est = () => { try { navigator.storage.estimate().then(e => { QE = (e.usage / 1048576).toFixed(0) + ' / ' + (e.quota / 1048576).toFixed(0) + ' MB 사용'; }).catch(() => { }); } catch (e) { } };
  const TO = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  const countCache = () => { try { const S = window.ONI2STORE; cacheN = !S ? '없음' : S.ok ? S.have.size + '개 · ' + (S.bytes() / 1048576).toFixed(0) + 'MB' : (S.err ? '열기 실패: ' + S.err : '여는 중'); } catch (e) { cacheN = '없음'; } };      /* 2026-12-09: 영상 저장소 = IndexedDB(oni2_store.js) */
  const buf = v => { try { const b = v.buffered, o = []; for (let i = 0; i < b.length && i < 4; i++) o.push(b.start(i).toFixed(1) + '~' + b.end(i).toFixed(1)); return o.join(' ') || '없음'; } catch (e) { return '?'; } };
  const esc = s => String(s).replace(/[<&]/g, c => c === '<' ? '&lt;' : '&amp;');
  function text() {
    const M = window.ONI2MSE || {}, E = window.ENG || {}, v = M.v || document.getElementById('vm'), L = [];
    L.push('판 ' + (window.BUILD || '?') + ' · ' + (standalone() ? '웹 앱' : '브라우저') + ' · ' + (window.ManagedMediaSource ? 'MMS' : window.MediaSource ? 'MSE' : 'MSE 없음'));
    let sw = '없음'; try { sw = navigator.serviceWorker ? (navigator.serviceWorker.controller ? '연결됨' : '연결 안 됨') : '지원 안 함'; } catch (e) { }
    L.push('서비스 워커 ' + sw + ' · 받아 둔 영상 ' + cacheN + '개');
    { const d = window.ONI2DL; if (d) L.push('미리 받기 ' + d.state + (d.keysMs != null ? ' · 목록 ' + d.keysMs + 'ms' : '') + (d.total ? ' · ' + (d.got / 1048576).toFixed(0) + '/' + (d.total / 1048576).toFixed(0) + 'MB' : '') + (d.quota ? ' · 공간 ' + (d.usage / 1048576).toFixed(0) + '/' + (d.quota / 1048576).toFixed(0) + 'MB' : '') + (d.err ? ' · ' + d.err : '')); }
    if (QE) L.push('저장 공간 ' + QE);
    let st = null; try { st = M.state && M.state(); } catch (e) { }
    L.push('MSE ' + (M.on ? '켜짐' : '꺼짐') + (st ? ' · 지금 ' + (st.cur ? st.cur.n + ' [' + st.cur.join.toFixed(1) + '~' + (isFinite(st.cur.end) ? st.cur.end.toFixed(1) : '∞') + ']' : '없음') + ' · 예약 ' + (st.q ? st.q.n : '없음') : ''));
    if (v) L.push('재생기 ' + v.id + ' 준비 ' + v.readyState + ' · ' + (v.paused ? '멈춤' : '재생') + ' · 시각 ' + (+v.currentTime || 0).toFixed(2) + ' · 크기 ' + v.videoWidth + 'x' + v.videoHeight + (v.error ? ' · 오류 ' + v.error.code : '') + ' · 버퍼 ' + buf(v));
    let pl = null; try { pl = window.Sim && Sim.playing; } catch (e) { }
    L.push('연출 ' + (pl ? pl.label + ' (' + (+pl.t).toFixed(1) + '초)' : '없음') + ' · 상태 ' + (window.Sim && Sim.S ? Sim.S.state : '?'));
    try { const f = document.getElementById('mach'), w = f && f.contentWindow, s = window.Sim && Sim.view(); L.push('액정 ' + (w && w.lcdDirect ? (s && w.lcdDirect(s) ? '진짜 영상' : '캔버스') : '?') + ' · 기기 그림 ' + (w && w.document && w.document.getElementById('cv') ? '있음' : '없음')); } catch (e) { L.push('액정 ?'); }
    const G = (window.ONI2_GAP || []).slice(-4).map(g => g.ms + 'ms' + (g.pre ? '(이어짐)' : ''));
    if (G.length) L.push('전환 ' + G.join(' · '));
    if (STALL.length) { L.push('— 멈춤 기록(0.13초 넘게 프레임 없음) —'); STALL.slice(-8).forEach(x => L.push(x.t + ' ' + x.ms + 'ms · ' + x.sk + ' · ' + x.lab + ' · ' + x.lg)); }
    L.push('— MSE 기록 —'); (M.log || []).slice(-9).forEach(t => L.push(String(t)));
    if (ERR.length) { L.push('— 오류 —'); ERR.forEach(t => L.push(t)); }
    return L.map(esc).join('<br>');
  }
  function paint() { if (!box) return; box.querySelector('.dg').innerHTML = text(); }
  function open() {
    if (box) return; countCache(); est();
    box = document.createElement('div'); box.id = 'oni2Diag';
    box.style.cssText = 'position:fixed;left:6px;right:6px;top:calc(6px + env(safe-area-inset-top));z-index:99999;max-height:70vh;overflow:auto;padding:10px 12px 12px;border-radius:10px;background:rgba(0,0,0,.9);color:#e8e8e8;font:11px/1.45 ui-monospace,Menlo,monospace;box-shadow:0 0 0 1px #ff9a3c;-webkit-user-select:text;user-select:text';
    box.innerHTML = '<div style="display:flex;gap:6px;align-items:center;margin-bottom:6px;font:700 12px system-ui,sans-serif;color:#ffb36b">진단 (이 화면을 캡처해서 보내 주세요)<span style="flex:1"></span>' +
      '<button data-k="clr" style="font:600 11px system-ui;padding:4px 8px;border-radius:6px;border:1px solid #c66;background:#3a1414;color:#fff">받아 둔 영상 지우기·초기화</button>' +
      '<button data-k="rl" style="font:600 11px system-ui;padding:4px 8px;border-radius:6px;border:1px solid #888;background:#222;color:#fff">새로고침</button>' +
      '<button data-k="x" style="font:700 13px system-ui;padding:2px 9px;border-radius:6px;border:1px solid #888;background:#222;color:#fff">✕</button></div><div class="dg"></div>';
    box.addEventListener('click', e => { const k = e.target && e.target.dataset && e.target.dataset.k; if (!k) return; e.stopPropagation();
      if (k === 'x') { box.remove(); box = null; clearInterval(tick); }
      else if (k === 'rl') location.reload();
      else if (k === 'clr') { if (!confirm('기기에 받아 둔 게임 영상을 모두 지우고 처음부터 다시 받을까요?')) return; e.target.textContent = '지우는 중…';
        (async () => { try { const S = window.ONI2STORE; if (S && (await TO(S.ready, 5000))) await TO(S.clear(), 10000); } catch (err) { keep('지우기 ' + err.message); } try { await TO(caches.delete('oni2-v1'), 3000); } catch (err) { }      /* 저장소가 멈춰 있어도 3초 뒤엔 넘어감 */
          try { const rs = await TO(navigator.serviceWorker.getRegistrations(), 3000); await Promise.all(rs.map(r => TO(r.unregister(), 3000).catch(() => { }))); } catch (err) { }      /* 서비스 워커를 풀어 영상을 바로 서버에서 받게(새로고침하면 새 서비스 워커가 다시 등록됨) */
          location.reload(); })(); } }, true);
    document.body.appendChild(box); paint(); clearInterval(tick); tick = setInterval(() => { if (!box) return; if (Math.random() < .2) countCache(); paint(); }, 700);
  }
  window.oni2Diag = open;
  /* 멈춤 기록(2026-12-06 아이폰 '전환마다 0.5초 멈춤'): 영상이 재생 중인데 다음 프레임이 0.13초 넘게 안 나오면 길이·연출·MSE 상태를 남김 */
  const STALL = window.ONI2_STALL = []; (function hook() { const M = window.ONI2MSE; if (!M || !M.v || !M.v.requestVideoFrameCallback) return void setTimeout(hook, 1000); const v = M.v; let last = 0, lastM = 0;
    v.addEventListener('pause', () => { last = 0; }); v.addEventListener('seeking', () => { STALL.seekAt = performance.now(); });
    const f = (now, md) => { const mt = md && md.mediaTime != null && Math.abs(md.mediaTime - v.currentTime) < 1.5 ? md.mediaTime : v.currentTime, sk0 = STALL.seekAt && STALL.seekAt > last, lost = last ? (sk0 ? now - last : (now - last) - (mt - lastM) * 1000) : 0;      /* 그 사이에 위치를 옮겼으면(찾아감) 걸린 실제 시간 */ if (last && !document.hidden && lost > 120) {      /* 실제로 흐른 시간보다 영상 시각이 0.12초 넘게 덜 흐름 = 멈춤(창이 느리게 그려지는 것과 구분) */ let pl = null; try { pl = window.Sim && Sim.playing; } catch (e) { } STALL.push({ ms: Math.round(lost), t: new Date().toTimeString().slice(3, 8), lab: pl ? pl.label.slice(0, 22) : '(연출 사이)', sk: sk0 ? '찾아감' : '흐름', lg: String((M.log || []).slice(-1)[0] || '').slice(0, 40) }); if (STALL.length > 12) STALL.shift(); } last = v.paused ? 0 : now; lastM = mt; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); })();
  /* 오른쪽 위 구석 세 번 */
  let taps = []; addEventListener('pointerdown', e => { if (e.clientX < innerWidth - 70 || e.clientY > 70) { taps = []; return; } const n = performance.now(); taps = taps.filter(t => n - t < 1000); taps.push(n); if (taps.length >= 3) { taps = []; open(); } }, true);
  /* 영상이 안 나오면 자동: 시작 뒤 10초 동안 재생기 시각이 그대로거나 준비가 안 됨 */
  let t0 = 0, last = -1, still = 0; setInterval(() => { try { if (box || document.hidden) return; const M = window.ONI2MSE, S = window.Sim && Sim.S; if (!M || !S || S.state === 'load') return; if (!t0) t0 = performance.now(); if (performance.now() - t0 < 4000) return;
    const v = M.on ? M.v : null; let ok;
    if (v) ok = v.readyState >= 2 && (v.paused || Math.abs(v.currentTime - last) > .01); else { const pl = Sim.playing; ok = !!pl; }
    if (v) last = v.currentTime; still = ok ? 0 : still + 1; if (still >= 10) { still = 0; keep('영상이 10초 넘게 안 나와서 자동으로 열었어요'); open(); } } catch (e) { } }, 1000);
})();
