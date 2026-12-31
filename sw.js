/* Mickey: guarda o app no aparelho e o mantém igual à última versão do GitHub.
   versao.json é gerado na publicação: {v: commit, arquivos: {nome: sha256}}.
   Uma versão só vale depois de baixada inteira e conferida; index.html e os áudios trocam sempre juntos,
   porque as posições das falas ficam no index.html. */
const META='mickey-meta',FONTES='mickey-fontes',PRE='mickey-v-';
const url=p=>new URL(p,self.registration.scope).href;
const le=async k=>{const r=await (await caches.open(META)).match(url(k));return r?r.json():null};
const grava=async(k,v)=>(await caches.open(META)).put(url(k),new Response(JSON.stringify(v)));
const apaga=async k=>(await caches.open(META)).delete(url(k));
const sha=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');

async function procura(){
  const r=await fetch(url('versao.json')+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error('versao '+r.status);
  const nova=await r.json(),atual=await le('atual'),pronta=await le('pronta');
  if(atual?.v==nova.v){if(pronta)await apaga('pronta');return {estado:'em-dia',v:nova.v}}
  if(pronta?.v==nova.v)return {estado:'pronta',v:nova.v};
  const c=await caches.open(PRE+nova.v),velho=atual&&await caches.open(PRE+atual.v);
  await Promise.all(Object.entries(nova.arquivos).map(async([n,h])=>{
    let x=atual?.arquivos[n]==h&&await velho.match(url(n)); /* o que não mudou não é baixado de novo */
    if(!x){const q=await fetch(url(n)+'?v='+h.slice(0,16),{cache:'no-store'});if(!q.ok)throw Error(n+' '+q.status);
      const b=await q.arrayBuffer();if(await sha(b)!=h)throw Error(n+' incompleto');
      x=new Response(b,{headers:{'Content-Type':q.headers.get('Content-Type')||'application/octet-stream'}})}
    await c.put(url(n),x)}));
  await grava('pronta',nova);
  if(!atual){await promove();return {estado:'em-dia',v:nova.v}}
  return {estado:'pronta',v:nova.v}}
let indo=null;const procurar=()=>indo??=procura().finally(()=>indo=null);

/* a versão pronta só entra quando a página abre, nunca no meio do uso */
async function promove(){const n=await le('pronta');if(!n)return;await grava('atual',n);await apaga('pronta');
  for(const k of await caches.keys())if(k.startsWith(PRE)&&k!=PRE+n.v)await caches.delete(k)}

self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(procurar().catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data!='procura')return;
  e.waitUntil(procurar().catch(()=>({estado:'erro'})).then(async r=>e.ports[0].postMessage({...r,atual:(await le('atual'))?.v})))});

/* tocar no aviso de fim do descanso traz o app de volta */
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{
  const j=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>c.url.startsWith(self.registration.scope));
  return j?j.focus():self.clients.openWindow(url('./'))})())});

async function responde(req){
  if(req.mode=='navigate')await promove();
  const u=new URL(req.url),a=await le('atual');
  if(a){const n=u.href.split(/[?#]/)[0],r=await (await caches.open(PRE+a.v)).match(n==url('./')?url('index.html'):n);if(r)return r}
  return fetch(req)}
async function fonte(req){const c=await caches.open(FONTES),r=await c.match(req.url);if(r)return r;const n=await fetch(req);if(n.ok||n.type=='opaque')c.put(req.url,n.clone());return n}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET')return;
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host)||u.host=='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))e.respondWith(fonte(q));
  else if(u.href.startsWith(self.registration.scope)&&!u.pathname.endsWith('/versao.json')&&!u.pathname.endsWith('/sw.js'))e.respondWith(responde(q).catch(()=>fetch(q)))});
