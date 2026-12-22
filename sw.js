// Network first so new deploys show up straight away, cache as the offline fallback.
const C='deepforge-v15',A=['./','index.html','css/style.css','fonts/dotgothic16.woff2','fonts/pixelify.woff2','js/data.js','js/scene.js','js/achievements.js','js/layers.js','js/game.js','js/fx.js','js/pwa.js','js/cloud.js','js/firebase-config.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','art/brindle-face.webp','art/brindle.webp','art/brindle-chibi.webp','art/moss-face.webp','art/moss.webp','art/moss-chibi.webp','art/tamsin-face.webp','art/tamsin.webp','art/tamsin-chibi.webp','art/orrin-face.webp','art/orrin.webp','art/orrin-chibi.webp','art/vex-face.webp','art/vex.webp','art/vex-chibi.webp','art/iris-face.webp','art/iris.webp','art/iris-chibi.webp','art/kael-face.webp','art/kael.webp','art/kael-chibi.webp','art/nyx-face.webp','art/nyx.webp','art/nyx-chibi.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
