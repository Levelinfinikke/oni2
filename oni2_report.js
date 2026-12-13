/* Oni2 신고(2026-12-06): 플레이 중 '갑자기 화면이 안 나옴'·'분기 순서가 실기와 다름' 같은 문제를 버튼 하나로 보냄 → admin.html 의 '신고'에서 봄.
   PLAY 창 '?' 옆 '신고' 버튼 → 종류·한 줄 설명(선택) → 보내기. 함께 보내는 것: 최근 연출·입력 기록(엔진 ENG.hist), 지금 길(ENG.route), 재생기·MSE 기록,
   멈춤 기록(진단 창), 오류, 미리 받기 상태, 커스텀 설정, 기기 정보(브라우저·화면 크기·웹 앱 여부·기기 스펙 dev: 그래픽 장치·CPU 수·메모리·운영체제·기종·주사율·망), 액정 작은 사진. 이름·랭킹 닉네임 같은 개인정보는 보내지 않음.
   서버: oni2rank Worker POST /report (같은 기기 시간당 10건) */
/* 렉 재기(2026-12-09): 신고에 '화면 처리가 얼마나 밀렸나'를 같이 보냄 — 0.1초 타이머가 늦게 온 만큼(메인 스레드가 바빴던 시간)과 화면 갱신 횟수, 기기 그림의 WebGL 여부·한 번 그리는 시간 */
(() => { const L = []; let last = performance.now(), fr = 0, frT = performance.now(), fps = []; setInterval(() => { const n = performance.now(), d = n - last - 100; last = n; if (document.hidden) return; L.push(Math.max(0, d)); if (L.length > 600) L.shift(); }, 100);
  const rf = () => { fr++; const n = performance.now(); if (n - frT >= 1000) { if (!document.hidden) { fps.push(Math.round(fr * 1000 / (n - frT))); if (fps.length > 60) fps.shift(); } fr = 0; frT = n; } requestAnimationFrame(rf); }; requestAnimationFrame(rf);
  window.ONI2_PERF = () => { const s = L.slice().sort((a, b) => a - b), q = p => s.length ? Math.round(s[Math.min(s.length - 1, Math.floor(p * s.length))]) : null; let led = null; try { const w = document.getElementById('mach').contentWindow; led = { gl: w.eval('typeof GLON!=="undefined"?GLON:null'), frc: +(+w.eval('typeof FRC!=="undefined"?FRC:0')).toFixed(1), lite: w.eval('typeof LITE!=="undefined"?LITE:null') }; } catch (e) { }
    return { lagMed: q(.5), lag90: q(.9), lagMax: q(1), over50: s.filter(x => x > 50).length, n: s.length, fps: fps.slice(-20), led }; };
})();
(() => {
  const API = window.ONI2_RANK_API || 'https://oni2rank.bomullee88.workers.dev';
  const KINDS = ['화면이 안 나옴 · 검은 화면', '멈춤 · 렉', '분기 · 연출 순서가 실기와 다름', '버튼 · SKIP 반응이 이상함', '소리', 'LED · 기기 그림', '기타'];
  const q = id => document.getElementById(id), esc = s => String(s).replace(/[<&]/g, c => c === '<' ? '&lt;' : '&amp;');
  const box = document.createElement('div'); box.className = 'rbox'; box.id = 'bugBox'; box.hidden = true;
  box.innerHTML = '<div class="hb"><button class="rx" id="bugX" title="닫기">✕</button><h3>버그 · 어색한 연출 신고</h3>' +
    '<p style="margin:0 0 10px;font-size:12px;line-height:1.5;color:rgba(255,255,255,.72)">방금 본 문제를 알려 주세요. 최근 연출 순서·영상 상태·기기 정보가 자동으로 함께 가요. (닉네임 같은 개인정보는 보내지 않아요)</p>' +
    '<select id="bugK" style="width:100%;margin-bottom:8px">' + KINDS.map(k => '<option>' + esc(k) + '</option>').join('') + '</select>' +
    '<textarea id="bugT" maxlength="1500" placeholder="어떤 문제였는지 짧게 적어 주세요 (선택) — 예: 버튼 누른 뒤 당첨 연출이 두 번 나옴" style="width:100%;box-sizing:border-box;height:84px;padding:8px 10px;border:0;border-radius:8px;background:rgba(255,255,255,.1);color:#fff;font:500 13px/1.45 system-ui,sans-serif;resize:vertical;outline:none"></textarea>' +
    '<div id="bugM" style="min-height:1.4em;margin:6px 0 8px;font-size:12px;color:#ffd08a"></div>' +
    '<div style="display:flex;gap:8px"><button id="bugC">취소</button><button id="bugS" class="go">보내기</button></div></div>';
  const standalone = () => !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches));
  const LSj = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  /* 액정 작은 사진(160x120 JPEG) — 아이폰은 MSE 영상을 캔버스에 못 그리면 검게 나옴(그것도 단서) */
  const shot = () => { try { const M = window.ONI2MSE, v = M && M.on ? M.v : null; if (!v || v.readyState < 2) return null; const c = document.createElement('canvas'); c.width = 160; c.height = 120; c.getContext('2d').drawImage(v, 0, 0, 160, 120); return c.toDataURL('image/jpeg', .6); } catch (e) { return null; } };
  /* 기기 정보(2026-12-07): 멈춤 신고가 기기 탓인지 가리려고 — 그래픽 장치 이름, H.265 를 부드럽게·하드웨어로 푸는지, 버린 프레임 수 */
  let DEC = null; try { navigator.mediaCapabilities.decodingInfo({ type: 'media-source', video: { contentType: 'video/mp4; codecs="hvc1.1.6.L93.B0"', width: 960, height: 720, bitrate: 1500000, framerate: 30 } }).then(r => { DEC = { ok: r.supported, smooth: r.smooth, hw: r.powerEfficient }; }).catch(() => { }); } catch (e) { }
  const gpu = () => { try { const g = document.createElement('canvas').getContext('webgl'), x = g.getExtension('WEBGL_debug_renderer_info'); return String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)).slice(0, 120); } catch (e) { return '?'; } };
  const vq = v => { try { const q = v.getVideoPlaybackQuality(); return { tot: q.totalVideoFrames, drop: q.droppedVideoFrames }; } catch (e) { return null; } };
  /* 기기 스펙(2026-12-07 사용자: 신고에 기기 스펙까지): 운영체제·기종(브라우저가 알려 주는 만큼), 화면, 주사율, 망 상태 */
  let UAD = null; try { if (navigator.userAgentData) { const u = navigator.userAgentData; UAD = { os: u.platform, mob: u.mobile }; u.getHighEntropyValues(['platformVersion', 'architecture', 'bitness', 'model', 'fullVersionList']).then(h => { UAD = { os: u.platform, osv: h.platformVersion, arch: h.architecture, bit: h.bitness, model: h.model, mob: u.mobile, br: (h.fullVersionList || []).filter(x => !/Not/.test(x.brand)).map(x => x.brand + ' ' + x.version).join(', ') }; }).catch(() => { }); } } catch (e) { }
  let HZ = 0; try { let n = 0, t0 = 0; const f = t => { if (!t0) t0 = t; else n++; if (t - t0 < 1000) requestAnimationFrame(f); else HZ = Math.round(n * 1000 / (t - t0)); }; setTimeout(() => requestAnimationFrame(f), 4000); } catch (e) { }
  const dev = v => { let o = {}; try { const c = navigator.connection || {}, sc = window.screen || {}; o = { gpu: gpu(), dec: DEC, cpu: navigator.hardwareConcurrency || 0, mem: navigator.deviceMemory || 0, os: UAD, plat: navigator.platform || '', scr: (sc.width || 0) + 'x' + (sc.height || 0) + ' ' + (sc.colorDepth || 0) + 'bit', hz: HZ, touch: navigator.maxTouchPoints || 0, net: c.effectiveType ? c.effectiveType + ' ' + (c.downlink || 0) + 'Mbps' + (c.saveData ? ' 절약' : '') : '', lang: navigator.language || '', frames: v ? vq(v) : null }; } catch (e) { } return o; };
  function collect() {
    const E = (typeof ENG !== 'undefined' && ENG) || window.ENG || {},      /* ENG 는 페이지 전역 const(window 에 안 붙음) */ M = window.ONI2MSE || {}, S = (window.Sim && Sim.S) || {}, v = M.v; let pl = null, route = null, hist = [];
    try { pl = Sim.playing; } catch (e) { } try { route = E.route ? E.route() : null; } catch (e) { } try { hist = E.hist ? E.hist() : []; } catch (e) { }
    let ms = null; try { ms = M.state ? M.state() : null; } catch (e) { }
    let sw = '없음'; try { sw = navigator.serviceWorker ? (navigator.serviceWorker.controller ? '연결됨' : '연결 안 됨') : '지원 안 함'; } catch (e) { }
    return {
      ua: navigator.userAgent, app: standalone() ? '웹 앱' : '브라우저', scr: innerWidth + 'x' + innerHeight + '@' + (window.devicePixelRatio || 1), at: Date.now(), tz: new Date().getTimezoneOffset(),
      st: { state: S.state, mode: S.mode, rot: S.rot, auto: S.auto, spd: S.spd, left: S.left, chain: S.chain, busy: S.busy, mult: S.mult, muted: !!E.muted, vol: E.VOL, ac: window.ONI2AC ? window.ONI2AC.state : null },
      now: pl, route, hist,
      mse: { on: !!M.on, mms: !!window.ManagedMediaSource, state: ms, log: (M.log || []).slice(-40), miss: (M.miss || []).slice(-15) },
      vid: v ? { rs: v.readyState, paused: v.paused, t: +(+v.currentTime || 0).toFixed(2), err: v.error ? v.error.code : null, w: v.videoWidth, h: v.videoHeight } : null, dev: dev(v),
      stall: (window.ONI2_STALL || []).slice(-12), gap: (window.ONI2_GAP || []).slice(-20), err: (window.ONI2_ERR || []).slice(), dl: window.ONI2DL || null, sw, perf: window.ONI2_PERF ? window.ONI2_PERF() : null,
      cust: LSj('oni2Cust'), lcd: shot()
    };
  }
  function open() { q('bugM').textContent = ''; q('bugS').disabled = false; q('bugT').value = ''; box.hidden = false; setTimeout(() => { try { q('bugT').focus({ preventScroll: true }); } catch (e) { } }, 60); }
  const close = () => { box.hidden = true; };
  async function send() {
    const b = q('bugS'); b.disabled = true; q('bugM').textContent = '보내는 중…';
    let r = null; try { r = await fetch(API + '/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: q('bugK').value, text: q('bugT').value.trim(), build: window.BUILD || '', data: collect() }) }); } catch (e) { r = null; }
    if (r && r.ok) { q('bugM').textContent = '보냈어요. 알려 주셔서 고마워요!'; setTimeout(close, 1300); return; }
    b.disabled = false; q('bugM').textContent = r && r.status === 429 ? '너무 자주 보냈어요. 잠시 뒤에 다시 보내 주세요.' : '보내지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.';
  }
  function mount() {
    if (!q('bugBox')) document.body.appendChild(box);
    q('bugX').onclick = close; q('bugC').onclick = close; q('bugS').onclick = send; box.addEventListener('click', e => { if (e.target === box) close(); });
    const h = q('wHelp'); if (h && !q('wBug')) { const b = document.createElement('button'); b.id = 'wBug'; b.type = 'button'; b.title = '버그 · 어색한 연출 신고'; b.textContent = '신고'; b.style.fontSize = '13px'; h.after(b); b.onclick = () => { b.blur(); open(); }; }
  }
  window.oni2Report = open;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
