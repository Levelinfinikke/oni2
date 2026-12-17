/* Oni2 엔진 — ReZeroSim/sim.html 의 흐름을 그대로 옮김(통상 1/349.9 · graph.js 길 · judge/bonus · rush.js RUSH · 계수 · 모드 고르기).
   바뀐 점: 서버 API 없이 data/marks.js 를 씀 / 영상은 내보낸 클립(videos/)만 틂(oni2_core.js 가 구간을 클립으로 바꿈) /
   클립이 없으면 window.ONI2_MISSING 에 적고 다음 단계로 / 조정(🎚)·검토 기능 없음 / 통계는 999 RECORD 모양에 맞춰 셈.
   이 파일은 여러 줄 파일이지만 주석은 모두 블록 주석으로 씀. */
'use strict';
var muted = false;   /* rush_select.html 이 parent.muted 를 봄 */
window.ONI2_MISSING = [];
const ENG = (function () {
  const $ = id => document.getElementById(id), RND = Math.random, pick = a => a[Math.floor(RND() * a.length)];
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const P_NORMAL = 1 / 349.9, P_RUSH = 1 / 99.9, ST = 144, P_ENTER = .5;      /* 통상 당첨 비율(실기): 3000+ST 10% · 1500+ST(re:zero) 45% · 1500 시단 없음(challenge) 45% → judge 에서는 반반 */
  const P3K = .10, P3K_NAT = .09;      /* 3000 전체 10% = hakugei·zenkaiten(저절로 3000) 9% + change 777(아무 당첨 뒤 승격) 1% — 2026-12-17 사용자 '당첨의 5% 정도는 백경': 저절로 3000 의 약 55% 가 백경 → 백경 ≈ 5%. 예전(2026-12-05) 5% + 5% */
  let P3NAT = .14;      /* 당첨 길 중 저절로 3000 으로 끝나는 비율 — 불러올 때 길을 뽑아 다시 잼 */
  /* 고정 클립(사용자 선정, sim.html 과 같음). file = 편집본 이름 → _report.json 의 srcfile 로 클립을 찾음 */
  const F = {
    idle: { file: 'raw/idle.mp4', a: 0, b: 16.9, loop: true, mute: true },
    normal: { file: 'edit_out/normal (목소리 제거).mp4', a: 0, b: 255.9, loop: true },
    judge: { file: 'edit_out/judge_intro (화면 live10 + 소리 live23).mp4', a: 0, b: 24.15 },
    rezero: { file: 'edit_out/rezero_bonus (화면 live10 + 소리 live23, 18.5초 뒤는 live10 소리).mp4', a: 0, b: 35 },
    challenge: { id: 'live09', a: 455.6, b: 483.6 }, lcLose: { id: 'live09', a: 244.0, b: 277.68 }, lose: { id: 'live02', a: 1805.47, b: 1816.0 },
    count3000: { file: 'edit_out/count_new/3000count redo.mp4', a: 0, b: 999 },
    hakugeiCount: { file: 'edit_out/count_new/hakugei3000count redo.mp4', a: 0, b: 999 },
    rezeroCount: { file: 'edit_out/count_new/oni 1500count padadisus paradoxum.mp4', a: 0, b: 999 },      /* re:zero bonus 계수 → 바로 rush_(모드)_intro (2026-12-05). rezero bonus1500count redo(화질 낮음)는 안 씀 — 사용자 지시로 이 영상으로 바꿈 */
    ending: { file: 'edit_out/count_new/liveending bonus.mp4', a: 0, b: 999 },      /* 이번 지급으로 RUSH 출옥이 30,000 을 넘으면 그 계수 대신 */
    rushIntro: { id: 'live29', a: 202.43, b: 212.73 },
    select: { oni: { id: 'live04', a: 888.3, b: 895.2 }, rem: { id: 'live06', a: 2012.83, b: 2019.77 }, petelgeuse: { id: 'live09', a: 506.33, b: 513.2 }, emilia: { id: 'live20', a: 2493.3, b: 2500.2 } },
    bone: { oni: { id: 'live02', a: 669, b: 791 }, rem: { id: 'live06', a: 2030, b: 2145 }, emilia: { id: 'live29', a: 652, b: 776 }, petelgeuse: { id: 'live05', a: 1248.73, b: 1312.57, parts: [{ id: 'live05', a: 1248.73, b: 1312.57, r0: 143, r1: 64 }, { id: 'live10', a: 758.0, b: 770.77, r0: 63, r1: 47 }, { id: 'live09', a: 1353.03, b: 1374.47, r0: 46, r1: 18 }, { id: 'live03', a: 858.23, b: 881.27, r0: 17, r1: 0 }] } }
  };
  let PSH = [.13, .41], C777 = null, DS = {}, REACH = [], NWIN = [], EXP = [], BS = {}, GIM = {}, GX1 = [], GOK = {};
  let TUNE = {}, AUTO = {}, BTNBE = {}; const RISE = {}, MIDK = {};      /* 낙하 뒤 올라오는 시간(초). 기본 0.75, mid 계열은 실기처럼 느리게 2초 (사용자 2026-12-05). 편집 화면의 낙하에 5번째 값으로 따로 줄 수도 있음 */ const VIBP = { short: 80, long: 400, pulse: [60, 50, 60, 50, 60] };      /* data/tune.json: 파일마다 {cut:[시작,끝], drop:[[시작,끝,'drop',깊이]], vib:[[시각,'short'|'long'|'pulse']]} */
  const MODE = n => { n = (n || '').trim().toLowerCase(); return n.startsWith('emilia') ? 'emilia' : n.startsWith('oni') ? 'oni' : n.startsWith('rem') ? 'rem' : n.startsWith('petel') ? 'petelgeuse' : null; };
  const isBtn = m => !!m.b || /^b+[es]?\d*( |$)/i.test((m.n || '').trim());
  const isBe = m => m.bx === 'be' || /^b+e\d*$/i.test(m.b || '') || /^b+e\d*( |$)/i.test((m.n || '').trim()), isBB = m => /^bb/i.test(m.b || '') || /^bb/i.test((m.n || '').trim());
  const bsbe = (id, m) => { const r = (BS[id] || {})[m.t.toFixed(2)]; return r && r.ok && !isBB(m) ? r : null; };
  function beOf(id, m, nextT) { if (isBe(m)) return { t: m.t, sure: true }; const r = bsbe(id, m); if (!r) return { t: m.t, sure: false }; return { t: nextT != null ? Math.min(r.be, nextT - .1) : r.be, sure: true }; }

  /* ── 영상 주소: 'clips_out/xxx.mp4' → 'videos/xxx.mp4' (src 를 넣을 때 VBASE·VDIR 가 앞에 붙음) ── */
  const base = f => String(f || '').split('/').pop();
  const vsrc = f => 'videos/' + base(f);
  const vabs = f => (window.VBASE || '') + (window.VDIR || 'videos/') + base(f);
  const missKey = new Set();
  function missing(what, label, why) {
    const k = what + '|' + (why || ''); if (missKey.has(k)) return; missKey.add(k);
    const o = { what, label: label || '', why: why || '클립 없음', at: new Date().toISOString() }; window.ONI2_MISSING.push(o);
    console.warn('[Oni2] 내보낸 클립이 없어 건너뜀:', what, label || '', why || '', '— 전체 목록: window.ONI2_MISSING');
  }
  const clipName = c => c ? (c.file || (c.id + ' ' + (+c.a).toFixed(2) + '~' + (+c.b).toFixed(2))) + (c.name || c.n ? ' (' + (c.name || c.n) + ')' : '') : '?';

  async function load() {
    DS = window.ONI2_MARKS || {}; BS = window.ONI2_BSBE || {}; GIM = window.ONI2_GIM || {};
    let rep = null;
    for (const u of ['videos/_report.json', (window.VBASE || '') + 'videos/_report.json']) { if (rep) break; if (!u || (u !== 'videos/_report.json' && !window.VBASE)) continue; try { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok) rep = await r.json(); } catch (e) { } }
    if (!rep) throw new Error(location.protocol === 'file:' ? '파일을 바로 열면(file://) 브라우저가 영상 목록을 읽지 못하게 막아요. ReZeroSim 폴더의 oni2_preview.bat 으로 열어 주세요.' : 'videos/_report.json 을 읽지 못했어요');
    EXP = rep.filter(e => e.file); if (MX.on && MX.warm) MX.warm([...new Set(EXP.map(e => e.file))]);
    for (const e of EXP) if (/^mid( |$)/.test(e.n || '')) { RISE[e.file] = 2; MIDK[e.file] = 1; }      /* mid 계열: 자동 분석 낙하는 실측 움직임 'mid'(일정한 속도로 천천히 상승)로 — 편집 화면에서 직접 정한 낙하는 그대로 */
    try { const r = await fetch('data/tune.json', { cache: 'no-cache' }); if (r.ok) TUNE = await r.json() || {}; } catch (e) { }
    if (window.VBASE) try { const r = await fetch(window.VBASE + 'tune.json?t=' + Math.floor(Date.now() / 60000), { cache: 'no-cache' }); if (r.ok) { const j = await r.json(); if (j && typeof j === 'object') TUNE = j; } } catch (e) { }      /* 편집 화면(#admin)에서 저장한 값(R2 버킷 oni2 의 tune.json)이 있으면 그것을 씀 */      /* 편집 화면(tools/edit.html)에서 정한 자르기·낙하·진동 */
    try { const r = await fetch('data/btn_be.json', { cache: 'no-cache' }); if (r.ok) BTNBE = await r.json() || {}; } catch (e) { }      /* 액정 속 PUSH 버튼이 떠 있는 구간(src/oni2_btn_scan.py): hakugei attack 등 */
    try { const r = await fetch('data/auto_tune.json', { cache: 'no-cache' }); if (r.ok) AUTO = await r.json() || {}; } catch (e) { }      /* 자동 제안(src/oni2_auto_tune.py): 로고 움직임 30fps 분석으로 찍은 낙하 · RUSH 마지막 10회 진동 — 직접 정한 것이 없는 영상에만 */
    for (const f in AUTO) if (AUTO[f].drop && !(TUNE[f] && TUNE[f].drop)) GIM[f] = { ev: AUTO[f].drop.map(e => e.slice()) };
    for (const f in TUNE) if (TUNE[f] && TUNE[f].drop) GIM[f] = { ev: TUNE[f].drop.map(e => e.slice()) };
    /* RUSH 뼈대 시작·끝은 marks 의 rush_○○_body 분기를 따름(index 에서 자른 값). 고정값 근처(±10초)에 그 분기가 있으면 시작 = 분기 시각, 끝 = 다음 분기 */
    for (const mo of Object.keys(F.bone)) { const B = F.bone[mo], P = B.parts ? B.parts[0] : B, L = ((DS[P.id] || {}).marks || []).filter(m => !m.del).sort((x, y) => x.t - y.t), i = L.findIndex(m => /^rush_.*_body/.test(m.n || '') && Math.abs(m.t - P.a) < 10);
      if (i < 0) continue; const a = L[i].t, nx = L.slice(i + 1).find(m => m.t > a + .5), b = B.parts ? P.b : (nx ? Math.min(nx.t, B.b + 10) : B.b); P.a0 = P.a; P.a = a; if (!B.parts) { B.a = a; B.b = b; } }      /* 여러 조각 뼈대(petelgeuse)는 다음 분기가 가짜 선고지일 수 있어 시작만 따름 */
    for (const id of Object.keys(DS).sort()) {
      const d = DS[id]; if (!d.marks) continue; const A = d.marks.filter(m => !m.del).sort((a, b) => a.t - b.t), M = A.filter(m => !isBtn(m)), lead = new Set();
      M.forEach((m, i) => {
        if (i === 0 || (m.k !== 'rush' && m.k !== 'judge')) return; const pk = M[i - 1].k; if (pk === 'rush' || pk === 'judge') return;
        for (let j = i - 1; j >= 0 && m.t - M[j].t < 300; j--) lead.add(M[j]);
        let lastT = 0; for (let j = i - 1; j >= 0; j--) if (M[j].k === 'rush' || M[j].k === 'judge') { lastT = M[j].t; break; }
        const bt = A.filter(o => isBtn(o) && o.t < m.t && o.t > lastT && m.t - o.t <= 240).pop(); if (!bt) return; const w = (d.nw || []).find(o => Math.abs(o.t - m.t) < .05) || {}; if (w.del) return;
        const par = M.filter(o => o.t <= bt.t && o.k === 'normal' && (o.n || '').trim()).pop();
        const nx = A.find(o => o.t > bt.t + .05), segEnd = nx ? Math.min(nx.t, m.t) : m.t;
        const a0 = w.ws != null ? w.ws : bt.t + (beOf(id, bt, segEnd).t - bt.t), b0 = w.we != null ? w.we : segEnd;
        NWIN.push({ id, a: a0, b: Math.max(a0 + .5, b0), ok: !!w.ok, name: (w.note || (par ? par.n : '') || '당첨 연출') });
      });
      M.forEach((m, i) => { const nx = M[i + 1]; if (m.k !== 'normal' || !nx || lead.has(m) || !(m.n || '').trim() || m.x) return; const len = nx.t - m.t; if (len >= 8 && len <= 60) REACH.push({ id, a: m.t, b: nx.t, name: m.n }); });
    }
    if (NWIN.some(x => x.ok)) NWIN = NWIN.filter(x => x.ok);
    RZG.build(DS); GX1 = RZG.X1; GOK = RZG.OK; RZR.build(DS);
    { const M = ((DS.live02 || {}).marks || []).concat(...Object.values(DS).map(d => d.marks || [])), m = M.find(x => !x.del && (x.n || '').trim() === 'change 777'); if (m) { const id = Object.keys(DS).find(k => (DS[k].marks || []).includes(m)), nx = DS[id].marks.filter(x => !x.del && x.t > m.t + .01).sort((a, b) => a.t - b.t)[0]; C777 = { id, a: m.t, b: nx ? nx.t : m.t + 3.2, t: m.t, n: 'change 777', name: 'change 777' }; } }
    /* 보정값(2026-12-07): 꽝 길 계수(RZG.calib, PC 약 2초)와 저절로 3000 비율을 판 번호별로 저장해 두고 다음부터는 그대로 씀. 3000 비율은 길 6,000개를 조금씩 나눠 잼(전엔 300개라 열 때마다 9.3~10.9% 로 흔들림) */
    { const KEY = 'oni2Cal2', bd = window.BUILD || '', dev = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname), c0 = dev ? null : LS(KEY), nat3 = r => r && (r.end === 'count3000' || r.end === 'hakugeicount3000');
      const pc = window.ONI2_CAL;      /* 빌드 때 미리 잰 값(data/calib.js) — 있으면 접속 때 계산 안 함(2026-12-08 렉 신고: 판마다 첫 접속 1.5초 멈춤) */
      if (pc && pc.f && pc.p3 > 0 && pc.p3 < 1 && RZG.calibSet && RZG.calibSet(pc)) P3NAT = pc.p3;
      else if (c0 && bd && c0.b === bd && c0.p3 > 0 && c0.p3 < 1 && c0.f && RZG.calibSet && RZG.calibSet(c0)) P3NAT = c0.p3;
      else setTimeout(() => { let C = null; try { C = RZG.calibInfo ? RZG.calibInfo() : null; } catch (e) { } let k = 0, n = 0; const step = () => { try { for (let i = 0; i < 200; i++) { const r = RZG.route('win'); if (!r) continue; n++; if (nat3(r)) k++; } } catch (e) { return; } if (n >= 1000 && k) P3NAT = k / n; if (n < 6000) return void setTimeout(step, 80); if (k && C && C.f && !dev) LS(KEY, { b: bd, p3: k / n, f: C.f, amax: C.amax }); }; setTimeout(step, 2500); }, 300); }
    /* 고정 클립 중 클립이 없는 것은 미리 알려 둠 */
    const chkF = (c, k) => { if (!ONI2C.map(c, EXP)) missing(clipName(c), k, '고정 클립'); };
    for (const k of ['idle', 'normal', 'count3000', 'hakugeiCount', 'rezeroCount', 'ending', 'rushIntro', 'lose']) chkF(F[k], k);
    for (const m in F.select) chkF(F.select[m], 'select ' + m);
    for (const m in F.bone) for (const p of (F.bone[m].parts || [F.bone[m]])) chkF(Object.assign({ minCover: .25 }, p), 'RUSH 뼈대 ' + m);
    return true;
  }
  const route = (r, g) => RZG.route(r, g);

  /* ── 영상 재생기: <video> 2개를 번갈아 써서, 다음 것이 실제로 재생되기 시작한 뒤에 앞에 올림(컷 전환) ── */
  const V = [$('va'), $('vb')]; let cur = 0, tok = 0, play_ = null;
  let SELPICK = null, SELT = 0;      /* RUSH 모드 고르기 화면: 고르기 함수 · 결정 뒤 안전장치 타이머 */
  let MXE = 0, MPEND = null; const MX = window.ONI2MSE || { on: false };      /* MXE: MSE 를 다시 연 횟수(그 전에 시작한 재생은 버림) */
   if (MX.on && MX.v) { MX.v.className = V[0].className; V[0].parentNode.appendChild(MX.v); MX.onFail = () => { console.warn('[Oni2] MSE 오류'); noMse('영상 재생에 문제가 생겼어요. 새로고침해 주세요.'); }; MX.onReset = () => { MXE++; const p = play_, pd = MPEND; MPEND = null; if (pd && pd.my === tok) return playMSE(pd.c, pd.cb, pd.label, pd.my);      /* 시작 중이던 새 영상이 있으면 옛 영상(play_)이 남아 있어도 그것부터(2026-12-07: 통상 → 첫 연출 전환 중 다시 열리면 새 영상을 버려 게임이 멈추던 문제) */ if (!p || p.toff == null) return; if (p.clip.loop) play(p.clip.src, p.cb, p.label); else { const t = Math.max(tf(p), p.lt || 0), c = p.clip; play_ = null; playPart(c.src || c, { file: c.file, a: Math.min(Math.max(c.a || 0, t), (c.b || t) - .3), b: c.b, off: c.off, ex: c.ex }, p.cb, p.label, p.tk); } }; }      /* MSE 를 다시 열었으면 지금 연출을 그 자리부터 다시 틂 */
  /* MSE265 를 못 쓰는 브라우저 · 오류: 안내 (배포판은 MSE 영상만 올림) */
  function noMse(t) { if (!/^https?:$/.test(location.protocol) || document.getElementById('noMse')) return; const d = document.createElement('div'); d.id = 'noMse'; d.style.cssText = 'position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:9999;max-width:86vw;padding:18px 20px;border-radius:14px;background:rgba(18,18,24,.92);color:#fff;font:600 14px/1.6 "Malgun Gothic",system-ui,sans-serif;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.5)'; d.innerHTML = t + '<br><small style="opacity:.7">크롬 · 엣지 · 사파리 최신판, 「그래픽 가속」 켜기 (조작법 → 영상이 안 나와요)</small>'; d.onclick = () => d.remove(); document.body.appendChild(d); }
  if (!MX.on && !/[?&]nomse/.test(location.search)) setTimeout(() => noMse('이 브라우저는 영상 재생 방식(H.265 이어 붙이기)을 지원하지 않아요.'), 1500);      /* 이어 붙이기 재생기(oni2_mse.js) */
  const AV = () => MX.on || MX.v ? [V[0], V[1], MX.v] : V;
  const tf = p => p.v.currentTime - (p.toff || 0), tset = (p, x) => { p.v.currentTime = x + (p.toff || 0); };      /* 파일 기준 시각(MSE 는 버퍼 시각 − off) */
  const S = { state: 'load', rot: 0, auto: false, force: false, spd: 1, mult: 1, chain: 0, rushPt: 0, left: ST, mode: null, busy: false, pendMode: null, fixMode: '' };
  /* 클립 하나(여러 조각일 수 있음)를 틂. 조각은 같은 원본에서 이어지는 내보낸 클립들 */
  setInterval(() => { const p = play_; if (p && p.toff != null && MX.v && !MX.v.seeking && MX.v.readyState > 1) { const t = tf(p); if (t > 0) p.lt = t; } }, 250);      /* 마지막으로 본 재생 위치 — MSE 를 다시 열면 재생기 시각이 0 이 돼 연출이 처음부터 다시 나올 수 있어 적어 둠(2026-12-07) */
  let WANT = null, WANTT = 0;      /* 지금 틀려는 클립(MSE 시작은 비동기라 play_ 가 잠깐 비어 있음 — AUTO 가 통상 영상을 계속 다시 틀던 문제) */
  function play(clip, cb, label) { WANT = clip; WANTT = Date.now();
    if (clip && /^헤소입상/.test((clip.n || '').trim())) { sfx('heso'); clip = Object.assign({}, clip, { b: Math.min(clip.b, clip.a + 3.7), mute: true }); }      /* 헤소입상 예고(사용자 메모 '화면은 좀 더 빨리 전환, 사운드는 남기기' = edit_out 헤소입상_예고_화면 3.7초 · 소리 4.43초): 화면은 3.7초에 돌아가고 소리(assets/sfx/heso.m4a)는 끝까지 (2026-12-05 검수) */
    if (OVL && !(OVL === 'rush' && S.state === 'rush') && !/count|계수/i.test((label || '') + ' ' + (clip && clip.file || ''))) ovlClose();
    if (play_) ballFlush(play_);
    if (clip && clip.vibStart) vib(clip.vibStart);      /* petelgeus lv1 당첨: 시작 조금 앞에서 강한 진동 */
    const m = ONI2C.map(clip, EXP), my = ++tok;
    if (!m) { missing(clipName(clip), label); play_ = null; setTimeout(() => { if (my === tok) cb && cb(); }, 0); return; }
    let i = 0;
    const next = () => { if (my !== tok) return; if (i >= m.parts.length) return cb && cb(); const p = m.parts[i++]; playPart(clip, p, next, label, my); };
    next();
  }
  function playPart(o, p, cb, label, keepTok) {
    { const cu = TUNE[p.file] && TUNE[p.file].cut; if (cu) { p = Object.assign({}, p); if (cu[0] != null && p.a < cu[0]) p.a = cu[0]; if (cu[1] != null && p.b > cu[1]) p.b = cu[1]; if (p.b <= p.a + .05) return cb && cb(); } }      /* 자르기 */
    const c = { file: p.file, a: p.a, b: p.b, ex: p.ex || { file: p.file }, off: p.off, loop: o.loop, mute: o.mute, btn: o.btn, id: o.id, t: o.t, name: o.name || o.n,
      hitT: o.hitT != null && o.hitT - p.off >= p.a - .05 && o.hitT - p.off <= p.b + .05 ? o.hitT - p.off : null, onTime: o.onTime ? (t => o.onTime(t + p.off)) : null, src: o };
    if (MX.on) return playMSE(c, cb, label, keepTok);      /* 배포판은 MSE265 만(사용자 2026-12-05): 반복(대기·통상 회전)·소리 없는 영상도 MSE */
    playV(c, cb, label, keepTok);
  }
  /* MSE(이어 붙이기 재생)로 틀기 — 안 되면 두 화면 방식(playV) */
  async function playMSE(c, cb, label, my) {
    const t0 = performance.now(), ep = MXE; let r = null; MPEND = { c, cb, label, my };      /* 시작 중인 재생(MSE 를 다시 열면 이걸 다시 틂) */
    try { if (await MX.ok(c.file) && my === tok) r = await MX.start(c.file, c.a || 0, c.b); } catch (e) { r = null; }
    if (my !== tok || ep !== MXE) return; if (!r) return playV(c, cb, label, my);
    const v = MX.v; v.muted = muted || !!c.mute; v.playbackRate = 1; v.dataset.key = c.file;
    if (v.paused) { try { const pp = v.play(); if (pp && pp.catch) pp.catch(() => { }); await Promise.race([pp, new Promise(r => setTimeout(r, 3000))]); } catch (e) { if (my !== tok) return; if (e && e.name === 'NotAllowedError') { v.muted = true; try { await v.play(); } catch (e2) { } } else { playV(c, cb, label, my); return; } } }      /* 소리 있는 재생이 막히면(iOS 터치 밖) 소리 없이라도 틂 — 배포판엔 대신 틀 영상이 없음 */      /* 데이터가 늦으면 play() 가 끝나지 않을 수 있음 → 3초 뒤엔 일단 진행(끝 판정이 돌게) */
    if (my !== tok || ep !== MXE) return;
    const ov = play_ ? play_.v : V[cur]; if (ov && ov !== v) { const oi = AV().indexOf(ov); if (!acSwitch(oi, 2)) ov.pause(); else setTimeout(() => { if (play_ && play_.v !== ov) ov.pause(); }, 140); }
    MPEND = null; LASTF = c.file; play_ = { clip: c, cb, v, label, toff: r.off, be: Math.min(c.b, r.end - .15), tk: my }; if (c._bt != null) play_.bt = c._bt; if (c._c0) play_.c0 = 1; if (HOOK.now) HOOK.now(label || ''); hist('clip', { l: label || '', f: String(c.file).split('/').pop(), a: +(c.a || 0).toFixed(2), b: +(+c.b || 0).toFixed(2), mse: r.flow ? '이어짐' : r.hit ? '찾아감(예약)' : '찾아감', ms: Math.round(performance.now() - t0) });
    { const o = c.src, other = o === F.idle ? F.normal : o === F.normal ? F.idle : null; if (o === F.normal) prePrep(); if (other) setTimeout(() => { if (play_ && play_.clip.src === o && !PRE && !SEQ && !IDLECUT && !FLOWING) prep(other); }, 800); }      /* 대기 ↔ 통상 회전: 서로를 미리 받아 둠(2026-12-06 — 전엔 넘어갈 때마다 그 순간에 받음, 휴대폰에서 멈칫). 회전 결과로 미리 받는 리치·당첨이 먼저 */      /* be: MSE 는 영상 끝에서 ended 가 안 됨 → 실제 끝 조금 앞을 끝으로 */
    { const G = window.ONI2_GAP = window.ONI2_GAP || []; G.push({ ms: Math.round(performance.now() - t0), pre: r.flow, mse: 1, label: label || '' }); if (G.length > 200) G.shift(); }
  }
  function playV(c, cb, label, keepTok) {
    const n = 1 - cur, v = V[n], my = keepTok, src = vsrc(c.file), t0 = performance.now(), pre = v.dataset.src === src && Math.abs(v.currentTime - (c.a || 0)) < .1;
    let started = false;
    const fail = why => { if (my !== tok || started) return; started = true; missing(c.file, label, why); play_ = null; cb && cb(); };
    const wd = setTimeout(() => fail('재생 시작 시간 초과(파일이 없거나 받지 못함)'), 15000);
    const go = () => {
      if (my !== tok) return;
      const sk = () => {
        v.removeEventListener('seeked', sk); if (my !== tok) return; v.muted = muted || !!c.mute; v.playbackRate = 1;
        v.play().then(() => {
          clearTimeout(wd); if (my !== tok) { v.pause(); return; } started = true;
          const ov = V[cur], oi = cur; v.style.zIndex = 3; ov.style.zIndex = 1;
          if (ov !== v) { if (acSwitch(oi, n, LASTF, c.file, (c.a || 0) < .05)) setTimeout(() => { if (cur !== oi) ov.pause(); }, 140); else ov.pause(); }
          if (FADEQ && c.src === F.idle && ov !== v) { XF = { v: ov, t0: performance.now() }; } FADEQ = false;
          if (MX.on && MX.v !== v && !MX.v.paused) { acSwitch(2, n); setTimeout(() => { if (!play_ || play_.v !== MX.v) MX.leave(); }, 140); }
          cur = n; LASTF = c.file; play_ = { clip: c, cb, v, label, tk: my }; if (HOOK.now) HOOK.now(label || ''); hist('clip', { l: label || '', f: String(c.file).split('/').pop(), a: +(c.a || 0).toFixed(2), b: +(+c.b || 0).toFixed(2), mse: '일반', ms: Math.round(performance.now() - t0) });
          { const G = window.ONI2_GAP = window.ONI2_GAP || []; G.push({ ms: Math.round(performance.now() - t0), pre, label: label || '' }); if (G.length > 200) G.shift(); }      /* 연출 사이 끊김 잰 값(ms) · pre = 미리 준비해 둔 영상이었는지 */
        }).catch(e => { console.warn(e); if (/NotAllowed/.test(String(e && e.name))) { started = false; } });
      };
      v.addEventListener('seeked', sk); v.currentTime = c.a || 0;
    };
    v.onerror = () => { clearTimeout(wd); fail('영상 파일을 열지 못함'); };
    if (v.dataset.src !== src) { v.dataset.src = src; v.dataset.key = c.file; v.src = src; v.addEventListener('loadedmetadata', go, { once: true }); } else if (v.readyState < 1) v.addEventListener('loadedmetadata', go, { once: true }); else go();      /* 미리 준비 중이라 아직 안 열렸으면 열린 뒤에 */
  }
  /* 다음 클립 미리 준비(999lite v.3 의 prepClip 방식): 지금 연출이 시작되고 0.8초 뒤, 쉬는 재생기에 다음 영상을 열고 시작 위치까지 찾아 둠
     → 넘어갈 때 영상을 새로 열고 찾느라 생기던 검은 틈·멈춤이 줄어듦. 앞 영상의 소리 겹침·대기 화면 페이드가 끝난 뒤에 함 */
  /* 반복 영상(통상 회전·대기)을 지금부터 sec 초 뒤에 끊음 — 그다음 prep 한 영상이 그 자리에 붙어 흘러서 넘어감 */
  /* 미리 고른 길의 첫 영상: 통상 회전이 돌고 있으면 연출 시작 시점에서 끊고 붙임(대기에서 막 넘어오는 중이면 통상 회전이 시작될 때) */
  function prePrep() { const P = PRE; if (!P || P.rot !== S.rot || P.done) return; const c0 = P.rt && P.rt.list && P.rt.list[0]; if (!c0) return; const p = play_; if (!p || p.clip.src !== F.normal) return; P.done = 1; const rem = (P.at - performance.now()) / 1000 - .05; if (rem > .15) cutLoop(rem); prep(c0); }
  /* 건너뛰기(SKIP · 5초)를 찾아가기 대신 '끊고 이어 붙이기'로 (2026-12-06): 지금 조각을 0.25초 뒤에서 끊고 같은 영상의 to 부분을 그 자리에 붙여 흘러가게 함
     → 아이폰에서 찾아가기(≈0.5초 멈춤)가 없음. 안 되는 경우(MSE 아님 · 끝이 너무 가까움)는 예전처럼 찾아감 */
  async function jumpFlow(p, to, sk) {
    if (!MX.on || !MX.cut || p.toff == null || p.v !== MX.v || MX.v.paused) return tset(p, to);
    if (p.jmp) return; const my = tok, q0 = (MX.state() || {}).q; if (!MX.cut(MX.time() + .4)) return tset(p, to); p.jmp = 1;      /* 연타: 첫 건너뛰기가 붙는 동안은 무시 */
    const ok = await MX.queue(p.clip.file, to); if (my !== tok || play_ !== p) return;
    if (!ok) return tset(p, to);
    await playMSE(Object.assign({}, p.clip, { a: to, _bt: p.bt, _c0: p.c0, _sk: sk || p.clip._sk, _skT: Date.now() }), p.cb, p.label, my);      /* _bt·_c0: 계수 구슬을 어디까지 셌는지 넘김(건너뛴 뒤 새 재생이 처음부터 다시 세어 구슬이 잠깐 두 배로 보였음, 2026-12-07) */ if (play_ && my === tok) play_.jto = to;      /* 건너뛴 목표 — 이어 붙는 동안 재생 시각이 목표보다 0.4초 앞이라 SKIP 연타가 같은 자리로 또 건너뛰던 문제 */
    if (q0 && q0.fs != null && my === tok && play_ && play_.v === MX.v) MX.queue(q0.n, q0.fs);      /* 끊으면서 지워진 다음 연출 예약을 새 조각 끝에 다시 */
  }
  let IDLECUT = 0;
  function cutLoop(sec) { const p = play_; if (!MX.on || !MX.cut || !p || p.toff == null || !(p.clip.src === F.normal || p.clip.src === F.idle)) return false; return MX.cut(MX.time() + Math.max(.12, sec)); }
  const dly = c => c && isFinite(c.a) && isFinite(c.b) && c.b > c.a ? Math.max(120, Math.min(800, (c.b - c.a) * 330)) : 800;      /* 짧은 영상(가짜 선고지 '1단계에서 끊음' 등)은 일찍 예약 — 0.8초 뒤면 이미 끝나 예약을 못 하던 문제 */
  function prepSoon(clip, ms) { const tk = tok; setTimeout(() => { if (tok === tk && clip) prep(typeof clip === 'function' ? clip() : clip); }, ms != null ? ms : 800); }      /* RUSH 처럼 SEQ 없이 도는 흐름용: 0.8초 동안 다른 연출로 안 넘어갔으면 */
  function prepLater(clip) { const sq = SEQ; setTimeout(() => { if (SEQ === sq && SEQ) prep(clip); }, 800); }      /* 0.8초 사이에 길이 바뀌었으면(PUSH·건너뛰기·꽝) 예약하지 않음 */
  function prep(clip, force) {
    try {
      if ((!play_ && !(force && MX.on)) || S.spd >= 20) return; const m = ONI2C.map(clip, EXP); if (!m || !m.parts.length) return; let p = m.parts[0]; const cu = TUNE[p.file] && TUNE[p.file].cut; const a = cu && cu[0] != null && p.a < cu[0] ? cu[0] : p.a;
      if (MX.on && !clip.noMse) return MX.ok(p.file).then(ok => { if (ok) return MX.queue(p.file, a || 0); prep(Object.assign({}, clip, { noMse: 1 })); });      /* MSE: 그 영상의 MSE 파일이 있으면 지금 조각 끝에 이어 붙여 예약, 없으면 쉬는 재생기에 준비 */
      const v = V[1 - cur]; if (v === play_.v || (XF && XF.v === v)) return; const src = vsrc(p.file);
      if (v.dataset.src !== src) { v.pause(); v.dataset.src = src; v.dataset.key = p.file; v.preload = 'auto'; v.src = src; v.addEventListener('loadedmetadata', () => { try { if (v !== play_.v) v.currentTime = a || 0; } catch (e) { } }, { once: true }); }
      else if (Math.abs(v.currentTime - (a || 0)) > .05) { v.pause(); v.currentTime = a || 0; }
    } catch (e) { }
  }
  /* 신고용 기록(2026-12-06): 최근에 튼 연출·입력 80개 — 게임 화면의 '신고'가 함께 보냄 */
  const HIST = []; const hist = (k, o) => { HIST.push(Object.assign({ t: Date.now(), k, st: S.state }, o || {})); if (HIST.length > 300) HIST.shift();      /* 80 → 300(2026-12-06): 지난 일을 나중에 신고해도 남게(약 15분 분량) */ };
  function endClip() { const p = play_; if (!p) return; play_ = null; ballFlush(p); p.cb && p.cb(); }
  setInterval(() => {
    const p = play_; if (!p) return; const t = tf(p); ballTick(p, t); if (p.clip.onTime) p.clip.onTime(t); if (play_ !== p) return;
    { const f = p.clip.file, bd = (TUNE[f] && TUNE[f].bdrop) || (AUTO[f] && AUTO[f].bdrop); if (bd && !fast() && !p.v.paused) for (const t0 of bd) if (t >= t0 && t < t0 + .5 && !(p.bdd || (p.bdd = {}))[t0]) { p.bdd[t0] = 1; FX.drop = Date.now(); vib([40, 30, 40]); }      /* 영상 속 버튼 낙하음(src/oni2_bdrop_scan.py → auto_tune bdrop, 편집 화면 TUNE.bdrop 우선) 순간 버튼 낙하 + 무지개 — 소리는 영상에 이미 있음 (2026-12-05) */ }
    { const f = p.clip.file, bf = (TUNE[f] && TUNE[f].bflash) || BFLASH[f]; if (bf && !fast() && !p.v.paused) for (const t0 of bf) if (t >= t0 && t < t0 + .3 && !(p.bff || (p.bff = {}))[t0]) { p.bff[t0] = 1; FX.bfl = Date.now(); } }      /* 영상 속 버튼을 누르는 순간 기기 버튼 불빛 번쩍(2026-12-06) */
    /* 진동은 아래 vibLoop(화면 그리기 주기마다)에서 — 예전엔 여기(40ms 타이머)라 초당 25번·들쭉날쭉해서 뚝뚝 끊겼음(2026-12-06) */
    if (p.tk !== tok) return;      /* 이미 다른 재생을 시작함(새 클립을 받는 중): 끝·반복 처리를 하지 않음 — 반복 재시작이 진행 중인 재생을 취소하던 문제 */
    const pe = p.be != null ? p.be : p.clip.b;
    if (p.clip.loop && p.toff != null && !p.lq && pe - t < 3) { p.lq = 1; MX.queue(p.clip.file, p.clip.a || 0); }      /* MSE 반복: 끝나기 3초 전에 처음 부분을 이어 붙여 예약 → 이음매 없이 다시 */
    if (p.toff != null && t >= pe - .5 && t < pe && !p.fxPause && !window.__hold) { if (Math.abs(t - (p.st || -1)) < .001) { if (!p.stT) p.stT = performance.now(); else if (performance.now() - p.stT > 600) { p.stT = 0; if (p.clip.loop) { if (!p.lr) { p.lr = 1; play(p.clip.src, p.cb, p.label); } return; } return endClip(); } } else { p.st = t; p.stT = 0; } }      /* MSE: 끝 0.5초 안에서 0.6초 넘게 멈춤(마지막 조각을 못 받음) → 끝난 것으로 */
    if (t >= pe || p.v.ended) { if (p.clip.loop) { if (p.toff != null) { if (p.lr) return; p.lr = 1; play(p.clip.src, p.cb, p.label); return; } p.v.currentTime = p.clip.a; p.v.play().catch(() => { }); } else endClip(); }
  }, 40);
  const seq = (list, done, hint) => { const me = { list, i: 0 }; SEQ = me; const nx = () => { if (SEQ === me) SEQ.nx = nx; if (me.i >= list.length) { if (SEQ === me) SEQ = null; return done && done(); } const k = me.i++, [c, l] = list[k]; try { cuClip(c, k, list); } catch (e) { } play(c, nx, l); if (list[me.i]) prepLater(list[me.i][0]); else if (hint) prepLater(hint); else if (done === normal) prepLater(F.normal); };      /* hint = 길이 끝난 뒤 처음 나올 영상(judge intro·통상 회전·3000 계수) */      /* 길의 마지막 영상: 다음은 통상 회전 → 미리 받아 둠 */ me.nx = nx; nx(); };      /* SEQ = 지금 도는 길(커스텀 연출이 다음 클립·이어 틀기를 봄) */

  /* ── 역물(로고) 낙하: data/marks.js 의 ONI2_GIM (클립 파일 키 = clips_out/…) ── */
  function logoEv(f, t) { const r = GIM[f]; if (!r || !r.ev) return null; const e = r.ev.find(e => t >= e[0] && t < e[1]); if (!e && MIDK[f] && !(TUNE[f] && TUNE[f].drop)) { const m = r.ev.find(e => e[2] === 'drop' && t >= e[0] && t < e[0] + 6.07); if (m) return { t, a: m[0], b: m[0] + 6.07, k: 'mid', y: m[3] - .03, r: .75, rs: m[5] }; }
    return e ? (MIDK[f] && e[2] === 'drop' && !(TUNE[f] && TUNE[f].drop) ? { t, a: e[0], b: e[0] + 6.07, k: 'mid', y: e[3] - .03, r: .75, rs: e[5] } : { t, a: e[0], b: e[1], k: e[2], y: e[3], r: e[4] || (RISE[f] || .75), rs: e[5] }) : null; }
  /* ── RUSH 모드 고르기(rush_select.html) · PUSH ── */
  let OVL = null;
  const selWin = () => { const f = $('sel'); try { const w = f.style.display === 'block' && f.contentWindow && f.contentWindow.RushSelect ? f.contentWindow : null; if (w && OVL) ovlArm(w); return w; } catch (e) { return null; } };      /* 계수·RUSH 중 고르기 창은 쓰기 전에 꼭 귀를 담(ovlArm) */
  function isChalCount() { const p = play_; if (!p) return false; const c = p.clip, sn = ((c.src && (c.src.n || c.src.name)) || '').trim(); return /^count1500( direct)?$|^challenge bonus$/.test(sn) || /challengebonus1500count|count1500/i.test([p.label, c.src && c.src.file, c.ex && c.ex.srcfile, c.file].filter(Boolean).join('|')); }      /* 'challenge bonus'(이름표에 다음 단계 count1500 이 붙어 계수로 잘못 셌음)도 */      /* 챌린지 보너스 1500 계수(challengebonus1500count): PUSH·OK 로 RUSH 모드 고르기·바꾸기 안 됨(사용자 2026-12-06) */
  function isCountNow() { const p = play_; if (!p) return false; const c = p.clip, sn = ((c.src && (c.src.n || c.src.name)) || '').trim(); if (isChalCount() || /^count1500 direct$/.test(sn) || (SEQ && SEQ.list.slice(0, SEQ.i).some(([x]) => /^(last ?chance|lastchance)/i.test((x.n || x.name || '').trim())))) return false;      /* 라스트 찬스 뒤 1500 계수(편의점 → count1500 direct 등)에서는 RUSH 모드 고르기 없음(사용자 2026-12-06) */ return /count|계수/i.test((p.label || '') + ' ' + ((c.src && c.src.file) || '') + ' ' + ((c.ex && c.ex.srcfile) || '')); }
  /* 버튼 구간 기록(BTNBE·ONI2_BSBE)이 있는 연출인데 지금은 버튼이 안 떠 있음 → { nx: 다음 버튼 시작(없으면 null) } · 그 밖엔 null. push() 의 구간 판정과 같은 기준 */
  function btnIdle() { const p = play_; if (!p) return null; const now = tf(p); let L = null; const W = BTNBE[p.clip.file]; if (W) L = W.map(x => [x[0], x[1]]); else if (p.clip.btn) { const c = p.clip, off = c.off || 0, st = (c.a || 0) + off, end = (p.be != null ? p.be : c.b) + off, B = Object.values(BS[c.id] || {}).filter(w => w && w.be != null && w.be > w.bs - .01 && (w.bs != null ? w.bs : w.be - 2) <= end + 1 && w.be >= st - 15); if (B.length) L = B.map(w => [(w.bs != null ? w.bs : w.be - 2) - off, w.be - off]); }
    if (!L || L.some(x => now >= x[0] - .25 && now < x[1] - .03)) return null; const nx = L.map(x => x[0]).filter(t => t > now + .25).sort((a, b) => a - b)[0]; return { nx: nx != null ? nx : null }; }
  function btnTarget() {
    const p = play_; if (!p || !p.clip.btn) return null; const c = p.clip, off = c.off || 0, now = tf(p) + off, end = (p.be != null ? p.be : c.b) + off, m = ((DS[c.id] || {}).marks || []).find(m => !m.del && Math.abs(m.t - c.t) < .01); if (m && isBe(m)) return null;
    const r = m && bsbe(c.id, m), to = r && r.be > now + .05 && r.be < end - .05 ? r.be : end - .03; return to > now ? to - off : null;
  }
  /* kind: 'count' = 계수 중(다음 RUSH 모드 예약) · 'rush' = RUSH 중 OK 버튼(고르면 지금 남은 횟수 그대로 그 모드 뼈대로) */
  function ovlOpen(kind) {
    const f = $('sel'); OVL = kind || 'count'; f.classList.add('port'); f.style.display = 'block'; f.src = 'rush_select.html?mute&portrait&v=' + (window.BUILD || '');
    f.onload = () => { const w = f.contentWindow; if (!w || !w.RushSelect || !OVL) return; ovlArm(w); };
  }
  /* 고르기 창의 '결정' 신호 받기(2026-12-16 신고 26): 창 스크립트(RushSelect)는 load 보다 먼저 준비돼 그 사이 누른 SKIP·OK 가 결정을 보냄 → 예전엔 load 때에야 귀를 달아 신호를 놓치고, 창은 이미 '결정됨'이라 넘기기·결정이 모두 막힌 채 계수 끝까지 멈춰 있었음. 이제 창을 처음 쓰는 순간(selWin)이나 load 중 먼저 오는 때 한 번만 닮 */
  function ovlArm(w) {
    if (w.__o2arm) return; w.__o2arm = 1; try { w.RushSelect.set(OVL === 'rush' ? S.mode : (S.pendMode || S.mode || 'oni')); } catch (e) { } w.addEventListener('rushselect', e => { const m = e.detail.mode, k = OVL; setTimeout(() => { if (!k) return; if (OVL === k) ovlClose();      /* 350ms 사이에 계수가 끝나 창이 닫혀도 고른 모드는 남김 */ if (k === 'rush') { if (S.state === 'rush' && m !== S.mode && S.rushSwitch) S.rushSwitch(m); } else { S.pendMode = m; if (play_ && play_.label === 're:zero bonus 1500 계수') prep(itPick(m, 0) || F.select[m]); } msg('다음 RUSH: ' + MNAME[m], 1400); }, 350); });
  }
  function ovlClose() { const f = $('sel'); OVL = null; f.style.display = 'none'; f.classList.remove('port'); f.src = 'about:blank'; }
  function okPress() { hist('OK', { at: play_ ? +tf(play_).toFixed(2) : null }); if (selWin() || (S.state === 'select' && SELPICK)) return push(); if (cuOk()) return true; if (S.state === 'rush' && !OVL && !isChalCount()) { ovlOpen('rush'); return true; } return false; }
  function push() { hist('PUSH', { at: play_ ? +tf(play_).toFixed(2) : null }); if (HOOK.comp && HOOK.comp(1)) return true; const w = selWin();
    if (S.state === 'select' && SELPICK) { if (w) w.RushSelect.confirm(); if (!SELT) SELT = setTimeout(() => { SELT = 0; if (S.state !== 'select' || !SELPICK) return; let m = null; try { const w2 = selWin(); if (w2) m = w2.RushSelect.mode; } catch (e) { } hist('SELFIX', { at: null }); SELPICK(m || S.mode || 'oni'); }, 2500); return true; }      /* 고르기 화면 안전장치(2026-12-09 신고 9) */
    if (w) { w.RushSelect.confirm(); return true; } if (isCountNow()) { ovlOpen(); return true; } if (S.state === 'rush' ? (!OVL && cuRushPush()) : cuPush()) return true;
    if (play_) { const W = BTNBE[play_.clip.file]; if (W) { const now = tf(play_), w = W.find(x => now >= x[0] - .25 && now < x[1] - .03); if (w) { tset(play_, w[1]); return true; } return true; } }      /* 버튼이 떠 있는 동안 누르면 그 버튼의 be(누른 뒤 결과)로 — 버튼이 없을 때 누르면 아무 일 없음(실기와 같음, 2026-12-06) */
    if (play_ && play_.clip.btn) { const c = play_.clip, off = c.off || 0, now = tf(play_) + off, st = (c.a || 0) + off, end = (play_.be != null ? play_.be : c.b) + off, W = Object.values(BS[c.id] || {}).filter(w => w && w.be != null && w.be > w.bs - .01 && (w.bs != null ? w.bs : w.be - 2) <= end + 1 && w.be >= st - 15);
      if (W.length) { const w = W.find(w => now >= (w.bs != null ? w.bs : w.be - 2) - .25 && now < w.be - .03); if (w) tset(play_, Math.min(w.be, end - .05) - off); return true; } }      /* battleSP 'b' 등: 같은 영상의 버튼 구간(bs~be, 자동 분석 ONI2_BSBE) 안에서만 PUSH → be(누른 뒤). be 뒤 장면·버튼 없는 연출에서는 아무 일 없음(사용자 2026-12-07: 첫 b 이후 버튼 없는 곳에서도 장면이 넘어갔음). 버튼 구간 기록이 없는 버튼 연출은 예전대로 */
    const t = btnTarget(); if (t != null && play_) { const c = play_.clip, m = ((DS[c.id] || {}).marks || []).find(m => !m.del && Math.abs(m.t - c.t) < .01), r = m && bsbe(c.id, m); if (r && r.be > tf(play_) + (c.off || 0)) { tset(play_, t); return true; } }      /* be 를 아는 버튼은 be 로 먼저(예전엔 아래 endClip 이 먼저라 결과까지 건너뛰어 SKIP 처럼 됨) */
    if (play_ && btnLike(play_.clip)) { endClip(); return true; } if (t != null && play_) { tset(play_, t); return true; } return false; }
  /* 버튼 구간(표시상 버튼·이름이 버튼인 연출: special button·goldbutton·red button·onibutton·last chance button·hakugei 공격 버튼 …)에서 PUSH = 그 분기를 바로 끝내고 다음 분기 처음으로 (사용자 2026-12-05). 연타 bb·x1~x3 연출은 제외 */
  function btnLike(c) { const n = ((c.src && c.src.n) || c.name || '').trim(), m = ((DS[c.id] || {}).marks || []).find(m => !m.del && Math.abs(m.t - c.t) < .01); if ((m && isBB(m)) || /^(hakugei )?bb( |$)/.test(n) || (/^x[123]( |$)/.test(n) && !/special button/.test(n))) return false;      /* x2 special button 은 끝의 PUSH 화면이 버튼 */ return !!c.btn || /button\d*$|버튼/.test(n); }
  function selKey(k) { const w = selWin(); if (w) { w.RushSelect.rotate(k === 'ArrowLeft' ? -1 : 1); return true; } return false; }
  function selClick(fx) { const w = selWin(); if (!w) return; if (fx < .3) w.RushSelect.rotate(-1); else if (fx > .7) w.RushSelect.rotate(1); else w.RushSelect.confirm(); }
  function selInfo() { const w = selWin(); if (!w) return null; const d = w.document; return OVL ? { cvs: [d.getElementById('c')], box: [.18, .18, .64, .64], port: true, step: w.RushSelect && w.RushSelect.step } : { cvs: [d.getElementById('bgl'), d.getElementById('c')], box: [0, 0, 1, 1], step: w.RushSelect && w.RushSelect.step }; }      /* 초상화(계수 중 · RUSH 중 OK)는 카드 그림만: 검은 배경·테두리 없이 뒤 영상이 보이게 */
  /* 기기 그림(led_preview.html?sim)이 프레임마다 물어봄: 지금 영상 · LED 값 · 역물 · 버튼 구간 · 모드 고르기 */
  const LEDC = {}, B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function view() {
    const p = play_; const sel = selInfo(); if (!p) { const fv = MX.on && MX.v && !MX.v.paused && MX.v.readyState >= 2 ? MX.v : null; return sel ? { fx: FX, v: fv, sel, rect: null, led: null, state: S.state } : { fx: FX, v: fv }; }      /* 연출 사이(다음 연출을 여는 중)에도 영상이 흐르고 있으면 그 영상 그대로(예전엔 기기 그림이 마지막 화면 사본을 덮어 잠깐 멈춘 것처럼 보였음, 2026-12-06) */
    const c = p.clip, v = p.v; let xf = null; if (XF) { const k = (performance.now() - XF.t0) / 500; if (k < 1 && XF.v !== v) xf = { v: XF.v, a: 1 - k }; else XF = null; }
    const o = { fx: FX, v, xf, rect: null, led: null, label: p.label, state: S.state, sel, btn: btnTarget() != null, logo: FX.ldrop && Date.now() - FX.ldrop < 2600 ? { t: (Date.now() - FX.ldrop) / 1000, a: 0, b: 2.6, y: .9, r: .75 } : (c.noDrop || (c.src && c.src.noDrop)) ? null : logoEv(c.file, tf(p)), track: null, field: null, cf: c.file, ct: tf(p) };
    if (c.ex && c.ex.leds) {
      let L = LEDC[c.file];
      if (L === undefined) { LEDC[c.file] = null; fetch('videos/' + base(c.file).replace(/\.mp4$/, '.led.json')).then(r => r.ok ? r.json() : null).then(j => { LEDC[c.file] = j || false; }).catch(() => { LEDC[c.file] = false; }); }
      else if (L) { const i = Math.floor(tf(p) * L.fps), z = {}; for (const k in L.zones) { const s = L.zones[k], a = s[i * 2], b = s[i * 2 + 1]; if (a === undefined || a === '-') continue; const n = B64.indexOf(a) << 6 | B64.indexOf(b); z[k] = [(n >> 8 & 15) * 17, (n >> 4 & 15) * 17, (n & 15) * 17]; } o.led = z; }
    }
    return o;
  }

  /* ── 소리: 전환 페이드(AG) · 음량 지도(LG, assets/loudmap.json) · 전체 볼륨(VG) · 리미터 ── */
  let AC = null, LASTF = null, LMAP = null, LIM = null, VG = null; const AG = [null, null, null], LG = [null, null, null], LTGT = -14;
  let VOL = +(LS('oni2Vol') ?? 1); if (!(VOL >= 0 && VOL <= 1)) VOL = 1;
  fetch('assets/loudmap.json').then(r => r.json()).then(j => LMAP = j).catch(() => LMAP = {});
  setInterval(() => {
    if (!AC || !LMAP || !play_) return; const v = play_.v, i = AV().indexOf(v); if (i < 0 || !LG[i]) return; const L = LMAP[v.dataset.key || '']; if (!L) return; const k = Math.round(tf(play_) / .5); let s = 0, n = 0;
    for (let j = Math.max(0, k - 3); j <= Math.min(L.length - 1, k + 3); j++) if (L[j] > -45) { s += Math.pow(10, L[j] / 10); n++; } if (!n) return;
    const db = Math.max(-18, Math.min(12, LTGT - 10 * Math.log10(s / n)));      /* -18: 유난히 큰 클립(live27_01785.80 은 짧은 구간 -3 LUFS)도 맞춤 (2026-12-06) */ LG[i].gain.setTargetAtTime(Math.pow(10, db / 20), AC.currentTime, .4);
  }, 100);
  function acInit() {
    if (AC) return; try {
      AC = new (window.AudioContext || window.webkitAudioContext)(); LIM = AC.createDynamicsCompressor(); LIM.threshold.value = -3; LIM.knee.value = 2; LIM.ratio.value = 20; LIM.attack.value = .003; LIM.release.value = .12;
      VG = AC.createGain(); VG.gain.value = muted ? 0 : VOL; AV().forEach(x => x.volume = 1); LIM.connect(VG).connect(AC.destination);
      AV().forEach((el, i) => { const sN = AC.createMediaElementSource(el), g = AC.createGain(), lg = AC.createGain(); sN.connect(g).connect(lg).connect(LIM); AG[i] = g; LG[i] = lg; });
      window.ONI2AC = AC;      /* 화면을 떠날 때 멈추고 돌아올 때 다시 켬(index.html) */
    } catch (e) { console.warn('소리 전환 끔', e); AC = null; }
  }
  /* 누를 때마다 소리 장치가 멈춰 있으면 다시 켬 — iOS 는 전화·알림·잠금 뒤 'interrupted/suspended' 가 되고, 터치 안에서만 다시 켤 수 있음 (2026-12-05) */
  function acWake() { acInit(); try { if (AC && AC.state !== 'running' && !window.__hold) AC.resume().catch(() => { }); } catch (e) { } }
  for (const k of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, acWake, true);
  function acSwitch(oi, ni) {
    if (!AC || !AG[oi] || !AG[ni]) return false; if (AC.state === 'suspended') AC.resume(); const t = AC.currentTime, go = AG[oi].gain, gn = AG[ni].gain;
    go.cancelScheduledValues(t); go.setValueAtTime(go.value, t); go.linearRampToValueAtTime(0, t + .12);
    gn.cancelScheduledValues(t); gn.setValueAtTime(0, t); gn.linearRampToValueAtTime(1, t + .03); return true;
  }
  function setVol(v) { VOL = Math.max(0, Math.min(1, v)); LS('oni2Vol', VOL); if (VG) VG.gain.setTargetAtTime(muted ? 0 : VOL, AC.currentTime, .03); else AV().forEach(x => x.volume = VOL); }
  function setMuted(m) { muted = !!m; AV().forEach(v => v.muted = muted || !!(play_ && play_.v === v && play_.clip.mute)); LS('oni2Mute', muted); if (VG) VG.gain.setTargetAtTime(muted ? 0 : VOL, AC.currentTime, .03); if (HOOK.mute) HOOK.mute(muted); }      /* 소리 끄기는 전체 볼륨(VG)도 0으로: Firefox 는 소리 장치로 돌린 영상의 muted 를 재생 중에 바꾸면 무시함(신고 #25) */
  muted = !!LS('oni2Mute'); if (!AC) AV().forEach(x => x.volume = VOL);
  Object.defineProperty(window, 'ONI2VOL', { get: () => VOL });      /* rush_select.html 음악이 볼륨을 따라가게 */

  /* ── 통계 (localStorage 'oni2Stats') — 999 RECORD: 대박(합산) · 대박 확률(통상 회전 ÷ 초당첨) · 시작 · 총 회전수 · 히스토리 · 수지 ── */
  const ST0 = () => ({ tot: 0, first: 0, hits: 0, rushN: 0, out: 0, inb: 0, max: 0, g: [[0, 0]], hist: [] });
  let T = Object.assign(ST0(), LS('oni2Stats') || {});
  const cost = () => 250 / Math.max(5, +($('inCost') && $('inCost').value) || 17);
  /* ── 보유 구슬(기기 카운터): 통상 0 부터(마이너스 가능), 오니 챌린지는 따로(시작 25,000). 통상 회전마다 -250/회전율, RUSH 회전은 0.
     계수 영상: assets/count_balls.json 의 입상음 시각마다 +15, 건너뛰거나 일찍 끝나면 남은 것 한 번에. 지급(paid) 때 계수로 이미 더한 만큼을 빼고 나머지를 더함(합계 = 지급액) */
  const BAL = Object.assign({ n: 0, c: null }, LS('oni2Bal') || {}); let BPEND = 0, balT = 0; const CB = {};
  fetch('assets/count_balls.json').then(r => r.json()).then(j => Object.assign(CB, j)).catch(() => { });
  const balSave = () => { clearTimeout(balT); balT = setTimeout(() => LS('oni2Bal', BAL), 800); };
  function addBalls(d) { if (BAL.c != null) BAL.c += d; else BAL.n += d; balSave(); }
  function setChBalls(v) { BAL.c = v; LS('oni2Bal', BAL); }
  /* 계수 영상 첫 프레임에 이미 찍혀 있는 출옥 수(영상 아래 'N/3000' 등, 2026-12-05 눈으로 읽음): 계수가 영상 앞에서 이미 시작돼 있어서, 영상이 시작될 때 그만큼 먼저 더함. 끝은 지급(paid) 때 남은 만큼 */
  const C0 = { 'clips_out/live59_edit.mp4': 465, 'clips_out/live55_edit.mp4': 15, 'clips_out/live58_edit.mp4': 460, 'clips_out/live66_edit.mp4': 360, 'clips_out/live60_edit.mp4': 500 };
  function ballTick(p, t) { const L = CB[p.clip.file]; if (!L) return; const c0 = C0[p.clip.file] || (CB._c0 || {})[p.clip.file]; if (p.bt == null && c0 && !p.c0) { p.c0 = 1; addBalls(c0); BPEND += c0; } const t0 = p.bt != null ? p.bt : -1; if (t <= t0) return; let k = 0; for (const x of L) if (x > t0 && x <= t) k++; p.bt = t; if (k) { addBalls(15 * k); BPEND += 15 * k; } }
  function ballFlush(p) { if (!p || p.bt === Infinity || !CB[p.clip.file]) return; ballTick(p, Infinity); }
  function spent(n) { T.inb += cost() * n; T.tot += n; addBalls(-cost() * n); if (HOOK.spent) HOOK.spent(n); }
  function gpush() { const d = Math.round(T.out - T.inb), g = T.g, l = g[g.length - 1]; if (l[0] === T.tot) l[1] = d; else g.push([T.tot, d]); if (g.length > 3000) T.g = g.filter((_, i) => i % 2 === 0 || i === g.length - 1); }
  function paid(n, what) { addBalls(n - BPEND); BPEND = 0; T.out += n; T.hits++; T.hist.unshift({ n: T.hits, rot: S.rot, what, pt: n, tot: T.tot }); if (T.hist.length > 300) T.hist.length = 300; gpush(); save(); if (HOOK.paid) HOOK.paid(n, what); hud(); }
  function save() { LS('oni2Stats', T); }
  addEventListener('pagehide', () => { try { save(); } catch (e) { } }); document.addEventListener('visibilitychange', () => { if (document.hidden) try { save(); } catch (e) { } });      /* 떠날 때 통계 저장(2026-12-07: 구슬은 바로 저장되는데 총 회전·투입은 당첨 때만 저장돼 새로고침하면 어긋났음) */
  function resetStats() { T = ST0(); S.rot = 0; BAL.n = 0; BPEND = 0; LS('oni2Bal', BAL); save(); if (HOOK.reset) HOOK.reset(); hud(); }
  const HOOK = {};   /* UI 가 채움: now(label) · paid(n,what) · spent(n) · first(kind) · seqEnd() · state(st) · reset() · mute(m) */
  const MNAME = { oni: '鬼がかりRUSH', rem: 'レム告知', petelgeuse: '脳が震えるRUSH', emilia: 'ゼロかRUSH' };
  function hud() { $('hudR').textContent = ''; /* 사용자 요청: RUSH 중 우상단 카운트 글자 없음(남은 횟수는 뼈대 영상 속 숫자로 보임) */ if (HOOK.state) HOOK.state(S.state); }
  function msg(t) { if (t) console.log('[Oni2]', t); }      /* 사용자 요청: 화면에는 게임 영상 말고 아무 글도 띄우지 않음(기록만 콘솔에) */
  function set(st) { S.state = st; hud(); }
  /* 진동(2026-12-05, 999lite 처럼): 휴대폰 진동 + 기기 그림 흔들림. 진동 아이콘으로 둘 다 끔, HYPER = 흔들림 폭·진동 길이 2배 */
  const MCH = document.getElementById('machine'); let SHK = null, shR = 0, shPh = 0, shL = 0;
  function shStep(now) { shR = 0; const s = SHK; if (!s || window.__hold) { SHK = null; MCH.style.translate = ''; return; } const k = (now - s.t0) / s.d; if (k >= 1) { SHK = null; MCH.style.translate = ''; return; } shR = requestAnimationFrame(shStep); if (now - shL < 30) return; shL = now;
    shPh ^= 1; const r = s.a * Math.pow(1 - k, .6) * MCH.offsetWidth * .006, dx = (shPh ? 1 : -1) * r * (.6 + .4 * Math.random()), dy = (Math.random() - .5) * r * 1.2; MCH.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px'; }
  /* 찍은 진동(TUNE[파일].vib = [{t:[시각] 또는 [시작,끝], s:세기 1~9}, …]) → 초당 30칸 세기 표. 쾅 = 세기 S 에서 0.6초 동안 줄어듦, 크레셴도 = S/3 에서 S 까지 (GhoulSim 과 같음). 예전 [시각,'short'] 도 읽음 */
  const VBT = {}; window.ONI2VIBREV = window.ONI2VIBREV || 0;
  const vibNorm = m => Array.isArray(m) ? (m[1] === 'long' ? { t: [m[0], m[0] + .4], s: 8 } : { t: [m[0]], s: m[1] === 'pulse' ? 7 : 6 }) : m;
  /* 낙하 진동 자동(사용자가 찍은 진동에서 뽑은 규칙, 2026-12-05): mid = 바닥에 닿는 쾅(시작+0.18초) / win(보통 낙하) = 쾅(+0.2초) + 크레셴도(+1.9초 ~ 끝-0.15초), 4.5초보다 짧으면 이어짐(+0.18초 ~ 끝-0.1초).
   그 낙하 근처(시작-0.5초 ~ 끝)에 직접 찍은 진동이 있으면 자동은 안 넣음 */
  function dropVib(f) { const ev = (GIM[f] && GIM[f].ev) || [], man = ((TUNE[f] && TUNE[f].vib) || []).map(vibNorm), out = [], own = !!(TUNE[f] && TUNE[f].drop);
    for (const e of ev) { let k = e[2], a = e[0], b = e[1]; if (MIDK[f] && k === 'drop' && !own) { k = 'mid'; b = a + 6.07; } if (man.some(m => m.t[0] >= a - .5 && m.t[0] <= b)) continue;
      if (k === 'mid') out.push({ t: [a + .18], s: 9 }); else if (k === 'drop') { if (b - a >= 4.5) { out.push({ t: [a + .2], s: 9 }); out.push({ t: [a + 1.9, Math.min(b - .15, a + 8.9)], s: 9 });      /* 크레셴도는 길어도 7초(찍은 진동 기준) */ } else out.push({ t: [a + .18, b - .1], s: 9, m: 'hold' }); } }
    for (const m of ((AUTO[f] && AUTO[f].vib) || [])) if (!man.some(x => Math.abs(x.t[0] - m.t[0]) < .4)) out.push(m);      /* 자동 제안 진동(RUSH 마지막 10회 등): 직접 찍은 것과 겹치지 않을 때만 */
    return out; }
  function vibTbl(f) { const o = TUNE[f], L = ((o && o.vib) || []).concat(dropVib(f)); if (!L.length) return null; const key = window.ONI2VIBREV + '|' + L.length; if (VBT[f] && VBT[f].k === key) return VBT[f].t;
    const M = L.map(vibNorm).filter(m => m && m.t && m.t.length), N = Math.ceil(Math.max(...M.map(m => m.t[m.t.length - 1])) * 30) + 20, a = new Uint8Array(N);
    for (const m of M) { const i0 = Math.round(m.t[0] * 30), S = Math.max(1, Math.min(9, m.s || 9)), lo = Math.max(1, Math.round(S / 3));
      if (m.t.length > 1) { const i1 = Math.round(m.t[1] * 30); for (let i = i0; i < i1 && i < N; i++) a[i] = Math.max(a[i], m.m === 'hold' ? S : Math.round(lo + (S - lo) * (i - i0) / Math.max(1, i1 - i0 - 1))); }      /* m:'hold' = 이어짐(처음부터 끝까지 같은 세기), 아니면 크레셴도 */
      else for (let k = 0; k < 18 && i0 + k < N; k++) a[i0 + k] = Math.max(a[i0 + k], Math.round(S * Math.pow(1 - k / 18, .6))); }
    VBT[f] = { k: key, t: a }; return a; }
  let vbOn = 0, vbPh = 0, vbBuzz = 0;
  function vibFrame(a) { if (!a || document.body.classList.contains('novib') || window.__hold) { if (vbOn) { vbOn = 0; if (!SHK) MCH.style.translate = ''; } return; }
    const HX = window.HYPER ? 2 : 1; vbOn = 1; vbPh ^= 1; const r = a * HX / 9 * MCH.offsetWidth * .006, dx = (vbPh ? 1 : -1) * r * (.6 + .4 * Math.random()), dy = (Math.random() - .5) * r * 1.2; MCH.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
    const now = performance.now(); if (navigator.vibrate && a * HX >= 5 && now - vbBuzz > 250 / HX && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) { vbBuzz = now; try { navigator.vibrate(a * HX >= 8 ? 120 * HX : 60 * HX); } catch (e) { } } }      /* 999lite 와 같은 흔들림 · 세기 5 이상이면 휴대폰도 진동 */
  /* 기기 흔들림(2026-12-06 사용자: 999 보다 프레임이 적고 끊김): 화면 그리기 주기(rAF, 초당 60번)마다 갱신.
     세기 = 찍은 진동 표(초당 30칸)를 프레임 사이로 이어서 + 쾅(shake) 중 큰 것. 움직임 = 좌우로 튀는 대신 부드러운 약 16Hz 진동(세기에 작은 흔들림을 섞음). 휴대폰 진동 규칙은 그대로(세기 5 이상) */
  let vbW = 0, vbWt = 0;
  function vibLoop(now) { requestAnimationFrame(vibLoop); vibStep(now); }
  function vibStep(now) {
    if (!MCH) return; if (document.body.classList.contains('novib') || window.__hold) { if (vbOn || SHK) { vbOn = 0; SHK = null; MCH.style.translate = ''; } return; }
    const p = play_; let a = 0;
    if (p && p.tk === tok && p.v && !p.v.paused) { const tb = vibTbl(p.clip.file); if (tb) { const ft = tf(p) * 30, i = Math.floor(ft); if (i >= 0 && i < tb.length) a = tb[i] + ((i + 1 < tb.length ? tb[i + 1] : 0) - tb[i]) * (ft - i); } }
    if (now - vbWt > 500 || !vbW) { vbW = MCH.offsetWidth || 400; vbWt = now; }      /* 폭은 0.5초마다만 읽음(매 프레임 읽으면 레이아웃 계산) */
    const HX = window.HYPER ? 2 : 1; let r = a * HX / 9 * vbW * .006; const sk = SHK;
    if (sk) { const k = (now - sk.t0) / sk.d; if (k >= 1) SHK = null; else r = Math.max(r, sk.a * Math.pow(1 - k, .6) * vbW * .006); }
    if (r < .06) { if (vbOn) { vbOn = 0; MCH.style.translate = ''; } return; }
    vbOn = 1; const tt = now / 1000, w = tt * 2 * Math.PI * 16, jit = .78 + .22 * Math.sin(tt * 37.7) * Math.sin(tt * 23.3 + 1.1);
    MCH.style.translate = (Math.sin(w) * r * jit).toFixed(2) + 'px ' + (Math.sin(w * 1.37 + 1.7) * r * .55 * jit).toFixed(2) + 'px';
    if (a && navigator.vibrate && a * HX >= 5 && now - vbBuzz > 250 / HX && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) { vbBuzz = now; try { navigator.vibrate(a * HX >= 8 ? 120 * HX : 60 * HX); } catch (e) { } } }
  requestAnimationFrame(vibLoop); window.ONI2VIB = { step: () => vibStep(performance.now()) };      /* step: 시험용(한 번 계산) */
  function shake(ms, a) { if (document.body.classList.contains('novib') || window.__hold) return; const H = window.HYPER ? 2 : 1, now = performance.now(); if (SHK && now - SHK.t0 < SHK.d && SHK.a > a * H) return; SHK = { t0: now, d: Math.max(250, ms) * (H > 1 ? 1.4 : 1), a: a * H }; }      /* 움직임은 vibLoop 가 그림 */
  const vib = p => { try { if (document.body.classList.contains('novib')) return; const tot = Array.isArray(p) ? p.reduce((x, y) => x + y, 0) : (+p || 0); shake(Math.min(1800, tot + 150), tot >= 600 ? 9 : tot >= 200 ? 7 : 5);
    if (navigator.vibrate && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) navigator.vibrate(window.HYPER ? (Array.isArray(p) ? p.map((x, i) => i % 2 ? x : x * 2) : p * 2) : p); } catch (e) { } };      /* 한 번도 누르기 전엔 브라우저가 막고 오류를 냄 */

  /* ── 게임 흐름 ── 통상: 돌리는 동안은 통상 회전 영상, 8초 동안 안 돌리면 대기 화면으로 */
  /* 통상으로 돌아오면(RUSH 끝 · 꽝 · 당첨 뒤) 통상 회전 영상, 3초 동안 안 돌리면 0.5초 페이드로 대기 화면 */
  let lastSpin = 0, FADEQ = false, XF = null;
  function showSpin(ms) { lastSpin = Date.now(); const my = lastSpin; if (IDLECUT && play_ && play_.clip.src === F.normal) { IDLECUT = 0; play(F.normal, null, '통상 회전'); }      /* 대기로 끊어 둔 직후 다시 돌림: 통상 회전을 다시(드묾) */ else if (!((play_ && play_.clip.src === F.normal) || (WANT === F.normal && (play_ || Date.now() - WANTT < 4000)))) {      /* 통상 회전 시작이 실패해 아무것도 안 나오는 채 4초 지나면 다시 틂(2026-12-07: 전엔 WANT 만 남아 다음 리치까지 화면이 비었음) */ if (play_ && play_.clip.src === F.idle && cutLoop(.3)) { WANT = F.normal; prep(F.normal); const p0 = play_; setTimeout(() => { if (play_ === p0 && WANT === F.normal) play(F.normal, null, '통상 회전'); }, 300); } else play(F.normal, null, '통상 회전'); }      /* 대기 → 통상 회전: 0.3초 뒤에서 끊고 붙여 흘러서 넘어감 */
    setTimeout(() => { if (lastSpin !== my) return; if (S.state === 'normal' && !S.busy && !S.auto && play_ && play_.clip.src === F.normal) { if (cutLoop(.3)) { IDLECUT = my; prep(F.idle); const p0 = play_; setTimeout(() => { if (IDLECUT === my) IDLECUT = 0; if (play_ === p0 && lastSpin === my && S.state === 'normal' && !S.busy && !S.auto) { FADEQ = true; play(F.idle, null, '대기'); } }, 300); } else { FADEQ = true; play(F.idle, null, '대기'); } } }, ms || 8000); }      /* 통상 회전 → 대기도 같은 방식 */
  function normal(first) { CTX = null; S.busy = false; S.chain = 0; S.rushSkip = S.rushSwitch = null; set('normal'); if (HOOK.seqEnd) HOOK.seqEnd(); if (first && !S.auto) play(F.idle, null, '대기'); else showSpin(S.auto ? 0 : 3000); if (S.auto) setTimeout(spin, 400 / Math.min(4, S.spd)); }
  function canSpin() { return !(HOOK.canSpin && !HOOK.canSpin()); }
  function spin() {
    if (window.__hold && S.auto && S.state === 'normal' && !S.busy) return void setTimeout(spin, 600);      /* 화면이 가려진 동안 AUTO 는 쉼 */
    if (S.state !== 'normal' || S.busy || !canSpin()) return; showSpin(); S.busy = true; S.rot++; spent(1);
    const OS = window.OSRC, svh = OS ? OS.normal() : null; if (OS) S.svHit = svh && svh !== 'lose' ? svh : null;      /* 오니 챌린지(서버 지갑): 당첨·종류는 서버가 정함 */
    const hit = OS ? !!S.svHit : (S.force || RND() < P_NORMAL * S.mult), reach = !hit && S.spd < 20 && RND() < P_REACH && (REACH.length || GX1.length); S.force = false; gpush(); hud(); hesoIn(); if (!hit) cuSpinMiss(); if (hit || reach) hist('spin', { hit: !!hit, reach: !!reach, rot: S.rot });
    PRE = null; if ((hit || reach) && S.spd < 20) { try { const rt = hit ? winRoute() : route('lose'); PRE = { k: hit ? 'win' : 'lose', rt, rot: S.rot, at: performance.now() + ((S.rq > 0 ? 350 : 900) + 500) / Math.min(4, S.spd) }; prePrep(); } catch (e) { PRE = null; } }      /* 첫 연출이 시작될 시점(아래 done 의 지연)에 통상 회전을 끊고 붙임 */
    const done = () => setTimeout(() => hit ? win() /* 통상 첫 당첨 연출 시작 진동 없앰(사용자 2026-12-06) */ : reach ? lose() : (S.busy = false, S.auto ? setTimeout(spin, Math.max(0, 250 / S.spd)) : S.rq > 0 && (S.rq--, setTimeout(spin, 0))), hit || reach ? 500 / Math.min(4, S.spd) : 0);
    if (S.spd >= 20 && !hit) { if (T.tot % 20 === 0) save(); return done(); }
    setTimeout(done, (S.rq > 0 ? 350 : 900) / Math.min(4, S.spd));      /* 연타로 쌓인 회전은 짧게(999 의 RQ 와 같음) */
  }
  function queueSpin() { if (S.state !== 'normal') return; if (!S.busy) return spin(); S.rq = Math.min(3, (S.rq || 0) + 1); }      /* 회전 중에 누르면 버리지 않고 최대 3번 쌓아 둠(999 와 같음, 2026-12-06 — 전엔 0.9초 동안 누른 것이 무시됨) */
  function lose(r, g) { S.rq = 0; set('reach'); const pre = !r && !g ? preTake('lose') : (PRE = null); let rt = r ? null : pre ? pre.rt : route('lose', g); rt = merihari(rt, () => route('lose', g)); cuLose(rt); if (rt) { const L = rt.list.map(c => [c, '꽝: ' + (c.name || c.n || '')]); if (rt.end === 'lose') L.push([F.lose, 'lose']); return seq(L, normal); } if (!r && !REACH.length) return normal(); r = r || pick(REACH); seq([[r, '꽝 리치: ' + r.name], [F.lose, 'lose']], normal); }
  function firstHit(kind) { T.first++; if (HOOK.first) HOOK.first(kind); }
  /* 미리 고른 길(2026-12-06 아이폰 전환 렉): 회전 결과가 정해지는 순간 길을 골라 첫 영상을 미리 받기 시작 — 예전엔 0.9초 뒤 win()/lose() 에서 고르고 그때 받기 시작해 휴대폰에선 몇 초 멈춤 */
  let PRE = null; const preTake = k => { const P = PRE; PRE = null; return P && P.k === k && P.rot === S.rot ? P : null; };
  function winRoute(w, from, g) { let rt = (w || from === 'judge') ? null : route('win', g);
    const nat = r => r && (r.end === 'count3000' || r.end === 'hakugeicount3000'), SVH = S.svHit; S.svHit = null; S.svEnter = SVH ? SVH[0] === 'r' : null;
    if (SVH && rt) { const want = SVH[0] === '3'; for (let i = 0; i < 40 && nat(rt) !== want; i++) { if (want && i > 12 && C777) break; rt = route('win') || rt; } }      /* 서버 지갑: 3000 인지 아닌지는 서버가 정함 → 길을 다시 고름(3000 은 저절로 3000 길 또는 change 777). 3000 이면 저절로 3000 길을 14번까지 찾음(약 92% → 백경 ≈ 당첨의 5%, 2026-12-17; 예전 6번 ≈ 66%) */
    else if (rt && !g && nat(rt) && RND() >= Math.min(1, P3K_NAT / P3NAT)) for (let i = 0; i < 12 && nat(rt); i++) rt = route('win') || rt;      /* 저절로 3000 은 P3K_NAT(9%) 만 남김 */
    const HK = r => r && r.end === 'hakugeicount3000';      /* 백경토벌 3000 길은 프리미엄 커스텀이 바꾸지 않음(신고 2026-12-06: 프리미엄 켜면 백경이 4만 회전에 0번) */
    if (CU.premium && rt && !g && nat(rt) && !rt.list.some(c => PREM.test(c.n || ''))) { const hk = HK(rt); for (let i = 0; i < 30; i++) { const r2 = route('win'); if (r2 && nat(r2) && (!hk || HK(r2)) && r2.list.some(c => PREM.test(c.n || ''))) { rt = r2; break; } } }      /* 백경 3000 이면 빌헬름이 든 백경 길로(백경 자체는 그대로 나옴), 그 밖의 3000 은 프리미엄이 든 길(백경 빌헬름 포함)로 */      /* プレミア 커스텀: 3000 길 안에서 프리미엄 연출이 든 길을 고름(3000 비율은 그대로, 2026-12-05 검수: 전엔 소리만 바뀌었음) */
    /* '프리미엄 연출 업'(prem3) 삭제(사용자 2026-12-07: 실기 커스텀 '프리미엄 업'과 겹침) */
    if (SVH && rt && SVH[0] !== '3' && nat(rt)) rt = { list: rt.list.filter(c => !/^(bonus3000|hakugei3000)$/.test(c.n || '')), end: 'judge' };      /* 서버가 3000 이 아니라는데 3000 길만 나옴: 3000 화면은 빼고 judge 로 */
    if (SVH && SVH[0] === '3' && (!rt || (!nat(rt) && !C777))) rt = { list: rt ? rt.list : [], end: 'count3000' };      /* 서버가 3000 인데 길을 못 만듦: 바로 3000 계수 → RUSH (돈은 서버와 같게) */
    if (rt && !nat(rt) && C777 && (SVH ? SVH[0] === '3' : RND() < (P3K - P3K_NAT) / (1 - P3K_NAT))) {      /* change 777: 이 당첨을 3000 으로 승격 → bonus3000 → 3000 계수 → RUSH */
      const b3 = RZG.GR.find(x => x.n === 'bonus3000'); rt = { list: rt.list.concat([C777], b3 ? [b3] : []), end: 'count3000' };
    }
    return rt; }
  function win(w, from, g) { S.rq = 0;
    set('win'); firstHit('n'); const pre = !w && from == null && !g ? preTake('win') : (PRE = null); let rt = pre ? pre.rt : winRoute(w, from, g);
    { const hkL = r => r && r.list && r.list.some(c => /^hakugei (lose|revival)/.test((c.n || c.name || '').trim())); if (S.flowWin && hkL(rt)) for (let i = 0; i < 200; i++) { const r2 = route('win', g); if (r2 && !hkL(r2) && r2.end === rt.end) { rt = r2; break; } } }      /* SKIP(다음 당첨까지)의 백경은 win 분기만(사용자 2026-12-17): 당첨 길 중 '백경 꽝 → 부활 → 당첨'(백경 당첨의 약 9%)은 같은 끝(3000 등)의 다른 길로 바꿈. 평범한 회전은 그대로 */
    cuWin(rt);
    if (S.flowWin) { S.flowWin = 0; const c1 = rt && rt.list[0]; if (c1) return flowTo(c1, () => winRun(rt, w, from)); }      /* SKIP(다음 당첨까지): 통상 회전 영상 끝에 당첨 첫 영상을 붙인 뒤 넘어감(2026-12-06) */
    winRun(rt, w, from);
  }
  function winRun(rt, w, from) {
    if (rt) {
      const L = rt.list.map(c => [c, '당첨: ' + (c.name || c.n || '')]);
      if (rt.end === 'count3000' || rt.end === 'hakugeicount3000') { const hk = rt.end === 'hakugeicount3000'; return seq(L, () => { set('bonus'); play(hk ? F.hakugeiCount : F.count3000, () => { paid(3000, hk ? 'hakugei 3000 bonus' : '3000 bonus'); S.rot = 0; rushEntry(); }, hk ? 'hakugei 3000 계수' : '3000 계수'); prepSoon(F.rushIntro); }, hk ? F.hakugeiCount : F.count3000); }
      return seq(L, () => bonus(), JN());
    }
    w = w || (NWIN.length ? pick(NWIN) : null); const L = []; if (w && from !== 'judge') L.push([w, '당첨 연출: ' + w.name]); seq(L, () => bonus(), JN());
  }
  /* judge 뒤 흐름: graph.js 가 judge intro 부터 길을 고름(RUSH 진입 = 'win', 실패 = 'lose') */
  const JN = () => RZG.GR.find(g => g.n === 'judge intro' && g.S.includes('judge')) || null;      /* judge 는 늘 judge intro 부터 */
  function bonus(force) {
    set('bonus'); const sve = S.svEnter; S.svEnter = null; const enter = force ? force === 'rezero' : sve != null ? sve : RND() < P_ENTER, jn = RZG.GR.find(g => g.n === 'judge intro' && g.S.includes('judge')), rt = jn && route(enter ? 'win' : 'lose', jn);
    if (!CTX) CTX = { win: true, big: false, list: [], drop: -1, used: {} }; CTX.rushSure = !!enter;      /* 위화감은 RUSH 가 확정일 때만(違和感発生でRUSH濃厚) */
    if (rt) { const ch = rt.list.some(c => c.n === 'challenge bonus');      /* 편의점 길의 로고 낙하 = data/tune.json 의 live54 낙하(원본 15.03~19.10, 사용자 2026-12-05) */ return seq(rt.list.map(c => [c, 'judge: ' + (c.name || c.n || '')]), () => { if (enter && !ch) return rezeroCount(rt.list.some(c => /count/.test(c.n || ''))); paid(1500, ch ? 'challenge bonus' : 're:zero bonus'); S.rot = 0; enter ? rushEntry() : normal(); }, !enter ? F.normal : ch ? F.rushIntro : rt.list.some(c => /count/.test(c.n || '')) ? (itPick(S.pendMode || S.fixMode || 'oni', 0) || F.select[S.pendMode || S.fixMode || 'oni']) : F.rezeroCount); }      /* 길 끝 다음 영상(계수·intro)도 미리 이어 붙임(2026-12-06) */
    play(F.judge, () => bonus0(enter), 'judge intro'); prepSoon(enter ? F.rezero : F.challenge);
  }
  function bonus0(enter) {
    if (enter) { play(F.rezero, rezeroCount, 're:zero bonus'); prepSoon(F.rezeroCount); }
    else seq([[F.challenge, 'challenge bonus + last chance'], [F.lcLose, 'last chance 실패']], () => { paid(1500, 'challenge bonus');      /* challenge bonus = 1500 (서버 지갑과 같게) */ S.rot = 0; normal(); }, F.normal);
  }
  /* re:zero bonus 당첨 → 'rezero bonus1500count redo' 계수(PUSH = 모드 고르기, 기본 oni) → 바로 rush_(모드)_intro → RUSH (사용자 2026-12-05) */
  function rezeroCount(counted) {      /* counted: 길에 이미 계수가 들어 있음(편의점 → count1500 direct) → 계수 없이 바로 intro */
    set('bonus'); if (!counted) S.pendMode = null;
    const go = () => {
      paid(1500, 're:zero bonus'); S.rot = 0; S.chain = 0; S.rushPt = 0; T.rushN++; if (HOOK.rushIn) HOOK.rushIn(); save();
      S.mode = S.pendMode || S.fixMode || 'oni'; S.pendMode = null; const it = itPick(S.mode, 0); S.itPre = null;
      it ? play(it, () => rush(), 'rush_' + S.mode + '_intro') : play(F.select[S.mode], () => rush(), 'select rush_' + S.mode); prepSoon(boneFirst);      /* intro 중에 뼈대 첫 장면을 이어 붙여 둠(2026-12-06 휴대폰 RUSH 시작 멈춤) */
    };
    if (counted) return go(); play(F.rezeroCount, go, 're:zero bonus 1500 계수'); prepSoon(() => { const m = S.pendMode || S.fixMode || 'oni'; return itPick(m, 0) || F.select[m]; });      /* 계수 중에 intro 를 미리(PUSH 로 모드를 바꾸면 다시 예약) */
  }
  /* RUSH intro 를 미리 골라 둠(같은 모드면 같은 영상) · RUSH 뼈대 첫 장면 — 앞 영상 끝에 이어 붙여 찾아가기(아이폰 ≈0.5초 멈춤) 없이 넘어가게 (2026-12-06) */
  function itPick(m, from) { const P = S.itPre; if (P && P.m === m && P.from === from) return P.it; const it = RZR.introFor(m, from, RND); S.itPre = { m, from, it }; return it; }
  /* 지금 영상을 0.25초 뒤에서 끊고 c1 을 그 자리에 붙인 뒤 go() — go 가 c1 을 틀면 찾아가기 없이 흘러감. MSE 가 아니거나 못 끊으면 바로 go() (2026-12-06) */
  let FLOWING = 0;      /* flowTo 가 붙이는 중: 대기↔통상 미리 받기 타이머가 예약을 덮어쓰지 않게 */
  function flowTo(c1, go) { const p0 = play_, tk = tok; if (!MX.on || !p0 || p0.toff == null || !c1 || p0.v !== MX.v || MX.v.paused || !MX.cut(MX.time() + .4)) return go();
    p0.cb = null; p0.jmp = 1; p0.clip = Object.assign({}, p0.clip, { onTime: null }); FLOWING = 1; let done = 0; const fin = () => { if (done) return; done = 1; FLOWING = 0; clearTimeout(k); if (tok === tk) go(); }, k = setTimeout(fin, 2500);      /* 붙이기가 늦으면 그냥 넘어감 */
    Promise.resolve(prep(c1)).then(fin, fin); }
  function boneAt(m, L) { const B0 = F.bone[m]; if (!B0) return null; const PS0 = B0.parts || [{ id: B0.id, a: B0.a, b: B0.b, r0: ST - 1, r1: 0 }], p = PS0.find(p => !(p.r1 > L)); return p ? { id: p.id, a: tOf(p, Math.min(p.r0, L)), b: p.b, minCover: .25 } : null; }      /* rush(…, from=L) 의 첫 조각과 같은 장면 */
  function boneFirst() { const B0 = F.bone[S.mode]; if (!B0) return null; const P0 = B0.parts ? B0.parts[0] : { id: B0.id, a: B0.a, b: B0.b, r0: ST - 1, r1: 0 }; return { id: P0.id, a: tOf(P0, P0.r0), b: P0.b, minCover: .25 }; }
  function rushEntry() {
    S.chain = 0; S.rushPt = 0; T.rushN++; if (HOOK.rushIn) HOOK.rushIn(); save(); set('bonus');
    play(F.rushIntro, () => {
      const fix = S.pendMode || S.fixMode; S.pendMode = null; if (fix) { S.mode = fix; play(F.select[fix], () => rush(), 'select rush_' + fix); return prepSoon(boneFirst); }
      set('select'); const f = $('sel'); f.style.display = 'block'; f.src = 'rush_select.html?v=' + (window.BUILD || ''); V[cur].pause(); if (MX.on) MX.leave();
      /* 2026-12-09 신고 9(RUSH 중 멈춤): 고르기 화면에서 결정을 눌러도 안 넘어가 25초 넘게 멈춤 — 고르는 창이 안 열렸거나 결정 신호를 못 받은 경우.
         고르기는 pick() 한 곳으로 모으고, 결정(PUSH·SKIP)을 눌렀는데 2.5초 안에 안 넘어가면 지금 앞에 온 모드(없으면 지금 모드)로 직접 넘어감(SELT).
         고른 뒤 선택 영상이 12초 안에 안 끝나도 RUSH 로 넘어감 */
      let picked = 0, qi = 0, went = 0;
      const pick = m => { if (picked || S.state !== 'select') return; picked = 1; SELPICK = null; clearTimeout(SELT); SELT = 0; clearInterval(qi); f.style.display = 'none'; f.src = 'about:blank';
        S.mode = F.select[m] ? m : (F.select[S.mode] ? S.mode : 'oni'); const go = () => { if (went) return; went = 1; rush(); };
        play(F.select[S.mode], go, 'select rush_' + S.mode); prepSoon(boneFirst); setTimeout(() => { if (!went && S.state === 'select') { hist('SELFIX', { at: null }); go(); } }, 12000); };
      SELPICK = pick;
      f.onload = () => { const w = f.contentWindow; if (!w || !w.RushSelect) return; let qm = ''; clearInterval(qi); qi = setInterval(() => { try { if (S.state !== 'select' || f.style.display === 'none') return clearInterval(qi); const m = w.RushSelect.mode; if (m && m !== qm && F.select[m]) { qm = m; prep(F.select[m], true); } } catch (e) { clearInterval(qi); } }, 400);      /* 고르는 동안 앞에 온 모드의 선택 영상을 미리 받아 그 자리로 옮겨 둠 → 고른 뒤 찾아가기·받기 기다림 없음(2026-12-06) */
        w.addEventListener('rushselect', e => { setTimeout(() => pick(e.detail.mode), 0); }); };
    }, 'rush intro'); prepSoon(() => { const fix = S.pendMode || S.fixMode; return fix ? F.select[fix] : null; });      /* 모드가 정해져 있으면 그 모드 선택 영상을 미리 */
  }
  const rushDraw = () => { if (window.OSRC) { const r = OSRC.round(); S.svRound = r; return r && r[0] > 0 ? r[0] : 0; } for (let k = 1; k <= ST; k++) if (RND() < P_RUSH * Math.min(4, S.mult)) return k; return 0; };      /* 서버 지갑: RUSH 한 판(144회)의 당첨 회전은 서버가 정함 */
  /* RUSH 뼈대: 조각마다 남은 횟수 r0→r1. 꽝 회전에는 가짜 선고지가 끼어들고, 끝나면 그 자리부터 뼈대를 이어 감.
     뼈대 클립이 없으면(내보내기 전) 영상 없이 횟수만 넘김: 당첨이면 바로 당첨 흐름, 아니면 다음 조각 */
  /* 뼈대 영상 속 남은 횟수 시각표(rush_bone_keys.js, src/rush_bone_keys.py 가 영상의 GAME 숫자를 읽어 만듦): 횟수 L 이 처음 보이는 원본 시각. 없으면 조각 길이를 횟수로 나눠 어림 */
  const bKeys = p => { const R = window.RZBK || {}; let best = null; for (const k in R) { const [id, a] = k.split('@'); if (id === p.id && Math.abs(+a - p.a) < 10 && (!best || Math.abs(+a - p.a) < best[0])) best = [Math.abs(+a - p.a), R[k]]; } return best && best[1].left; };      /* 뼈대 시작을 marks 로 옮겨도 같은 시각표를 찾음 */
  const KS = {}; const kInfo = p => { const id = p.id + '@' + (+p.a); if (id in KS) return KS[id]; const k = bKeys(p); if (!k) return KS[id] = null; const L = Object.keys(k).map(Number).filter(x => k[x] >= p.a - .05 && k[x] <= p.b + .05).sort((x, y) => y - x); if (L.length < 2) return KS[id] = null; const gap = (k[L[L.length - 1]] - k[L[0]]) / (L[0] - L[L.length - 1]); return KS[id] = { k, L, gap }; };
  /* 횟수 L 이 처음 보이는 원본 시각: 읽은 값이 있으면 그대로, 없으면 가장 가까운 읽은 값에서 평균 회전 간격으로 이어 붙임(시각 순서가 뒤집히지 않게). 읽은 값이 없는 조각은 길이를 횟수로 나눔 */
  const tOf = (p, L) => { const I = kInfo(p); if (!I) return p.a + (p.r0 - L) * (p.b - p.a) / (p.r0 - p.r1 + 1); if (I.k[L] != null) return Math.max(p.a, Math.min(p.b - .05, I.k[L]));      /* 읽은 시각이 조각 시작보다 앞이면 조각 안으로(emilia 뼈대 143·142회, 2026-12-07) */ let n = I.L[0]; for (const x of I.L) if (Math.abs(x - L) < Math.abs(n - L)) n = x; return Math.max(p.a, Math.min(p.b - .05, I.k[n] + (n - L) * I.gap)); };
  const leftAt = (p, t) => { let L = p.r0; for (let x = p.r0; x >= p.r1; x--) { if (tOf(p, x) <= t + .01) L = x; else break; } return L; };
  /* from = 이 남은 횟수부터 시작(RUSH 중 OK 로 모드를 바꿀 때 · 같은 당첨 회전 유지) */
  function rush(re, pre, from) {
    if (!re) S.chain++; if (S.chain > T.max) { T.max = S.chain; save(); } S.left = from != null ? from : ST; set('rush'); if (from == null) { S.rwPre = null; S.totPre = undefined; }      /* 새 판: 미리 정한 당첨 연출·TOTAL 버림(모드 바꾸기는 같은 판이라 그대로) */ const hitSpin = pre != null ? pre : rushDraw(); if (from == null || !S.rk) { S.rk = hitSpin ? (window.OSRC && S.svRound ? S.svRound[1] || '1500' : pickKind()) : null; S.ramt = window.OSRC && S.svRound && hitSpin ? S.svRound[2] : null; }      /* RUSH 당첨 종류를 미리 정함(선고지가 6000 을 알아야 해서). 비율은 rush.js SPLIT 그대로 */
    const B0 = F.bone[S.mode], PS0 = B0.parts || [{ id: B0.id, a: B0.a, b: B0.b, r0: ST - 1, r1: 0 }], hitLeft = hitSpin ? ST - hitSpin : -1, fp = S.spd >= 20 || CU.r.nashi ? 0 : (RZR.FAKE_P[S.mode] || 0), PS = [];
    for (const p of PS0) {
      if (from != null && p.r1 > from) continue; let r0 = from != null ? Math.min(p.r0, from) : p.r0;
      for (let L = r0 - 1; L > p.r1; L--) { if (L <= hitLeft + 1) break; if (fp && RND() < fp) { const fk = RZR.fake(S.mode, RND); if (fk) { PS.push({ id: p.id, a: tOf(p, r0), b: tOf(p, L - 1), r0, r1: L, base: p }); PS.push({ fake: fk }); r0 = L - 1; } } }
      PS.push({ id: p.id, a: tOf(p, r0), b: p.b, r0, r1: p.r1, base: p });
    }
    let pi = 0; const rtok = () => tok;
    /* SKIP: 가짜 선고지·조각 이음매에서 멈추지 않고 당첨이면 바로 당첨, 꽝이면 바로 RUSH 끝 */
    S.rushSkip = () => { S.rushSkip = S.rushSwitch = null; if (OVL) ovlClose(); const c1 = hitSpin ? (rwPlan(hitSpin).p.list[0] || null) : (S.totPre === undefined ? (S.totPre = RZR.total(S.mode, RND)) : S.totPre);
      flowTo(c1, () => { tok++; play_ = null; if (hitSpin) { S.left = hitLeft; hud(); rushWin(hitSpin, S.rk); } else { S.left = 0; hud(); rushEnd(); } }); };      /* 당첨 첫 영상 · TOTAL 을 이어 붙인 뒤 넘어감(2026-12-06) */
    S.rushSwitch = m => { if (!F.bone[m]) return; S.rushSkip = S.rushSwitch = null; const L = Math.min(ST, S.left), go = () => { tok++; play_ = null; S.mode = m; rush(true, hitSpin, L); };
      /* 모드 바꾸기(2026-12-06): 지금 뼈대를 0.25초 뒤에서 끊고 새 모드 뼈대의 그 횟수 장면을 이어 붙인 뒤 넘어감 → 찾아가기 멈춤 없음 */
      flowTo(boneAt(m, L), go); };
    const nextOf = () => { const n = PS[pi]; if (n) return n.fake ? n.fake : { id: n.id, a: n.a, b: n.b, minCover: .25 }; if (hitSpin) { const P = rwPlan(hitSpin); return P && P.p.list[0]; } if (S.totPre === undefined) S.totPre = RZR.total(S.mode, RND); return S.totPre; };
    const nextPart = () => {
      if (pi >= PS.length) { S.rushSkip = S.rushSwitch = null; return rushEnd(); } const p = PS[pi++]; if (p.fake) { play(p.fake, nextPart, '가짜 선고지: ' + p.fake.name); prepSoon(nextOf, dly(p.fake)); return; }
      const inHere = hitSpin && hitLeft <= p.r0 && hitLeft >= p.r1; if (hitSpin && hitLeft > p.r0) return rushWin(hitSpin, S.rk);
      let fired = false;
      const hT = inHere ? tOf(p.base, hitLeft) : null;
      const clip = { id: p.id, a: p.a, b: inHere ? Math.min(p.b, Math.max(p.a + .3, hT + .02)) : p.b, minCover: .25, hitT: hT,      /* 당첨 회전이면 그 순간에 조각을 끝냄 → 당첨 연출이 끝에 이어 붙어 흐름(전엔 조각 한가운데서 끊고 찾아감, 2026-12-06) */ onTime(t) { if (inHere) cuRushTime(S.rp, t); const left = Math.max(p.r1, Math.min(p.r0, leftAt(p.base, t))); if (left !== S.left) { S.left = left; hud(); } if (inHere && left <= hitLeft && !fired) { fired = true; play_ = null; S.rushSkip = S.rushSwitch = null; rushWin(hitSpin, S.rk); } } };
      S.rp = { hitT: clip.hitT };
      const mp = ONI2C.map(clip, EXP);
      if (!mp) { missing(clipName(clip), 'RUSH ' + S.mode + ' 뼈대', '뼈대 클립 없음 — 영상 없이 넘김'); S.left = inHere ? hitLeft : p.r1; hud(); const tk = rtok(); return setTimeout(() => { if (tk === tok) inHere ? rushWin(hitSpin, S.rk) : nextPart(); }, 600); }
      if (mp.cover < .999) missing(clipName(clip), 'RUSH ' + S.mode + ' 뼈대', '뼈대 일부만 있음(' + Math.round(mp.cover * 100) + '%) — 없는 부분은 건너뜀');
      /* 영상이 끝났는데 당첨 회전에 못 닿았으면(뒷부분 클립이 없을 때) 바로 당첨으로 */
      play(clip, () => { if (inHere && !fired) { fired = true; S.left = hitLeft; S.rushSkip = S.rushSwitch = null; return rushWin(hitSpin, S.rk); } nextPart(); }, 'RUSH ' + S.mode + ' 뼈대 ' + pi + '/' + PS.length);
      prepSoon(inHere ? () => { const P = rwPlan(hitSpin); return P && P.p.list[0]; } : nextOf, dly(clip));      /* 짧은 조각은 일찍 예약 */      /* 이 조각에서 당첨이면 그 당첨 연출 첫 영상, 아니면 다음 조각(가짜 선고지·뼈대·TOTAL) */
    };
    nextPart();
  }
  const pickKind = () => { let r = RND(); for (const [k, p] of RZR.SPLIT) if ((r -= p) < 0) return k; return '1500'; };
  /* RUSH 당첨 연출을 미리 정함(2026-12-06 첫 영상 미리 받기): 당첨 회전(rushDraw, 서버 지갑이면 서버 값)은 한 번만 뽑고, 모드가 바뀌었으면 연출만 다시 고름 */
  function rwPlan(hs) { const P = S.rwPre; if (P && P.hs === hs && P.mode === S.mode) return P; const nx = P && P.hs === hs ? P.nx : rushDraw(), kind = S.rk, amtS = S.ramt;
    const p = RZR.plan(S.mode, RND, { prem: false, final: hs >= ST, last: hs >= ST - 4, kind, gold: nx > 0 && nx <= 2, amt: amtS }); return S.rwPre = { hs, nx, mode: S.mode, kind, p }; }
  function rushWin(hs, kind) {
    const PRW = rwPlan(hs); S.rwPre = null;      /* 미리 정한 것(없으면 지금 정함) */
    kind = kind || S.rk; S.rk = null; S.rp = null; const amtS = S.ramt; S.ramt = null;
    S.rushSkip = S.rushSwitch = null; if (OVL === 'rush') ovlClose(); set('rushwin');      /* RUSH 당첨 시작 진동 없앰(사용자 2026-12-06: 모든 첫 진동 삭제) */ const nx = PRW.nx, p = PRW.kind === kind ? PRW.p : RZR.plan(S.mode, RND, { prem: false, final: hs >= ST, last: hs >= ST - 4, kind, gold: nx > 0 && nx <= 2, amt: amtS }); if (amtS != null) p.amt = amtS;      /* 서버 지갑: 금액은 서버 값 */
    if (!p.list.length) { S.skipEn = false; msg('RUSH 당첨 ' + p.kind, 1500); const tk0 = tok; return setTimeout(() => { if (tk0 !== tok || S.state !== 'rushwin') return; S.rushPt += p.amt; paid(p.amt, 'RUSH ' + p.kind); rush(p.restart, nx); }, 1500); }
    for (const c of p.list) if (/^petel\w*\s*lv1\b/i.test((c.name || '').trim())) c.vibStart = [300, 80, 300, 80, 500];      /* petelgeus lv1 은 당첨일 때만 휴대폰 진동(실기) — 꽝·가짜 선고지엔 없음 */
    let L = p.list.map(c => [c, 'RUSH ' + (p.restart ? 'Re:Start' : p.amt) + ': ' + c.name]), fin = () => { if (p.amt) { S.rushPt += p.amt; paid(p.amt, 'RUSH ' + S.mode + ' ' + p.amt); } else { BPEND = 0; T.hits++; save(); hud(); } rush(p.restart, nx); }, CI = p.list.map((c, i) => /count_/.test(c.file || '') ? i : -1).filter(i => i >= 0); let ci = CI.length ? CI[0] : -1;
    if (ci >= 0 && p.amt && S.rushPt <= 30000 && S.rushPt + p.amt > 30000) L[ci] = [F.ending, 'ending bonus (RUSH 출옥 30,000 초과)'];      /* liveending bonus: 이번 지급으로 30,000발을 넘을 때 그 계수 대신 (사용자 2026-12-05) */
    if (S.skipEn) { S.skipEn = false; if (ci > 1) { const k = ci - 1; L = L.slice(k); ci -= k; CI = CI.map(i => i - k); } }      /* ボタン切り裂き: 당첨 연출을 건너뛰고 V(당첨 화면)·계수부터 */
    const boneHint = () => { const B0 = F.bone[S.mode]; if (!B0) return null; const P0 = B0.parts ? B0.parts[0] : { id: B0.id, a: B0.a, b: B0.b, r0: ST - 1, r1: 0 }; return { id: P0.id, a: tOf(P0, P0.r0), b: P0.b, minCover: .25 }; };      /* 당첨 연출 뒤 다시 도는 뼈대의 처음 */
    if (ci < 0) return seq(L, fin, boneHint()); S.pendMode = null;
    /* 계수가 둘인 길(1500 계수 → 승격 연출 → 6000 계수)은 마지막 계수가 끝난 뒤에만 고른 모드로 바꿈(2026-12-07: 첫 계수에서 바꾸면 승격 연출·6000 계수가 통째로 빠졌음) */
    const runC = (L, CI) => { const c = CI[0]; seq(L.slice(0, c + 1), () => { let rest = L.slice(c + 1); const C2 = CI.slice(1).map(i => i - (c + 1)); if (C2.length) return runC(rest, C2); if (S.pendMode && S.pendMode !== S.mode) { S.mode = S.pendMode; const it = RZR.introFor(S.mode, p.kind === '6000' ? 6000 : 1500, RND); rest = it ? [[it, 'RUSH ' + S.mode + ' intro (모드 변경)']] : []; } S.pendMode = null; seq(rest, fin, boneHint()); }, L[c + 1] ? L[c + 1][0] : boneHint()); }; runC(L, CI);      /* 계수 다음(보통 rush intro)도 미리 받음 */
  }
  function rushEnd() { S.rushSkip = S.rushSwitch = null; set('bonus'); const t = S.totPre !== undefined ? S.totPre : RZR.total(S.mode, RND); S.totPre = undefined; const fin = () => { msg('RUSH 종료 ' + S.chain + '連  TOTAL ' + S.rushPt.toLocaleString() + ' pt'); if (HOOK.rushEnd) HOOK.rushEnd(S.chain, S.rushPt); normal(); }; if (t) { play(t, fin, 'TOTAL: ' + t.name); prepSoon(F.normal); } else fin(); }      /* 검은 화면 없이 바로 통상 회전 영상 → 3초 뒤 대기 */
  /* 건너뛰기: ① 통상 대기 → 다음 당첨까지의 회전을 한 번에  ② RUSH 뼈대 → 당첨 회전으로(꽝이면 끝 2초 전)  ③ 그 밖 → 영상 끝 2초 전 */
  function skip() {
    const p = play_;
    if (S.state === 'normal' && window.OSRC) { if (S.busy || !canSpin()) return; S.busy = true; return OSRC.skip().then(k => { if (k == null || !window.OSRC) { S.busy = false; return; } S.rot += k + 1; spent(k + 1); const h = OSRC.normal(); S.svHit = h && h !== 'lose' ? h : null; gpush(); hud(); if (S.svHit) skipWin(k); else S.busy = false; }); }      /* SKIP 뒤 큰 진동 없앰(사용자 2026-12-06) */      /* 서버 지갑: 다음 당첨까지를 서버가 한 번에 확정 */
    if (S.state === 'normal') { if (S.busy || !canSpin()) return; let k = Math.max(1, Math.ceil(Math.log(1 - RND()) / Math.log(1 - Math.min(.9, P_NORMAL * S.mult)))); if (HOOK.skipCap) { const c = HOOK.skipCap(k); if (c < k) { S.rot += c; spent(c); gpush(); hud(); return; } } S.busy = true; S.rot += k; spent(k); gpush(); hud(); return skipWin(k - 1); }      /* SKIP 뒤 큰 진동 없앰(사용자 2026-12-06) */
    if (S.state === 'rush' && S.rushSkip) return S.rushSkip();
    if (!p || p.clip.loop || p.jmp) return; if (p.clip._sk) { if (Date.now() - (p.clip._skT || 0) > 350) endClip(); return; }      /* 끝부분에서 한 번 더 누르면 남은 1.5초를 기다리지 않고 바로 다음 연출로(사용자 2026-12-07 'SKIP 이 너무 느림'). 0.35초 안의 연타는 무시 */      /* 이미 SKIP 으로 끝부분에 와 있으면 또 건너뛰지 않음(2026-12-07 사용자: 연타하면 건너뛴 자리 영상이 한 번 더 재생 — 새 재생의 끝 시각이 조금 달라 목표가 0.35초 뒤로 다시 잡혔음) */ ballFlush(p); let to = (p.be != null ? p.be : p.clip.b) - 1.5;      /* 남기는 끝부분 2초 → 1.5초(2026-12-07) */ if (MX.on && MX.kf && p.toff != null) { const k = MX.kf(p.clip.file, to); if (k > tf(p) + .3 && to - k < 1.05) to = k; }      /* 키프레임에 맞춰 건너뜀(휴대폰에서 바로 그려짐, 2026-12-06) */ if (tf(p) < to && !(p.jto != null && p.jto >= to - .05)) jumpFlow(p, to, 1);
  }
  /* 통상 SKIP(다음 당첨까지): 항상 당첨 연출로 감 — 예외로 50% 확률로 hakugei 꽝 전투 하나를 먼저 보여 줌(사용자 2026-12-12: hakugei battle 의 긴장감).
     당첨 확률·회전 수·구슬(서버 지갑 포함)은 SKIP 순간에 이미 정해진 그대로, 보여 주는 것만 더함. 건너뛴 꽝 회전이 하나도 없으면(바로 다음 회전이 당첨) 끼우지 않음.
     예전(2026-12-07~11): 여러 꽝 연출을 최대 6개 섞고 '설정 → SKIP 시 꽝 분기 삭제' 토글이 있었음 → 신고 22('구슬 소모 없이 당첨될 때까지 연출이 계속 나옴')로 토글을 없애고 hakugei 만 남김 */
  const SK_HK = 0;      /* 2026-12-12 사용자 '꽝이 너무 많이 나와요' → 0(항상 바로 당첨). 예전 값 .5. window.__SKT = 숫자 로 시험(0~1) */
  function skipWin(loses) { const go = () => { S.flowWin = 1; win(); }, isHk = r => r.list.some(c => /hakugei/i.test(c.n || c.name || ''));
    const p = typeof window.__SKT === 'number' ? window.__SKT : SK_HK; if (!(loses >= 1) || RND() >= p) return go();
    let rt = null; try { for (let i = 0; i < 150 && !rt; i++) { const r = route('lose'); if (r && r.list && r.list.length && isHk(r)) rt = r; } } catch (e) { rt = null; } if (!rt) return go();
    const hit = S.svHit; set('reach'); cuLose(rt); hist('spin', { hit: false, reach: true, rot: S.rot, sk: 'hk' }); const L = rt.list.map(c => [c, '꽝: ' + (c.name || c.n || '')]); if (rt.end === 'lose') L.push([F.lose, 'lose']);
    seq(L, () => { CTX = null; S.svHit = hit; set('normal'); showSpin(); setTimeout(go, 800); }); }
  function seek5() { const p = play_; if (!p || p.clip.loop || p.jmp) return; let to = Math.min((p.be != null ? p.be : p.clip.b) - .3, Math.max(tf(p), p.jto || 0) + 5); if (MX.on && MX.kf && p.toff != null) { const k = MX.kf(p.clip.file, to); if (k > tf(p) + .3 && to - k < 1.05) to = k; } if (to > tf(p) + .3) jumpFlow(p, to); }
  /* SKIP 버튼 · Space (999 와 같음): 모드 고르기 → 결정 / 버튼 구간 → PUSH / 그 밖 → 건너뛰기 */
  let BSK = 0; function skipBtn(p) { if (p.clip.loop || p.jmp || Date.now() - BSK < 300) return; BSK = Date.now(); ballFlush(p); endClip(); }      /* battleSP·oniSP 의 b(버튼) 구간: 이 영상에 남은 버튼이 없으면 끝 1.5초 앞에 멈추지 않고 한 번에 다음 영상으로(사용자 2026-12-12 'b 구간에서 SKIP 이 바로바로 안 됨' — 예전엔 b 하나에 버튼→끝 1.5초 앞→다음 으로 세 번). 0.3초 안 연타는 한 번으로 */
  function pressSkip() { hist('SKIP', { at: play_ ? +tf(play_).toFixed(2) : null }); if (HOOK.comp && HOOK.comp()) return; if (selWin() || (S.state === 'select' && SELPICK)) return push(); if (FX.btn) return push(); const bi = btnIdle(); if (bi) { const p = play_, e = (p.be != null ? p.be : p.clip.b); if (bi.nx != null && bi.nx - .3 > tf(p) + .3 && bi.nx < e - .5 && !p.clip.loop && !p.jmp) { if (p.jto != null && p.jto >= bi.nx - .35) return;      /* 이미 그 버튼 앞으로 건너뛴 뒤(키프레임에 맞추느라 최대 1초 앞에서 시작)면 또 건너뛰지 않음 — 연타하면 같은 자리로 끝없이 되돌아갔음(2026-12-07 신고 6) */ return void jumpFlow(p, bi.nx - .3); } if (S.state !== 'rush' && btnLike(p.clip)) return skipBtn(p); return skip(); }      /* 버튼 구간을 아는 연출에서 버튼이 안 떠 있을 때: 다음 버튼 바로 앞으로(없으면 보통 건너뛰기) — 전엔 PUSH 로 보내 아무 일도 없었음(2026-12-07) */ if (btnTarget() != null) return push(); if (S.state !== 'rush' && play_ && btnLike(play_.clip)) return skipBtn(play_); skip(); }      /* 버튼 구간 기록이 없는 버튼 연출(red button3·onibutton 등)도 한 번에 다음으로 */
  function startAt(val) {
    if (!val || S.state === 'load' || S.state === 'select') return; tok++; play_ = null; S.busy = true; msg(''); if (BPEND) { T.out += BPEND; BPEND = 0; } const [k, a, b] = val.split(':');      /* 계수 도중 끊으면 이미 더한 구슬은 그 지급으로 마감 */
    if (k === 'judge') win(null, 'judge'); else if (k === 'rezero') bonus('rezero'); else if (k === 'challenge') bonus('challenge'); else if (k === 'rushIntro') rushEntry();
    else if (k === 'rush') { S.mode = a; S.chain = 0; S.rushPt = 0; rush(); } else if (k === 'rwin') { S.mode = a; if (!S.chain) { S.chain = 1; S.rushPt = 0; } rushWin(0, b); } else if (k === 'gwin') win(); else if (k === 'glose') lose();
  }
  function rushDirect() { if (S.state === 'normal' && !S.busy) { S.busy = true; tok++; play_ = null; firstHit('d'); rushEntry(); } }
  function begin() { if (BAL.c != null && !(window.RANK && RANK.on())) BAL.c = null; normal(true); }

  /* ── 커스텀 · 선고지 (사용자 2026-12-05, p-town 5094 의 게임성 커스터마이즈·선고지 표를 기기에 옮김) ──
     확률(당첨·RUSH)은 바꾸지 않고 '언제 무엇이 보이고 들리는지'만 바꿈. 시각 신호는 FX(Date.now 기준)로 기기 그림(led_preview)에 넘김.
     통상: 先バレ(입상 때 버튼 빨강 ≈40% · 무지개 = 3000 濃厚, 뽀큥) · 裏ボタン(先バレ 중 PUSH → 진동 = 찬스 업, 한 번 더 → 落ちブル) · 落ちブル(3000 濃厚)
           先読み(x1 도중 '딱' 반복 소리, 신뢰도 표: 노멀 10/50 · 先バレ 40/40 · 先読みチャンス 44/90 · 先読み無し 없음, 앞 = メリハリ OFF/ON)
           プレミアム(프리미엄 사운드, 3000+RUSH 濃厚) · リーチ後ロゴ(로고 전체 점등) · SP発展(mid 낙하 뒤 OK → 렘 웃음 = 鬼がかり 쪽 기대)
           弱系リーチ(연타 구간 PUSH 마다 마름모 램프 = 발전 찬스) · 告知ランプ(OK 길게 → 철퇴 색, 떼면 당첨일 때 색별 25/50/75/99%)
           絶望バトルSP 마지막 버튼에서 OK → 렘 고지(당첨일 때) · battleSP 중 OK → 헤소입상 특수 연출(당첨일 때 일부)
           メリハリ: 금색 연출은 당첨 길에만, 빨강 계열은 꽝 길에서 70% 덜 나옴(신뢰도 ↑)
     RUSH: 先バレ(당첨 3초 전 빨강 = 大当り 濃厚, 무지개 = 6000) · ボタン先バレ(PUSH 로 先バレ) · ボタン切り裂き(PUSH → 화면을 가르면 모든 연출 건너뛰고 6000)
           落ちブル(6000 濃厚) · 予告無し(가짜 선고지 없음, 선고지가 나오면 6000)  — 信頼度先バレ(보류 숫자)·違和感アップ은 보류 표시·違和感 영상이 없어 못 넣음 */
  const CU0 = { nMode: 'normal', prem3: false, premium: false, merihari: false, ochiburu: false, r: { sakibare: false, btnSakibare: false, ochiburu: false, nashi: false, iwakan: false } };
  const CU = Object.assign({}, CU0, LS('oni2Cust') || {}); CU.r = Object.assign({}, CU0.r, CU.r || {}); { const XG = ['sakibare', 'btnSakibare', 'iwakan', 'nashi'], on = XG.filter(k => CU.r[k]); if (on.length > 1) for (const k of on.slice(1)) CU.r[k] = false; }      /* 예전에 저장된 설정에 묶음 안 여러 개가 켜져 있으면 첫 번째만 */
  const cuSave = () => LS('oni2Cust', CU);
  const FX = {}; let CTX = null, SEQ = null;
  /* 효과음 음량 맞춤(2026-12-06 측정, 영상 음량 지도 목표 -14 LUFS 에 맞춰 큰 것만 줄임): heso -7.9 · laugh -6.9 · drop -12.7 LUFS */
  const SFXG = { heso: .5, laugh: .44, drop: .86 };
  const SFXN = {}; function sfx(n, g) { if (muted || S.spd >= 20) return; try { const a = new Audio('assets/sfx/' + n + '.m4a'); a.volume = Math.max(0, Math.min(1, (g || 1) * (SFXG[n] || 1) * VOL)); a.play().catch(() => { }); SFXN[n] = a; } catch (e) { } }
  const fast = () => S.spd >= 20;
  /* 꽝 리치 확률: 예전 1/14 중 93% 가 reach fail(약리치) 이었음 → reach fail 을 지우면서(2026-12-07) 다른 리치가 나오는 빈도는 그대로(1/14 × 7.25% ≈ 1/193) */
  const P_REACH = 1 / 193;
  /* 영상 속 버튼이 눌리는 순간(화면 번쩍임으로 잼, 클립 시각): buttonattack = 길게 누르는 동안 두 번 + 마지막 연타 → 12.34초 낙하(bdrop). TUNE[파일].bflash 가 있으면 그것 */
  const BFLASH = { 'clips_out/live51_00000.00.mp4': [8.93, 10.57, 11.73, 11.8, 11.87, 11.93] };
  const later = (ms, f) => { const c = CTX; setTimeout(() => { if (CTX === c) f(); }, ms); };
  /* 先バレ: 버튼을 빨강/무지개로 3.5초. win = 이 변동이 당첨인지(裏ボタン 진동 판단), big = 3000(통상)·6000(RUSH) */
  function sakibare(col, win, big) { FX.btn = col; FX.btnWin = win; FX.btnBig = big; FX.btnN = 0; const id = FX.btnId = Date.now(); sfx(col === 'rainbow' ? 'ppokyung_rainbow' : 'ppokyung'); setTimeout(() => { if (FX.btnId === id) FX.btn = null; }, 3500); }
  function drop() { FX.drop = Date.now(); sfx('drop'); vib([40, 30, 40]); }      /* 落ちブル: 사용자가 정리한 buttondrop 소리 */
  function lamp() { FX.rem = Date.now(); }
  /* 통상 先バレ 확률: 당첨 변동에서 a, 꽝 변동에서 b (신뢰도 약 40%가 되게) */
  const sbA = () => CU.nMode === 'sakibare' ? .6 : .22;
  const sbB = () => { const pn = Math.min(.5, P_NORMAL * S.mult); return sbA() * pn * (.6 / .4) / (1 - pn); };
  function cuSpinMiss() { if (fast() || S.state !== 'normal') return; if (RND() < sbB()) sakibare('red', false, false); }
  function hesoIn() { if (!fast()) FX.heso = Date.now() + 3000; }      /* 통상 회전(입상)마다 버튼 띠 연보라 3초 — 先バレ면 빨강·무지개가 덮음 */
  /* 당첨 길: 3000 이면 무지개·落ちブル·프리미엄이 나올 수 있음 */
  function cuWin(rt) {
    const big = !!rt && (rt.end === 'count3000' || rt.end === 'hakugeicount3000');
    CTX = { win: true, big, list: rt ? rt.list : [], drop: -1, used: {} };
    if (fast()) return;
    if (RND() < sbA()) sakibare(big && RND() < .35 ? 'rainbow' : 'red', true, big);
    if (big && RND() < (CU.premium ? .35 : .1)) later(500, () => sfx('premium'));
    if (big && RND() < (CU.ochiburu ? .45 : .15)) CTX.drop = Math.max(1, Math.floor(CTX.list.length * .6));
  }
  const PREM = /zenkaiten|autowin|omake|x3 rainbow|x3 intercept|goldrem|gold re|tadano emilia|special button|goldbutton|vilhelm/;      /* vilhelm(백경 빌헬름) = 프리미엄(사용자 2026-12-06) */
  function cuLose(rt) { CTX = { win: false, big: false, list: rt ? rt.list : [], drop: -1, used: {} }; }
  /* メリハリ: 꽝 길에 금색이 나오면 다시 고르고, 빨강 계열은 70% 다시 고름 */
  function merihari(rt, again) {
    if (!CU.merihari || !rt) return rt;
    for (let i = 0; i < 40; i++) { const n = rt.list.map(c => c.n || '').join(' '); if (/gold/i.test(n) || (i < 10 && /red/i.test(n) && RND() < .7)) { const r2 = again(); if (r2) rt = r2; else break; } else break; }
    return rt;
  }
  /* 先読み('딱' 반복) 신뢰도 → 꽝일 때 나오는 확률 */
  const SKY = { normal: [.10, .50], sakibare: [.40, .40], sakiyomiChance: [.44, .90] };
  function ttakP(win) { const T = SKY[CU.nMode]; if (!T) return 0; const tr = T[CU.merihari ? 1 : 0], a = .35, r = Math.min(.5, P_NORMAL * S.mult) / P_REACH;      /* 꽝 리치 1회당 당첨 수(전엔 옛 꽝 리치 1/14 고정 → 신뢰도가 표보다 높게 나옴, 2026-12-07) */ return win ? a : Math.min(.9, a * r * (1 - tr) / tr); }
  /* 길의 클립이 시작될 때 */
  function cuClip(c, i, list) {
    if (!CTX || fast() || S.state === 'rush' || S.state === 'rushwin') return; const n = (c.n || c.name || '').trim(), w = CTX.win;
    if (i === 0 && (/^x1\b/.test(n) || (c.S || []).includes('x1')) && RND() < ttakP(w)) later(900, () => sfx('ttak', .9));
    if (i === 1 && RND() < (w ? .3 : .015)) later(800, () => { FX.logo = Date.now() + 1600; });
    if (i === CTX.drop) later(1000, drop);
    if (CTX.rushSure && /^judge intro/.test(n) && RND() < .25) later(3000 + RND() * 9000, () => iwakan(IWP));      /* 押し合い時 위화감 */
    if (CTX.rushSure && /count/.test(n) && RND() < .35) later(3000 + RND() * 15000, () => iwakan(IWR));      /* ラウンド中 위화감 */
    if (i === 1 && RND() < (w ? .3 : .3 * Math.min(.5, P_NORMAL * S.mult) / P_REACH * (.47 / .53))) later(1500, () => { FX.puru = Date.now() + 1800; });      /* レムぷる: 미니 렘이 떨림, 신뢰도 약 53% */
  }
  /* 지금 길에서 이 클립 뒤로 鬼 계열이 나오는지 */
  const oniAhead = () => SEQ && SEQ.list.slice(SEQ.i).some(([c]) => /oni|鬼/i.test(c.n || c.name || ''));
  const curName = () => { const p = play_; return p ? ((p.clip.src && (p.clip.src.n || p.clip.src.name)) || p.clip.name || '').trim() : ''; };
  /* OK 버튼(통상 연출 중) */
  function cuOk() {
    if (!CTX || S.state === 'rush' || S.state === 'normal') return false; const n = curName(), w = CTX.win, u = CTX.used;
    if (/^mid\b|logo drop|onidrop/.test(n) && !u.laugh) { u.laugh = 1; const oa = oniAhead(); if (RND() < (w ? (oa ? .8 : .4) : (oa ? .25 : .05))) sfx('laugh'); return true; }      /* SP発展: 렘 웃음 */
    if (/goldbutton|button3|onibutton|oniSP버튼|last chance (red)?button/.test(n) && w && !u.lamp) { u.lamp = 1; lamp(); return true; }      /* 絶望バトルSP 마지막 버튼: 一発告知 */
    if (/battleSP/.test(n) && w && !u.heso && RND() < .5) { u.heso = 1; return heso(); }      /* SPリーチ中 · ヘソ入賞 특수 연출 */
    return false;
  }
  function heso() {
    const h = RZG.GR.find(g => /^헤소입상/.test(g.n || '')), p = play_, sq = SEQ; if (!h || !p || !sq) return false;
    const o = p.clip.src || p.clip, at = tf(p) + (p.clip.off || 0), back = Object.assign({}, o, { a: at }), nx = sq.nx;
    play(h, () => play(back, nx, (p.label || '') + ' (이어서)'), '헤소입상 특수 연출'); return true;
  }
  /* 告知ランプ: OK 를 뗄 때(기기 그림이 부름). 당첨 변동이면 철퇴 색 확률로 점등 */
  function okRelease(h, p) { return !!(CTX && CTX.win && (S.state === 'win') && RND() < p); }
  /* PUSH: 先バレ 중이면 裏ボタン, 연타 구간이면 마름모 램프 */
  function cuPush() {
    if (FX.btn) {
      FX.btnN++;
      if (FX.btnN === 1) { if (RND() < (FX.btnWin ? .75 : .02)) { FX.vib = Date.now() + 650; FX.vibd = 1; sfx('vib'); vib([90, 40, 90, 40, 120]); } }
      else if (FX.btnN === 2 && FX.btnBig && RND() < .6) drop();
      return true;
    }
    const p = play_; if (p && S.state !== 'rush') { const c = p.clip, m = ((DS[c.id] || {}).marks || []).find(m => !m.del && Math.abs(m.t - c.t) < .01); if ((m && isBB(m)) || /^(hakugei )?bb( |$)/.test(curName())) { const nx = SEQ && SEQ.list[SEQ.i], dev = nx && !/fail|lose|result/.test(nx[0].n || ''); if (RND() < (dev ? .45 : .06)) FX.dia = Date.now() + 450; } }
    return false;
  }
  /* RUSH: 당첨 회전이 있는 뼈대 조각이 돌 때(onTime) — 3초 전 先バレ, 1.6초 전 落ちブル */
  function cuRushTime(rp, t) {
    if (!rp || rp.hitT == null || fast()) return; const k = S.rk, six = k === '6000', left = rp.hitT - t, R2 = CU.r;
    if (!rp.sb && left <= 3.2 && left > 1) { rp.sb = 1; const p = R2.nashi && !six ? 0 : R2.sakibare ? (six ? .6 : .45) : .08; if (RND() < p) sakibare(six && RND() < .5 ? 'rainbow' : 'red', true, six); }
    if (!rp.iw && left <= 6 && left > 2.5) { rp.iw = 1; if (RND() < (R2.nashi && !six ? 0 : R2.iwakan ? .5 : .1)) iwakan(IWR); }      /* RUSH 위화감(당첨 직전, 違和感アップ 커스텀) */
    if (!rp.ob && left <= 1.6 && left > .3) { rp.ob = 1; if (six && RND() < (R2.ochiburu ? .75 : .35)) drop(); }      /* RUSH 6000 落ちブル 더 자주: .12→.35, 커스텀 .5→.75 (사용자 2026-12-08) */
  }
  /* RUSH 중 PUSH: ボタン先バレ(첫 PUSH) */
  function cuRushPush() {
    const rp = S.rp, p = play_; if (!rp || !p || S.state !== 'rush') return false; if (FX.btn) return cuPush();
    const t = tf(p) + (p.clip.off || 0), left = rp.hitT != null ? rp.hitT - t : Infinity, six = S.rk === '6000', R2 = CU.r; rp.n = (rp.n || 0) + 1;
    if (R2.btnSakibare && rp.n === 1) { if (left < 12 && (!R2.nashi || six) && RND() < .55) sakibare(six && RND() < .4 ? 'rainbow' : 'red', true, six); return R2.btnSakibare; }
    return R2.btnSakibare;      /* ボタン切り裂き 삭제(사용자 2026-12-08: SKIP 과 겹침) */
  }
  /* 위화감(違和感): 지금 연출 위에 겹쳐 일어나는 '현상' — 사용자 표(押し合い時·ラウンド中) 중 기기 그림·소리로 만들 수 있는 것만. 영상·음성이 필요한 것은 없음 */
  const IWP = ['off', 'mono', 'vib'];      /* 押し合い時: ランプ消灯 · 画面モノクロ · ボタン振動 */
  const IWR = ['puru', 'mute', 'vib', 'off', 'rem', 'char', 'ldrop', 'logoSp', 'dia0', 'star', 'noise', 'pause'];      /* ラウンド中: レムぷる · 消音 · ボタン振動 · ランプ消灯 · レムランプ · レムイルミ · タイトルロゴ動作 · 特殊点灯 · 結晶石消灯 · モーニングスター点滅 · 画面ノイズ · 映像一時停止 */
  function iwakan(L) {
    if (fast()) return; const k = L[Math.floor(RND() * L.length)], now = Date.now(), p = play_; FX.iw = { k, t: now }; console.log('[Oni2] 위화감', k);
    if (k === 'vib') { FX.vib = now + 650; sfx('vib'); vib([90, 40, 90, 40, 120]); }
    else if (k === 'rem') lamp();
    else if (k === 'ldrop') FX.ldrop = now;
    else if (k === 'mute') { if (p) { p.v.muted = true; setTimeout(() => { const q = play_; if (q && q.v === p.v) q.v.muted = muted || !!q.clip.mute; else p.v.muted = muted || !!p.clip.mute; }, 2500); } }
    else if (k === 'pause') { if (p) { p.fxPause = 1; p.v.pause(); setTimeout(() => { p.fxPause = 0; p.st = -1; p.stT = 0; if (play_ === p) p.v.play().catch(() => { }); }, 1500); } }
    else FX[k] = now + (k === 'puru' ? 1800 : k === 'noise' ? 1200 : 2500);
  }
  function setCust(o) { if (o.r) Object.assign(CU.r, o.r); for (const k in o) if (k !== 'r') CU[k] = o[k]; cuSave(); }

  window.Sim = { view, push, okPress, okRelease, selKey, selClick, get balls() { return BAL.c != null ? BAL.c : BAL.n; }, get EXP() { return EXP; }, S, F, get T() { return T; }, spin, skip, win, rushEntry, rush, endClip, startAt, get playing() { return play_ && { file: play_.clip.file, t: tf(play_), label: play_.label }; } };
  return { hist: () => HIST.slice(), route: () => SEQ ? SEQ.list.map(([c, l], i) => (i === SEQ.i - 1 ? '▶ ' : '') + l) : null, acWake, queueSpin, vib, charge(n) { if (n > 0) { S.rot += n; spent(n); gpush(); hud(); } }, MX, CU, setCust, FX, load, begin, spin, skip, seek5, push, pressSkip, selKey, startAt, rushDirect, resetStats, setVol, setMuted, save, hud, msg, cost, gpush,
    get T() { return T; }, S, F, HOOK, MNAME, ST, get muted() { return muted; }, get VOL() { return VOL; }, get busy() { return S.busy || S.state !== 'normal'; }, get playing() { return play_; }, get sel() { return !!selWin(); },
    get EXP() { return EXP; }, vabs, isBtnNow: () => btnTarget() != null, okPress, setChBalls, get chOn() { return BAL.c != null; }, get balls() { return BAL.c != null ? BAL.c : BAL.n; } };
})();
