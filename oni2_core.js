/* Oni2 공용 핵심: 엔진이 달라는 구간(원본 liveNN 의 a~b, 또는 편집본 파일)을 내보낸 클립(videos/ = clips_out)으로만 바꿈.
   원본(raw/ · raw/proxy/ · edit_out/)은 절대 틀지 않음. 클립이 없으면 null → 부르는 쪽이 ONI2_MISSING 에 적고 건너뜀.
   브라우저(window.ONI2C)와 node(require) 양쪽에서 씀. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.ONI2C = f(); })(this, function () {
  const JOIN = 0.35;   /* 이어 붙일 때 허용하는 틈(초) */
  const COVER = 0.8;   /* 여러 클립으로 이을 때 요청 구간의 이만큼은 덮어야 씀 */
  /* EXP = _report.json 중 file 있는 것. 돌려주는 값: {parts:[{file,a,b,off}], cover} — a·b 는 파일 기준 초, off = 원본 시각 - 파일 시각 */
  function map(c, EXP) {
    if (!c) return null;
    if (c.file) {
      if (/^clips_out\//.test(c.file)) return { parts: [{ file: c.file, a: c.a || 0, b: c.b, off: 0 }], cover: 1 };
      const e = EXP.find(e => e.srcfile === c.file);
      if (!e) return null;
      return { parts: [{ file: e.file, a: c.a || 0, b: Math.min(c.b, (e.b - e.a) + 0.05), off: 0, ex: e }], cover: 1 };
    }
    if (!c.id) return null;
    const a = c.a, b = c.b, L = EXP.filter(e => !e.srcfile && e.id === c.id && e.b > a + 0.02 && e.a < b - 0.02).sort((x, y) => x.a - y.a);
    if (!L.length) return null;
    const one = L.find(e => e.a <= a + 0.04 && e.b >= b - 0.04);
    if (one) return { parts: [{ file: one.file, a: Math.max(0, a - one.a), b: b - one.a, off: one.a, ex: one }], cover: 1 };
    /* 이어 붙이기: a 를 담은(없으면 a 뒤에서 가장 먼저 시작하는) 클립부터, 틈이 JOIN 이하인 다음 클립으로 */
    let best = null;
    for (let s = 0; s < L.length; s++) {
      const parts = []; let t = Math.max(a, L[s].a), got = 0, i = s;
      while (i < L.length && t < b - 0.04) {
        const e = L[i]; if (e.a > t + JOIN) break;
        const pa = Math.max(t, e.a), pb = Math.min(b, e.b); if (pb > pa + 0.02) { parts.push({ file: e.file, a: pa - e.a, b: pb - e.a, off: e.a, ex: e }); got += pb - pa; t = pb; }
        i++; while (i < L.length && L[i].b <= t + 0.02) i++;
      }
      const cover = got / Math.max(0.01, b - a);
      if (!best || cover > best.cover) best = { parts, cover };
      if (L[s].a > a + 0.04) break;
    }
    const need = c.minCover != null ? c.minCover : COVER;   /* 뼈대처럼 일부만 있어도 되는 것은 minCover 를 낮춰 부름 */
    return best && best.parts.length && (best.cover >= need || (b - a) * (1 - best.cover) <= 1.5) ? best : null;
  }
  return { map, JOIN, COVER };
});
