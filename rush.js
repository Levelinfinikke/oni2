/* RUSH 연결 규칙 (sim.html · src/rush_route_check.js 공용). 분기 이름만 보고 역할을 정함 — 이름을 바꾸면 규칙도 따라감.
   편집점(숫자가 뜨는 곳·Ready·GO·로고·선고지를 끊는 곳)은 rush_times.js (src/rush_times_guess.js → src/rush_times.py 가 만듦).
   흐름: 뼈대 → (가짜 선고지) → 당첨 회전 → [선고지] → 당첨연출 → V → 계수 → intro → 뼈대 … / 꽝이면 TOTAL
   지급 비율(실기 右打ち中): 6000 25% · 1500 55% · 300 6% · Re:Start(지급 없이 횟수만 144로) 14%
   - 같은 숫자 3개가 짝수(222·444·666·888)인 당첨연출만 300, 6000 이 붙으면 6000, 나머지는 1500
   - 300V 는 당첨숫자~계수~intro 까지 든 한 덩어리 → 끝나면 바로 뼈대. 숫자가 붙은 300V 는 같은 숫자 당첨연출 뒤에만
   - 실기: 예고가 나온 당첨은 1500 이상 → 300 에는 petelgeus 몸짓·Lv 를 붙이지 않음
   - oni·rem 은 뼈대와 당첨연출만 다르고 V·TOTAL·intro·restart·logodrop 은 같이 씀
   - 가짜 선고지 = 선고지 연출을 중간에 끊고 뼈대로 돌아가는 것(3210 은 3 까지만, ggg 는 한 번만, ice 는 1~2번만). petelgeus 는 몸짓·Lv 그대로
   - 6000 가는 길
       direct   6000 당첨연출(3456·落ちブルATTACK·tear 포함) → 6000V
       tear     (petelgeus) 강도 연출 → 숫자 1초 뒤 111 tear / strong 뒤 555 tear / medium 777 tear → 6000V
       premium  (petelgeus) 뼈대에서 바로 drop·fly·desu·000, zcung → fly·desu → 6000V
       up       (emilia) 1500 당첨연출 → 555 freeze → 6000V
       upV      1500 당첨연출 → 1500V 를 로고에서 끊고 logofreeze·bonusfreeze·bonustear → 6000 계수
       drop     300V(또는 1500 뒤 intro)를 GO 직전에 끊고 logodrop → 6000V
       whole    (petelgeus) 300 당첨부터 승격까지 든 한 덩어리(444 300V logodrop · 222 300V readytear) → 6000V
       totaltear (oni·rem) 마지막 5회전 당첨이면 TOTAL 대신 → 6000V
     길 사이의 비율은 실기 자료에 없어 임의(WAYS).
   - goldready: 다음 당첨이 2회전 안이면 intro 를 Re:ady 직전에 끊고 goldready 로 대체
   - wedding 12000: 6000 계수의 4350 지점에서 발동(emilia) */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.RZR = f() })(this, function () {
  /* 계수 영상(2026-12-05 새 영상): 출옥 수만 맞으면 어느 모드에서든 아무 영상이나 (사용자) — 같은 수의 영상 중 하나를 고름 */
  const COUNT = { 1500: { files: ['edit_out/count_new/oni 1500count relight.mp4', 'edit_out/count_new/oni 1500count padadisus paradoxum.mp4', 'edit_out/count_new/emilia 1500count paradisus paradoxum.mp4', 'edit_out/count_new/petelgeus 1500count realize.mp4', 'edit_out/count_new/petelgeus1500count longshot.mp4', 'edit_out/count_new/petelgeus1500count relight.mp4', 'edit_out/count_new/petelgeus1500count straight bet.mp4'], b: 999, name: '1500 계수' }, 6000: { files: ['edit_out/count_new/petelgeus6000count redo.mp4'], b: 999, name: '6000 계수', wed: 170.3 } };
  const SPLIT = [['restart', .14], ['6000', .25], ['300', .06], ['1500', .55]];
  const WAYS = { direct: 55, tear: 45, premium: 22, up: 10, upV: 10, drop: 10, whole: 8, logotear: 8, totaltear: 600 };
  /* petelgeus 6000 고르게(사용자 2026-12-12 '6000 연출이 고르게 안 나옴, 특히 petelgeus'): 예전엔 tear 3종이 44%, drop·000 은 4%씩.
     금액이 더 붙지 않는 길(tear 3 · premium 4 · upV 1 = 연출 8개)끼리 합 77 은 그대로 두고 연출 수대로 나눔 → 연출마다 약 9.3%. +300·+1500 길(whole·drop·logotear)은 그대로라 출옥량 불변 */
  const WAYS_PET = Object.assign({}, WAYS, { tear: 77 * 3 / 8, premium: 77 * 4 / 8, upV: 77 / 8 });
  /* emilia 1500 당첨 연출의 세 자리 숫자가 처음 보이는 때(클립 시작 기준 초, 0.5초 간격 화면으로 잼 2026-12-06)·숫자 — 555 freeze 는 '5' 연출의 숫자 부분에 끼어듦 */
  const ENUM = { 'live03@767.63': [4.5, 1], 'live03@1370.80': [5.5, 1], 'live03@1390.83': [9, 5], 'live05@932.50': [5, 5], 'live06@1616.50': [5, 5], 'live08@716.40': [1.5, 5], 'live08@743.63': [5, 1], 'live09@1806.40': [4.5, 1], 'live09@1902.00': [9, 5], 'live11@1047.13': [6, 5], 'live12@225.00': [3.5, 5], 'live12@266.60': [4.5, 5], 'live12@340.73': [4, 5], 'live20@2519.73': [3.5, 1], 'live26@841.50': [5, 5], 'live26@875.00': [6, 1], 'live26@903.70': [5, 5], 'live29@562.90': [5, 1], 'live29@608.10': [3.5, 5], 'live30@593.00': [3, 5], 'live31@1039.13': [6, 5], 'live31@1377.53': [3, 5], 'live31@1494.40': [6, 5], 'live34@1705.73': [6.5, 5], 'live35@214.90': [5.5, 5], 'live37@882.30': [4, 1] };
  const enumOf = c => ENUM[c.id + '@' + c.a.toFixed(2)];
  // 실기 신뢰도(p-town): 몸짓 疑問 12 · 質問 25 · 驚く 41 · 愛でる 82 · 叩く 확정 / Lv1 3 · Lv2 9 · Lv3 26 · Lv4 76 · Lv5 확정 · ボタンが(Lv6) 6000 확정
  const REL = { question: .12, ask: .25, grab: .41, pat: .82, lv1: .03, lv2: .09, lv3: .26, lv4: .76, lv5: 1, lv6: 1 };
  const FAKE_P = { petelgeuse: 1 / 30, oni: 1 / 50, emilia: 1 / 50 };
  const MODES = ['oni', 'rem', 'emilia', 'petelgeuse'];
  const norm = s => (s || '').toLowerCase().replace(/\(bad\)/g, ' ').replace(/petelgeuse/g, 'petelgeus').replace(/_/g, ' ').replace(/re re re/g, 'rerere').replace(/totaltear/g, 'total tear').replace(/\s+/g, ' ').trim();
  const wpick = (L, R) => { if (!L.length) return null; let s = 0; for (const c of L) s += c.w; let r = R() * s; for (const c of L) { r -= c.w; if (r <= 0) return c } return L[L.length - 1] };
  let C = [], T = {};
  if (typeof module === 'object' && module.exports) { try { T = require('./rush_times.js') } catch (e) { } }
  const tkey = (c, kind) => c.id + '@' + c.a.toFixed(2) + ':' + kind, tt = (c, kind, def) => { const v = T[tkey(c, kind)]; return v != null ? v : def != null ? c.a + def : null };
  function classify(n, memo) {
    const k0 = norm(n), bad = /\(bad\)/i.test(n); if (!k0 || /\d+over|참고용|^rush select$|^select rush|^rush intro$|body|count/.test(k0)) return null;      /* 계수 영상(petelgeus count 6000·1500count 등)은 당첨 연출이 아님 — 계수는 COUNT 편집본으로만 (2026-12-05) */
    let modes = []; const has = w => new RegExp('(^| )' + w + '( |$)').test(k0);
    if (has('oni')) modes.push('oni'); if (has('rem')) modes.push('rem'); if (has('emilia')) modes.push('emilia'); if (has('petelgeus')) modes.push('petelgeuse');
    if (!modes.length) modes = /astreaspeak/.test(k0) ? ['emilia'] : /lateglow/.test(k0) ? ['rem'] : [];
    if (!modes.length) return null;
    const k = k0.replace(/(^| )(oni|rem|emilia|petelgeus|rush)(?= |$)/g, ' ').replace(/\s+/g, ' ').trim(), num = (k.match(/(^| )(\d)\2\2( |$)/) || [])[0], o = { key: k, modes, w: bad ? .25 : 1, num: num ? num.trim() : null };
    const share = () => { if (modes.includes('oni') || modes.includes('rem')) o.modes = [...new Set([...modes, 'oni', 'rem'])] };
    if (/^restart/.test(k)) { o.type = 'restart'; share() }
    else if (/intro|^start from/.test(k)) { o.type = 'intro'; o.from = /from 6000/.test(k) ? 6000 : /from 1500/.test(k) ? 1500 : 0; share() }
    else if (/total tear/.test(k)) { o.type = 'totaltear'; share() }
    else if (/^total$/.test(k)) { o.type = 'total'; share() }
    else if (/300v (logodrop|readytear)/.test(k)) o.type = 'whole';
    else if (/300drop|godrop|logodrop/.test(k)) { o.type = 'drop'; share() }
    else if (/(300|1500|6000)v$/.test(k)) { o.type = 'V'; o.amt = +k.match(/(300|1500|6000)v$/)[1]; if (/대표/.test(memo || '')) o.w *= 20; share() }
    else if (/^lv\d/.test(k)) { o.type = 'lv'; o.lv = +k[2] }
    else if (/^(question|ask|grab|pat)$/.test(k)) o.type = 'gesture';
    else if (/^zcung/.test(k)) o.type = 'zcung';
    else if (/^(weak|medium|strong)/.test(k)) { o.type = 'strength'; o.str = k.match(/^\w+/)[0]; o.amt = /6000/.test(k) ? 6000 : o.num && +o.num[0] % 2 === 0 ? 300 : 0 }
    else if (/goldready/.test(k)) o.type = 'gold';
    else if (/rerere/.test(k)) o.type = 'rerere';
    else if (/fail/.test(k)) o.type = 'fake';
    else if (/wedding/.test(k)) o.type = 'wedding';
    else if (/logofreeze|bonustear|bonusfreeze/.test(k)) o.type = 'upV';
    else if (/^555 freeze/.test(k)) o.type = 'up';
    else if (/^222$/.test(k)) o.type = 'n222';
    else if (/^111 tear$/.test(k)) o.type = 'ntear';
    else if (/^555 tear 6000$/.test(k) && modes.includes('petelgeuse')) o.type = 'tear5';
    else { o.type = 'win'; o.amt = /6000|6 0 0 0|rushtear|^1234567$/.test(k) ? 6000 : o.num && +o.num[0] % 2 === 0 ? 300 : 1500; if (/buttonattack/.test(k)) o.modes = ['oni', 'rem', 'emilia']      /* 1234567 은 777 로 끝나서 6000 → oni rem 6000V (사용자 2026-12-08) */ }
    return o;
  }
  function build(DS, times) {
    C = []; if (times) T = times; else if (typeof RZT !== 'undefined') T = RZT;
    for (const id of Object.keys(DS).sort()) { const d = DS[id]; if (!d || !d.marks) continue; const M = d.marks.filter(m => !m.del).sort((a, b) => a.t - b.t);
      M.forEach((m, i) => { if (m.k !== 'rush' || !(m.n || '').trim() || !M[i + 1]) return; const o = classify(m.n, m.m); if (!o) return; C.push(Object.assign(o, { id, a: m.t, b: M[i + 1].t, name: m.n.trim(), memo: m.m || '' })) }) }
    { const g = {}; for (const c of C) (g[c.key + '|' + c.modes.join()] = g[c.key + '|' + c.modes.join()] || []).push(c); const drop = new Set(); for (const k in g) { const L = g[k]; if (L.length > 1 && L.some(c => /대표/.test(c.memo))) for (const c of L) if (!/대표/.test(c.memo)) drop.add(c); } if (drop.size) C = C.filter(c => !drop.has(c)); }      /* 메모 '대표(둘 중 이거 사용)' = 같은 연출 중 그것만 (2026-12-05 검수: petelgeus·oni rem 6000V) */
    return C;
  }
  const of = (mode, type, f) => C.filter(c => c.type === type && c.modes.includes(mode) && (!f || f(c)));
  // 한 번의 당첨을 영상 목록으로. o.last = 마지막 5회전 안의 당첨, o.gold = 다음 당첨이 2회전 안, o.kind / o.way = 강제
  function plan(mode, R, o) {
    R = R || Math.random; o = o || {}; const pet = mode === 'petelgeuse', L = [], P = (t, f) => wpick(of(mode, t, f), R);
    const add = (c, a, b, tag) => { if (c) L.push({ id: c.id, a: a != null ? a : c.a, b: b != null ? b : c.b, name: c.name + (tag ? ' (' + tag + ')' : '') }); return c };
    let r = R(), kind = o.kind; if (!kind) for (const [k, p] of SPLIT) { if ((r -= p) < 0) { kind = k; break } } kind = kind || '1500';
    const introOf = from => P('intro', c => c.from === from) || P('intro', c => !c.from) || P('intro');
    const intro = from => { const c = introOf(from), g = o.gold && c && P('gold'); if (g) { add(c, null, tt(c, 'ready', 3.9), 'Ready 앞까지'); add(g) } else add(c) };
    const count = (a, b) => { const fs = COUNT[a].files; L.push({ file: fs[Math.floor(R() * fs.length) % fs.length], a: 0, b: b || COUNT[a].b, name: COUNT[a].name }); };
    const notice = six => { if (!pet) return; if (R() < .45) add(wpick(of(mode, 'gesture').map(c => Object.assign({}, c, { w: c.w * (REL[c.key] || .2) })), R));
      if (R() < .5) add(wpick(of(mode, 'lv', c => six || c.lv < 6).map(c => Object.assign({}, c, { w: c.w * (c.lv === 6 ? 3 : REL['lv' + c.lv] || .2) })), R)) };
    const str = f => P('strength', c => !c.amt && (!f || f(c))), win = amt => add(P('win', c => c.amt === amt && !/logotear/.test(c.key))), v6 = () => add(P('V', c => c.amt === 6000));
    // 300: go=true 면 300V 를 GO 직전에서 끊음(logodrop 이 이어짐)
    const pay300 = (go, cut) => { const v = (cut != null && P('V', c => c.amt === 300 && c.num === '888')) || P('V', c => c.amt === 300); if (!v) return; let va = null;      /* cut: 그 초에서 끊고 끼어들기(300drop: petelgeus 888 300V 17.37초) */
      if (pet) { const n2 = P('n222'), s = n2 && R() < .5 && str(c => c.str === 'weak'); if (s) { add(s, null, tt(s, 'num', 2), '숫자 앞까지'); add(n2); va = tt(v, 'num2', 4) } else { const w8 = R() < .4 && P('strength', c => c.amt === 300 && c.num === v.num); if (w8) { add(w8, null, tt(w8, 'num2', 4), '숫자까지'); va = tt(v, 'num2', 4) } } }
      else add(P('win', c => c.amt === 300 && (!v.num || !c.num || c.num === v.num)));
      add(v, va, go ? tt(v, 'go', v.b - v.a - 1.1) : cut != null ? v.a + cut : null, go ? 'GO 앞까지' : cut != null ? '끼어들기 앞까지' : va ? '숫자 뒤부터' : '') };
    const lead1500 = () => { notice(); return pet ? add(str(c => c.str !== 'strong')) : win(1500) };
    const pay1500 = () => { lead1500(); add(P('V', c => c.amt === 1500)); count(1500) };
    let amt = 0, note = '';
    if (kind === 'restart') { if (R() < .5) add(P('rerere')); add(P('restart')); intro(0); note = 'Re:Start' }
    else if (kind === '300') { pay300(); amt = 300 }
    else if (kind === '1500') { pay1500(); intro(1500); amt = 1500 }
    else {
      amt = 6000; const has = t => of(mode, t).length > 0, ways = [];
      if (pet) { if (has('ntear') || has('tear5') || of(mode, 'strength', c => c.amt === 6000).length) ways.push('tear'); if (of(mode, 'win', c => c.amt === 6000 && !/logotear/.test(c.key)).length) ways.push('premium'); if (has('whole')) ways.push('whole'); if (of(mode, 'win', c => /logotear/.test(c.key)).length) ways.push('logotear') }
      else { if (of(mode, 'win', c => c.amt === 6000).length) ways.push('direct'); if (has('up')) ways.push('up') }
      if (has('upV')) ways.push('upV'); if (has('drop')) ways.push('drop'); if (o.final && has('totaltear')) ways.push('totaltear');      /* TOTALtear: 마지막 회전 당첨일 때 TOTAL 화면을 대신함(사용자 2026-12-06, 전엔 마지막 5회전) */
      /* o.amt(서버가 정한 금액, 오니 챌린지): 6000 · +300(6300) · +1500(7500) · 웨딩 +6000 에 맞는 길만 고름 */
      const tg = o.amt >= 6000 ? o.amt : 0, wedT = tg >= 12000, ex = tg ? (wedT ? tg - 12000 : tg - 6000) : -1;
      const fitW = k => ex < 0 || (ex === 0 ? !['whole', 'drop', 'logotear'].includes(k) : ex === 300 ? ['whole', 'drop'].includes(k) : (pet ? k === 'logotear' : k === 'drop'));      /* +1500: petelgeus 는 logotear, 나머지는 godrop */
      const ways2 = ways.filter(fitW).length ? ways.filter(fitW) : ways;
      const WW = pet ? WAYS_PET : WAYS;
      let way = o.way && ways2.includes(o.way) ? o.way : ways2.includes('totaltear') ? 'totaltear' : wpick(ways2.map(k => ({ k, w: WW[k] })), R).k;
      { const Z0 = ['direct', 'tear', 'premium', 'up', 'upV', 'totaltear'], zw = ways2.filter(k => Z0.includes(k)); if (o.prem && !o.way && Z0.includes(way) && zw.includes('premium')) { const W = zw.reduce((t, k) => t + WW[k], 0), b = WW.premium / W, q = Math.min(.95, 3 * b); way = R() < q ? 'premium' : wpick(zw.filter(k => k !== 'premium').map(k => ({ k, w: WW[k] })), R).k; } }      /* 프리미엄 연출 업(2026-12-06): 6000 에 더 붙는 것이 없는 길끼리만 프리미엄 비중 3배 — +300·+1500 길(drop·whole) 비율은 그대로라 출옥량 불변 */
      note = way; let noV = false;
      if (way === 'totaltear') add(P('totaltear'));
      else if (way === 'direct') { const w = win(6000); if (w && /buttonattack|^3456/.test(w.key)) { const st = C.find(c => c.type === 'win' && /^street 6000$/.test(c.key)); if (st) add(st, st.a + 8.51, null, '8.51초부터'); } }      /* buttonattack·3456 은 끼어들기 영상 → oni rem street 6000 의 0:08.51 부터 이어 6000V(사용자 2026-12-06) */
      else if (way === 'up') { const w = P('win', c => c.amt === 1500 && (enumOf(c) || [])[1] === 5), n = w && enumOf(w); if (w) add(w, null, w.a + n[0] + .5, '555 까지'); else win(1500); add(P('up')) }      /* 555 freeze: emilia 1500 연출의 555 숫자 부분에서 끼어듦 */
      else if (way === 'whole') { const w = add(P('whole')); amt += 300; if (w && /logodrop 6000$/.test(w.key)) noV = true }      // 444 300V logodrop 6000 은 6000V 까지 든 영상 → 바로 6000 계수 (사용자 지정 2026-12-04)
      else if (way === 'upV') { lead1500(); const v = P('V', c => c.amt === 1500), u = P('upV'); add(v, null, v.a + (/bonustear/.test(u.key) ? 13.30 : /bonusfreeze/.test(u.key) ? 11.81 : /logofreeze/.test(u.key) ? 11.53 : 11), '끼어들기 앞까지'); add(u); noV = true }      /* 1500V 끼어들기 시각(사용자 2026-12-06): bonustear 13.30 · logofreeze 11.53 · bonusfreeze 11.81 → 바로 6000 계수 */
      else if (way === 'drop') { const d = P('drop');
        if (pet) { pay300(false, 17.37); amt += 300 }      /* 300drop: petelgeus 888 300V 0:17.37 에 끼어들기 */
        else { if (ex === 300 || (ex !== 1500 && R() < .7)) { pay300(true); amt += 300 } else { pay1500(); amt += 1500; const c = P('intro', c => !c.from) || introOf(0); add(c, null, c.a + (mode === 'emilia' ? 5.79 : 5.67), '끼어들기 앞까지') } }      /* 300V 는 intro 까지 든 영상 → 끝 1.1초 앞(GO 직전)에서 끊고 바로 godrop, intro 는 1500 뒤에만(사용자 2026-12-08) */      /* godrop: rush_oni_intro 0:05.67 · rush emilia intro 0:05.79 에 끼어들기 */
        add(d); noV = true }      /* 300drop·godrop 은 바로 6000 계수(사용자 2026-12-06) */
      else if (way === 'logotear') { pay1500(); amt += 1500; const c = introOf(1500); add(c, null, c.a + 3.95, '끼어들기 앞까지'); add(P('win', c => /logotear/.test(c.key))) }      /* logotear: rush petelgeus intro(·from 1500) 0:03.95 에 끼어들기 → 6000V */
      else if (way === 'premium') { notice(true); const f = P('win', c => c.amt === 6000 && !/logotear/.test(c.key)), z = f && /^(fly|desu) 6000/.test(f.key) && R() < .3 && P('zcung'); if (z) { add(z); add(f, /^fly/.test(f.key) && f.b - f.a > 4 ? f.a + 2.13 : null) } else add(f) }      /* 2026-12-12: 4개(drop·fly·desu·000)를 먼저 고르게 고르고, fly·desu 면 30% 로 zcung 을 앞에(예전: zcung 25% → fly·desu 만, 나머지에서 다시 4개 중 → fly·desu 가 drop·000 의 1.7배) */
      else { // tear (petelgeus)
        notice(true); const opt = []; if (has('tear5')) opt.push({ k: 5, w: 1 }); if (has('ntear')) opt.push({ k: 1, w: 1 }); if (of(mode, 'strength', c => c.amt === 6000).length) opt.push({ k: 7, w: 1 });      /* 3:3:2 → 1:1:1(2026-12-12 고르게) */ const k = wpick(opt, R).k;
        if (k === 7) add(P('strength', c => c.amt === 6000)); else if (k === 5) { const s = str(c => c.str === 'strong') || str(); add(s, null, tt(s, 'num', 2) + 1, '숫자 1초 뒤까지'); add(P('tear5')) }      /* 555 tear: petelgeus 1500 연출의 숫자 부분에서 끼어들기 */ else { const s = str(c => c.str !== 'weak') || str(); add(s, null, tt(s, 'num', 2) + 1, '숫자 1초 뒤까지'); add(P('ntear')) } }
      if (!noV) v6();
      const wd = (tg ? wedT : R() < .03) && P('wedding'); if (wd) { count(6000, COUNT[6000].wed); add(wd); amt += 6000 } else count(6000); intro(6000);
    }
    return { kind, amt, note, restart: kind === 'restart', list: L };
  }
  // 꽝 회전에 끼어드는 가짜 선고지(없으면 null): petelgeus 는 몸짓·Lv(약한 것일수록 자주), 나머지는 선고지 연출을 중간에 끊은 것
  /* 가짜 선고지에 당첨 확정 도안이 들어가면 안 됨(사용자 2026-12-09: ggg 의 鬼鬼鬼, 3210 의 0 등). 끝 장면을 영상으로 확인해 고침 —
     fastggg 는 0.23초부터 鬼鬼鬼 → 가짜로 안 씀 · ice 2단계는 1.37초부터 얼음이 깨지는 확정 장면 → 1.35초에서 끊음 (클립 시작 기준 초) */
  const FAKE_NO = new Set(['live36@682.13']), FAKE_S2 = { 'live11@598.83': 1.35 };
  function fake(mode, R) {
    R = R || Math.random; let L;
    if (mode === 'petelgeuse') L = [...of(mode, 'gesture'), ...of(mode, 'lv', c => c.lv <= 4)].map(c => ({ c, b: c.b, w: c.w * (1 - (REL[c.key] || REL['lv' + c.lv] || .5)) }));
    else { L = of(mode, 'fake').map(c => ({ c, b: c.b, w: 1 })); for (const c of of(mode, 'win')) { const fk = c.id + '@' + c.a.toFixed(2); if (FAKE_NO.has(fk)) continue; const s1 = tt(c, 's1'), s2 = FAKE_S2[fk] != null && tt(c, 's2') ? c.a + FAKE_S2[fk] : tt(c, 's2'); if (s1) L.push({ c, b: s1, w: 3 * c.w, tag: '1단계에서 끊음' }); if (s2) L.push({ c, b: s2, w: c.w, tag: '2단계에서 끊음' }) } }
    const x = wpick(L, R); return x && { id: x.c.id, a: x.c.a, b: x.b, name: x.c.name + (x.tag ? ' (' + x.tag + ')' : '') };
  }
  // 계수 중에 모드를 바꾸면(sim) 새 모드의 intro 하나만 고름
  const introFor = (mode, from, R) => { R = R || Math.random; const P = f => wpick(of(mode, 'intro', f), R), c = P(c => c.from === from) || P(c => !c.from) || P(); return c && { id: c.id, a: c.a, b: c.b, name: c.name } };
  const total = (mode, R) => { const c = wpick(of(mode, 'total'), R || Math.random); return c && { id: c.id, a: c.a, b: c.b, name: c.name } };
  return { build, plan, fake, total, introFor, classify, tkey, MODES, COUNT, WAYS, FAKE_P, SPLIT, get C() { return C }, get T() { return T } };
});
