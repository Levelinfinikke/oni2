// 통상 연출 잇기 — sim.html · clips.html · src/graph_check.js 가 함께 쓰는 단 하나의 규칙 파일.
// 분기마다 시작(ss)·끝(se)을 맞춰 x1 → … → 도착점(당첨: judge·win·count3000·rush / 꽝: normal·lose)까지 길을 고른다.
//
// 칸이 비면 자동: 시작 = x1 은 x1, x2·x3 는 ts, mid 는 ws, 버튼은 b / 끝 = 결과(r) 또는 바로 다음 분기의 시작.
// 길에 넣지 않는 것: 끼어들기(ins), 연타 bb, 당첨 후보(w), 이름 없는 분기, 대표가 아닌 mid·judge intro.
// 잇는 규칙 (실기 흐름: x1→x2→x3→mid(SP 발전, 로고낙하)→battleSP / onidrop→oniSP, 약리치→door·story 등)
//   b        같은 영상에서 바로 뒤의 버튼이 기본. x1·x2 의 b 는 다른 b(같거나 높은 단계의 버튼, zerozone·zero 도입)로도 갈 수 있음.
//            x3 의 b 는 x3 버튼이나 special button 처럼 더 강한 연출로만.
//   ts       단계(x1→x2→x3)와 계열(zero / zone·zerozone / 일반)이 맞을 때만.
//   ws · bk  결과 영상(○○ win, 당첨 로고낙하 …)으로는 같은 영상에서 바로 이어질 때만.
//   zone     zone 영상은 zone 에서만 들어감(진입로는 zerozone). zone 안에서는 zone 영상을 먼저 고름.
//   x3 → ws  mid 계열(mid, mid char …)이 있으면 반드시 그쪽. 반대로 mid 계열은 x3 의 ws 뒤에만 나옴.
//   끝 칸에 x2·zero x3 같은 분기 이름을 적으면 그 이름의 분기로, zero 는 zero x2 로. bs 는 bk 와 같음.
//   music    x1 의 ws 뒤에만 시작: music intro → musicresult → 결과(tobira·oni·re·zero·fail) 한 번.
//   door     10초 대표 하나. 당첨이면 그 안에서 tobira win 이 랜덤 발동(절반은 10초가 끝난 뒤).
//   희귀도   갈 곳이 여럿이면 실기 희귀도(아래 RARE 표: 출현 빈도 × 신뢰도)에 따라 고름. 시작 x1 도 마찬가지.
//   premium  끝이 premium 이면 프리미엄 연출(tadano emilia·onidrop·zero·zerozone·zenkaiten·omake_premium·x3 intercept) 중 아무거나.
//   상대(elsa·petelgeus·ulgarm)는 길 끝까지 같게. midlogodrop = 대표 mid(live03)에서 나눠 둔 mid logo drop 분기의 시작.
//   계열 코드 (2026-12-04): 공용 장면 코드 ts·ws·bk·b 는 계열마다 따로 셈 → zonews, zerob, onibk, bspb … (계열 이름 + 장면 코드).
//            계열 = 분기 이름으로 자동(아래 famN). 이름 없는 버튼·`b` 는 앞의 연출 계열을 물려받음. 칸에 zonews 처럼 직접 적어도 됨.
//            zone: 들어가면 결과까지 zone 영상만(실기: 특수 존, 테두리 보라). zero: zero x3(와 그 버튼)까지는 zero 영상만, x3 끝부터 일반 코드(EXIT).
//            oni: onidrop·약리치 oni 로 들어감. bsp: battleSP 의 goldbutton·b to story·○○ win(b) 은 battleSP 버튼 단계에서만.
//            zero 발전형: `x2 zero` 처럼 단계를 먼저 쓴 이름 = 일반으로 시작해 도중 zero 로 발전 → 시작은 일반 코드, 끝은 zero 코드.
//            들어가는 문(ENTRY): 계열의 첫 분기는 정해진 계열의 공용 코드도 받음(예: zerozone ← 일반의 b).
(function (root) {
  const AL = t => t === 'bs' ? 'bk' : t, pick = a => a[Math.floor(Math.random() * a.length)];
  const bbM = m => /^bb/i.test(m.b || '') || /^(hakugei )?bb( |$)/.test(m.n || ''), isB = m => !!m.b || m.n === 'b';
  /* battleSP 의 win 영상은 마지막 버튼(goldbutton·button3·onibutton·b3 …)에서만 — 중간 버튼(battleSP button, 이름 없는 b)에서는 안 나옴 (사용자 2026-12-05) */
  const earlyWin = (g, h) => /^(elsa|ulgarm|petelgeus) win\d*$/.test(h.n.trim()) && !g.aGold && (g.btn && (!g.n.trim() || g.n.trim() === 'b') && !g.S.includes('b3'));      /* 2026-12-07: 'battleSP button'(보라색 마지막 버튼, 표시 메모 'lose or 각 상대의 win 으로 직행')을 중간 버튼으로 막아 둔 탓에 당첨이 거의 onibutton 으로만 갔음(battleSP 당첨의 68~80%) → 마지막 버튼이므로 win 허용 */
  const W777 = /^(zenkaiten autowin|hakugei win)( |$)/;      /* tobira win 은 change 777 로 나눔(사용자 2026-12-05) → 3000 확정 아님 */
  const ONE = ['mid', 'judge intro', 'door', 're:zero bonus', 'onidrop', 'hakugei lose', 'elsa win'];      // 대표 하나만 쓰는 이름
  // 원본 영상(liveNN)이 아니라 따로 만든 파일로 재생하는 분기
  const FILES = [{ id: 'count1500', file: 'edit_out/count_new/challengebonus1500count alive.mp4', a: 0, b: 42, n: 'count1500', ss: 'count1500', se: 'lastchance' },
    { id: 'count1500d', file: 'edit_out/count_new/challengebonus1500count alive.mp4', a: 0, b: 42, n: 'count1500 direct', ss: 'count1500direct', se: 'rush' }];      // 편의점 분기 뒤: last chance 없이 RUSH 직행
  // edit_out 에 편집본이 있는 분기는 항상 편집본으로 재생 (사용자 방침: edit_out 우선). 새 편집본을 만들면 여기에 추가.
  const FILE_OF = {
    'last chance redbutton': { file: 'edit_out/lastchance_red_B (화면 live27 버튼 + 소리 live08 메아리).mp4', a: 0, b: 2.88 },
    'judge intro': { file: 'edit_out/judge_intro (화면 live10 + 소리 live23).mp4', a: 0, b: 24.15 },
    'hakugei lose': { file: 'edit_out/hakugei_lose (live04, 종소리를 live14 소리로 대체).mp4', a: 0, b: 10.6 },
    'tobira fail': { file: 'edit_out/tobira_fail (목소리 제거).mp4', a: 0, b: 4.3 },      // 목소리 지운 편집본(2026-12-05 검수: 원본 live06 이 틀리고 있었음)
    'omake_premium intercept': { file: 'edit_out/omake_premium (live03, 777 fade 전까지).mp4', a: 0, b: 26.12 },
    'oni turn success': { file: 'edit_out/oni_turn_success (live29, oni drop 앞까지).mp4', a: 0, b: 8.15 },
    'zenkaiten': { file: 'edit_out/zenkaiten (live12, 시작 비침 가림).mp4', a: 0, b: 75.2 },      // 편집본은 99.7초지만 분기 끝(2:36.40)에 맞춰 75.2초까지만
    'live12@434.5': { file: 'edit_out/x2_serifu_sword_red (live12, 버튼 누르기 전까지).mp4', a: 0, b: 17.5 },      // 이름이 흔한 분기(x2)는 영상@시작초 로 지정
    're:zero bonus': { file: 'edit_out/rezero_bonus (화면 live10 + 소리 live23, 18.5초 뒤는 live10 소리).mp4', a: 0, b: 35 },
  };
  const CUTA = { 'live04@255.5': 1.0 };      // 앞부분을 잘라 쓰는 분기(초): battleSP ulgarm 은 첫 0.8초에 방송 자막('ぽきゅ〜ん') → 1초부터 (사용자 메모 '앞부분 자막 때문에 잘라서', 2026-12-05 검수)
  const OWN = ['judgeresult', 'hakugeiresult'];      // allresult(공용 lose)로 받지 않는 결과: 전용 흐름이 따로 있음
  const TW = ['win', 'judge', 'count3000', 'hakugeicount3000', 'rush'], TL = ['lose', 'normal'];
  const unnamed = m => m.k === 'normal' && !isB(m) && (!(m.n || '').trim() || m.n === '?'), skipM = m => (bbM(m) && !m.ss) || unnamed(m);
  const stO = n => /^nox2/.test(n) ? 1 : /x3/.test(n) ? 3 : /x2/.test(n) ? 2 : /x1/.test(n) ? 1 : 0, stI = n => { const k = /x([123])/.exec(n); return k ? +k[1] : 0 };
  const cat = n => { const k = (/^(zerozone|zero|zone)( |$)/.exec(n) || [, ''])[1]; return k === 'zerozone' ? 'zone' : k }, zone = n => cat(n) === 'zone';
  const resLike = n => /( win| lose)$|^당첨|^보류변화|^last chance|^lose$/.test(n), res = t => /result$/.test(t), opp = n => (/elsa|petelgeus|ulgarm/.exec(n) || [])[0];
  const isMid = h => /^mid( |$)/.test(h.n) && h.n !== 'mid logo drop';
  // 계열 코드: 공용 장면 코드는 같은 계열끼리만 이어짐. ENTRY = 계열의 첫 분기(받아 주는 계열 목록, '' = 일반), EXIT = 계열 밖으로 나가는 끝 코드.
  const GEN = new Set(['ts', 'ws', 'bk', 'b']);
  const famN = n => /^(zone|zerozone)( |$)/.test(n) ? 'zone' : /^(zero( |$)|3210|zero logo)/.test(n) ? 'zero' : /^(onidrop$|oniSP|onibutton|모든 oniSP|baby$|reachoni|fourchoose oni|memorysnow red|oni turn|music result oni|mid oni chain)/.test(n) ? 'oni' : /^(battleSP |b to story$|(elsa|petelgeus|ulgarm) (win\d*|goldbutton)$)/.test(n) ? 'bsp' : '';
  // 계열로 들어가는 분기: 시작은 일반, 끝은 그 계열. 발전형(x1 zero·x2 zero: 일반으로 시작해 도중 zero 버튼으로 발전)과 도입(b to zero·bk to zero·b to zerozone)
  const entF = n => /^x[12] zero( |$)|^(b|bk) to zero$/.test(n) ? 'zero' : /^b to zerozone$/.test(n) ? 'zone' : '';
  const famE = n => entF(n) || famN(n);      // 분기 끝(과 딸린 버튼)의 계열
  // 중간다리(b to ts(RE)·b to ws(subaruspeech) 등 장면 코드만 바꿔 주는 분기, 앞 연출이 없는 외톨이 버튼): 어느 계열·단계에서든 지나갈 수 있고, 지나가도 지금 계열(zone·zero)은 그대로
  const BRG = n => /^(b|bk|ws|ts) to (ts|ws)\b/.test(n);
  const TRANS = /^(mid|mid sdchar|mid logo drop)$/;      // zone 도 거쳐 가는 공용 SP 발전(zone x3 → mid → zone battleSP). 끝 bk 는 계열을 가리지 않고, 계열은 길의 흐름(ctxOf)이 정함
  const FAMS = ['', 'zone', 'zero', 'oni', 'bsp'];
  const ENTRY = [[/^mid( sdchar)?$/, ['', 'zone']], [/^b to zerozone$/, ['']], [/^(b|bk) to zero$/, ['']], [/^special button$/, ['']], [/^tadano emilia$/, ['', 'zero']], [/^(onidrop|reachoni|fourchoose oni|memorysnow red)$/, ['']], [/^battleSP (elsa|petelgeus|ulgarm)$/, ['']]];
  const EXIT = { zero: g => (g.btn ? g.pst : stO(g.n)) === 3 };      // zero 는 x3(와 그 버튼)에 닿으면 계열에서 풀림 (사용자 2026-12-04: zero x3 까지만 zero 흐름, 그 뒤는 아무거나)
  const famTok = t => /^(zone|zero|oni|bsp)(ts|ws|bk|b)$/.exec(t);      // 칸에 직접 적은 계열 코드 → [_, 계열, 장면]
  const hFams = (h, e) => (h.SF && h.SF[e]) || ((ENTRY.find(x => x[0].test(h.n)) || [])[1]) || [h.F || ''];
  function scS(M, i, x1) { const m = M[i]; if (!m) return ''; if (m.ss) return m.ss; if (isB(m)) return bbM(m) ? '' : 'b'; if (m.k === 'unused') return ''; const n = m.n || ''; if (/^(zero |zone |zerozone )?x[23]( |$)/.test(n)) return 'ts'; if (/^mid( |$)/.test(n)) return 'ws'; if (x1 && /^(zero |zone |zerozone )?x1( |$)/.test(n)) return 'x1'; return '' }
  function scE(M, i) { const m = M[i]; if (m.se) return m.se; if (m.r) return m.r; for (let j = i + 1; j < M.length; j++) { const x = M[j]; if (skipM(x)) continue; if (x.k === 'unused' && !x.b) return ''; return scS(M, j) } return '' }
  const toks = s => s.split('/').map(t => t.trim()).filter(Boolean).map(AL);
  // 분기의 계열(F)과 장면 코드별 계열(시작 SF: 받는 계열 목록, 끝 EF: 내보내는 계열)을 정하고, S·E 에는 장면 코드만 남김(zonews → ws)
  function famSet(g, F) {
    const FE = entF(g.n) || F; g.F = F; g.SF = {}; g.EF = {}; const en = g.brg ? FAMS : (ENTRY.find(x => x[0].test(g.n)) || [])[1];
    g.S = g.S.map(t => { const k = famTok(t); if (k) { g.SF[k[2]] = [k[1]]; return k[2] } if (GEN.has(t)) g.SF[t] = en || [F]; return t });
    g.E = g.E.map(t => { const k = famTok(t); if (k) { g.EF[k[2]] = k[1]; return k[2] } if (GEN.has(t)) g.EF[t] = g.brg || TRANS.test(g.n) ? '*' : FE && !(EXIT[FE] && EXIT[FE](g)) ? FE : ''; return t });
  }
  const G = { GR: [], X1: [], OK: {}, NX: {} };
  G.build = function (DS) {
    const GR = G.GR = []; CALT = null;
    for (const id of Object.keys(DS).sort()) {
      const d = DS[id]; if (!d || !d.marks) continue; const M = d.marks.filter(m => !m.del).sort((a, b) => a.t - b.t);
      M.forEach((m, i) => {
        if ((m.k !== 'normal' && m.k !== 'judge') || m.w || /^(rush|select rush|restart)/.test(m.n || '')) return;
        if (!isB(m) && (!(m.n || '').trim() || m.n === '?')) return; if (bbM(m) && !m.ss) return;
        if (/사운드만/.test((m.cond || '') + ' ' + (m.m || ''))) return;      /* '사운드만 뽑아서 예고로 사용'(mid 오니웃음 예고 → assets/sfx/laugh.m4a) 은 영상 분기가 아님 (2026-12-05 검수) */
        if (/^reach fail$/.test((m.n || '').trim())) return;      /* reach fail 삭제(사용자 2026-12-07: 통상 회전 영상이 이미 있음) */
        if (ONE.includes(m.n) && !m.pk) return;      // 대표 표시(pk)가 있는 하나만
        let e = null; for (let j = i + 1; j < M.length; j++) { if (skipM(M[j])) continue; if (M[j].t > m.t + .01) { e = M[j].t; break } } if (e == null) return;
        let pst = 0, pf = '', pn = '', orph = isB(m); if (isB(m)) for (let j = i - 1; j >= 0; j--) { const q = M[j]; if (q.k === 'unused' && !q.b) break; if (!isB(q) && q.n && q.n !== '?') { pst = stO(q.n); pf = famE(q.n); pn = q.n; orph = false; break } }
        const ss = scS(M, i, 1), se = scE(M, i), g = { id, t: m.t, a: m.t, b: e, n: m.n || '', btn: isB(m), pst, name: (m.n || '버튼') + '  ' + ss + '>' + se, pn, S: toks(ss), E: toks(se), r: m.r || '', only: m.only || '', k: m.k, pk: !!m.pk, ins: m.ins || null, t1: e };
        g.brg = BRG(g.n) || (orph && (!g.n || g.n === 'b') && g.S.every(t => GEN.has(t))); /* 시작 코드가 b3 처럼 정해진 외톨이 버튼은 다리가 아님 */ famSet(g, isB(m) ? pf : famN(g.n));
        { const fo = FILE_OF[g.n] || FILE_OF[id + '@' + m.t.toFixed(1)]; if (fo) Object.assign(g, fo, { b: Math.min(fo.b, e - m.t) }); }      /* 편집본은 0초 = 분기 시작이라, index 에서 분기 끝을 앞당겼으면(자름) 그만큼만 틂 (2026-12-05: re:zero bonus·oni turn success 가 고정 길이로 나오던 것) */
        { const ca = CUTA[id + '@' + m.t.toFixed(1)]; if (ca && !g.file) g.a += ca; }
        { const pu = d.push && d.push[m.t.toFixed(2)]; if (pu && pu.length && !g.file) g.push = pu; }      /* 영상 속 PUSH 버튼 구간 [[bs, be], …](분기 시작 기준 초, src/oni2_btn_scan.py → build_data 가 marks 에 넣음) */      /* 앞부분 자르기(사용자 메모) */
        if (W777.test(g.n.trim()) && !g.E.some(t => /3000/.test(t))) g.E = toks('bonus3000');      /* 끝 프레임 가운데 777 인 통상 당첨(tobira win·zenkaiten autowin)과 hakugei win 은 항상 3000 bonus + RUSH (사용자 2026-12-05) */
        { const rn = RNAME[id + '@' + m.t.toFixed(2)]; if (rn) g.rn = rn; }      /* 희귀도 표용 이름(표시엔 이름이 없는 구간) */
        GR.push(g);
      });
    }
    for (const x of FILES) GR.push({ id: x.id, file: x.file, t: x.a, a: x.a, b: x.b, n: x.n, btn: false, pst: 0, name: x.n + '  ' + x.ss + '>' + x.se, S: toks(x.ss), E: toks(x.se), r: x.r || '', only: '', k: 'normal', pk: true }), famSet(GR[GR.length - 1], famN(x.n));
    const ok = (g, R) => !((g.r === 'win' || g.r === 'lose') && g.r !== R) && !(g.only && g.only !== R);
    for (const g of GR) g.aGold = GR.some(x => /goldbutton$/.test(x.n) && x.id === g.id && Math.abs(x.b - g.a) < .05);      /* goldbutton 바로 뒤 같은 영상의 b(사용자: '항상 같음')는 결과로 바로 감 */
    for (const R of ['win', 'lose']) {
      const A = GR.filter(g => ok(g, R)), T = R === 'win' ? TW : TL;
      G.NX[R] = new Map(A.map(g => [g, A.filter(h => h !== g && !(h.virt && h.t === g.t) && !earlyWin(g, h) && g.E.some(e => e !== 'x' && link(g, e, h)))]));
      const S = new Set(A.filter(g => g.E.some(e => T.includes(e)))); let ch = true;
      while (ch) { ch = false; for (const g of A) if (!S.has(g) && G.NX[R].get(g).some(h => S.has(h))) { S.add(g); ch = true } }
      G.OK[R] = S;
    }
    /* 배틀 주인(2026-12-07 사용자: battleSP elsa 의 b3 가 petelgeus·ulgarm 영상으로, 다른 캐릭터의 b3 가 elsa 의 red button 으로 넘어감): 이름에 캐릭터가 없는 버튼(b·red button)은
       같은 영상에서 바로 앞에 붙은 분기의 캐릭터를 물려받음(own) → narrow 가 다른 캐릭터 길에서 뺌. 공용 마지막 버튼(battleSP button·battleSP onibutton)은 그대로 공용 */
    { const by = {}; for (const g of GR) (by[g.id] = by[g.id] || []).push(g); for (const id in by) { const L = by[id].filter(g => !g.ins && !g.virt).sort((x, y) => x.a - y.a); let pv = null; for (const g of L) { g.own = opp(g.n) || (pv && pv.own && Math.abs(pv.b - g.a) < .05 && (g.btn || /button/.test(g.n)) ? pv.own : undefined); pv = g; } } }
    G.X1 = GR.filter(g => g.S.includes('x1') && !g.ins);
    G.INS = new Map(); for (const g of GR) if (g.ins) { const abs = g.ins.t + (+g.ins.at || 0), h = GR.find(x => !x.ins && !x.file0 && x.id === g.ins.id && x.t1 != null && abs >= x.t - .05 && abs < x.t1 - .01); if (h) { g.insAt = abs - h.t; g.insBack = g.ins.back > g.ins.at ? g.ins.t + g.ins.back - h.t : null; if (!G.INS.has(h)) G.INS.set(h, []); G.INS.get(h).push(g) } }
    // 끼어들기를 거쳐야만 그 결과로 끝나는 길(예: last chance 실패 영상 도중 oni revival → RUSH)도 갈 수 있게 넓힌 집합
    G.OKX = {}; for (const R of ['win', 'lose']) { const S = new Set(G.OK[R]); for (const [h, L] of G.INS) if (G.NX[R].has(h) && L.some(x => x.insBack == null && G.OK[R].has(x))) S.add(h); let ch = true; while (ch) { ch = false; for (const [g, N] of G.NX[R]) if (!S.has(g) && N.some(h => S.has(h))) { S.add(g); ch = true } } G.OKX[R] = S }
    return G;
  };
  function link(g, e, h) {
    if (h.ins) return false;      // 끼어들기 분기는 주인 영상 도중에만 나옴(아래 pickIns)
    if (e === 'judge') return false;      // judge 는 통상 길의 도착점. judge 뒤 흐름은 route(결과, judge intro)로 따로 고름
    if (h.S.length === 1 && h.S[0] === 'x1') return false;      // x1 로 시작하는 분기는 길의 맨 처음에만 (이름이 끝 칸 낱말과 같아도 중간에 못 들어옴. 예: tobira)
    const cg = h.id === g.id && !h.virt && Math.abs(h.a - g.b) < .05;
    if (zone(h.n) && !zone(g.n) && g.F !== 'zone' && entF(g.n) !== 'zone' && !g.brg && !TRANS.test(g.n) && !cg) return false;      // zone 영상은 zone 안(입구 b to zerozone 포함)에서만
    if (GEN.has(e) && !cg && g.EF[e] !== '*' && !hFams(h, e).includes((g.EF && g.EF[e]) || '')) return false;      // 계열 코드: 공용 장면 코드는 같은 계열(또는 그 계열을 받는 문)끼리만. 같은 영상에서 바로 이어지는 곳은 그대로
    if (/^b to story$/.test(h.n.trim())) return false;
    if (e === 'battleSPbutton' && /goldbutton$/.test(h.n.trim())) return false;      /* battleSP 마지막 버튼에서는 goldbutton 이 나올 수 없음(실기, 사용자 2026-12-07) — 중간 버튼(b1~b3)에서만 */      /* battleSP 에서는 storySP 로 갈 수 없음(실기, 사용자 2026-12-06) — 'b to story'(storySP 버튼) 안 씀 */
    if (/^b[123]$|^battleSPbutton$/.test(e) && g.F === 'bsp' && h.F === 'bsp' && !h.btn && /goldbutton$|^b to story$/.test(h.n)) { const ch = (/^(elsa|petelgeus|ulgarm) goldbutton$/.exec(h.n.trim()) || [])[1]; return !ch || new RegExp('(^| )' + ch + '( |$)').test((g.btn || !g.n.trim() || g.n.trim() === 'b' ? g.pn : g.n) || ''); }      /* '모든 battle SP elsa b 단계' = 그 캐릭터의 battleSP 버튼 단계에서만 (2026-12-05 검수) */      // goldbutton·b to story: battleSP 버튼 단계 어디서나(사용자 메모 '모든 battle SP … b 단계에 발동 가능')
    if (/^(battleSP |onidrop$)/.test(h.n) && e === 'bk' && !cg && !(isMid(g) || /^(mid logo drop|fourchoose sp)$/.test(g.n))) return false;      // battleSP·onidrop 은 SP 발전(로고낙하) 뒤에만 (x2 freeze 의 bk 는 subaru speak 등으로)
    if (isMid(h) && !(e === 'ws' && ((!g.btn && stO(g.n) === 3) || g.brg))) return false;      // 다리 뒤 mid 는 길의 단계가 x3 일 때만(narrow)      // mid·mid char 등은 x3 의 ws 뒤에만
    if ((g.n === 'mid logo drop' || isMid(g)) && e === 'bk' && !/^((zone |zerozone )?battleSP |onidrop$|zenkaiten|omake_premium)/.test(h.n)) return false;      // 로고낙하 뒤는 battleSP·onidrop·프리미엄만
    if (/^music (?!result|fail)/.test(h.n) && !(e === 'ws' && !g.btn && stO(g.n) === 1)) return false;      // music 은 약한 연출: x1 의 ws 뒤에만 시작
    if (/^tadano emilia$/.test(h.n.trim())) return (g.btn || /button\d*$/.test(g.n.trim())) && !BRG(g.n) && !entF(g.n) && g.F !== 'bsp' && g.F !== 'oni' && g.F !== 'zone' && !/hakugei|battleSP|oniSP|onibutton/.test(g.n + ' ' + (g.pn || '')) && (GEN.has(e) || e === 'premium');      /* tadano emilia 는 PUSH(버튼) 직후에만 — ws·bk 로 이어지는 일반 연출 뒤엔 안 붙음, battleSP·oniSP·hakugei 는 제외(사용자 2026-12-08) */
    if (e === 'premium') return h.S.includes('premium') || /^(tadano emilia|onidrop$|b to zero$|b to zerozone$|zenkaiten|omake_premium)/.test(h.n);      // special button 등 → 프리미엄 연출 아무거나
    if (e === 'zero') return /^zero x2( |$)/.test(h.n) || h.S.includes('zero');
    if (e === 'b') {
      if (cg && h.S.includes('b')) return true; if (h.brg && h.S.includes('b')) return true; const sg = g.btn ? g.pst : stO(g.n); if (!sg) return false;      // 다리는 어느 버튼 뒤에서든
      if (!h.S.includes('b')) return sg === 3 && /^special button/.test(h.n);
      if (!h.btn && /tadano emilia$/.test(h.n)) return sg === 3;      // zone tadano emilia: x3 버튼 뒤에만
      if (h.btn) return sg === 3 ? h.pst === 3 : h.pst >= sg; return sg < 3;
    }
    if (/^(zero |zone |zerozone )?x[23]$/.test(e)) return h.S.includes('ts') && (h.n === e || h.n.startsWith(e + ' '));
    if (e === 'ts') { if (!h.S.includes('ts')) return false; const a = g.brg ? 0 : g.btn ? g.pst : stO(g.n), b = stI(h.n); if (a && b && b !== a + 1) return false; return true }      // 계열(zero / zone / 일반)은 위의 계열 코드 검사가 맡음
    if ((e === 'ws' || e === 'bk') && resLike(h.n) && !cg) return false;
    return h.S.some(s => s === e || (s === 'allresult' && res(e) && !OWN.includes(e)) || (e === 'allresult' && /^(elsa|petelgeus|ulgarm)result$/.test(s))) || (!!h.n && (h.n === e || h.n === offTok(e)[0]));
  }
  // 끝 칸의 `분기이름+초` = 그 분기의 시작에서 몇 초 뒤부터 이어 붙임 (예: hakugei win1+4.03)
  function offTok(e) { const k = /^(.+)\+(\d+(?:\.\d+)?)$/.exec(e); return k ? [k[1], +k[2]] : [null, 0] }
  // 희귀도: 이름 → [얼마나 자주 나오나(1 = 흔함), 신뢰도(나왔을 때 당첨일 확률)]. 당첨 길에서는 출현×신뢰도, 꽝 길에서는 출현×(1−신뢰도)로 고름.
  // 신뢰도는 실기 해석 수치, 출현 빈도는 공개 자료가 없어 신뢰도가 높을수록 드물게 잡은 추정값. 같은 이름의 영상이 여러 개면 몫을 나눠 가짐.
  /* 표시에 이름이 없어 희귀도 표가 못 알아보던 구간(2026-12-10 신고 20 '에밀리아 금색연출': 화면 전체 금색 = 실기 당첨 확정인데 이름 없는 b3 라 꽝 길에도 나왔음) — 노드 이름(n)은 버튼 판정에 쓰여 그대로 두고 표 찾기에만 씀 */
  const RNAME = { 'live02@1933.87': 'elsa gold b3' };
  const RARE = [
    [/^mid oni chain/, .03, .75],
    [/^re:zero bonus/, 1, .9], [/^challenge bonus/, 1, .75], [/^last chance win$/, .28, 1],      /* 2026-12-06 사용자: oni revival 을 실패 화면 기준 10% 로 — challenge 길 당첨 몫 ↑(last chance 성공 9%→약 19%, 전작 실기 약 25% 에 가까워짐) · 버튼 성공보다 부활 쪽 비중 ↑. RUSH 진입 50%·출옥은 그대로 */ [/분기$/, .15, 1], [/^oni revival/, .1, 1], [/^onigakatemasu/, .03, 1], [/^last chance redbutton/, .1, .95],
    [/convenience store/, .15, 1], [/^헤소입상/, .06, .9], /* 편의점: blackout 분기와 같은 때 끼어들어 count1500 으로 직행 */ [/^oniSP .* red/, .03, 1], [/^hakugei revival/, .1, 1], [/^x[12] zero/, .25, .5], [/^(b|bk) to zero$/, .25, .5], [/^b to zerozone$/, .04, .8], [/goldbutton$/, .03, 1], [/^elsa gold b3$/, .05, 1] /* 금색 b3(에밀리아): 당첨 전용 */, [/^zone tadano emilia/, 1.5, .8], [/^zone mid/, 1, .8],
    [/^battleSP onibutton/, .02, .95], [/^onibutton$/, .03, .95],      /* oniSP 의 onibutton 도 매우 희귀(사용자 2026-12-05) */ [/^battleSP .* red( logo)?$/, .04, .5], [/^hakugei redbutton/, .1, .9], [/^hakugei rem/, .1, .9], [/^hakugei vilhelm strong/, .05, 1], [/^hakugei vilhelm weak/, .2, .9],      /* 2026-12-17 사용자(신고 28 '백경이 당첨 가다 실패로 자주 바뀜'): 백경 꽝 10% → 백경 안의 분기도 모두 신뢰도 .9 이상(낮게 두면 보정이 백경 꽝을 다시 늘림) */ [/^hakugei lose/, .3, .03],
    [/^zenkaiten|autowin|^omake_premium|^x3 rainbow|^x3 intercept/, .01, 1], [/goldrem|^gold re/, .01, 1] /* 메모 '100%당첨' (2026-12-05 검수: .96 이라 꽝 길에도 나왔음) */,
    [/special button/, .04, .81], [/^tadano emilia/, 3, .76], /* 실기 체감 당첨의 10%(사용자 2026-12-08) — PUSH 직후만 붙일 수 있는 버튼이 적어 약 5% 가 한계 */ [/^subaru speak gold/, .03, .8], [/^subaru speak/, .15, .4],
    [/battleSP .*ulgarm/, .40, .25], [/battleSP .*petelgeus/, .15, .50], [/battleSP .*elsa/, .45, .22],
    [/^oniSP ulgarm/, .20, .89], [/^oniSP petelgeus/, .30, .80], [/^oniSP elsa/, .50, .70],
    [/^baby/, .03, .9], [/^onidrop|^oni turn|^reachoni|^fourchoose oni|^memorysnow red/, .05, .75],      /* 2026-12-07 사용자: oniSP 가 당첨의 45% 라 너무 잦음 → 출현 .20 → .05 (당첨 길의 oniSP 약 22%, 빠진 몫은 주로 battleSP 로. 신뢰도 .75 는 그대로) */
    [/^storySP|^fourchoose story|^b to story/, .12, .65], [/^fourchoose sp/, .5, .27],
    [/^(zone|zerozone)( |$)/, .04, .8], [/freeze/, .2, .51], [/^zero( |$)/, .25, .5],
    [/^despair subaru/, .06, .69], [/^despair/, .1, .5], [/^3210/, .1, .6],
    [/door|^tobira|^memorysnow|^fourchoose tobira/, .5, .2], [/hakugei/, .3, .9], [/^music/, .6, .3], [/^reach fail/, 3, 0],
    [/^(x1|x2|x3|x2 x3|nox2)( |$)/, 1, .3],
  ];
  const DEF = /(?:)/; const rare = n => { for (const r of RARE) if (r[0].test(n)) return r; return [DEF, 1, .5] };
  function wpick(L, R) { if (L.length < 2) return L[0]; const cnt = {}, kn = h => h.rn || h.n; for (const h of L) cnt[kn(h)] = (cnt[kn(h)] || 0) + 1; const w = L.map(h => { const r = rare(kn(h)); return r[1] * (R === 'win' ? r[2] : 1 - r[2]) / cnt[kn(h)] }), t = w.reduce((a, b) => a + b, 0); if (!(t > 0)) return pick(L); let u = Math.random() * t; for (let i = 0; i < L.length; i++) { if (u < w[i]) return L[i]; u -= w[i] } return L[L.length - 1] }
  G.rare = rare;
  // 길의 흐름: zone 에 들어갔는지(결과까지 유지), zero x3 전인지, 다리를 빼고 본 마지막 단계
  function ctxOf(list) {
    let z = false, zr = false, st = 0;
    for (const c of list) { if (zone(c.n) || entF(c.n) === 'zone') z = true; const fz = famE(c.n) === 'zero' || (c.btn && c.F === 'zero'); if (fz && !c.btn && stO(c.n) < 3) zr = true; if (!c.btn && !c.brg && stO(c.n) === 3) zr = false; if (!c.brg && !c.btn && stO(c.n)) st = stO(c.n); if (c.btn && !c.brg && c.pst) st = c.pst; if (TRANS.test(c.n) || /^((zone |zerozone )?battleSP|oniSP|storySP|onidrop$|onibutton|모든 oniSP|eyecatch hakugei|hakugei|door$|music |memorysnow|reachoni|fourchoose)/.test(c.n)) st = 4 }      // st 4 = 리치·SP 발전을 지남
    return { z, zr, st };
  }
  const bspB = h => h.F === 'bsp' && (h.btn || / ?button\d*$/.test(h.n));      // battleSP 공용 버튼(zone battleSP 도 씀)
  const ctxOK = (c, h) => c.z ? (zone(h.n) || h.F === 'zone' || entF(h.n) === 'zone' || h.brg || TRANS.test(h.n) || resLike(h.n) || bspB(h)) && !(h.F && h.F !== 'zone' && !resLike(h.n) && !(h.F === 'bsp' && (h.btn || / ?button\d*$/.test(h.n)))) : c.zr ? (famE(h.n) === 'zero' || h.F === 'zero' || h.brg) : !zone(h.n);
  function narrow(g, list, nx, R) {
    const C = ctxOf(list); nx = nx.filter(h => ctxOK(C, h));      // zone 은 결과까지, zero 는 x3 까지 그 계열(과 다리·공용 mid)만
    if (g.brg && C.st !== 3) nx = nx.filter(h => !isMid(h));      // 다리 뒤 mid 는 x3 단계에서만
    if (C.st >= 4) nx = nx.filter(h => !h.brg);      // 리치·SP 발전을 지난 뒤엔 중간다리로 앞 단계(x3·mid·약리치)로 되돌아가지 않음
    if (Object.values(g.EF || {}).includes('*')) { const cf = C.z ? 'zone' : C.zr ? 'zero' : ''; nx = nx.filter(h => { const ks = Object.keys(h.SF || {}).filter(k => g.EF[k] === '*'); return !ks.length || ks.some(k => hFams(h, k).includes(cf)) }) }      // 다리·공용 mid 뒤는 지금 길의 계열 코드로
    const oppOf = h => opp(h.n) || opp(h.S.join(' ')) || (/^battleSP (button|onibutton)$/.test(h.n) ? undefined : h.own), op = list.map(oppOf).find(Boolean); if (op) nx = nx.filter(h => !oppOf(h) || oppOf(h) === op);      // 시작 칸(ulgarmresult 등)에 적힌 상대도 봄
    if (g.n === 'door') { const f = nx.filter(h => h.n === 'tobira fail'); if (f.length) nx = f }      // door 꽝은 전용 영상으로
    if (nx.some(h => / (fail|lose)$/.test(h.n))) nx = nx.filter(h => h.n !== 'lose');      // 전용 실패 영상(music fail, hakugei lose 등)이 있으면 공용 lose 는 쓰지 않음
    if (nx.some(h => h.n === 'hakugei win1')) nx = nx.filter(h => h.n !== 'hakugei win' && !(/autowin|vilhelm strong/.test(g.n) && h.n !== 'hakugei win1'));      // hakugei 당첨은 win1 으로
    if (g.n === 'judge intro') nx = nx.filter(h => /^(re:zero bonus|challenge bonus)$/.test(h.n));      // judge intro 뒤는 둘 중 하나
    if (g.n === 'challenge bonus') nx = nx.filter(h => h.n !== 'no revival');      // last chance 를 건너뛰지 않음
    if (zone(g.n)) { const z = nx.filter(h => zone(h.n) || h.F === 'zone'); if (z.length) nx = z }      // zone 안에서는 zone 영상(이름 없는 zone 버튼 포함)을 먼저
    if ((!g.btn && stO(g.n) === 3) || (g.brg && C.st === 3)) {      // x3(또는 x3 단계의 다리) 뒤 mid: 대표 mid 90% · mid sdchar 10% (사용자 지정 2026-12-04). mid oni chain 은 mid logo drop 도중 끼어들기라 pickIns 에서 1/9 → 전체로 mid 80 · sdchar 10 · oni chain 10
      const md = nx.filter(isMid), grp = { mid: md.filter(h => h.n === 'mid').sort((x, y) => !!y.pk - !!x.pk).slice(0, 1), 'mid sdchar': md.filter(h => h.n === 'mid sdchar') }, W = { mid: .9, 'mid sdchar': .1 };
      const ks = Object.keys(W).filter(k => grp[k].length); let u = Math.random() * ks.reduce((t, k) => t + W[k], 0);
      for (const k of ks) { if (u < W[k]) { nx = grp[k]; break } u -= W[k] }
      if (!ks.length && md.length) nx = md }
    return nx;
  }
  const rw = (n, R) => { const r = rare(n); return r[1] * (R === 'win' ? r[2] : 1 - r[2]) };
  // 끼어들기(ins): 주인 영상의 at 초에서 덮어쓰고, back 초가 있으면 주인 영상의 그 지점으로 돌아옴. 없으면 끼어든 분기의 끝 칸을 따라감.
  function pickIns(g, R, ok, C) {
    const L = (G.INS.get(g) || []).filter(x => (!C || ctxOK(C, x)) && (x.insAt > .1 || (x.insBack == null && x.insAt > -.05)) && x.insAt < g.t1 - g.t - .05 && !(x.only && x.only !== R) && !((x.r === 'win' || x.r === 'lose') && x.r !== R) && (x.insBack != null || ok.has(x)));
    // 결과가 정해진 끼어들기(tobira fail 등)는 그 결과의 길에서 반드시. 주인 영상이 그 결과로는 못 끝나면(예: last chance 실패 영상 → 당첨 길) 끼어들기가 필수.
    { const k = L.filter(x => x.r === R || x.insBack != null || rw(x.rn || x.n, R) > 0); L.length = 0; L.push(...k); }      /* 그 결과로는 무게가 0인 끼어들기(꽝 길의 100% 당첨 빨간 제목 등)는 빼 둠 */
    if (!L.length) return null; const must = L.find(x => x.r === R); if (must) return must;
    const oc = L.find(x => x.n === 'mid oni chain'); if (oc && g.n === 'mid logo drop') return Math.random() < 1 / 9 ? oc : null;      /* mid 의 1/9 에 끼어듦(사용자 지정: 전체 mid 중 10%) */
    if (!ok.has(g)) return wpick(L, R);      /* 주인 영상만으로는 이 결과로 못 끝나면 끼어들기를 반드시(예: last chance 실패 → oni revival) */
    const w = [rw(g.rn || g.n, R), ...L.map(x => rw(x.rn || x.n, R))], t = w.reduce((p, q) => p + q, 0); let u = Math.random() * t; for (let i = 0; i < w.length; i++) { if (u < w[i]) return i ? L[i - 1] : null; u -= w[i] } return null;
  }
  // 랜덤 발동(시작 칸이 intercept 인 것, vilhelm): 조건에 맞는 영상 도중 아무 때나(또는 정해진 때) 끊고 넘어감. 한 길에 한 번.
  const plain = g => g.k === 'normal' && !g.btn && !g.ins && !resLike(g.n) && g.b - g.a > 4 && !/hakugei|judge|bonus|count|win|lose|fail|button|door|special|omake|zenkaiten/.test(g.n);
  const pushT = g => { const L = (g.push || []).map(w => Math.min(g.t + w[1], g.b - .25)).filter(t => t > g.a + .6); return L.length ? L[Math.floor(Math.random() * L.length)] : 0 };      /* PUSH 를 누른 순간(be) 중 하나 */
  const anyT = g => g.a + 1 + Math.random() * (g.b - g.a - 2), early = g => g.a + 1 + Math.random() * Math.min(4, g.b - g.a - 2);
  const ICPT = [
    [/^special button$/, g => plain(g) && !/^(oniSP|battleSP|storySP|onidrop|onibutton|mid logo drop|모든 oniSP)/.test(g.n), anyT, .4],      /* リーチ後ボタン: SP 발전 전 영상에만 */ [/^omake_premium/, plain, anyT, .4],      /* 2026-12-07: 줄 주석 뒤에 들어가 꺼져 있던 규칙을 살림(사용자) */
    [/^baby$/, g => !g.btn && /^x1( |$)/.test(g.n), early, 1], [/^despair drop$/, g => !g.btn && /^x[12]( |$)/.test(g.n), anyT, .5], [/^zero logo drop red$/, g => !g.btn && /^zero x2( |$)/.test(g.n), early, 1],
    [/^hakugei vilhelm (weak|strong)$/, g => g.E.includes('hakugei3'), g => g.b - 1.06, 1],
    [/^tadano emilia$/, g => !g.btn && !!pushT(g) && g.F !== 'bsp' && g.F !== 'oni' && g.F !== 'zone' && !/hakugei|battleSP|oniSP|onibutton|^(zone|zerozone) /.test(g.n), pushT, 1.2, 0, .85],      /* tadano emilia: 통상 연출 속 PUSH 버튼을 누른 순간(be)에 끼어듦 — battleSP·oniSP·hakugei·zone 제외(사용자 2026-12-08) */
    /* 헤소입상 예고 자동 끼어들기 삭제(사용자 2026-12-06): battleSP 중 OK 버튼을 눌렀을 때만 확률적으로(엔진 cuOk → heso()) */
  ];
  function intercept(g, v, R, ok, C) {
    const shut = g.F === 'zone' || (g.F === 'zero' && !EXIT.zero(g)) || C.z || C.zr;      // 닫힌 계열(zone 전체, zero x3 전) 안에서는 같은 계열 끼어들기만
    for (const [re, host, at, k, ret, cap] of ICPT) { if (!host(g)) continue; for (const x of G.GR) { if (!re.test(x.n) || x === g || (!ret && !ok.has(x)) || (shut && !(C.z ? x.F === 'zone' : x.F === 'zero'))) continue; if (Math.random() >= Math.min(cap || .5, rw(x.rn || x.n, R) * k)) continue;      /* cap: 한 영상에서 끼어들 확률 상한(기본 .5) */ const t = at(g); if (t > v.a + .5 && t < g.b - .2) return { node: x, t, ret: !!ret } } }
    return null;
  }
  function route1(R, from) {
    const T = R === 'win' ? TW : TL, ok = G.OK[R]; if (!ok) return null; let g = from || wpick(G.X1.filter(x => ok.has(x)), R); if (!g || !ok.has(g)) return null; const list = [], seen = new Set(); let view = null, used = false; const okx = h => G.OKX[R].has(h);      // 끼어들기를 거쳐야만 그 결과로 가는 분기도 후보
    for (let n = 0; n < 40; n++) {
      const v = view || g; view = null;
      if (!used && !from) { const x = intercept(g, v, R, ok, ctxOf([...list, v])); if (x && x.ret) { list.push({ ...v, b: x.t, cut: true }, x.node); used = true; view = { ...g, a: x.t }; continue } if (x) { list.push({ ...v, b: x.t, cut: true }); seen.add(g); used = true; g = x.node; continue } }
      const I = v === g ? pickIns(g, R, ok, ctxOf(list)) : null;
      if (I && I.insBack != null) list.push({ ...g, b: g.a + I.insAt, cut: true }, I, { ...g, a: g.a + I.insBack });
      else if (I) { if (I.insAt > .1) list.push({ ...g, b: g.a + I.insAt, cut: true }); seen.add(g); g = I; continue }      // 시작 지점에 끼어들면(예: fourchoose 결과) 주인 분기를 통째로 바꿔치기
      else list.push(v);
      if (g.aGold && R === 'win' && v === g) return { list, end: 'judge' };      /* goldbutton 바로 뒤 같은 영상의 b(aGold)는 이미 당첨 결과 장면 → 여기서 judge 로 끝(뒤에 '○○ win' 이 또 붙어 elsa 당첨 연출이 두 번 나왔음, 2026-12-06) */
      seen.add(g); const te = g.E.filter(e => T.includes(e)), nx = narrow(g, list, G.NX[R].get(g).filter(h => okx(h) && !seen.has(h)), R);
      if (te.length && (!nx.length || Math.random() < .5 || g.E.length === te.length)) return { list, end: pick(te) }; if (!nx.length) return null;
      const same = nx.filter(h => h.id === g.id && !h.virt && Math.abs(h.a - g.b) < .05), nmK = h => h.btn && (!h.n || h.n === 'b') ? '' : h.n, alt = same.length ? nx.filter(h => nmK(h) !== nmK(same[0])) : [];
      const h = same.length && !g.E.some(e => e === 'premium' || res(e)) ? (alt.length ? wpick([same[0], ...alt], R) : Math.random() < .7 ? same[0] : wpick(nx, R)) : wpick(nx, R);      // 이름이 같은 다른 영상도 30% 는 기회      // 같은 영상의 바로 뒤가 기본, 이름이 다른 변형(3210 zero·goldbutton 등)은 희귀도대로 경쟁      // 결과가 갈리는 끝(○○result·premium)은 바로 뒤 영상만 고집하지 않음
      const off = g.E.map(offTok).find(o => o[0] === h.n); if (off && off[1] < h.b - h.a) view = { ...h, a: h.a + off[1] }; g = h;
    }
    return null;
  }
  // 길 고르기. {list:[분기…], end:'judge'|'count3000'|'normal'|…} 또는 null
  // 꽝 길 보정: 표(RARE)에 신뢰도가 있는 분기 n 마다 '나왔을 때 당첨 확률' P(당첨|n) = pw·W(n) / (pw·W(n) + pl·L(n)) 이 표의 t(n) 이 되도록 꽝 길을 골라 버림.
  //   W·L = 당첨·꽝 길 중 n 이 든 비율, pw·pl = 시뮬의 회전당 당첨·꽝 리치 확률(sim.html P_NORMAL, 1/14). 목표 L(n) = pw/pl·W(n)·(1−t)/t.
  //   꽝 길의 받는 비율 = 든 분기들의 계수 곱(Π f(n), f ≤ 1 = 버리기만). 표에 없는 분기만 든 약한 길(reach fail 등)은 1.
  //   f 는 처음 꽝 길을 고를 때 한 번, 뽑아 둔 길(G.CAL.n 개씩)로 작은 폭씩 여러 번 맞춤(한 길에 같이 드는 분기가 많아 한 번에 크게 고치면 진동).
  //   한계: 꽝에 원래 드문 연출(꽝 길이 거의 없는 fourchoose·zone 등)은 버리기로는 신뢰도를 낮출 수 없어 표보다 높게 나옴.
  G.CAL = { pw: 1 / 349.9, pl: (1 - 1 / 349.9) / 193, n: 4000, floor: .005, nat: .05 };      /* nat(2026-12-17): 엔진에서 실제로 남는 '저절로 3000' 당첨 길(hakugei win·zenkaiten autowin)의 몫 — 엔진이 5%(서버 지갑이면 10% 중 약 2/3)만 남기는데, 보정이 날 길 몫(약 16%)으로 세어 백경 꽝이 표(30%)보다 훨씬 많이(실제 약 80%) 나왔음 */      /* pl: 꽝 리치 1/193(2026-12-07 reach fail 삭제와 함께, 엔진 P_REACH 와 같게) */ let CALT = null;
  const NOFIT = / (fail|lose|win\d*)$|result|bonus|judge|count|3000$|^lose$|^b$/;
  const fitN = r => [...new Set(r.list.map(c => c.rn || c.n).filter(n => n && !NOFIT.test(n) && rare(n)[0] !== DEF && rare(n)[2] > 0))];
  const keyOf = r => { let k = '', t = -1; for (const n of fitN(r)) { const q = rare(n)[2]; if (q > t) { t = q; k = n } } return k };      // 길에서 가장 센 분기(점검용)
  function calib() {
    const N = G.CAL.n, W = {}, LS = [], WA = []; let nw = 0;
    for (let i = 0; i < N; i++) { const a = route1('win'); if (a) WA.push(a); const b = route1('lose'); if (b) LS.push(fitN(b)) }
    { const isNat = r => r.end === 'count3000' || r.end === 'hakugeicount3000', n3 = WA.filter(isNat).length, p3 = WA.length ? n3 / WA.length : 0, tn = G.CAL.nat;      /* 당첨 길 몫을 엔진과 같게: 저절로 3000 길은 tn 몫으로 줄여 셈 */
      const k3 = tn != null && p3 > tn ? tn / p3 : 1, k0 = tn != null && p3 > tn ? (1 - tn) / (1 - p3) : 1;
      for (const a of WA) { const w = isNat(a) ? k3 : k0; nw += w; for (const n of fitN(a)) W[n] = (W[n] || 0) + w } }
    const T = {}, f = {}; for (const L of LS) for (const n of L) if (!(n in T)) { const t = rare(n)[2], w = (W[n] || 0) / nw; T[n] = t >= 1 ? 0 : Math.min(.95, G.CAL.pw / G.CAL.pl * w * (1 - t) / t); f[n] = 1 }
    const wt = L => L.reduce((p, n) => p * f[n], 1);
    for (let it = 0; it < 400; it++) { const ws = LS.map(wt), S = ws.reduce((p, q) => p + q, 0), cur = {}; LS.forEach((L, k) => { for (const n of L) cur[n] = (cur[n] || 0) + ws[k] / S }); for (const n in f) if (cur[n] > 0) f[n] = Math.min(1, Math.max(1e-6, f[n] * Math.pow(Math.max(T[n], 1e-9) / cur[n], .12))) }
    let amax = 0; for (const L of LS) { const w = wt(L); if (w > amax) amax = w; }      /* 2026-12-07: 받는 비율을 가장 큰 값으로 나눠 씀(분포는 같고 다시 뽑는 횟수만 줄어듦 — reach fail 삭제 뒤 평균 5%만 받아 길 하나에 20번씩 뽑던 것) */
    return { f, T, W, nw, amax: amax > 0 ? Math.min(1, amax) : 1 };
  }
  const accept = r => Math.max(G.CAL.floor, Math.min(1, fitN(r).reduce((p, n) => p * (CALT.f[n] != null ? CALT.f[n] : 1), 1))) / (CALT.amax || 1);      // floor: 어떤 꽝 길도 완전히 막지는 않음(모든 분기 발동)
  const twoMid = r => r && r.list.filter(c => /^(zone |zerozone )?mid( |$)/.test((c.n || '').trim()) && !/logo drop|oni chain/.test(c.n)).length > 1;      /* 길이 되돌아 mid 가 두 번 나오는 길(3만 번에 1번꼴)은 버림 (2026-12-05 검수) */
  const route1o = route1; route1 = (R, f) => { for (let k = 0; k < 6; k++) { const r = route1o(R, f); if (!twoMid(r)) return r; } return null; };
  G.route = function (R, from) {
    if (R === 'lose' && !from) { if (!CALT) CALT = calib(); let last = null; for (let k = 0; k < 800; k++) { const r = route1(R); if (!r) continue; last = r; if (Math.random() < accept(r)) return doorCut(r) } return last && doorCut(last) }
    for (let k = 0; k < 40; k++) { const r = route1(R, from); if (r) return doorCut(r) } return null };
  G.calibInfo = () => (CALT || (CALT = calib())); G.calibSet = c => { if (c && c.f && typeof c.f === 'object') CALT = { f: c.f, amax: c.amax > 0 && c.amax <= 1 ? c.amax : 1 }; return !!CALT; };      /* 저장해 둔 보정값 쓰기(엔진이 판 번호별로 저장) */ G._route1 = (R, f) => route1(R, f); G.keyOf = keyOf; G.fitN = fitN;
  // door(끝의 10초가 찾는 구간): 당첨이면 그 10초 안 아무 때나 tobira win 으로 넘어감(뒤로 갈수록 잘 나옴). 절반은 10초를 다 본 뒤.
  function doorCut(r) { r.list.forEach((c, i) => { const n = r.list[i + 1]; if (c.n === 'door' && n && /^tobira win/.test(n.n) && Math.random() < .5) { const w0 = Math.max(c.a, c.b - 10); r.list[i] = { ...c, b: w0 + (c.b - w0) * Math.sqrt(Math.random()), cut: true } } }); return r }
  G.famN = famN; G.scS = scS; G.scE = scE; G.opp = opp; G.zone = zone; G.TW = TW; G.TL = TL;
  if (typeof module !== 'undefined' && module.exports) module.exports = G; else root.RZG = G;
})(typeof window !== 'undefined' ? window : globalThis);
