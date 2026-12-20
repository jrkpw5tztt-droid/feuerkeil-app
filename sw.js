// Feuerkeil: Offline-Betrieb
const V='feuerkeil-huelle-1',SHELL=['./','manifest.json','icon-180.png','icon-192.png','icon-512.png'],INH='feuerkeil-inhalt',TILES='feuerkeil-tiles',OFF='feuerkeil-offline',MAXT=3000;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('feuerkeil-')&&![V,INH,TILES,OFF].includes(n)).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const HOST=/^(([abc]\.)?tile\.opentopomap\.org|tile\.openstreetmap\.org|geo4\.service24\.rlp\.de)$/,istKarte=u=>{try{const x=new URL(u);return x.protocol==='https:'&&HOST.test(x.hostname)}catch(e){return false}};let nr=0;
async function netz(u){const c=await caches.open(TILES),b=await c.match(u,{ignoreVary:true});if(b)return b;
 try{const x=await fetch(u,{mode:'no-cors'});if(x.ok||x.type==='opaque')c.put(u,x.clone()).then(async()=>{if(++nr%100===0){const k=await c.keys();for(let i=0;i<k.length-MAXT;i++)await c.delete(k[i])}}).catch(()=>{});return x}catch(e){return new Response('',{status:504})}}
async function kachel(U){const a=await(await caches.open(OFF)).match(U.origin+U.pathname,{ignoreVary:true});if(a)return a;const u=U.searchParams.get('u');return istKarte(u)?netz(u):new Response('',{status:404})}
async function seite(U){if(!U.searchParams.has('laden')){const a=await(await caches.open(INH)).match('app',{ignoreVary:true});if(a)return a}
 const c=await caches.open(V);try{const r=await fetch('./',{cache:'no-store'});if(r.ok){c.put('./',r.clone());return r}}catch(e){}return(await c.match('./'))||new Response('',{status:504})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const U=new URL(r.url);
 if(U.origin!==location.origin){if(istKarte(r.url))e.respondWith(netz(r.url));return}
 if(/\/kachel\//.test(U.pathname))return e.respondWith(kachel(U));if(/\.(bin|json)$/.test(U.pathname)&&!/manifest\.json$/.test(U.pathname))return;
 if(r.mode==='navigate')return e.respondWith(seite(U));e.respondWith(caches.open(V).then(c=>c.match(r.url)).then(a=>a||fetch(r)))});
