const V='bekalku-v4';
const F=[
 './','index.html','app.html','manifest-app.json','manifest.json',
 'css/style.css','js/core.js','js/anak.js','js/ibu.js','js/main.js','js/app.js',
 'assets/icon-192.png','assets/icon-512.png',
 'assets/fonts/Poppins-Regular.ttf','assets/fonts/Poppins-Medium.ttf',
 'assets/fonts/Poppins-Bold.ttf','assets/fonts/DMSans.ttf'
].concat(
 ['celengan_excited','celengan_help','celengan_sad','celengan_worried',
  'koin_excited','koin_happy','koin_proud','koin_sad',
  'uang_explaining','uang_sleepy','uang_thinking'
 ].map(n=>'assets/mas/'+n+'.png')
);

self.addEventListener('install',e=>{
 e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith('http'))return;
 e.respondWith(
  fetch(e.request).then(r=>{
   if(r&&r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));}
   return r;
  }).catch(()=>caches.match(e.request))
 );
});
