/* Oni2 (2026-12-09): 영상은 기기 저장소(IndexedDB, oni2_store.js)에서 페이지가 직접 읽음 → 서비스 워커는 더 쓰지 않음.
   예전에 설치된 서비스 워커(Cache Storage 'oni2-v1' 에서 영상을 꺼내 주던 것)가 이 파일로 바뀌면 스스로 풀림. fetch 는 가로채지 않음 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.registration.unregister().catch(() => { })));
