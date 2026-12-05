/* Oni2 신고(2026-12-06): 플레이 중 '갑자기 화면이 안 나옴'·'분기 순서가 실기와 다름' 같은 문제를 버튼 하나로 보냄 → admin.html 의 '신고'에서 봄.
   PLAY 창 '?' 옆 '신고' 버튼 → 종류·한 줄 설명(선택) → 보내기. 함께 보내는 것: 최근 연출·입력 기록(엔진 ENG.hist), 지금 길(ENG.route), 재생기·MSE 기록,
   멈춤 기록(진단 창), 오류, 미리 받기 상태, 커스텀 설정, 기기 정보(브라우저·화면 크기·웹 앱 여부), 액정 작은 사진. 이름·랭킹 닉네임 같은 개인정보는 보내지 않음.
   서버: oni2rank Worker POST /report (같은 기기 시간당 10건) */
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
  function collect() {
    const E = (typeof ENG !== 'undefined' && ENG) || window.ENG || {},      /* ENG 는 페이지 전역 const(window 에 안 붙음) */ M = window.ONI2MSE || {}, S = (window.Sim && Sim.S) || {}, v = M.v; let pl = null, route = null, hist = [];
    try { pl = Sim.playing; } catch (e) { } try { route = E.route ? E.route() : null; } catch (e) { } try { hist = E.hist ? E.hist() : []; } catch (e) { }
    let ms = null; try { ms = M.state ? M.state() : null; } catch (e) { }
    let sw = '없음'; try { sw = navigator.serviceWorker ? (navigator.serviceWorker.controller ? '연결됨' : '연결 안 됨') : '지원 안 함'; } catch (e) { }
    return {
      ua: navigator.userAgent, app: standalone() ? '웹 앱' : '브라우저', scr: innerWidth + 'x' + innerHeight + '@' + (window.devicePixelRatio || 1), at: Date.now(), tz: new Date().getTimezoneOffset(),
      st: { state: S.state, mode: S.mode, rot: S.rot, auto: S.auto, spd: S.spd, left: S.left, chain: S.chain, busy: S.busy, mult: S.mult },
      now: pl, route, hist,
      mse: { on: !!M.on, mms: !!window.ManagedMediaSource, state: ms, log: (M.log || []).slice(-40), miss: (M.miss || []).slice(-15) },
      vid: v ? { rs: v.readyState, paused: v.paused, t: +(+v.currentTime || 0).toFixed(2), err: v.error ? v.error.code : null, w: v.videoWidth, h: v.videoHeight } : null,
      stall: (window.ONI2_STALL || []).slice(-12), gap: (window.ONI2_GAP || []).slice(-20), err: (window.ONI2_ERR || []).slice(), dl: window.ONI2DL || null, sw,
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
