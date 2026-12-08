/* Oni2 오니 챌린지 · 랭킹 — 999lite v.3 '구울 챌린지' 와 같은 규칙(100k · 회전율 14(사용자 2026-12-05) · 파산할 때까지 · DAY 4,000회전 · 컴플리트 99,999구슬)
   랭킹 서버 = Oni2 전용 Worker(server/worker_oni2.js, 999 랭킹과 따로). 999 구울 챌린지와 같은 '서버 지갑': 챌린지의 당첨·종류·RUSH 결과는
   서버만 아는 난수로 서버가 정하고(300회분씩 미리 보내 줌), 이 기기는 몇 회 돌렸는지만 알림. 돈·기록은 서버가 계산(치팅 방지). 2026-12-05
   localStorage 키는 모두 oni2 로 시작(999 와 섞이지 않음). */
'use strict';
const RANK = (function () {
  const q = id => document.getElementById(id), S = ENG.S, LS = UI.LS;
  const API = window.ONI2_RANK_API || 'https://oni2rank.bomullee88.workers.dev', GAME = 'oni2', NICK = /^[A-Za-z぀-ゟ゠-ヿ一-鿿가-힣ㄱ-ㆎ]{1,8}$/u, HOUR = 3600000, DAYMS = 86400000;
  const DAYN = 4000, COMPN = 99999, YEN = 4, KEEP = .93, FUND0 = 100000, RATE = 15;      /* 회전율 15(사용자 2026-12-06) */
  let R = LS('oni2Real') || { on: false }; const saveR = () => LS('oni2Real', R);
  const net = () => (R.out || 0) * KEEP - (R.inb || 0), funds = () => R.fund0 + net() * YEN, spinYen = () => 250 / RATE * YEN;
  const yen = v => Math.round(v).toLocaleString() + '엔', kk = v => (Math.round(v / 100) / 10).toLocaleString() + 'k', pmk = v => (v >= 0 ? '+' : '−') + kk(Math.abs(v)), nf = v => Math.round(v).toLocaleString();
  let DAYB = false, COMP = false, seqBase = null;
  const toast = t => { const e = q('rToast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200); };

  /* ── 위젯 버튼 · 잠금 ── */
  const paintBtn = () => { const b = q('wReal'); b.classList.toggle('act', !!R.on); q('wRealT').textContent = R.on ? 'DAY ' + R.day + ' · ' + kk(funds()) + ' (' + pmk(funds() - R.fund0) + ')' : '오니 챌린지'; q('mReal').classList.toggle('on', !!R.on);
    const m = q('rMini'); m.classList.toggle('on', !!R.on && UI.mob); if (R.on) m.innerHTML = 'DAY ' + R.day + '<b>' + kk(funds()) + '</b>'; };
  const lock = () => { const i = UI.inC; if (R.on) { i.value = RATE; i.disabled = true; S.mult = 1; S.force = false; } else { i.disabled = false; i.value = LS('oni2Cost') || 17; } paintBtn(); };

  /* ── 돈 · 하루 · 판정 (엔진 훅) ── */
  function spent(n) {
    if (!R.on) return; R.inb = (R.inb || 0) + 250 / RATE * n; if (!R.sv) R.sp = (R.sp || 0) + n;      /* 서버 지갑: 회전 수(R.sp)는 서버가 보낸 회차를 쓸 때(OSRC.normal) 올림 */
    if (!R.sv) while (R.sp - R.dayS >= DAYN) newDay(false);      /* 서버 지갑: 하루 넘김은 R.sp 를 올린 뒤(dayChk) — 서버와 같은 통상 회전 기준(2026-12-05) */
    const p = Math.round(funds() - R.fund0); if (p > (R.peak || 0)) R.peak = p; gpt(); saveR(); paintBtn();
  }
  function paid() {
    if (!R.on) return; const T = ENG.T, d = T.out - (R.lastOut != null ? R.lastOut : T.out); R.lastOut = T.out; if (d <= 0) return;
    let add = d; const dn = (net() - R.dayN0); if (dn + add * KEEP > COMPN) { add = Math.max(0, (COMPN - dn) / KEEP); COMP = true; }   /* 컴플리트: 넘친 부분은 버림 */
    R.out = (R.out || 0) + add; if (seqBase == null) seqBase = R.out - add; const ic = Math.round(R.out - seqBase); if (ic > (R.ichi || 0)) R.ichi = ic;
    const p = Math.round(funds() - R.fund0); if (p > (R.peak || 0)) R.peak = p; gpt(); saveR(); paintBtn();
    if (COMP && !R.compT) { R.compT = 1; toast('컴플리트! 오늘은 여기까지'); }
  }
  function seqEnd() { seqBase = null; if (!R.on) return; if (COMP) { compOn(); return; } checkBust(); }
  /* ── 컴플리트(999 와 같음, 사용자 2026-12-09): 하루 순증이 99,999 구슬을 넘으면 그 연출이 끝난 뒤 컴플리트 화면(999 와 같은 그림 icons/complete.jpg · 소리 icons/complete.m4a 반복)
        → 기기 버튼(PUSH)을 누르면(1.5초 뒤부터) 다음 날로 넘기고 새로 불러옴. 화면 중에 새로고침해도 다시 뜸(R.compPend) ── */
  let CV = null;
  function compOn() {
    if (CV) return; COMP = false; R.compT = 0; R.compPend = 1; saveR(); S.auto = false; document.querySelectorAll('video').forEach(v => { try { v.pause(); } catch (e) { } });
    window.ONI2COMP = 1; const box = q('lcdBox'), im = document.createElement('img'); im.id = 'compImg'; im.alt = ''; im.src = 'icons/complete.jpg'; box.appendChild(im);
    const h = document.createElement('div'); h.id = 'compHint'; h.textContent = '기기 버튼을 누르면 종료'; box.appendChild(h);
    const a = new Audio('icons/complete.m4a'); a.loop = true; a.volume = window.ONI2VOL != null ? window.ONI2VOL : 1; a.muted = !!LS('oni2Mute'); a.play().catch(() => { });
    CV = { at: performance.now(), a };
  }
  function compEnd() {
    if (!CV || performance.now() - CV.at < 1500) return; try { CV.a.pause(); } catch (e) { }
    const at = R.sp, n = net(); R.comp = (R.comp || 0) + 1; R.prev = Math.round((n - R.dayN0) * YEN); R.days = R.days || []; R.days.push([at, R.prev]); R.day++; R.dayS = at; R.dayN0 = n;
    R.compPend = 0; R.note = R.day; saveR(); try { ENG.save(); } catch (e) { } location.reload();
  }
  ENG.HOOK.comp = press => { if (!CV) return false; if (press) compEnd(); return true; };      /* 컴플리트 화면: 기기 버튼 = 종료, 그 밖의 조작은 막음 */
  ENG.HOOK.mute = (f => m => { if (CV) CV.a.muted = !!m; if (f) f(m); })(ENG.HOOK.mute);
  function gpt() { const g = R.g || (R.g = [[0, 0]]), p = Math.round(funds() - R.fund0), l = g[g.length - 1]; if (l[0] === R.sp) l[1] = p; else g.push([R.sp, p]); if (g.length > 2000) R.g = g.filter((_, i) => i % 2 === 0 || i === g.length - 1); }
  function newDay(comp, sv) {
    const at = comp ? R.sp : R.dayS + DAYN, n = net() + (sv ? (R.sp - at) * 250 / RATE : 0);      /* sv: 한 번에 여러 회전을 뺀 경우(SKIP 등) 하루가 바뀐 그 회차의 수지로 계산(서버와 같게) */
    R.prev = Math.round((n - R.dayN0) * YEN); R.days = R.days || []; R.days.push([at, R.prev]); R.day++; R.dayS = at; R.dayN0 = n; saveR(); dayShow(R.day);
  }
  const dayChk = () => { if (R.on && R.sv) while ((R.sp || 0) - R.dayS >= DAYN) newDay(false, true); };      /* 서버 지갑: 하루 = 통상 회전 4,000회(서버 s.p 와 같은 기준), 회전 수를 올린 직후 확인 */
  function dayShow(n) {
    const e = q('rDay'), pm = v => '<span class="' + (v >= 0 ? 'p' : 'm') + '">' + (v >= 0 ? '+' : '−') + yen(Math.abs(v)) + '</span>'; e.firstChild.innerHTML = 'DAY <i>' + n + '</i>';
    e.lastChild.innerHTML = (n > 1 && R.prev != null ? '<u>DAY ' + (n - 1) + ' 수지</u>' + pm(R.prev) + '<br>' : '') + '<u>현재 자금</u>' + yen(funds()) + ' (' + pm(funds() - R.fund0) + ')';
    DAYB = true; e.classList.add('on'); clearTimeout(dayShow.t); dayShow.t = setTimeout(() => { e.classList.remove('on'); setTimeout(() => { DAYB = false; if (R.on && S.auto && S.state === 'normal' && !S.busy) ENG.spin(); }, 700); }, 2800);
  }
  const canSpin = () => { if (!R.on) return true; if (DAYB || CV) return false; if (R.sv && !BLOCK) { if (svLeft() <= 0) { if (SV.q && SV.q.bust && (R.sp || 0) >= SV.q.end) { checkBust(true); return false; } svWait(); return false; } } if (funds() < spinYen()) { checkBust(); return false; } return true; };
  const checkBust = sv => { if (R.on && (sv || funds() < spinYen()) && S.state === 'normal' && !S.busy) finish('lose'); };
  ENG.HOOK.canSpin = canSpin;
  ENG.HOOK.skipCap = k => { if (!R.on || R.sv) return k; const n = Math.floor(funds() / spinYen()); return Math.max(0, Math.min(k, n)); };

  /* ── 닉네임 · 서버 ── */
  const rid = () => { let s = ''; const a = 'abcdefghijklmnopqrstuvwxyz0123456789', v = new Uint8Array(20); crypto.getRandomValues(v); for (const x of v) s += a[x % 36]; return s; };
  let DEV = LS('oni2Dev') || ''; if (!/^[a-z0-9]{12,32}$/.test(DEV)) { DEV = rid(); LS('oni2Dev', DEV); }
  let MYH = ''; try { crypto.subtle.digest('SHA-256', new TextEncoder().encode(DEV)).then(b => { MYH = [...new Uint8Array(b)].slice(0, 5).map(x => x.toString(16).padStart(2, '0')).join(''); }); } catch (e) { }
  const myNick = () => LS('oni2Nick') || '';
  const tmo = () => { try { return AbortSignal.timeout(8000); } catch (e) { const c = new AbortController(); setTimeout(() => c.abort(), 8000); return c.signal; } };      /* 8초 안에 답이 없으면 포기(SV.pend 가 영원히 걸려 있지 않게) */
  const postJ = (path, o) => fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), keepalive: true, signal: tmo() }).then(r => r.json()).catch(() => null);
  const getJ = path => fetch(API + path, { cache: 'no-store', signal: tmo() }).then(r => r.json());
  const okGame = d => !!d && !d.error;      /* Oni2 전용 서버: 오류가 아니면 Oni2 응답 */
  /* 기록 보관함: 랭킹별 최댓값을 모아 두었다가 서버가 Oni2 로 받았다고 답하면 지움 */
  function queue(o) { const Q = LS('oni2RkQ') || {}; for (const k of ['cash', 'prof', 'ichi', 'spins']) Q[k] = Math.max(Q[k] || 0, o[k] || 0); LS('oni2RkQ', Q); return flushQ(); }
  function flushQ() { const Q = LS('oni2RkQ'), n = myNick(); if (!Q || !n) return Promise.resolve(); return postJ('/rec', Object.assign({ id: DEV, nick: n, end: 1 }, Q)).then(d => { if (okGame(d) && d.ok) LS('oni2RkQ', null); return d; }); }
  LS('oni2RkQ', null);      /* 예전(서버 지갑 전) 이 기기에 모아 둔 기록은 올리지 않음: Oni2 전용 서버는 서버 지갑 판만 받음 */
  let NKE = false;
  const nickLeft = () => { const t = +(LS('oni2NickT') || 0); return t ? Math.max(0, t + DAYMS - Date.now()) : 0; }, hm = ms => { const m = Math.ceil(ms / 60000); return [m >= 60 ? Math.floor(m / 60) + '시간' : '', m % 60 ? m % 60 + '분' : ''].filter(Boolean).join(' '); };
  const paintNick = () => { const i = q('rNick'), b = q('rNickB'), n = myNick(); if (!NKE && n) { i.value = n; i.readOnly = true; const w = nickLeft(); b.textContent = w ? hm(w) + ' 후 변경' : '변경'; b.disabled = !!w; } else { i.readOnly = false; b.textContent = '저장'; b.disabled = false; } };
  const rndNick = () => { const A = ['붉은', '푸른', '조용한', '배고픈', '빠른', '잠든', '외로운', '용감한', '졸린', '수상한'], B = ['오니', '렘', '람', '에밀리아', '퍽', '파크', '고양이', '여우', '마녀', '기사'], p = a => a[Math.floor(Math.random() * a.length)]; return (p(A) + p(B)).slice(0, 8); };
  const saveNick = cb => { const i = q('rNick'), v = i.value.trim(), E = q('rNickE'); if (!NICK.test(v)) { E.textContent = '한글 · 영어 · 일본어 1~8자'; i.focus(); return; } E.textContent = '';
    if (v === myNick()) { NKE = false; paintNick(); cb && cb(); return; } const first = !myNick();
    postJ('/nick', { id: DEV, nick: v }).then(d => { if (d && (d.error === 'taken' || d.error === 'bad nick')) { E.textContent = d.error === 'taken' ? '이미 다른 사람이 쓰는 닉네임이에요' : '쓸 수 없는 닉네임이에요'; i.focus(); return; }
      if (d && d.ok === false && d.wait) { E.textContent = hm(d.wait) + ' 후에 바꿀 수 있어요'; return; }
      LS('oni2Nick', v); LS('oni2NickT', d && d.nts != null ? d.nts : (first ? 0 : Date.now())); NKE = false; paintNick(); cb && cb(); flushQ(); }); };
  q('rNickB').onclick = () => { q('rNickB').blur(); if (q('rNick').readOnly) { NKE = true; paintNick(); q('rNick').focus(); q('rNick').select(); } else saveNick(); };
  q('rNick').addEventListener('keydown', e => { if (e.key === 'Enter') saveNick(); e.stopPropagation(); }); q('rNick').addEventListener('input', () => { q('rNickE').textContent = ''; });

  /* ── 서버 지갑 (999 구울 챌린지와 같은 방식, 2026-12-05) ──
     돈이 걸린 추첨(통상 회전의 당첨 · 종류(3000 / re:zero / challenge) · RUSH 한 판의 당첨 회전과 금액)은 서버가 정함.
     서버가 다음 300회분을 미리 보내 두고, 이 기기는 몇 회까지 돌렸는지(R.sp)만 알림. SKIP 은 '다음 당첨까지'를 서버에 한 번 물어 그 꽝 구간을 바로 확정.
     새로고침하면 서버 값으로 돈 · 회전 수를 맞춤. 당첨 연출 도중 페이지가 닫히면(R.hp) 그때까지 지급된 양만 인정(cut) */
  const SV = { q: null, pend: null, skp: null, endP: null, seq: 0, got: 0, cur: null, ri: 0, st: null }; let BLOCK = false;
  if (R.on && R.sv && R.ssp == null) R.ssp = R.sp || 0;      /* 예전 판: 서버 생존 회전을 받기 전까지는 통상 회전으로 */
  const svOn = () => !!(R.on && R.ch && R.sv);
  const startRun = () => { const n = myNick(); if (!n) return Promise.resolve(); if (SV.st) return SV.st;
    const p = SV.st = flushEnd().then(() => R.on && !R.rid ? postJ('/start', { id: DEV, nick: n, sv: 1 }) : null).then(d => { if (d && d.ok && d.rid && R.on && !R.rid) { R.rid = d.rid; saveR(); } else if (d && d.error && R.on && !R.rid) startRej(d.error); else if (!d && R.on && !R.rid) toast('랭킹 서버에 연결하지 못했어요'); }).finally(() => { SV.st = null; }); return p; };      /* 지난 판의 정산(/end2)을 먼저 보내고 새 판 */
  /* 새 판을 서버가 거절(닉네임 중복 · 쓸 수 없는 닉네임 · 옛 페이지 426): 1.5초마다 다시 묻지 않고 알린 뒤 챌린지를 접음(아직 한 회전도 서버 회차를 쓰지 않음) */
  const startRej = err => { const nk = err === 'taken' || err === 'bad nick' || err === 'bad id or nick';
    toast(err === 'taken' ? '이미 다른 사람이 쓰는 닉네임이에요. 닉네임을 바꾼 뒤 다시 시작해 주세요' : nk ? '쓸 수 없는 닉네임이에요. 닉네임을 바꾼 뒤 다시 시작해 주세요' : err === 'update' ? '페이지를 새로고침한 뒤 다시 시작해 주세요' : '랭킹 서버가 새 판을 받지 않았어요 (' + String(err).slice(0, 20) + ')');
    R = { on: false, last: R.last }; saveR(); lock(); ENG.setChBalls(null); S.auto = false; UI.setAuto(-1); if (nk) { LS('oni2Nick', null); LS('oni2NickT', null); setTimeout(openSet, 400); } };
  /* 정산(/end2): 실패하면 이 창이 열려 있는 동안 2 · 4 · 8 · 16 · 32초 뒤 다시(2026-12-05). 끝까지 실패하면 oni2SvEnd 에 남아 다음에 열 때 · 새 판 직전에 다시 보냄 */
  const endOK = d => !!d && (d.ok || d.error === 'ended' || d.error === 'run');
  const sendEnd = o => { let n = 0; const go = () => postJ('/end2', o).then(d => { if (endOK(d)) { const e = LS('oni2SvEnd'); if (e && e.rid === o.rid) LS('oni2SvEnd', null); return d; } if (++n < 6) return new Promise(r => setTimeout(r, 1000 * 2 ** n)).then(go); return d; }); return go(); };
  const flushEnd = () => { const e = LS('oni2SvEnd'), p = SV.endP || (e && e.rid ? (SV.endP = sendEnd(e).finally(() => { SV.endP = null; })) : null); return p ? Promise.race([p, new Promise(r => setTimeout(r, 12000))]) : Promise.resolve(); };      /* 오래 걸리면(서버 불통) 12초 뒤 그냥 새 판: 서버가 지난 판을 '닫힘'으로 두고 늦은 익절도 받음 */
  const svHp = () => R.hp ? { i: R.hp.i, g: Math.max(0, Math.round(R.hp.g || 0)), s: Math.max(0, R.hp.s || 0), d: R.hp.d ? 1 : 0, cut: R.hp.cut ? 1 : 0 } : undefined;
  const hpTick = () => { const h = R.hp; if (!h || h.d || h.cut || !svOn()) return; h.g = Math.max(h.g || 0, ENG.T.out - h.o0); if (S.state === 'normal' && !S.busy) h.d = 1; saveR(); };
  if (R.hp && !R.hp.d) R.hp.cut = 1;      /* 지난번에 당첨 연출 도중 페이지가 닫힘 */
  setInterval(hpTick, 300); addEventListener('pagehide', hpTick);
  const svLeft = () => SV.q ? SV.q.end - (R.sp || 0) : 0;
  /* 새로고침 뒤 처음 받을 때(통상 대기 · 같은 회차): 서버 값으로 돈을 맞춤. 돈 = (지급 × 0.93 − 회전 × 250/14) 구슬 */
  /* 2026-12-05 고침: 새로고침 뒤 한 번만이 아니라, 통상 대기 중이고 서버 답의 회차가 지금 회차와 같으면 언제나 서버 값으로 맞춤(돈 · 오늘 시작 회차 · 생존 회전 어긋남이 저절로 풀림) */
  const svFix = a => { if (!a || !R.on || S.busy || S.state !== 'normal' || DAYB || (R.sp || 0) !== a.p) return; R.inb = a.p * 250 / RATE; R.out = (a.net + R.inb) / KEEP; R.lastOut = ENG.T.out; if (a.ic > (R.ichi || 0)) R.ichi = a.ic;
    if (a.dp != null && a.n0 != null) { R.dayS = a.dp; R.dayN0 = a.n0; } if (a.sp != null) R.ssp = a.sp; saveR(); ENG.setChBalls(Math.round(funds() / YEN)); paintBtn(); };
  const svGone = () => { if (!R.on) return; toast('이 판은 다른 창이나 기기에서 새 판이 시작돼 끝났어요'); R.rid = null; finish('gone'); };
  const svSync = skip => { if (!svOn()) return Promise.resolve(null); if (!R.rid) return startRun().then(() => R.rid && svOn() ? svSync(skip) : null); if (SV.pend && !skip) return SV.pend;
    const hpS = svHp(), n = ++SV.seq, p = postJ('/draw', { id: DEV, nick: myNick() || R.nick, rid: R.rid, pos: R.sp || 0, ds: R.dayS || 0, skip: skip ? 1 : 0, hp: hpS }).then(d => {
      if (d && d.error === 'ended' && d.why === 'season') { toast('새 시즌이 시작돼 진행 중이던 판을 정리했어요'); finish('season', d.a); return null; } if (d && (d.error === 'run' || d.error === 'ended')) { svGone(); return null; }
      if (d && d.ok && d.sn && R.on) R.sn = d.sn;      /* 시즌은 서버 기준 */
      if (d && d.ok && hpS && (hpS.d || hpS.cut) && R.hp && R.hp.i === hpS.i) { R.hp = null; saveR(); }
      if (!d || !d.ok || n < SV.got || !svOn()) return d; SV.got = n;
      const m = new Map(); for (const x of d.h) m.set(x[0], x.slice(1)); SV.q = { from: d.from, end: d.from + d.n, h: m, bust: !!d.bust };
      if ((R.sp || 0) < d.from) { const k = d.from - (R.sp || 0); R.sp = d.from; R.ssp = (R.ssp || 0) + k; ENG.charge(k); dayChk(); saveR(); }      /* 서버가 이미 더 확정해 둔 꽝 회전(SKIP 하다 돈이 바닥난 경우 등): 그만큼 돈도 뺌 */
      SV.la = d.a; svFix(d.a); return d; }).finally(() => { if (SV.pend === p) SV.pend = null; if (SV.skp === p) SV.skp = null; });
    if (!skip) SV.pend = p; else SV.skp = p; return p; };
  const svEnd = quit => { const o = { id: DEV, nick: myNick() || R.nick, rid: R.rid, pos: R.sp || 0, ds: R.dayS || 0, quit: quit ? 1 : 0, hp: svHp() }; LS('oni2SvEnd', o);
    const w = [SV.pend, SV.skp].filter(Boolean).map(x => x.catch(() => { }));      /* 받는 중인 /draw 가 끝난 뒤 정산(겹치면 서버가 409 busy 로 막지만 순서를 지킴) */
    const p = SV.endP = Promise.all(w).then(() => sendEnd(o)).finally(() => { if (SV.endP === p) SV.endP = null; }); return p; };
  let waitT = 0; const svWait = () => { if (!svOn()) return; if (waitT) return; waitT = setTimeout(() => { waitT = 0; }, 1200); if (Date.now() - (svWait.t || 0) > 4000) { svWait.t = Date.now(); toast('서버에 연결하는 중…'); } svSync().then(() => { if (svLeft() > 0) { if (S.auto && S.state === 'normal' && !S.busy) ENG.spin(); } else if (svOn() && !(SV.q && SV.q.bust)) setTimeout(() => { waitT = 0; svWait(); }, 1500); }); };      /* 실패(네트워크 · 너무 빠름)면 1.5초 뒤 다시 — AUTO 가 말없이 멈추던 문제 */
  /* 엔진이 쓰는 서버 결과(챌린지 중에만 있음) */
  const OS = {
    normal() { const q = SV.q, i = R.sp || 0; if (!q || i < q.from || i >= q.end) return null; R.sp = i + 1; R.ssp = (R.ssp || 0) + 1; dayChk(); saveR(); const x = q.h.get(i) || null; SV.cur = x; SV.ri = 0;
      if (x) { R.hp = { i, o0: ENG.T.out, g: 0, s: 0 }; saveR(); } if (svLeft() < 60 && !SV.pend) svSync(); return x || 'lose'; },
    round() { const c = SV.cur && SV.cur[2], r = c && c[SV.ri]; SV.ri++; if (r) { const k = r[0] > 0 ? r[0] : 144; if (R.hp) R.hp.s = (R.hp.s || 0) + k; R.ssp = (R.ssp || 0) + k; } return r || [-1, '', 0]; },      /* R.ssp = 서버가 세는 생존 회전(통상 + RUSH, 서버 s.sp) */
    /* SKIP: 다음 당첨 바로 앞까지의 꽝 회전 수. 보낸 회차 안에 당첨이 있으면 그대로, 없으면 서버에 '당첨까지'를 물음 */
    skip() { const q = SV.q, i = R.sp || 0; if (q) for (let k = i; k < q.end; k++) if (q.h.has(k)) { R.sp = k; R.ssp = (R.ssp || 0) + k - i; saveR(); return Promise.resolve(k - i); }
      const go = (n) => (SV.pend || Promise.resolve()).then(() => new Promise(r => setTimeout(r, n ? 900 : 0))).then(() => svSync(true)).then(d => (!d || d.error === 'slow' || d.error === 'busy') && n < 3 && svOn() ? go(n + 1) : d);      /* 응답을 못 받고 다시 보내도 서버가 같은 당첨을 다시 줌(서버 고침) */      /* 받는 중인 요청을 기다린 뒤 SKIP 요청, 실패하면 다시(최대 3번) */
      return go(0).then(() => { const q2 = SV.q; if (!q2) return null; for (let k = R.sp || 0; k < q2.end; k++) if (q2.h.has(k)) { const m = k - (R.sp || 0); R.sp = k; R.ssp = (R.ssp || 0) + m; saveR(); return m; } if (q2.bust && q2.end > (R.sp || 0)) { const m = q2.end - (R.sp || 0); R.sp = q2.end; R.ssp = (R.ssp || 0) + m; saveR(); ENG.charge(m); dayChk(); } return null; }); }      /* 당첨 전에 돈이 바닥남: 서버가 확정한 꽝 회전만큼 빼고 파산 */
  };
  Object.defineProperty(window, 'OSRC', { configurable: false, get: () => svOn() ? OS : null });
  setTimeout(() => { flushEnd(); if (svOn()) svSync(); }, 1500);

  /* ── 설정 창 (시작 / 진행 중) ── */
  function openSet() {
    const on = !!R.on; q('rSetIn').hidden = on; q('rSetOn').hidden = !on; quitArm = 0;
    if (on) { q('rDayT').textContent = 'DAY ' + R.day + ' · 오늘 ' + nf(R.sp - R.dayS) + ' / ' + nf(DAYN) + '회전'; q('rNow').textContent = yen(funds()) + ' (' + pmk(funds() - R.fund0) + ')'; q('rGoalT').textContent = '최대 일격 ' + nf(R.ichi || 0) + '구슬 · ' + nf(spNow()) + '회전'; qPaint(q('rQuit'), 0); }
    NKE = !myNick(); if (!myNick()) q('rNick').value = rndNick(); paintNick(); q('rNickE').textContent = ''; q('rSet').hidden = false;
  }
  q('wReal').onclick = () => { q('wReal').blur(); openRank(); };      /* 999 웹판과 같음(2026-12-06): 버튼 = 바로 랭킹 창. 챌린지 중이면 랭킹 창에 익절/포기, 아니면 '도전' → 설정 창 */
  q('rSetX').onclick = q('rBack').onclick = () => { q('rSet').hidden = true; };
  q('rCancel').onclick = () => { q('rSet').hidden = true; openRank(); };
  q('rStart').onclick = () => { q('rStart').blur(); const go = () => start(); if (!q('rNick').readOnly || !myNick()) saveNick(go); else go(); };
  function start() {
    if (!UI.started) { toast('먼저 액정을 눌러 시작해 주세요'); return; }
    const mid = !!ENG.busy;      /* 연출 도중에도 바로 시작(사용자 2026-12-07, 999 와 같음): 그 연출은 버리고 페이지를 새로 열어 통상 화면에서 새 판 */
    ENG.resetStats();      /* 일반 상태에서 챌린지에 들어가면 RECORD 를 새로 시작(사용자 2026-12-06) */
    R = { on: true, ch: true, sv: 1, fund0: FUND0, rate: RATE, day: 1, dayS: 0, dayN0: 0, inb: 0, out: 0, sp: 0, ssp: 0, peak: 0, ichi: 0, g: [[0, 0]], days: [], lastOut: ENG.T.out, sn: snNow(), t0: Date.now() };
    if (mid) { R.note = 1; saveR(); try { ENG.save(); } catch (e) { } q('rSet').hidden = true; location.reload(); return; }      /* 다시 열리면 아래 '이어서' 가 계기판·잠금을 맞추고, 첫 회전 때 서버에 판을 엶(svSync → startRun) */
    saveR(); lock(); ENG.setChBalls(FUND0 / YEN); q('rSet').hidden = true; dayShow(1); SV.q = null; SV.got = 0; SV.seq = 0; startRun().then(() => svSync());      /* 기기 카운터: 100,000엔 = 25,000구슬 */
  }
  const myBest = () => Math.max(+(LS('oni2Best') || 0), (RD && RD.me && RD.me.cash) || 0), canCash = () => R.on && funds() - R.fund0 > myBest();
  let quitArm = 0;
  const spNow = () => R.sv ? (R.ssp != null ? R.ssp : R.sp || 0) : R.sp || 0;      /* 최장 생존 = 서버가 세는 회전(통상 + RUSH, 서버 a.sp)과 같은 값(2026-12-05) */
  const myBestSp = () => { const m = RD && RD.me, sv = m && !(m.lts > 0 && m.lsp > 0 && m.lsp >= m.spins) ? m.spins || 0 : 0; return Math.max(+(LS('oni2BestSp') || 0), sv); };      /* 이번 판을 뺀 내 최장 생존 */
  const qPaint = (b, armed) => { const ok = canCash(); b.classList.toggle('give', !ok); b.classList.toggle('arm', !!armed); if (ok || !R.on) { b.textContent = armed ? '한 번 더 누르면 익절 · ' + pmk(funds() - R.fund0) : '익절하기'; return; }
    let sub; if (RT === 'spins' && b.id === 'rRankQ') { const n = myBestSp() - spNow() + 1; sub = n > 0 ? '기록 갱신까지 ' + nf(n) + '회' : '최장 생존 기록 경신 중'; } else sub = '기록 갱신까지 +' + nf(Math.max(1, Math.round(myBest() - (funds() - R.fund0)) + 1)) + '엔';
    b.innerHTML = (armed ? '한 번 더 누르면 포기' : '포기하기') + '<small class="qn">' + sub + '</small>'; };      /* 999 와 같음: 개인 최고 익절(최장 생존 탭은 회전 수)을 넘으려면 얼마가 더 필요한지 */
  const quitClick = b => { b.blur(); if (!R.on) return; if (!quitArm) { quitArm = 1; qPaint(b, 1); return; } if (ENG.busy) { b.textContent = '연출 뒤에 가능'; return; } quitArm = 0; q('rSet').hidden = true; q('rRank').hidden = true; finish('quit'); };
  q('rQuit').onclick = () => quitClick(q('rQuit')); q('rRankQ').onclick = () => quitClick(q('rRankQ'));

  /* ── 결과 ── */
  /* finish: kind = quit · lose · season · gone. a = 서버가 보낸 판 값(있으면 생존 회전은 그것) */
  function finish(kind, a) {
    if (!R.on) return; const profit = Math.round(funds() - R.fund0), cash = kind === 'quit' && profit > 0 ? profit : 0;
    const rec = { cash, prof: Math.max(0, Math.round(R.peak || 0)), ichi: Math.round(R.ichi || 0), spins: a && a.sp != null ? a.sp : spNow() };
    if (cash > +(LS('oni2Best') || 0)) LS('oni2Best', cash); if (rec.spins > +(LS('oni2BestSp') || 0)) LS('oni2BestSp', rec.spins); if (rec.ichi > +(LS('oni2BestIc') || 0)) LS('oni2BestIc', rec.ichi);
    if (R.sv && R.rid && kind !== 'season') svEnd(kind === 'quit').then(d => { if (d && d.ok && d.a && d.a.sp != null) { if (d.a.sp > +(LS('oni2BestSp') || 0)) LS('oni2BestSp', d.a.sp); if (!R.on) q('rsS').textContent = nf(d.a.sp) + '회전'; } });      /* 서버 지갑: 서버가 돌린 회차까지로 정산하고 판을 닫음(익절이면 그때의 수지가 최고 익절 기록). 시즌 종료는 서버가 이미 닫음 */
    const last = Object.assign({}, R, { kind, profit, rec }); R = { on: false, last: { kind, profit, rec, t: Date.now() } }; saveR(); lock(); ENG.setChBalls(null); S.auto = false; UI.setAuto(-1); if (kind === 'lose') ENG.resetStats();      /* 파산 뒤에도 RECORD 초기화(결과 창 그래프는 챌린지 자체 기록 last.g 로 그림) */
    if (!last.sv) queue(rec);
    const t = q('rTitle'); t.textContent = kind === 'quit' ? (cash ? '익절 ' + pmk(profit) : '포기') : kind === 'season' ? '시즌 종료' : '파산'; t.className = cash ? 'win' : 'lose';
    q('rsC').textContent = cash ? '+' + yen(cash) : '-'; q('rsI').textContent = nf(rec.ichi) + '구슬'; q('rsS').textContent = nf(rec.spins) + '회전'; ['rsCr', 'rsIr', 'rsSr'].forEach(i => q(i).textContent = '');
    q('rList').innerHTML = [['DAY', last.day + '일'], ['총 회전', nf(last.sp) + '회전'], ['투자', nf(last.inb) + '구슬'], ['회수', nf(last.out) + '구슬 (교환 손실 7%)'], ['최고 수지', pmk(last.peak || 0)], ['결과 자금', yen(last.fund0 + profit)]].map(r => '<li><span>' + r[0] + '</span><b>' + r[1] + '</b></li>').join('');
    resDraw(last); q('rRes').hidden = false;
    getJ('/rank?id=' + DEV).then(d => { if (!okGame(d) || !d.me) return; [['rsCr', 'cash'], ['rsIr', 'ichi'], ['rsSr', 'spins']].forEach(([e, k]) => { const n = myRank(d, k); q(e).textContent = d.me[k] ? (n ? n + '위' : '100위 밖') : ''; }); }).catch(() => { });
  }
  function resDraw(L) {
    const c = q('rCv'), x = c.getContext('2d'), W = c.width, Hh = c.height, g = L.g && L.g.length ? L.g : [[0, 0]], pl = 20, pr = 20, pt = 50, pb = 30; x.clearRect(0, 0, W, Hh);
    let x1 = Math.max(1, g[g.length - 1][0]), lo = 0, hi = 0; for (const p of g) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); } if (hi - lo < 20000) { hi += 10000; lo -= 10000; }
    const X = v => pl + (W - pl - pr) * v / x1, Y = v => pt + (Hh - pt - pb) * (hi - v) / (hi - lo);
    x.strokeStyle = 'rgba(255,255,255,.25)'; x.setLineDash([8, 8]); x.beginPath(); x.moveTo(pl, Y(0)); x.lineTo(W - pr, Y(0)); x.stroke(); x.setLineDash([]);
    x.strokeStyle = 'rgba(255,255,255,.12)'; for (const d of L.days || []) { x.beginPath(); x.moveTo(X(d[0]), pt); x.lineTo(X(d[0]), Hh - pb); x.stroke(); }
    x.strokeStyle = '#ff9a3c'; x.lineWidth = 4; x.lineJoin = 'round'; x.beginPath(); g.forEach((p, i) => i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))); x.stroke(); x.lineWidth = 1;
    x.font = '700 30px "Malgun Gothic",system-ui,sans-serif'; x.fillStyle = '#ffd27a'; x.textAlign = 'left'; x.fillText('수지 ' + pmk(L.profit), pl, 36); x.textAlign = 'right'; x.fillStyle = 'rgba(255,255,255,.6)'; x.font = '600 24px "Malgun Gothic",system-ui,sans-serif'; x.fillText('최고 ' + pmk(Math.max(0, ...g.map(p => p[1]))) + '  최저 ' + pmk(Math.min(0, ...g.map(p => p[1]))), W - pr, 34);
  }
  q('rClose').onclick = () => { q('rRes').hidden = true; }; q('rAgain').onclick = () => { q('rRes').hidden = true; openSet(); }; ['rRankB1', 'rRankB3'].forEach(i => q(i).onclick = () => { q(i).blur(); q('rRes').hidden = true; openRank(); });

  /* ── 랭킹 창 ── */
  let RT = 'cash', RD = null;
  const CR = '<svg class="cr" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2.6 7.6l5 4.3L12 4.2l4.4 7.7 5-4.3-2.1 11.1H4.7z"/><circle fill="currentColor" cx="2.6" cy="7" r="1.6"/><circle fill="currentColor" cx="12" cy="3.6" r="1.6"/><circle fill="currentColor" cx="21.4" cy="7" r="1.6"/></svg>';
  /* 999 와 같은 표시(2026-12-06): 최고 익절 = 초록 +숫자 + 금색 ¥ · 일격 = 숫자 + 구슬 그림 · 최장 생존 = 숫자 + 回 */
  const UY = '<span class="uy">¥</span>', UB = '<img class="uu" src="data:image/webp;base64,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" alt="구슬">';
  const fmtK = (k, v) => k === 'cash' ? '<span class="cg">+' + nf(v) + '</span>' + UY : k === 'prof' ? '+' + nf(v) + UY : k === 'ichi' ? nf(v) + UB : nf(v) + '<span class="uk">回</span>', fmt = v => fmtK(RT, v);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  /* 999 와 같은 목록: 서버 목록(최대 1분 전) + 내 최신 기록. 진행 중인 판 = 빨간 점(l), 최고 익절은 진행 중인 판도 함께 */
  const topOf = (d, k) => { let a = (d[k] || []).slice(); const v = d.me && d.me[k];
    if (k === 'cash') { a = a.filter(r => r.v > 0); if (!MYH || !d.me) return a; a = a.filter(r => r.h !== MYH); if (v > 0) a.push({ n: d.me.nick, v, h: MYH }); if (R.on && R.ch && funds() > R.fund0) a.push({ n: d.me.nick, v: Math.round(funds() - R.fund0), h: MYH, l: 1 }); a.sort((x, y) => y.v - x.v); return a.slice(0, 100); }
    if (k === 'spins' && MYH && d.me && R.on && R.ch && spNow() > 0) { const sp = spNow(); a = a.filter(r => r.h !== MYH); if (sp >= (v || 0)) a.push({ n: d.me.nick, v: sp, h: MYH, l: 1 }); else { a.push({ n: d.me.nick, v, h: MYH }); a.push({ n: d.me.nick, v: sp, h: MYH, l: 1, x: 1 }); } a.sort((x, y) => y.v - x.v); return a.slice(0, 100); }
    if (MYH && v > 0) { a = a.filter(r => r.h !== MYH); a.push({ n: d.me.nick, v, h: MYH }); a.sort((x, y) => y.v - x.v); a = a.slice(0, 100); } return a; };
  const myIdx = a => { const i = a.findIndex(r => r.h === MYH && r.l); return i >= 0 ? i : a.findIndex(r => r.h === MYH); };
  const myRank = (d, k) => { const i = myIdx(topOf(d, k)); return i >= 0 ? i + 1 : 0; };
  /* 24시간 전 순위와 비교(+n / −n / NEW) · 닉네임(진행 중 = 빨간 점, 확정 기록 = 금색) */
  const rc = (r, rank) => { if (!RD || !RD.old || (RT === 'cash' && r.l) || r.x) return null; const o = r.h === MYH ? (RD.meO || {})[RT] : r.o; if (!o) return el('span', 'rc nw', 'NEW'); const d = o - rank; if (!d) return null; return el('span', 'rc ' + (d > 0 ? 'up' : 'dn'), (d > 0 ? '+' : '−') + Math.abs(d)); };
  const nm = r => { const b = el('b', (RT === 'cash' || RT === 'spins') && !r.l ? 'gd' : '', r.n); if (r.l) { const d = el('span', 'lv'); d.title = '진행 중'; b.prepend(d); } return b; };
  function paintRank() {
    const L = q('rRankL'), P = q('rPod'), M = q('rMe'); L.textContent = ''; P.textContent = ''; M.textContent = ''; q('rRankT').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === RT));
    { const e = q('rkBust'), n = RD && RD.bust; if (e) { e.hidden = typeof n !== 'number'; if (!e.hidden) e.textContent = '파산 ' + n.toLocaleString() + '회'; } }      /* 이번 시즌 총 파산 횟수(서버 /rank 의 bust, 2026-12-07) */
    { const b = q('rkBust'), n = RD && RD.house; let e = q('rkHouse'); if (!e && b) { e = document.createElement('span'); e.id = 'rkHouse'; e.title = '이번 시즌 업장 수익(모든 플레이어가 잃은 만큼, 구슬당 4엔, 1분마다 갱신)'; b.after(e); }
      if (e) { e.hidden = typeof n !== 'number'; if (!e.hidden) e.innerHTML = '<span class="' + (n >= 0 ? 'cg' : 'hneg') + '">업장 ' + (n >= 0 ? '+' : '−') + nf(Math.abs(n)) + '</span>' + UY; } }      /* 업장 수익(서버 /rank 의 house, 엔, 2026-12-08) */
    q('rRankGo').hidden = !!R.on; q('rRankQ').hidden = !R.on; if (R.on && !quitArm) qPaint(q('rRankQ'), 0);
    const mine = { cash: +(LS('oni2Best') || 0), ichi: +(LS('oni2BestIc') || 0), spins: +(LS('oni2BestSp') || 0) }[RT];
    if (!RD) { L.innerHTML = '<p>…</p>'; return; }
    if (RD.err || RD.nosup) { L.innerHTML = RD.nosup ? '<p>랭킹 서버가 아직 Oni2 기록을 받지 않아요.<br>기록은 이 기기에 모아 두었다가<br>서버가 준비되면 자동으로 올려요.</p>' : '<p>연결 실패</p>'; if (mine) M.innerHTML = '내 최고 기록 · <b>' + fmt(mine) + '</b>'; return; }
    const a = topOf(RD, RT); L.dataset.rt = RT;
    a.slice(0, 3).forEach((r, i) => { const d = el('div', 'k' + (i + 1)); d.innerHTML = CR; if (r.h === MYH) d.classList.add('me'); const em = el('em', ''), b = nm(r), c = rc(r, i + 1); em.innerHTML = fmt(r.v); if (c) b.append(c); d.append(b, em); P.appendChild(d); });
    if (P.children.length > 1) P.insertBefore(P.children[1], P.children[0]);
    a.slice(3).forEach((r, k) => { const li = el('li', (r.h === MYH ? 'me' : '') + (k + 4 <= 10 ? ' t10' : '')), c = rc(r, k + 4), sp = el('span', 'v'); sp.innerHTML = fmt(r.v); li.append(el('i', '', k + 4), nm(r)); if (c) li.append(c); li.append(sp); L.appendChild(li); });      /* 4~10위 강조(999) */
    if (!a.length) L.innerHTML = '<p>아직 기록이 없어요</p>';
    const TA = topOf(RD, RT), myRow = TA[myIdx(TA)], X = myRow ? myRow.v : RD.me && RD.me[RT]; if (myRow || X > 0) { const k = myRank(RD, RT); M.innerHTML = '<b>' + (myRow && myRow.l ? '<span class="lv"></span>' : '') + String((RD.me && RD.me.nick) || '').replace(/[<&]/g, '') + '</b> · ' + fmt(X) + ' · ' + (k ? '<b>' + k + '위</b>' : '100위 밖'); }
  }
  function loadRank() { RD = null; paintRank(); Promise.resolve().then(() => getJ('/rank?id=' + DEV)).then(d => { RD = okGame(d) ? d : { nosup: 1 }; if (d && d.now) TOFF = d.now - Date.now(); paintRank(); }).catch(() => { RD = { err: 1 }; paintRank(); }); }
  function openRank() { q('rSet').hidden = true; q('rRank').hidden = false; q('rHof').hidden = true; cdPaint(); quitArm = 0; loadRank(); }
  q('rRankX').onclick = () => { q('rRank').hidden = true; };
  /* 999 웹판과 같음: 순위 목록을 마우스로 끌어서 스크롤(막대 없이, 아래 끝은 흐리게 — CSS). 끈 뒤의 클릭은 무시 */
  { const L = q('rRankL'); let d = null; L.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; d = { y: e.clientY, t: L.scrollTop, m: false }; });
    addEventListener('pointermove', e => { if (!d) return; const dy = e.clientY - d.y; if (!d.m && Math.abs(dy) > 4) { d.m = true; L.classList.add('drag'); } if (d.m) { L.scrollTop = d.t - dy; e.preventDefault(); } });
    const up = () => { if (d && d.m) { L.classList.remove('drag'); const c = ev => { ev.stopPropagation(); ev.preventDefault(); }; L.addEventListener('click', c, { capture: true, once: true }); setTimeout(() => L.removeEventListener('click', c, { capture: true }), 0); } d = null; }; addEventListener('pointerup', up); addEventListener('pointercancel', up); }
  /* 랭킹 창 꽃잎(999 웹판의 피안화 흩날림을 Oni2 주황 테마로): 금·주황 꽃잎이 왼쪽 위에서 오른쪽 아래로 흩날리다 아래로 갈수록 배경에 녹음. 창이 열려 있을 때만 그림 */
  { const box = q('rRank'), hb = box.querySelector('.hb'), cv = document.createElement('canvas'); cv.id = 'rkPet'; hb.insertBefore(cv, hb.firstChild); const g = cv.getContext('2d'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let P = [], raf = 0, last = 0, W = 0, H = 0, dpr = 1; const COL = [['#ffe9a8', '#ffb347', '#c45a12'], ['#ffd76a', '#ff8a2a', '#9e3a0e'], ['#fff3c4', '#ffc04d', '#b4651a']];
    const mk = init => { const z = Math.random(); return { x: init ? Math.random() * 1.1 - .1 : -.12 + Math.random() * .5, y: init ? Math.random() * 1.1 - .1 : -.1 - Math.random() * .15, s: .5 + z * .8, vx: .03 + Math.random() * .045, vy: .04 + Math.random() * .04, a: Math.random() * 6.283, va: (Math.random() - .5) * 2.2, sw: Math.random() * 6.283, sf: .6 + Math.random() * 1.1, c: COL[(Math.random() * 3) | 0], o: .45 + z * .45, k: Math.random() < .25 }; };
    const fit = () => { dpr = Math.min(2, devicePixelRatio || 1); const w = hb.clientWidth, h = hb.scrollHeight; if (w !== W || h !== H) { W = w; H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; } };
    const petal = (p, t) => { const L = 11, w = 5.2 * (.55 + .45 * Math.abs(Math.sin(t * p.sf + p.sw))), gr = g.createLinearGradient(0, -L, 0, L); gr.addColorStop(0, p.c[0]); gr.addColorStop(.5, p.c[1]); gr.addColorStop(1, p.c[2]); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -L); g.bezierCurveTo(w, -L * .45, w * .9, L * .55, 0, L); g.bezierCurveTo(-w * .9, L * .55, -w, -L * .45, 0, -L); g.fill(); if (p.k) { g.globalAlpha *= .55; g.fillStyle = '#fff6d8'; g.beginPath(); g.ellipse(0, -L * .3, w * .22, L * .45, 0, 0, 6.283); g.fill(); } };
    const step = now => { raf = 0; if (box.hidden) { P = []; return; } fit(); const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (!P.length) for (let i = 0; i < 22; i++) P.push(mk(true)); const t = now / 1000;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      for (let i = 0; i < P.length; i++) { const p = P[i]; p.x += (p.vx + Math.sin(t * p.sf + p.sw) * .02) * dt; p.y += p.vy * dt; p.a += p.va * dt; if (p.y > 1.08 || p.x > 1.1) { P[i] = mk(false); continue; }
        const fade = p.y > .55 ? Math.max(0, 1 - (p.y - .55) / .5) : 1; g.save(); g.globalAlpha = p.o * fade; g.translate(p.x * W, p.y * H); g.rotate(p.a); g.scale(p.s, p.s * (.45 + .55 * Math.abs(Math.cos(t * p.sf * .8 + p.sw)))); petal(p, t); g.restore(); }
      raf = requestAnimationFrame(step); };
    if (!RM) new MutationObserver(() => { if (!box.hidden && !raf) { last = 0; raf = requestAnimationFrame(step); } }).observe(box, { attributes: true, attributeFilter: ['hidden'] }); }
  setInterval(() => { if (R.on && !q('rRank').hidden && !quitArm) qPaint(q('rRankQ'), 0); }, 1000);
  q('rRankT').querySelectorAll('button').forEach(b => b.onclick = () => { b.blur(); RT = b.dataset.v; paintRank(); });
  q('rRankGo').onclick = () => { q('rRankGo').blur(); q('rRank').hidden = true; if (!R.on) openSet(); };
  /* 시즌(매달, 한국 시간): 남은 시간 · 명예의 전당. 시즌이 바뀌면 진행 중인 판은 정리 */
  let TOFF = 0; const kNow = () => Date.now() + TOFF, snNow = () => { const d = new Date(kNow() + 9 * HOUR); return String(d.getUTCFullYear() % 100).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'); }, snEnd = () => { const d = new Date(kNow() + 9 * HOUR); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) - 9 * HOUR; };
  function cdPaint() { const t = Math.max(0, snEnd() - kNow()), p = n => String(n).padStart(2, '0'); q('rkCd').innerHTML = '<b>' + p(Math.floor(t / DAYMS)) + ':' + p(Math.floor(t / HOUR) % 24) + ':' + p(Math.floor(t / 60000) % 60) + ':' + p(Math.floor(t / 1000) % 60) + '</b>'; }      /* 2026-12-08: 제목 밑, 일:시:분:초 */
  setInterval(() => { if (!q('rRank').hidden) cdPaint(); if (R.on && R.sn && R.sn !== snNow() && S.state === 'normal' && !S.busy) { if (!R.sv) { toast('새 시즌이 시작돼 진행 중이던 판을 정리했어요'); finish('season'); } else if (Date.now() - (snChk || 0) > 15000) { snChk = Date.now(); svSync(); } } }, 1000);      /* 서버 지갑: 이 기기 시계로 끝내지 않고 서버에 물어 봄 — 서버가 시즌을 닫았으면 /draw 가 'ended · season' 으로 답해 그때 정리(2026-12-05) */
  let snChk = 0;
  q('rkHof').onclick = () => { q('rkHof').blur(); q('rHof').hidden = false; const B = q('rHofB'); B.innerHTML = '<p class="hfE">불러오는 중…</p>';
    getJ('/hof').then(d => { if (!okGame(d) || !d.ok) { B.innerHTML = '<p class="hfE">' + (d && !okGame(d) ? '랭킹 서버가 아직 Oni2 를 지원하지 않아요.' : '명예의 전당을 불러오지 못했어요.') + '</p>'; return; }
      if (!d.seasons || !d.seasons.length) { B.innerHTML = '<p class="hfE">아직 끝난 시즌이 없어요.<br>이번 시즌 종목별 1~3위가<br>시즌이 끝나면 여기에 기록돼요.</p>'; return; }
      const esc = s => String(s).replace(/[&<>]/g, ''); B.innerHTML = d.seasons.map(x => '<div class="hfS"><h4>' + esc(x.sn).replace('/', '년 ') + '월 시즌</h4>' + [['cash', '최고 익절'], ['spins', '최장 생존'], ['ichi', '최대 일격']].map(([k, t]) => '<div class="hfB"><i>' + t + '</i>' + ((x[k] || []).map(r => '<div class="hfR"><em>' + (+r.r || 0) + '</em><b>' + esc(r.n) + '</b></div>').join('') || '-') + '</div>').join('') + '</div>').join(''); })
      .catch(() => { B.innerHTML = '<p class="hfE">명예의 전당을 불러오지 못했어요.</p>'; }); };
  q('rHofX').onclick = () => { q('rHof').hidden = true; };

  /* 페이지를 다시 열었을 때 진행 중인 판이면 이어서 */
  if (R.on) { R.lastOut = ENG.T.out; saveR(); if (!ENG.chOn) ENG.setChBalls(Math.round(funds() / YEN)); } else if (ENG.chOn) ENG.setChBalls(null);
  lock(); setInterval(paintBtn, 1000); if (R.on && R.compPend) setTimeout(() => { try { compOn(); } catch (e) { } }, 800);      /* 컴플리트 화면에서 새로고침: 다시 띄움 */ if (R.on && R.note) { const n = R.note; R.note = 0; saveR(); setTimeout(() => { try { dayShow(n); } catch (e) { } if (svOn() && !R.rid) startRun(); }, 600); }      /* 연출 도중 시작으로 새로 연 직후: DAY 1 을 보여 주고 서버에 판을 엶 */
  /* ── 랭킹 알림(999 와 같음): 서버(1분마다)가 R2 버킷 oni2 의 rank_ev.json 에 적어 둔 소식을 1분마다 읽어 화면 위에 잠깐 띄움.
     3위 안 진입·상승, 10위 안 진입(목록이 30명 넘은 뒤). 누르면 그 랭킹 탭. 기록 초기화 옆 버튼으로 켜고 끔 ── */
  { const ON = () => true;      /* 알림은 항상 켜짐 — 켜기/끄기 버튼 삭제(사용자 2026-12-08) */
    const box = document.createElement('div'); box.id = 'rkNote'; document.body.appendChild(box);
    const NMS = { cash: '최고 익절', spins: '최장 생존', ichi: '최대 일격' }, IC = { cash: '🏆', spins: '🔥', ichi: '💥' };
    const val = e => e.b === 'cash' ? '+' + nf(e.v) + '엔' : e.b === 'spins' ? nf(e.v) + '회전' : nf(e.v) + '구슬';
    const esc = t => String(t).replace(/[<&>]/g, c => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;' }[c]));
    const txt = e => { const me = e.h === MYH, who = me ? '내 기록이' : '<b>' + esc(e.n) + '</b>님'; return (e.l ? '<span class="lv"></span>' : '<i>' + (me ? '🎉' : IC[e.b]) + '</i>') + who + ' ' + NMS[e.b] + ' <em>' + e.r + '위</em>' + (e.k === 10 ? ' 진입' : ' 등극') + (e.l ? ' (진행 중)' : '') + ' · ' + val(e) + (e.x ? ' 익절' : ''); };
    let Qn = [], busyN = false, curN = null;
    const show = () => { if (busyN || !Qn.length) return; busyN = true; const e = Qn.shift(); let more = 0; if (Qn.length > 2) { more = Qn.length; Qn = []; } curN = e;
      box.className = e.b + (e.h === MYH ? ' me' : ''); box.innerHTML = txt(e) + (more ? '<small>외 ' + more + '건</small>' : ''); void box.offsetWidth; box.classList.add('on');
      setTimeout(() => { box.classList.remove('on'); setTimeout(() => { busyN = false; show(); }, 450); }, 4200); };
    box.onclick = () => { if (!curN) return; box.classList.remove('on'); RT = curN.b; openRank(); };
    let seen = Math.max(+(LS('oni2EvSeen') || 0), Date.now() - 600000);
    const poll = async () => { if (!ON() || document.visibilityState !== 'visible' || !window.VBASE) return; try { const r = await fetch(window.VBASE + 'rank_ev.json?t=' + Math.floor(Date.now() / 20000), { cache: 'no-store' }); if (!r.ok) return; const d = await r.json(), now = Date.now(), ev = (d.ev || []).filter(e => e.t > seen && now - e.t < 600000); if (!ev.length) return; seen = Math.max(...ev.map(e => e.t)); LS('oni2EvSeen', seen); Qn.push(...ev.sort((a, b) => a.t - b.t || a.r - b.r)); show(); } catch (e) { } };
    setTimeout(poll, 6000); setInterval(poll, 60000);
    const w = q('wReset'); if (w && w.parentNode) { const row = document.createElement('div'); row.id = 'wRstRow'; w.parentNode.insertBefore(row, w); row.appendChild(w);
      /* 그래프 보기 스위치(999 웹판과 같음): 7D = 최근 7 DAY, ALL = 전체(빨간 선은 7일마다). 챌린지·통상 모두(통상은 4,000회전 = 하루). 7D 에선 그래프를 가로로 끌어 지난 날 보기 */
      const GV = window.ONI2_GV = { v: LS('oni2GV') === 'all' ? 'all' : '7d', off: 0 }, gv = document.createElement('div'); gv.id = 'gvT'; gv.setAttribute('role', 'switch'); gv.title = '그래프 기간: 최근 7일 / 전체'; gv.innerHTML = '<span>7D</span><span>ALL</span><i></i>';
      { const c = q('gCv'); if (c) { const gp = document.createElement('div'); gp.className = 'gvHost'; c.parentNode.insertBefore(gp, c); gp.appendChild(c); gv.classList.add('ongr'); gp.appendChild(gv); } else row.appendChild(gv); }      /* 2026-12-08 사용자: 그래프 오른쪽 위 */
      const gvPaint = () => { gv.hidden = false; gv.classList.toggle('all', GV.v === 'all'); gv.setAttribute('aria-checked', GV.v === 'all'); gv.querySelector('i').textContent = GV.v === 'all' ? 'ALL' : '7D'; }; gvPaint(); setInterval(gvPaint, 1000);
      gv.addEventListener('click', () => { GV.v = GV.v === 'all' ? '7d' : 'all'; GV.off = 0; LS('oni2GV', GV.v); gvPaint(); UI.redraw(); });
      const gc = q('gCv'); if (gc) { let dg = null; gc.addEventListener('pointerdown', e => { if (!gc.classList.contains('gv7')) return; e.preventDefault(); e.stopPropagation(); dg = { x: e.clientX, o: GV.off }; try { gc.setPointerCapture(e.pointerId); } catch (_) { } });
        gc.addEventListener('pointermove', e => { if (!dg) return; const w = window.ONI2_GW; if (!w) return; const r = gc.getBoundingClientRect(), sp = (w.xb - w.xa) / Math.max(1, r.width * (gc.width - 12) / gc.width); GV.off = Math.max(0, Math.min(w.max, dg.o + (e.clientX - dg.x) * sp)); UI.redraw(); });
        const up = () => { dg = null; }; gc.addEventListener('pointerup', up); gc.addEventListener('pointercancel', up); } } }
  return { on: () => !!R.on, spent, paid, seqEnd, state: () => { }, toast, openRank, openSet, started: () => { },      /* 새로고침·다시 들어올 때는 DAY 를 띄우지 않음 — DAY 가 넘어갈 때·챌린지를 새로 시작할 때만(사용자 2026-12-06) */ get R() { return R; } };
})();
window.RANK = RANK;
