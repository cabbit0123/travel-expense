// online: always fetch the latest app; offline or very weak signal: use the copy saved on the phone
const P='travel-expenses-',C=P+'v3';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
// only this app's old copies are cleared; saved expenses are stored separately and are not touched
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(P)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),mine=u.origin===location.origin;
 if(r.method!=='GET'||!(mine||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
 e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r,{ignoreSearch:mine});
  const net=fetch(r,mine?{cache:'no-cache'}:undefined).then(async res=>{if(res.ok||res.type==='opaque')await c.put(r,res.clone());return res});
  e.waitUntil(net.catch(()=>{}));
  if(!hit)return net;
  if(!mine)return hit; // fonts do not change
  return Promise.race([net.then(res=>res.ok?res:hit,()=>hit),new Promise(done=>setTimeout(done,3000,hit))])}))});
