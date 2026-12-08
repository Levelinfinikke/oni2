/* Oni2 이어 붙이기 재생(MSE) — 999lite v.3 의 MXP 를 옮김 (2026-12-05)
   영상 조각을 재생기 하나의 버퍼에 이어 붙여, 연출에서 연출로 넘어갈 때 영상을 새로 열고 찾느라 생기는 틈을 없앰.
   영상 묶음: (VBASE)videos_mse265/<이름>.mp4 + .m3u8 (src/oni2_mse.py 가 만듦: H.265, 키프레임 1초 + 연출 시작점, 0.1초 조각 위치표)
   쓰는 법(엔진): MSE.ok(file) → 이 영상을 MSE 로 틀 수 있나 · MSE.start(file, from, to) → {off}(버퍼 시각 = off + 파일 시각) · MSE.queue(file, from) → 지금 조각 끝에 예약 · MSE.leave()
   쓸 수 없으면(브라우저가 H.265 MSE 를 못 함 · file:// · 주소에 ?nomse) MSE.on = false → 엔진은 원래 두 화면 방식. */
window.ONI2MSE = (() => {
  const MSC = window.ManagedMediaSource || window.MediaSource, MIME = 'video/mp4; codecs="hvc1.1.6.L93.B0,mp4a.40.2"';
  const M = { on: false, v: null, miss: [], log: [] };
  let pref = true; try { pref = localStorage.getItem('oni2MSE') !== '0'; } catch (e) { }
  if (!MSC || !MSC.isTypeSupported || !MSC.isTypeSupported(MIME) || !/^https?:$/.test(location.protocol) || /[?&]nomse/.test(location.search) || !pref) return M;
  M.on = true; const dir = () => (window.VBASE || '') + 'videos_mse265/', dbg = t => { M.log.push(t); if (M.log.length > 80) M.log.shift(); };
  const v = document.createElement('video'); v.id = 'vm'; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.preload = 'auto'; v.disableRemotePlayback = true; v.muted = true; M.v = v;
  const AHEAD = 12, IX = {}, INIT = {}; let ms = null, sb = null, opened = null, ops = Promise.resolve(), cur = null, q = null, pid = 0, sid = 0, gen = 0, tailT = 0, lastInit = '', busy = false;
  let resets = 0; const reset = () => { try { if (ms && ms.readyState === 'open') ms.endOfStream(); } catch (e) { } opened = null; sb = null; ms = null; cur = null; q = null; lastInit = ''; tailT = 0; ops = Promise.resolve(); sid++; gen++; busy = false; if (M.segClear) M.segClear();      /* 옛 버퍼에 걸려 끝나지 않는 받기·붙이기는 버림 */ try { v.removeAttribute('src'); v.load(); } catch (e) { } };
  /* 버퍼·디코드 오류: 배포판은 MSE 영상뿐이라 끄면 게임이 멈춤 → 3번까지는 재생기를 새로 열고 엔진이 지금 연출을 이어 가게 함 (2026-12-05) */
  let lastFail = 0; const fail = e => { if (!M.on) return; const nw = performance.now(); if (nw - lastFail > 60000) resets = 0; lastFail = nw; if ((sb || gen > 0) && resets < 3) {      /* 1분 넘게 오류가 없었으면 다시 3번 */ resets++; dbg('MSE 다시 열기(' + resets + '): ' + (e && e.message || e)); console.warn('[Oni2] MSE 다시 열기', e); reset(); if (M.onReset) setTimeout(M.onReset, 0); return; } M.on = false; dbg('MSE 끔: ' + (e && e.message || e)); console.warn('[Oni2] MSE 끔', e); if (M.onFail) M.onFail(); };
  const cname = f => String(f).split('/').pop().replace(/\.mp4$/, '');
  const tmo = ms_ => { try { if (AbortSignal.timeout) return AbortSignal.timeout(ms_); } catch (e) { } try { const c = new AbortController(); setTimeout(() => c.abort(), ms_); return c.signal; } catch (e) { return undefined; } };      /* 받기가 끝나지 않으면(망 바뀜·지하철) 끊고 다시 */
  const open = () => opened || (opened = new Promise((res, rej) => {
    ms = new MSC(); if (window.ManagedMediaSource && ms instanceof window.ManagedMediaSource) v.disableRemotePlayback = true; v.src = URL.createObjectURL(ms);
    ms.addEventListener('sourceopen', () => { try { const b0 = sb = ms.addSourceBuffer(MIME); sb.mode = 'segments'; sb.addEventListener('error', () => { if (sb === b0) fail('sourcebuffer error'); }); res(); } catch (e) { fail(e); rej(e); } }, { once: true });
    const my = ms; setTimeout(() => { if (ms === my && !sb) { fail('sourceopen timeout'); rej(new Error('sourceopen')); } }, 5000);      /* 다시 연 뒤 옛 타이머가 새 재생기를 끄지 않게 */
  }));
  v.addEventListener('error', () => { if (v.getAttribute('src')) fail('video error ' + (v.error && v.error.code)); });
  /* 조각 목록: ffmpeg 가 만든 m3u8 (초기화 부분 · 조각별 위치와 길이) */
  /* 위치표 묶음(_index.json, 페이지마다 1번) — 없거나 그 영상이 빠져 있으면 영상별 .m3u8 */
  const SZN = {};      /* 영상 크기(위치표 기준) — 주소 뒤 ?s= 로 붙여, 같은 이름으로 다시 만든 영상을 브라우저·CDN 캐시의 옛 조각으로 읽지 않게(2026-12-06) */
  let BIG = null; const big = () => BIG || (BIG = fetch(dir() + '_index.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : r.status === 404 ? null : Promise.reject(new Error('index ' + r.status))).catch(e => { setTimeout(() => { BIG = null; }, 2000); return undefined; }));      /* 받기 실패(망 끊김)는 기억하지 않고 2초 뒤 다시 */
  const idx = n => IX[n] || (IX[n] = big().then(B => { if (B === undefined) { delete IX[n]; return null; } const x = B && B[n]; if (!x) return B ? null : idx1(n);      /* 묶음이 있는데 없는 영상 = MSE 영상 없음(따로 묻지 않음) */ const seg = x[2].map(a => ({ t: a[0], d: a[1], l: a[2], o: a[3] })), e = seg[seg.length - 1]; SZN[n] = e.o + e.l; return { init: [x[0], x[1]], seg, end: e.t + e.d }; }));
  const idx1 = n => fetch(dir() + n + '.m3u8', { cache: 'no-cache' }).then(r => r.ok ? r.text() : null).then(tx => {
    if (!tx || tx.indexOf('#EXTM3U') < 0) return null; const init = /BYTERANGE="(\d+)@(\d+)"/.exec(tx); if (!init) return null; const seg = []; let t = 0, d = 0;
    for (const ln of tx.split(/\r?\n/)) { let m; if ((m = /^#EXTINF:([\d.]+)/.exec(ln))) d = +m[1]; else if ((m = /^#EXT-X-BYTERANGE:(\d+)@(\d+)/.exec(ln))) { seg.push({ t, d, l: +m[1], o: +m[2] }); t += d; } }
    if (seg.length) { const e = seg[seg.length - 1]; SZN[n] = e.o + e.l; } return seg.length ? { init: [+init[2], +init[1]], seg, end: t } : null;
  }).catch(() => null);
  M.ok = async f => M.on && !!(await idx(cname(f)));
  const bytes = async (n, o, l) => { let r = null; for (let k = 0; k < 4; k++) { try { r = await fetch(dir() + n + '.mp4' + (SZN[n] ? '?s=' + SZN[n] : ''), { headers: { Range: 'bytes=' + o + '-' + (o + l - 1) }, signal: tmo(10000 + 5000 * k) }); if (r.ok || r.status === 404) break; } catch (e) { r = null; } await new Promise(z => setTimeout(z, 400 * (k + 1))); }      /* 망이 잠깐 끊겨도 몇 번 다시 */
    if (!r || !r.ok) { const e = new Error(n + ' ' + (r ? r.status : 'net')); e.net = 1; throw e; } const b = await r.arrayBuffer(); return r.status === 206 || b.byteLength === l ? b : b.slice(o, o + l); };
  /* 받은 조각 기억(2026-12-09 SKIP 연타 렉): 끊고 이어 붙일 때 이미 받았던 조각을 버퍼에서 지웠다 다시 붙이는데, 그때마다 새로 받느라 이음매에서 멈칫했음
     → 조각(키프레임 하나 단위)마다 최근 것을 메모리에 들고 있다가(최대 SEGMAX 바이트, 오래된 것부터 버림) 다시 붙일 땐 받지 않음. M.prefetch 는 붙이지 않고 받아만 둠 */
  const LOWMEM = !!window.ManagedMediaSource || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));      /* 아이폰·휴대폰: 메모리가 적어(2026-12-09 신고: SKIP 연타 뒤 화면이 꺼지고 페이지가 다시 열림) 조각 기억을 작게 */
  const SEGC = new Map(), SEGP = new Map(), SEGMAX = (LOWMEM ? 4 : 20) * 1048576; let segSz = 0; M.segClear = () => { SEGC.clear(); segSz = 0; };
  const segPut = (k, b) => { if (SEGC.has(k)) { segSz -= SEGC.get(k).byteLength; SEGC.delete(k); } SEGC.set(k, b); segSz += b.byteLength; while (segSz > SEGMAX && SEGC.size > 1) { const k0 = SEGC.keys().next().value; segSz -= SEGC.get(k0).byteLength; SEGC.delete(k0); } };
  const segGet = k => { const b = SEGC.get(k); if (b) { SEGC.delete(k); SEGC.set(k, b); } return b; };
  const segBytes = async (n, ix, i0, i1) => { const S = ix.seg, parts = []; let all = true;
    for (let i = i0; i <= i1; i++) { const b = segGet(n + '|' + i); if (!b) { all = false; break; } parts.push(b); }
    if (!all) { const key = n + '|' + i0 + '-' + i1; let pr = SEGP.get(key); if (!pr) { pr = bytes(n, S[i0].o, S[i1].o + S[i1].l - S[i0].o).then(buf => { for (let i = i0; i <= i1; i++) { const a = S[i].o - S[i0].o; segPut(n + '|' + i, buf.slice(a, a + S[i].l)); } return buf; }); SEGP.set(key, pr); pr.then(() => SEGP.delete(key), () => SEGP.delete(key)); } return pr; }
    if (parts.length === 1) return parts[0]; const tot = parts.reduce((s, b) => s + b.byteLength, 0), u = new Uint8Array(tot); let p = 0; for (const b of parts) { u.set(new Uint8Array(b), p); p += b.byteLength; } return u.buffer; };
  /* 설정 정보 맞추기(2026-12-07 신고 4·5: RUSH 뼈대 이음매마다 화면만 1~2초 멈춤): 영상 41개(키프레임을 따로 넣어 다시 만든 것)는 초기화 조각의 hvcC 안 인코더 설명(SEI)이 한 글자 달라
     브라우저가 '다른 설정'으로 보고 이어 붙일 때마다 디코더를 새로 켰음 → hvcC 에서 VPS·SPS·PPS 말고는 빼서 모든 영상의 설정을 똑같게(영상 파일은 그대로, 받은 뒤 고침). 실패하면 원래 것 그대로 */
  const fixInit = buf => { try { const u = new Uint8Array(buf), dv = new DataView(buf); let i = -1; for (let k = 4; k + 4 <= u.length; k++) if (u[k] === 104 && u[k + 1] === 118 && u[k + 2] === 99 && u[k + 3] === 67) { i = k; break; } if (i < 0) return buf;
      const hs = i - 4, hz = dv.getUint32(hs), na = u[i + 26]; let p = i + 27; const cut = []; let keep = 0;
      for (let a = 0; a < na; a++) { const s0 = p, ty = u[p] & 63, c = dv.getUint16(p + 1); p += 3; for (let k = 0; k < c; k++) p += 2 + dv.getUint16(p); if (p > hs + hz) return buf; if (ty >= 32 && ty <= 34) keep++; else cut.push([s0, p]); }
      if (!cut.length) return buf; let d = 0; for (const c of cut) d += c[1] - c[0];
      const out = new Uint8Array(u.length - d); let w = 0, r = 0; for (const c of cut) { out.set(u.subarray(r, c[0]), w); w += c[0] - r; r = c[1]; } out.set(u.subarray(r), w); out[i + 26] = keep;
      const ov = new DataView(out.buffer), HD = { stsd: 16, hvc1: 86, hev1: 86 }; let a = 0, e = u.length, ok = false;      /* hvcC 를 품은 상자들의 크기를 줄임(원래 위치로 찾고, 모두 hvcC 앞이라 새 위치도 같음) */
      for (let g = 0; g < 12 && !ok; g++) { let f = false; for (let q = a; q + 8 <= e;) { const z = dv.getUint32(q); if (z < 8) return buf; if (q < i && q + z > i) { const ty = String.fromCharCode(u[q + 4], u[q + 5], u[q + 6], u[q + 7]); ov.setUint32(q, z - d); if (ty === 'hvcC') ok = true; else { a = q + (HD[ty] || 8); e = q + z; } f = true; break; } q += z; } if (!f) return buf; }
      return ok ? out.buffer : buf; } catch (e) { return buf; } };
  const op = f => { const g0 = gen; return ops = ops.then(f).catch(e => { if (g0 !== gen || (e && e.name === 'QuotaExceededError')) return; fail(e); }); };
  const sbDo = f => new Promise((res, rej) => { const B = sb; if (!B) return rej(new Error('no sourcebuffer')); const ok = () => { off(); res(); }, er = () => { off(); rej(new Error('append')); }, off = () => { B.removeEventListener('updateend', ok); B.removeEventListener('error', er); };      /* 그 순간의 버퍼를 잡아 둠(다시 열면 sb 가 바뀜) */
    B.addEventListener('updateend', ok); B.addEventListener('error', er); try { f(); } catch (e) { off(); rej(e); } });
  const isBuf = x => { try { const b = sb.buffered; for (let i = 0; i < b.length; i++) if (x >= b.start(i) && x < b.end(i)) return true; } catch (e) { } return false; };
  const bufAt = x => { try { const b = sb.buffered; for (let i = 0; i < b.length; i++) if (b.start(i) <= x + .15 && b.end(i) > x + .05) return Math.max(x, b.start(i)); } catch (e) { } return null; };
  const bufEnd = () => { try { const b = sb.buffered; return b.length ? b.end(b.length - 1) : 0; } catch (e) { return 0; } };
  const rm = (a, b) => op(async () => { const e = Math.min(b, ms && isFinite(ms.duration) ? ms.duration : b); if (e - a > .001) await sbDo(() => sb.remove(a, e)); });
  /* 조각(piece): 파일 하나의 쓰는 구간. off = 버퍼 시각 - 파일 시각. join = 버퍼에서 시작하는 시각. 시작은 그 앞의 가장 가까운 키프레임 */
  const mk = (n, ix, fs, join) => { let kf = 0; for (const s of ix.seg) { if (s.t <= fs + .02) kf = s.t; else break; }
    if (fs - kf > .02) { M.miss.push([n, +fs.toFixed(3), +kf.toFixed(3)]); if (M.miss.length > 200) M.miss.shift(); dbg('시작점 ' + n + ' ' + fs.toFixed(2) + ' → 키프레임 ' + kf.toFixed(2)); }
    const P = { id: ++pid, n, ix, fs, kf, join, off: join - kf, end: Infinity, app: new Map() }; tailT = Math.max(tailT, P.off + ix.end); return P; };
  const fEnd = P => Math.min(P.end, P.off + P.ix.end);
  const coldJoin = () => Math.ceil(Math.max(tailT, v.currentTime || 0, bufEnd())) + 2;
  const dropQ = () => { if (!q) return; const a = q.join; q = null; if (a > v.currentTime + .05) rm(a, 1e9); };
  const need = (P, a, b, lim) => { lim = lim || 6; const S = P.ix.seg, now = performance.now(); let i0 = -1, i1 = -1;
    for (let i = 0; i < S.length; i++) { const ts = P.off + S[i].t, lo = Math.max(ts, P.join), hi = Math.min(ts + S[i].d, fEnd(P));
      const want = hi - lo > .02 && hi > a && lo < b && !isBuf((lo + hi) / 2) && !(P.app.has(i) && now - P.app.get(i) < 3000);
      if (want) { if (i0 < 0) i0 = i; i1 = i; if (i1 - i0 >= lim - 1) break; } else if (i0 >= 0) break; }
    return i0 < 0 ? null : { P, i0, i1 }; };
  const pick = () => { const t = v.currentTime; let j;
    if (cur) { const a = Math.max(t, cur.join); if ((j = need(cur, a, Math.min(fEnd(cur), a + AHEAD), isBuf(a + .02) ? 6 : 2))) return j; if ((j = need(cur, fEnd(cur) - 2.6, fEnd(cur)))) return j; }
    if (q) { const lead = cur ? Math.max(3, AHEAD - Math.max(0, fEnd(cur) - t)) : 3; if ((j = need(q, q.join, Math.min(fEnd(q), q.join + lead), isBuf(q.join + .02) ? 6 : 2))) return j; }
    return null; };
  const pump = async () => { if (busy || !M.on || !sb) return; busy = true; let did = false; const g = gen;
    try { const j = pick();
      if (j) { did = true; const { P, i0, i1 } = j, S = P.ix.seg, o = S[i0].o, l = S[i1].o + S[i1].l - o, now = performance.now(); for (let i = i0; i <= i1; i++) P.app.set(i, now);
        const ini = lastInit !== P.n ? (INIT[P.n] || (INIT[P.n] = bytes(P.n, P.ix.init[0], P.ix.init[1]).then(fixInit).catch(e => { delete INIT[P.n]; throw e; }))) : null, data = await segBytes(P.n, P.ix, i0, i1), ib = ini && await ini;
        if (g !== gen) return; await op(async () => { if (g !== gen) return; if (sb.updating) await sbDo(() => { }); sb.timestampOffset = P.off; sb.appendWindowEnd = Infinity; sb.appendWindowStart = Math.max(0, P.join - .001); sb.appendWindowEnd = fEnd(P) + .001;
          if (ib) { await sbDo(() => sb.appendBuffer(ib)); lastInit = P.n; }
          try { await sbDo(() => sb.appendBuffer(data)); } catch (e) { if (e.name !== 'QuotaExceededError') throw e; await sbDo(() => sb.remove(0, Math.max(.1, v.currentTime - 2))); await sbDo(() => sb.appendBuffer(data)); } }); }
      else { const t = v.currentTime; let b0 = 0; try { b0 = sb.buffered.length ? sb.buffered.start(0) : 0; } catch (e) { } if (b0 < t - 30) await rm(0, t - 20);
        if (!cur && q && !q.primed && v.paused && bufAt(q.off + q.fs) != null) { q.primed = true; try { v.currentTime = Math.min(q.off + q.fs + .15, bufAt(q.off + q.fs)); } catch (e) { } } } }
    catch (e) { if (g !== gen) { } else if (e && e.net) { dbg('받기 실패(다시 시도) ' + e.message); } else fail(e); } finally { if (g === gen) busy = false; } if (did && g === gen) setTimeout(pump, 0); };      /* 받기 실패는 3초 뒤 그 조각을 다시 받음(MSE 를 끄지 않음) */
  setInterval(pump, 150);
  /* 멈춤 감시: 재생 중인데 0.9초 넘게 시각이 그대로면 → 데이터가 없으면 다시 받고, 있으면 살짝 다시 찾아가 깨움 */
  { let lt = -1, lm = 0, sk = 0, skn = 0, skR = -1e9, nudge = 0, rpT = -1, rpN = 0; setInterval(() => { if (!M.on || !cur || window.__hold) { lm = 0; sk = 0; return; } const now = performance.now(), t = v.currentTime;
    if (v.seeking) { if (!sk) sk = now; else if (now - sk > 2000) { sk = now; if (++skn >= 3 && now - skR > 20000 && M.onReset) { skn = 0; skR = now; sk = 0; dbg('찾기 멈춤 → 재생기 새로 ' + t.toFixed(2)); reset(); setTimeout(M.onReset, 0); return; }      /* 2026-12-07 신고: 같은 자리로 2초마다 다시 찾기만 되풀이하며 14초 멈춤 → 6초째엔 재생기를 새로 열고 엔진이 지금 연출을 이어 틂(20초에 한 번까지) */ const b = bufAt(t); if (b != null) { try { v.currentTime = b + .001; } catch (e) { } } else { cur.app.clear(); pump(); } dbg('찾기 다시 ' + t.toFixed(2)); } return; } sk = 0; skn = 0;
    if (v.paused || t >= cur.end - .06) { lm = 0; return; }
    if (Math.abs(t - lt) > .001) { lt = t; lm = now; nudge = 0; return; } if (!lm) { lm = now; return; }
    if (now - lm > 350 && bufAt(t) == null) { const nb = nextBuf(t, 1.5); if (nb != null) { lm = now; rpN = 0; try { v.currentTime = nb + .001; } catch (e) { } dbg('빈틈 건너뜀 ' + t.toFixed(2) + ' → ' + nb.toFixed(2)); return; } }      /* 멈춘 자리에 데이터가 없고 바로 뒤(1.5초 안)에 받아 둔 곳이 있으면 0.35초 만에 넘어감(예전: 0.9초씩 세 번 다시 받은 뒤 = 2.7초) */
    if (now - lm > 900) { lm = now; const b = bufAt(t); if (b == null) { if (Math.abs(t - rpT) < .05) rpN++; else { rpN = 1; rpT = t; }
        if (rpN >= 3) { let to = null; try { const B = sb.buffered; for (let i = 0; i < B.length; i++) if (B.start(i) > t && B.start(i) - t < 3) { to = B.start(i) + .001; break; } } catch (e) { } if (to != null) { rpN = 0; try { v.currentTime = to; } catch (e) { } dbg('빈틈 건너뜀 ' + t.toFixed(2) + ' → ' + to.toFixed(2)); return; } }      /* 같은 자리에서 세 번째: 뒤에 받아 둔 곳이 있으면 거기로(아이폰에서 끊은 자리 데이터가 끝내 안 들어와 같은 자리를 끝없이 다시 받았음, 2026-12-07·09 신고) */
        if (rpN <= 4 || rpN % 4 === 0) { cur.app.clear(); if (q) q.app.clear(); pump(); dbg('데이터 다시 받기 ' + t.toFixed(2)); } }      /* 다섯 번째부터는 4번에 한 번만(약 3.6초) 다시 받음 — 쉴 새 없이 다시 받아 붙이다 메모리가 모자라 페이지가 꺼지지 않게 */ else if (nudge++ < 4) { try { v.currentTime = b + .001; } catch (e) { } dbg('깨우기 ' + t.toFixed(2)); } } }, 250); }
  v.addEventListener('seeking', () => setTimeout(pump, 0)); v.addEventListener('waiting', () => setTimeout(pump, 0));
  /* 화면만 멈춤 감시(2026-12-06 사용자: '소리는 나는데 영상이 3~5초 멈췄다 이어짐'): 재생 시각은 흐르는데 화면 프레임이 0.7초 넘게 안 나오면
     → 그 자리로 살짝 다시 찾아가 디코더를 깨움(2.5초에 한 번까지) · 멈춤 기록(ONI2_STALL, 신고에 같이 감)에 '화면만' 으로 남김.
     페이지가 느리게 돌 때(숨은 창 · 백그라운드)는 화면 갱신 자체가 느리므로 판단하지 않음 */
  if (v.requestVideoFrameCallback) { let lf = performance.now(), lmt = 0, raf = performance.now(), tk = performance.now(), fixAt = 0, rn = 0, rn0 = 0, rt0 = performance.now(), slow = 0;
    const fcb = (now, md) => { lf = performance.now(); lmt = md && md.mediaTime != null ? md.mediaTime : v.currentTime; v.requestVideoFrameCallback(fcb); }; v.requestVideoFrameCallback(fcb);
    const rl = () => { raf = performance.now(); rn++; requestAnimationFrame(rl); }; requestAnimationFrame(rl);
    setInterval(() => { const now = performance.now(), t = v.currentTime, tk0 = tk; tk = now; if (now - rt0 >= 900) { slow = (rn - rn0) / (now - rt0) * 1000 < 20 ? now : slow; rn0 = rn; rt0 = now; }      /* 화면 갱신이 초당 20번 아래(가려진 창·절전)면 영상 프레임 알림도 안 와서 멀쩡한 재생을 멈춤으로 잘못 보고 계속 다시 찾아가 오히려 끊겼음 → 그동안과 그 뒤 2초는 판단 안 함(2026-12-07) */
      if (!M.on || !cur || v.paused || v.seeking || document.hidden || window.__hold || now - raf > 150 || now - tk0 > 300 /* 이 감시 자체가 0.3초 넘게 못 돈 것 = 페이지(메인 스레드)가 바빴던 것 — 영상은 따로 흘렀으니 멈춤이 아님. 전엔 이걸 멈춤으로 보고 다시 찾아가 진짜 끊김을 만들었음(2026-12-08 신고 8) */ || (slow && now - slow < 2000)) { lf = now; lmt = t; return; }
      const nearJ = t >= cur.join - .1 && t - cur.join < 2, lim = nearJ ? 300 : 700;      /* 이어 붙인 지점 바로 뒤(2초)에 자주 생김(신고 2건, 2026-12-06) → 0.3초 만에 깨움 */
      if (now - lf > lim && t - lmt > lim / 1200) { const b = bufAt(t), S = window.ONI2_STALL; if (S) { S.push({ ms: Math.round(now - lf), t: new Date().toTimeString().slice(3, 8), lab: String(cur.n).slice(0, 22), sk: '화면만' + (nearJ ? '·이음' : '') + (b == null ? '·빈틈' : ''), lg: 'ct ' + t.toFixed(2) + ' 화면 ' + lmt.toFixed(2) + ' rs' + v.readyState }); if (S.length > 12) S.shift(); }
        dbg('화면만 멈춤 ' + cur.n + ' ' + t.toFixed(2) + ' (화면 ' + lmt.toFixed(2) + ')' + (nearJ ? ' 이음' : '') + (b == null ? ' 빈틈' : '')); if (nearJ && M.cutSeen) M.cutSeen(cur.join);
        if (now - fixAt > 1200) { fixAt = now; let to = b != null ? t + .001 : null;
          if (to == null) { try { const B = sb.buffered; for (let i = 0; i < B.length; i++) if (B.start(i) > t && B.start(i) - t < 2.5) { to = B.start(i) + .001; break; } } catch (e) { } }      /* 빈틈 위: 바로 다음 받아 둔 곳으로 건너뜀(전엔 감시가 빈틈에선 손을 놓아 5초씩 멈춤) */
          if (to != null) { try { v.currentTime = to; } catch (e) { } } else { cur.app.clear(); if (q) q.app.clear(); pump(); } }
        lf = now; lmt = t; } }, 100); }
  const waitBuf = (x, ms_) => new Promise(r => { const t0 = performance.now(), k = setInterval(() => { const h = bufAt(x) != null; if (h || performance.now() - t0 > ms_ || !M.on) { clearInterval(k); r(h); } }, 20); pump(); });
  /* 다음 영상 예약: 지금 조각 끝(to)에 바로 이어 붙임 */
  M.queue = async (f, from) => { if (!M.on) return false; const n = cname(f), ix = await idx(n); if (!ix) return false; try { await open(); } catch (e) { return false; }
    const fs = Math.max(0, from || 0); if (q && q.n === n && Math.abs(q.fs - fs) < .02) return true; dropQ();
    q = mk(n, ix, fs, cur && isFinite(cur.end) ? cur.end : coldJoin()); pump(); return true; };
  /* 재생: 예약된 조각이면 그대로 흘러감(이음매 없음), 아니면 새 자리에 받아 찾아감. 돌려주는 off: 버퍼 시각 = off + 파일 시각 */
  M.start = async (f, from, to) => { if (!M.on) return null; const me = ++sid, n = cname(f), ix = await idx(n); if (ix) KF[n] = ix; if (!ix || me !== sid) return null; try { await open(); } catch (e) { return null; } if (me !== sid) return null;      /* 더 새 start 가 있으면 이건 버림(늦게 위치를 옮겨 화면이 멈추던 문제) */
    const fs = Math.max(0, from || 0); let P = q && q.n === n && Math.abs(q.fs - fs) < .02 ? q : null;
    { const c0 = v.currentTime; if (P && cur && !v.paused && !v.seeking && c0 < P.join - .5 && c0 >= cur.join && M.cut(c0 + .4)) { P = mk(n, ix, fs, cur.end); dbg('당겨 붙임 ' + n + ' ' + (c0 - cur.end).toFixed(2)); } }      /* 예약은 돼 있는데 아직 그 자리(지금 조각 끝)까지 안 갔을 때(SKIP 연타의 두 번째 · 연출을 일찍 끝냄): 찾아가지 않고 지금 조각을 0.4초 뒤에서 끊고 거기에 다시 붙여 흘러감(2026-12-09). 조각은 받아 둔 것을 다시 씀 */
    const hit = !!P; if (P) q = null; else { dropQ(); P = mk(n, ix, fs, coldJoin()); }
    P.end = Math.min(P.off + ix.end, P.off + (to != null ? to : ix.end)); tailT = Math.max(tailT, P.end);
    if (bufEnd() > P.end + .02 && P.end > v.currentTime) rm(P.end, 1e9);
    cur = P; const t0 = P.off + fs, ct = v.currentTime, flow = !v.paused && ct >= P.join - .5 && ct < P.join + .5;      /* -.5: 건너뛰기 끊기가 0.4초 앞(2026-12-06) */
    dbg(n + ' ' + (flow ? '이어짐' : '찾아감') + (hit ? '(예약)' : '') + ' ' + (ct - P.join).toFixed(2)); const T0 = performance.now();
    if (!flow) { const ok = await waitBuf(t0, 4000); if (me !== sid || cur !== P) return null; if (!ok && !M.on) return null; const s0 = Math.min(t0 + .15, bufAt(t0) || t0);
      if (Math.abs(v.currentTime - s0) > .01 || v.readyState < 3) await new Promise(r => { const k = setTimeout(r, 1500); v.addEventListener('seeked', () => { clearTimeout(k); r(); }, { once: true }); try { v.currentTime = s0; } catch (e) { clearTimeout(k); r(); } }); if (me !== sid || cur !== P) return null; }
    pump(); return { off: P.off, end: P.end - P.off, flow, hit, ms: Math.round(performance.now() - T0) }; };      /* end = 이 조각이 실제로 끝나는 파일 시각(영상 끝이 요청 끝보다 앞일 수 있음) */
  /* 키프레임 맞추기(2026-12-06 SKIP 멈칫): 파일 시각 t 바로 앞(또는 그 자리)의 키프레임 — 조각은 키프레임마다 시작. 위치표를 아직 못 받았으면 t 그대로 */
  const KF = {}; M.kf = (f, t) => { const n = cname(f), ix = KF[n]; if (!ix) { idx(n).then(v => { if (v) KF[n] = v; }); return t; } let k = null; for (const s of ix.seg) { if (s.t <= t + .001) k = s.t; else break; } return k == null ? t : k; };
  /* 끊고 이어 붙이기(2026-12-06 아이폰 전환 0.5초 멈춤): 지금 조각(반복 영상 등)을 버퍼 시각 at 에서 끝내고, 다음 예약 조각이 바로 거기에 붙게 함 → 건너뛰기(찾아감) 없이 흘러서 넘어감 */
  /* 끊은 자리 미리 깨우기(2026-12-07 신고 6: SKIP 할 때마다 끊어 붙인 자리에서 화면이 0.3~0.5초씩 멈춤 — 일부 기기만). 그런 멈춤이 두 번 보이면 그 기기에서는
     끊은 자리에 닿는 순간 바로 그 자리로 다시 찾아가 디코더를 깨움(멈춘 뒤 0.3초 기다렸다 깨우던 것을 앞당김). 기기에 기억해 둠 */
  let cutAt = -1, cutN = 0, cutFix = false; try { const v = +localStorage.getItem('oni2CutFix') || 0; cutFix = Date.now() - v < 3 * 864e5; } catch (e) { }      /* 켠 시각을 저장, 3일 지나면 다시 재 봄(2026-12-08: 가려진 창·바쁜 페이지에서 잘못 켜지면 영원히 남아 끊은 자리마다 다시 찾아갔음 — 예전 값 '1' 도 여기서 풀림) */
  M.cutSeen = j => { if (cutFix || Math.abs(j - cutAt) > .06) return; if (++cutN >= 3) { cutFix = true; try { localStorage.setItem('oni2CutFix', String(Date.now())); } catch (e) { } dbg('끊은 자리 미리 깨우기 켬'); } };
  const nextBuf = (x, lim) => { try { const B = sb.buffered; for (let i = 0; i < B.length; i++) if (B.start(i) > x && B.start(i) - x <= lim) return B.start(i); } catch (e) { } return null; };      /* x 뒤 lim 초 안에서 다시 받아 둔 곳이 시작하는 시각 */
  const armCut = at => { const g = gen, t0 = performance.now(); let rch = 0; const k = setInterval(() => { if (g !== gen || cutAt !== at || !M.on || performance.now() - t0 > 6000) { clearInterval(k); return; } if (v.paused || v.seeking || v.currentTime < at - .02) return; if (!cutFix) { if (v.currentTime > at + .03) { clearInterval(k); return; } if (!rch) { rch = performance.now(); return; } if (performance.now() - rch < 200) return; }      /* 휴대폰(cutFix 아님): 0.2초 안에 저절로 넘어가면 손대지 않음 — 아이폰은 찾아가기 자체가 약 0.5초라 멈췄을 때만 */ let to = bufAt(at + .05) != null ? at + .001 : null; if (to == null) { const nb = nextBuf(at - .05, 1.5); if (nb == null) return; to = nb + .001; } clearInterval(k); try { v.currentTime = to; } catch (e) { } dbg('끊은 자리 깨움 @' + at.toFixed(2) + (to > at + .01 ? ' → ' + to.toFixed(2) : '')); }, 15); };      /* 아이폰(2026-12-09 신고 12: 끊은 자리마다 1~3.5초 멈춤 — 끊은 자리 바로 뒤가 비어 있음): 닿는 순간 그 자리 또는 바로 뒤 받아 둔 곳(1.5초 안)으로 */
  M.cut = at => { if (!cur || !isFinite(at) || at >= fEnd(cur) - .05 || at <= v.currentTime + .08 || at < cur.join + .15) return false;      /* 아직 시작 안 한(이어 붙는 중인) 조각을 그 시작 자리에서 끊으면 길이 0 조각이 되어 멈췄음(2026-12-09 SKIP 연타 시험) */ cur.end = at; dropQ(); tailT = Math.max(at, v.currentTime); if (bufEnd() > at + .02) rm(at, 1e9); dbg('끊음 ' + cur.n + ' @' + at.toFixed(2)); cutAt = at; if (cutFix || LOWMEM) armCut(at); return true; };      /* 휴대폰은 늘 */
  M.time = () => v.currentTime;
  M.landing = () => (cur && !v.paused && v.currentTime < cur.join - .02) ? cur.join - v.currentTime : 0;      /* 지금 조각이 아직 이어 붙는 중(재생이 그 시작 자리에 안 닿음)이면 남은 초 */
  /* 미리 받기만(2026-12-09): 파일 시각 t 가 든 조각부터 k 개를 받아 기억해 둠(버퍼엔 안 붙임) — SKIP 이 건너뛸 자리를 연출 시작 때 미리 받아, 누르는 순간 받느라 멈추지 않게 */
  M.prefetch = async (f, t, k) => { if (!M.on) return; try { const n = cname(f), ix = await idx(n); if (!ix) return; const S = ix.seg; let i0 = 0; for (let i = 0; i < S.length; i++) { if (S[i].t <= t + .001) i0 = i; else break; } const i1 = Math.min(S.length - 1, i0 + (k || 2) - 1); if (!INIT[n]) INIT[n] = bytes(n, ix.init[0], ix.init[1]).then(fixInit).catch(e => { delete INIT[n]; throw e; }); INIT[n].catch(() => { }); await segBytes(n, ix, i0, i1); } catch (e) { } };
  M.leave = () => { cur = null; try { v.pause(); } catch (e) { } };
  M.state = () => ({ cur: cur && { n: cur.n, join: cur.join, end: cur.end }, q: q && { n: q.n, join: q.join, fs: q.fs }, t: v.currentTime, miss: M.miss.length });
  /* 미리 준비(페이지를 연 뒤 한 번): 재생기 열기 · 모든 영상의 조각 목록(m3u8) 받아 두기 */
  M.warm = names => { setTimeout(async () => { try { if (!M.on || !names.length) return; await idx(cname(names[0])); await open(); let i = 1; const run = async () => { while (i < names.length && M.on) await idx(cname(names[i++])); }; await Promise.all([run(), run(), run()]); } catch (e) { } }, 1200); };
  /* 싱크 되맞춤: 탭을 가렸다 돌아오면 영상만 뒤처질 수 있음 → 돌아올 때, 또 영상 프레임이 0.12초 넘게 계속 늦으면 그 자리로 살짝 다시 찾아감 */
  { const fix = () => { if (!M.on || !cur || v.paused || v.seeking) return; const t = v.currentTime; if (t < cur.join || t > cur.end - .35 || bufAt(t) == null) return; try { v.currentTime = t; } catch (e) { } };
    let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = performance.now(); return; } if (hid && performance.now() - hid > 1500) setTimeout(fix, 400); hid = 0; });
    if (v.requestVideoFrameCallback) { let n = 0, last = 0; const f = (now, md) => { if (M.on && cur && !v.paused && !v.seeking && !document.hidden) { const d = v.currentTime - md.mediaTime; if (d > .12) { if (++n >= 20 && performance.now() - last > 4000) { n = 0; last = performance.now(); dbg('화면 늦음 ' + d.toFixed(2) + ' → 다시 찾음'); fix(); } } else n = 0; } else n = 0; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); } }
  return M;
})();
