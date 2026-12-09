/* Oni2 영상 저장소(2026-12-09 사용자: '저장소가 왜 멈춰 있어? 영상을 다 받고 나면 기기 저장소에서만 써야지. R2 스트리밍은 절대 쓰지 마')
   예전: Cache Storage('oni2-v1') + 서비스 워커가 꺼내 줌 → 아이폰 홈 화면 웹 앱에서 그 저장소가 응답을 멈춘 채 굳어(신고마다 '저장소 응답 없음') 결국 매번 R2 에서 받아 재생했음.
   이제: IndexedDB('oni2v') 에 영상 파일(Blob)을 통째로 넣고, 재생기(oni2_mse.js)가 필요한 조각을 Blob.slice 로 바로 읽음(서비스 워커·네트워크를 거치지 않음).
   저장소: f = 이름 → Blob, m = 이름 → 크기. window.ONI2STORE */
window.ONI2STORE = (() => {
  const S = { ok: false, err: '', have: new Map() }, DBN = 'oni2v';
  const TO = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error((what || '저장소') + ' 응답 없음')), ms))]);
  const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error || new Error('저장소 오류')); });
  let db = null;
  const open = () => new Promise((res, rej) => { if (!window.indexedDB) return rej(new Error('IndexedDB 없음')); const r = indexedDB.open(DBN, 1);
    r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('f')) d.createObjectStore('f'); if (!d.objectStoreNames.contains('m')) d.createObjectStore('m'); };
    r.onsuccess = () => { const d = r.result; d.onversionchange = () => { try { d.close(); } catch (e) { } }; res(d); }; r.onerror = () => rej(r.error || new Error('저장소를 열지 못함')); r.onblocked = () => rej(new Error('저장소가 다른 창에서 쓰는 중')); });
  S.ready = (async () => { try { db = await TO(open(), 10000, '저장소 열기');
      const tx = db.transaction('m', 'readonly'), st = tx.objectStore('m'); const [ks, vs] = await TO(Promise.all([req(st.getAllKeys()), req(st.getAll())]), 10000, '저장소 목록');
      ks.forEach((k, i) => S.have.set(k, vs[i])); S.ok = true; } catch (e) { S.err = String(e && e.message || e); console.warn('[Oni2] 저장소', e); } return S.ok; })();
  S.has = n => S.have.has(n);
  /* 최근에 연 영상 몇 개는 Blob 을 잡아 둠(조각마다 저장소를 다시 열지 않게) — Blob 은 파일을 가리킬 뿐이라 메모리를 거의 안 씀 */
  const B = new Map(), blob = async n => { let b = B.get(n); if (b) { B.delete(n); B.set(n, b); return b; }
    b = await TO(req(db.transaction('f', 'readonly').objectStore('f').get(n)), 8000, '영상 읽기'); if (!b) throw new Error('저장소에 없음 ' + n); B.set(n, b); while (B.size > 8) B.delete(B.keys().next().value); return b; };
  S.slice = async (n, o, l) => { const b = await blob(n); return await b.slice(o, o + l).arrayBuffer(); };
  S.put = (n, b) => new Promise((res, rej) => { const tx = db.transaction(['f', 'm'], 'readwrite'); tx.objectStore('f').put(b, n); tx.objectStore('m').put(b.size, n);
    tx.oncomplete = () => { S.have.set(n, b.size); B.delete(n); res(); }; tx.onerror = () => rej(tx.error || new Error('저장 실패')); tx.onabort = () => rej(tx.error || new Error('저장 취소(공간 부족일 수 있음)')); });
  S.del = n => new Promise((res, rej) => { const tx = db.transaction(['f', 'm'], 'readwrite'); tx.objectStore('f').delete(n); tx.objectStore('m').delete(n); tx.oncomplete = () => { S.have.delete(n); B.delete(n); res(); }; tx.onerror = () => rej(tx.error); });
  S.clear = () => new Promise((res, rej) => { const tx = db.transaction(['f', 'm'], 'readwrite'); tx.objectStore('f').clear(); tx.objectStore('m').clear(); tx.oncomplete = () => { S.have.clear(); B.clear(); res(); }; tx.onerror = () => rej(tx.error); });
  S.bytes = () => { let t = 0; for (const v of S.have.values()) t += v || 0; return t; };
  return S;
})();
