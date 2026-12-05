/* Oni2: 미리 받아 둔 영상을 저장소(Cache Storage)에서 꺼내 줌. 영상 탐색에 필요한 부분 요청(Range)도 처리 (999lite v.3 sw.js 방식)
   2026-12-05 고침: 미리 받아 둔 영상만 가로챔(목록 KEYS). 받아 두지 않은 영상·저장소 오류 때는 가로채지 않거나 서버에서 그대로 받음
   2026-12-06 고침(아이폰 웹 앱 검은 화면): 저장소가 오류 없이 '응답을 안 하고 멈추는' 경우가 있었음 → 영상 요청이 저장소를 끝없이 기다려 서버로도 안 감.
     저장소 일은 전부 시간 제한(넘으면 서버에서), 목록을 못 읽은 동안은 가로채지 않음, 저장소가 멈췄으면 10분 동안은 아예 서버에서 */
const CN='oni2-v1',MEM=new Map();let KEYS=new Set(),kT=0,kOK=false,BAD=0;
const TO=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('cache timeout')),ms))]);
const refresh=()=>{kT=Date.now();return TO(caches.open(CN).then(c=>c.keys()),4000).then(L=>{KEYS=new Set(L.map(r=>{const u=new URL(r.url);return u.origin+u.pathname}));kOK=true;BAD=0}).catch(()=>{KEYS=new Set();kOK=true;BAD=Date.now()})};
refresh();
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim());refresh()});   /* 저장소를 기다리지 않고 바로 넘겨받음(저장소가 멈춰도 새 서비스 워커가 켜지게) */
self.addEventListener('message',e=>{if(e.data==='refresh'){MEM.clear();e.waitUntil(refresh())}});   /* 미리 받기가 끝나면 페이지가 알려 줌 */
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(!/\/videos(_mse265)?\/[^/]+\.(mp4|m3u8|json)$/.test(u.pathname)||/_report\.json$/.test(u.pathname))return;   /* 영상 저장소가 다른 주소(R2)여도 처리 · MSE 영상(videos_mse265)과 조각 위치표(.m3u8)도 */
 if(BAD&&Date.now()-BAD<600000)return;   /* 저장소가 방금 멈췄음: 10분 동안 서버에서 */
 if(Date.now()-kT>5000)refresh();   /* 목록은 가끔 새로 읽음(기다리지 않음) */
 const key=u.origin+u.pathname;if(!kOK||(!KEYS.has(key)&&!MEM.has(key)))return;   /* 목록을 아직 못 읽었거나 받아 두지 않은 영상: 브라우저가 서버에서 직접 받음 */
 e.respondWith((async()=>{try{
  let bp=MEM.get(key);
  if(!bp){const c=await TO(caches.open(CN),2500),hit=await TO(c.match(key),2500);if(!hit)return fetch(e.request);
   bp=hit.blob();MEM.set(key,bp);while(MEM.size>3)MEM.delete(MEM.keys().next().value)}   /* 최근에 쓴 영상 3개는 다시 읽지 않도록 잡아 둠 */
  else{MEM.delete(key);MEM.set(key,bp)}
  const blob=await TO(bp,6000),size=blob.size,want=+u.searchParams.get('s')||0;if(want&&size!==want){MEM.delete(key);return fetch(e.request)}   /* 받아 둔 영상이 지금 판과 크기가 다름(다시 만든 영상): 서버에서 */
  const h={'Content-Type':/\.json$/.test(key)?'application/json':/\.m3u8$/.test(key)?'application/vnd.apple.mpegurl':'video/mp4','Accept-Ranges':'bytes','Cache-Control':'no-store'};
  if(e.request.method==='HEAD')return new Response(null,{status:200,headers:Object.assign(h,{'Content-Length':size})});
  const m=/bytes=(\d*)-(\d*)/.exec(e.request.headers.get('range')||'');
  if(!m)return new Response(blob,{status:200,headers:Object.assign(h,{'Content-Length':size})});
  let a=m[1]===''?Math.max(0,size-(+m[2]||0)):+m[1],b=m[1]===''||m[2]===''?size-1:Math.min(size-1,+m[2]);
  if(a>=size||a>b)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  return new Response(blob.slice(a,b+1,'video/mp4'),{status:206,headers:Object.assign(h,{'Content-Length':b-a+1,'Content-Range':'bytes '+a+'-'+b+'/'+size})});
 }catch(err){MEM.delete(key);if(/timeout/.test(err&&err.message))BAD=Date.now();return fetch(e.request)}})());   /* 무슨 오류든 서버에서 그대로(멈춤이면 10분 동안 저장소를 안 씀) */
});
