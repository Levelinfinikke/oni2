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
  const WAYS = { direct: 55, tear: 45, premium: 22, up: 10, upV: 10, drop: 10, whole: 8, totaltear: 600 };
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
    else { o.type = 'win'; o.amt = /6000|6 0 0 0|rushtear/.test(k) ? 6000 : o.num && +o.num[0] % 2 === 0 ? 300 : 1500; if (/buttonattack/.test(k)) o.modes = ['oni', 'rem', 'emilia'] }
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
    const str = f => P('strength', c => !c.amt && (!f || f(c))), win = amt => add(P('win', c => c.amt === amt)), v6 = () => add(P('V', c => c.amt === 6000));
    // 300: go=true 면 300V 를 GO 직전에서 끊음(logodrop 이 이어짐)
    const pay300 = go => { const v = P('V', c => c.amt === 300); if (!v) return; let va = null;
      if (pet) { const n2 = P('n222'), s = n2 && R() < .5 && str(c => c.str === 'weak'); if (s) { add(s, null, tt(s, 'num', 2), '숫자 앞까지'); add(n2); va = tt(v, 'num2', 4) } else { const w8 = R() < .4 && P('strength', c => c.amt === 300 && c.num === v.num); if (w8) { add(w8, null, tt(w8, 'num2', 4), '숫자까지'); va = tt(v, 'num2', 4) } } }
      else add(P('win', c => c.amt === 300 && (!v.num || !c.num || c.num === v.num)));
      add(v, va, go ? tt(v, 'go', v.b - v.a - .55) : null, go ? 'GO 앞까지' : va ? '숫자 뒤부터' : '') };
    const lead1500 = () => { notice(); return pet ? add(str(c => c.str !== 'strong')) : win(1500) };
    const pay1500 = () => { lead1500(); add(P('V', c => c.amt === 1500)); count(1500) };
    let amt = 0, note = '';
    if (kind === 'restart') { if (R() < .5) add(P('rerere')); add(P('restart')); intro(0); note = 'Re:Start' }
    else if (kind === '300') { pay300(); amt = 300 }
    else if (kind === '1500') { pay1500(); intro(1500); amt = 1500 }
    else {
      amt = 6000; const has = t => of(mode, t).length > 0, ways = [];
      if (pet) { if (has('ntear') || has('tear5') || of(mode, 'strength', c => c.amt === 6000).length) ways.push('tear'); if (of(mode, 'win', c => c.amt === 6000).length) ways.push('premium'); if (has('whole')) ways.push('whole') }
      else { if (of(mode, 'win', c => c.amt === 6000).length) ways.push('direct'); if (has('up')) ways.push('up') }
      if (has('upV')) ways.push('upV'); if (has('drop')) ways.push('drop'); if (o.last && has('totaltear')) ways.push('totaltear');
      /* o.amt(서버가 정한 금액, 오니 챌린지): 6000 · +300(6300) · +1500(7500) · 웨딩 +6000 에 맞는 길만 고름 */
      const tg = o.amt >= 6000 ? o.amt : 0, wedT = tg >= 12000, ex = tg ? (wedT ? tg - 12000 : tg - 6000) : -1;
      const fitW = k => ex < 0 || (ex === 0 ? !['whole', 'drop'].includes(k) : ex === 300 ? ['whole', 'drop'].includes(k) : k === 'drop');
      const ways2 = ways.filter(fitW).length ? ways.filter(fitW) : ways;
      let way = o.way && ways2.includes(o.way) ? o.way : wpick(ways2.map(k => ({ k, w: WAYS[k] })), R).k;
      { const Z0 = ['direct', 'tear', 'premium', 'up', 'upV', 'totaltear'], zw = ways2.filter(k => Z0.includes(k)); if (o.prem && !o.way && Z0.includes(way) && zw.includes('premium')) { const W = zw.reduce((t, k) => t + WAYS[k], 0), b = WAYS.premium / W, q = Math.min(.95, 3 * b); way = R() < q ? 'premium' : wpick(zw.filter(k => k !== 'premium').map(k => ({ k, w: WAYS[k] })), R).k; } }      /* 프리미엄 연출 업(2026-12-06): 6000 에 더 붙는 것이 없는 길끼리만 프리미엄 비중 3배 — +300·+1500 길(drop·whole) 비율은 그대로라 출옥량 불변 */
      note = way; let noV = false;
      if (way === 'totaltear') add(P('totaltear'));
      else if (way === 'direct') win(6000);
      else if (way === 'up') { win(1500); add(P('up')) }
      else if (way === 'whole') { const w = add(P('whole')); amt += 300; if (w && /logodrop 6000$/.test(w.key)) noV = true }      // 444 300V logodrop 6000 은 6000V 까지 든 영상 → 바로 6000 계수 (사용자 지정 2026-12-04)
      else if (way === 'upV') { lead1500(); const v = P('V', c => c.amt === 1500), u = P('upV'); add(v, null, tt(v, /bonusfreeze/.test(u.key) ? 'logo2' : 'logo', 11), '로고까지'); add(u); noV = true }
      else if (way === 'drop') { const d = P('drop'); if (ex === 300 || (ex !== 1500 && (pet || R() < .7))) { pay300(true); amt += 300 } else { pay1500(); amt += 1500; const c = introOf(1500); add(c, null, tt(c, 'go', 5.9), 'GO 앞까지') } add(d) }
      else if (way === 'premium') { notice(true); const z = R() < .25 && P('zcung'); if (z) { add(z); const f = P('win', c => /^(fly|desu) 6000/.test(c.key)); add(f, f && /^fly/.test(f.key) && f.b - f.a > 4 ? f.a + 2.13 : null) } else win(6000) }
      else { // tear (petelgeus)
        notice(true); const opt = []; if (has('tear5')) opt.push({ k: 5, w: 3 }); if (has('ntear')) opt.push({ k: 1, w: 3 }); if (of(mode, 'strength', c => c.amt === 6000).length) opt.push({ k: 7, w: 2 }); const k = wpick(opt, R).k;
        if (k === 7) add(P('strength', c => c.amt === 6000)); else if (k === 5) { add(str(c => c.str === 'strong') || str()); add(P('tear5')) } else { const s = str(c => c.str !== 'weak') || str(); add(s, null, tt(s, 'num', 2) + 1, '숫자 1초 뒤까지'); add(P('ntear')) } }
      { const lw = L[L.length - 1], src = lw && C.find(c => c.id === lw.id && Math.abs(c.a - lw.a) < .05); if (src && src.type === 'win' && src.amt === 6000 && lw.b - lw.a >= 15.5) noV = true; }      /* 유난히 긴 6000 당첨 연출(16초 이상: desu·wink·emilia tilt/6 0 0 0/hakugei)은 자체 마무리가 있어 6000V 없이 바로 계수(사용자 2026-12-06) */
      if (!noV) v6();
      const wd = (tg ? wedT : R() < .03) && P('wedding'); if (wd) { count(6000, COUNT[6000].wed); add(wd); amt += 6000 } else count(6000); intro(6000);
    }
    return { kind, amt, note, restart: kind === 'restart', list: L };
  }
  // 꽝 회전에 끼어드는 가짜 선고지(없으면 null): petelgeus 는 몸짓·Lv(약한 것일수록 자주), 나머지는 선고지 연출을 중간에 끊은 것
  function fake(mode, R) {
    R = R || Math.random; let L;
    if (mode === 'petelgeuse') L = [...of(mode, 'gesture'), ...of(mode, 'lv', c => c.lv <= 4)].map(c => ({ c, b: c.b, w: c.w * (1 - (REL[c.key] || REL['lv' + c.lv] || .5)) }));
    else { L = of(mode, 'fake').map(c => ({ c, b: c.b, w: 1 })); for (const c of of(mode, 'win')) { const s1 = tt(c, 's1'), s2 = tt(c, 's2'); if (s1) L.push({ c, b: s1, w: 3 * c.w, tag: '1단계에서 끊음' }); if (s2) L.push({ c, b: s2, w: c.w, tag: '2단계에서 끊음' }) } }
    const x = wpick(L, R); return x && { id: x.c.id, a: x.c.a, b: x.b, name: x.c.name + (x.tag ? ' (' + x.tag + ')' : '') };
  }
  // 계수 중에 모드를 바꾸면(sim) 새 모드의 intro 하나만 고름
  const introFor = (mode, from, R) => { R = R || Math.random; const P = f => wpick(of(mode, 'intro', f), R), c = P(c => c.from === from) || P(c => !c.from) || P(); return c && { id: c.id, a: c.a, b: c.b, name: c.name } };
  const total = (mode, R) => { const c = wpick(of(mode, 'total'), R || Math.random); return c && { id: c.id, a: c.a, b: c.b, name: c.name } };
  return { build, plan, fake, total, introFor, classify, tkey, MODES, COUNT, WAYS, FAKE_P, SPLIT, get C() { return C }, get T() { return T } };
});
