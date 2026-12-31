/* Mickey: guarda o app no aparelho e o mantém igual à última versão do GitHub.
   versao.json é gerado na publicação: {v: commit, arquivos: {nome: sha256}, extras: [nomes]}.
   Uma versão só vale depois de baixada inteira e conferida; index.html e os áudios trocam sempre juntos,
   porque as posições das falas ficam no index.html.
   Os extras (vozes do Deadpool e vídeos do cronômetro flutuante) só são baixados quando a página os pede.
   Eles também estão em "arquivos", para o sw.js antigo, que não conhece "extras", continuar guardando todos. */
const META='mickey-meta',FONTES='mickey-fontes',PRE='mickey-v-',EXTRA='mickey-extras';
const url=p=>new URL(p,self.registration.scope).href;
const le=async k=>{const r=await (await caches.open(META)).match(url(k));return r?r.json():null};
const grava=async(k,v)=>(await caches.open(META)).put(url(k),new Response(JSON.stringify(v)));
const apaga=async k=>(await caches.open(META)).delete(url(k));
const sha=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
/* o hash faz parte do endereço: um áudio nunca é usado com o index.html de outra versão */
const chaveX=(n,h)=>url(n)+'?h='+h,ehExtra=(m,n)=>!!m?.extras?.includes(n);

async function baixa(n,h,modo='no-store'){
  const q=await fetch(url(n)+(modo=='no-store'?'?v='+h.slice(0,16):''),{cache:modo});if(!q.ok)throw Error(n+' '+q.status);
  const b=await q.arrayBuffer();if(await sha(b)!=h)throw Error(n+' incompleto');
  return new Response(b,{headers:{'Content-Type':q.headers.get('Content-Type')||'application/octet-stream'}})}

let baixando=null; /* versão sendo baixada: promove() não pode limpar o que já chegou */
async function procura(){
  const r=await fetch(url('versao.json')+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error('versao '+r.status);
  const nova=await r.json(),atual=await le('atual'),pronta=await le('pronta');
  if(atual?.v==nova.v){if(pronta)await apaga('pronta');
    /* repõe o que tiver sumido do aparelho */
    const c=await caches.open(PRE+nova.v);for(const [n,h] of Object.entries(nova.arquivos))if(!ehExtra(nova,n)&&!await c.match(url(n)))await c.put(url(n),await baixa(n,h));
    return {estado:'em-dia',v:nova.v}}
  if(pronta?.v==nova.v)return {estado:'pronta',v:nova.v};
  baixando=nova;
  try{
    const c=await caches.open(PRE+nova.v),velho=atual&&await caches.open(PRE+atual.v),x=await caches.open(EXTRA),quer=await le('quer');
    const nomes=Object.entries(nova.arquivos),base=nomes.filter(([n])=>!ehExtra(nova,n)),extras=nomes.filter(([n])=>ehExtra(nova,n));
    /* um arquivo só entra no cache depois de conferido: o que já chegou não é baixado de novo se outro falhar */
    const pega=async(em,k,n,h)=>{if(await em.match(k))return;
      await em.put(k,atual?.arquivos[n]==h&&await velho.match(url(n))||await baixa(n,h))};
    const base1=await Promise.allSettled(base.map(([n,h])=>pega(c,url(n),n,h)));
    /* extras: o que o aparelho já tem é aproveitado; o que mudou só é baixado se estiver em uso */
    const extra1=await Promise.allSettled(extras.map(async([n,h])=>{if(await x.match(chaveX(n,h)))return;
      const guardado=atual&&await velho.match(url(n));if(guardado&&atual.arquivos[n]==h)return x.put(chaveX(n,h),guardado);
      const tinha=guardado||atual&&await x.match(chaveX(n,atual.arquivos[n]));if(tinha&&(!quer||quer.includes(n)))await pega(x,chaveX(n,h),n,h)}));
    const erro=base1.find(q=>q.status=='rejected');if(erro)throw erro.reason;
    /* voz que não chega segura a troca por 2 tentativas, não para sempre: a versão nova pode ser um conserto */
    if(extra1.some(q=>q.status=='rejected')){const f=await le('falhas'),t=f?.v==nova.v?f.t+1:1;await grava('falhas',{v:nova.v,t});if(t<3)throw Error('extras')}
    await grava('pronta',nova)}
  finally{baixando=null}
  if(!atual){await promove();return {estado:'em-dia',v:nova.v}}
  return {estado:'pronta',v:nova.v}}
let indo=null;const procurar=()=>indo??=procura().finally(()=>indo=null);

/* a versão pronta só entra quando a página abre, nunca no meio do uso */
async function promove(){const n=await le('pronta');if(!n)return;await grava('atual',n);await apaga('pronta');
  for(const k of await caches.keys())if(k.startsWith(PRE)&&k!=PRE+n.v&&k!=PRE+baixando?.v)await caches.delete(k);
  const x=await caches.open(EXTRA),vale=new Set([n,baixando].flatMap(m=>m?Object.entries(m.arquivos).map(([a,h])=>chaveX(a,h)):[]));
  for(const q of await x.keys())if(!vale.has(q.url))await x.delete(q)}

/* extra pedido pela página: vem do aparelho ou é baixado, conferido e guardado, um por um */
const pedidos={};
async function extra(n,a){const h=a.arquivos[n],k=chaveX(n,h),c=await caches.open(EXTRA),r=await c.match(k);if(r)return r;
  const p=pedidos[k]??=(async()=>{const x=await baixa(n,h,'default').catch(()=>baixa(n,h));await c.put(k,x)})().finally(()=>delete pedidos[k]);
  await p;return c.match(k)}

self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(procurar().catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(Array.isArray(e.data?.quer))return e.waitUntil(grava('quer',e.data.quer.map(String)));if(e.data!='procura')return;
  e.waitUntil(procurar().catch(()=>({estado:'erro'})).then(async r=>e.ports[0].postMessage({...r,atual:(await le('atual'))?.v})))});

/* tocar no aviso de fim do descanso traz o app de volta */
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{
  const j=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>c.url.startsWith(self.registration.scope));
  return j?j.focus():self.clients.openWindow(url('./'))})())});

async function responde(req){
  if(req.mode=='navigate')await promove();
  const u=new URL(req.url),a=await le('atual');
  if(a){const n=u.href.split(/[?#]/)[0],r=await (await caches.open(PRE+a.v)).match(n==url('./')?url('index.html'):n);if(r)return r;
    const x=n.slice(self.registration.scope.length);if(ehExtra(a,x))return extra(x,a)}
  return fetch(req)}
async function fonte(req){const c=await caches.open(FONTES),r=await c.match(req.url);if(r)return r;const n=await fetch(req);if(n.ok||n.type=='opaque')c.put(req.url,n.clone());return n}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET')return;
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host)||u.host=='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))e.respondWith(fonte(q));
  else if(u.href.startsWith(self.registration.scope)&&!u.pathname.endsWith('/versao.json')&&!u.pathname.endsWith('/sw.js')){
    const r=responde(q);e.respondWith(r.catch(()=>/\.(mp3|webm)$/.test(u.pathname)?Response.error():fetch(q)));
    /* procura a versão nova em toda abertura, sem esperar por ela nem depender da página: uma versão com defeito se conserta sozinha */
    if(q.mode=='navigate')e.waitUntil(r.catch(()=>{}).then(procurar).catch(()=>{}))}});
