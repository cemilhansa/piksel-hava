// Yeni sürüm yayınlarken SURUM'u artır.
const SURUM='piksel-hava-4',DOSYA=['./','index.html','style.css','cities.js','ilceler.js','app.js','manifest.webmanifest','fonts/latin.woff2','fonts/latin-ext.woff2','icons/180.png','icons/192.png','icons/512.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(SURUM).then(c=>c.addAll(DOSYA.map(u=>new Request(u,{cache:'reload'})))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('piksel-hava-')&&n!=SURUM).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;e.respondWith(caches.open(SURUM).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))});
