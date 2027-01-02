/* ---------- música do treino (Spotify) ----------
   Com a conta ligada, o app lê só a música que está tocando, com a tela do treino aberta. Login sem servidor (PKCE): não existe chave secreta aqui.
   O plano pessoal do Spotify aceita o dono do app e mais 5 contas, liberadas uma a uma no painel. Os outros mandam a música pelo botão Compartilhar do Spotify ou pelo link.
   SPOTIFY vazio = sem a opção de ligar a conta. música = {i: id, n: nome, a: artistas, c: capa}
   mt.sp = {c: Client ID que deu o acesso (trocar o Client ID pede para ligar de novo), rt, at, ex: fim do at}; mt.spm = {início do treino: [músicas ouvidas]}. Nada disso vai para a nuvem. */
const SPOTIFY='d1fc6e88f1fa4d549305beeed269bcf2';
const SPI='<svg class="spi" viewBox="0 0 24 24" role="img" aria-label="Spotify"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>',spUrl=m=>'https://open.spotify.com/track/'+m.i,SPR=()=>new URL('./',location.href).href;
const capa=(m,k='cpa')=>m.c?`<img class="${k}" src="${esc(m.c)}" alt="" referrerpolicy="no-referrer">`:'',musTx=m=>`<span class="g"><b>${esc(m.n)}</b><small>${esc(m.a)||'Spotify'}</small></span>`;
/* linha da música num post: toca e abre no Spotify */
const musL=m=>m?`<a class="mus" href="${spUrl(m)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(m.n)}${m.a?', de '+esc(m.a):''}. Abrir no Spotify">${capa(m)}${musTx(m)}${SPI}</a>`:'';
/* músicas ouvidas, por treino; só as dos últimos 3 dias, que é até quando dá para postar */
const musLista=ini=>{const l=jget('mt.spm')?.[ini];return Array.isArray(l)?l.map(musOk).filter(Boolean):[]};
function musGuarda(ini,m){const o=jget('mt.spm')||{},l=musLista(ini).filter(x=>x.i!=m.i);l.push(m);o[ini]=l.slice(-30);for(const k in o)if(+k<Date.now()-4*864e5)delete o[k];jset('mt.spm',o)}
/* a do post: a escolhida, ou a última ouvida; null = a pessoa tirou */
const musDe=(p,s)=>p.mu===null?null:p.mu||musLista(s.ini).at(-1)||null;
const musPo=(p,s,at)=>{const m=musDe(p,s);return m?`<div class="pmu">${musL(m)}<button class="txt" data-a="musTroca" aria-label="Trocar a música" ${at}>Trocar</button></div>`:`<button class="pmn" data-a="musTroca" ${at}>${SPI}Adicionar música do Spotify</button>`};
/* link do Spotify, no meio de um texto ou sozinho */
const musLink=t=>String(t||'').match(/open\.spotify\.com\/(?:intl-[\w-]+\/)?track\/([A-Za-z0-9]{22})/)?.[1]||'';
async function musBusca(i){let d={};try{const q=await prazo(fetch('https://open.spotify.com/oembed?url='+encodeURIComponent('https://open.spotify.com/track/'+i)),8e3);if(q.ok)d=await q.json()}catch{}return musOk({i,n:d?.title,a:'',c:d?.thumbnail_url})}
/* treino que recebe a música: o que está aberto, o cardio ao vivo ou o último que ainda dá para postar */
const musAlvo=()=>ativa()||ui.cl||tgDaPara()[0];
/* o Android abre o app com ?text=… quando alguém compartilha do Spotify (share_target no manifest) */
function musChega(){const q=new URLSearchParams(location.search);if(!['title','text','url'].some(k=>q.has(k)))return;const t=['url','text','title'].map(k=>q.get(k)).join(' '),i=musLink(t),a=musAlvo();try{history.replaceState(history.state,'',location.pathname)}catch{}
  setTimeout(async()=>{if(!i&&fichaChega(q.get('text')||q.get('title')||''))return;if(!i)return toast('O app recebe uma música do Spotify ou o texto de uma ficha.');if(!a)return toast('Comece um treino para guardar a música nele.');const m=await musBusca(i);musGuarda(a.ini,m);if(ui.po&&tgItem(ui.po.s)?.ini==a.ini){ui.po.mu=m;saveUI()}render();toast('Música guardada no treino')})}
/* ---------- Spotify: conta ---------- */
const SP={m:null,tm:0,vez:null,tk:null,cor:{},nao:0,em:0,cal:0},spTem=()=>!!SPOTIFY&&!window.claude&&(s=>!!s?.rt&&s.c==SPOTIFY)(jget('mt.sp'));
const spB64=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),spFalha=(c,ms)=>Object.assign(Error('spotify '+c),{c,ms});
async function spLiga(){const v=spB64(crypto.getRandomValues(new Uint8Array(48))),st=spB64(crypto.getRandomValues(new Uint8Array(16))),h=spB64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))));
  jset('mt.spv',{v,st,em:Date.now()});saveUI();location.assign('https://accounts.spotify.com/authorize?'+new URLSearchParams({client_id:SPOTIFY,response_type:'code',redirect_uri:SPR(),state:st,scope:'user-read-currently-playing',code_challenge_method:'S256',code_challenge:h}))}
async function spToken(x){let q,d={};try{q=await prazo(fetch('https://accounts.spotify.com/api/token',{method:'POST',body:new URLSearchParams({client_id:SPOTIFY,...x})}))}catch{throw spFalha('rede')}
  try{d=await q.json()}catch{}if(!q.ok)throw spFalha(d.error=='invalid_grant'?'velho':'rede');if(!d.access_token||!(d.refresh_token||x.refresh_token))throw spFalha('rede');
  return{c:SPOTIFY,rt:d.refresh_token||x.refresh_token,at:d.access_token,ex:Date.now()+(+d.expires_in||3600)*1e3-6e4}}
/* volta do login: ?code=…&state=…; o state confere que o pedido saiu daqui */
function spVolta(){const q=new URLSearchParams(location.search),st=q.get('state'),p=jget('mt.spv');if(!st||!(q.has('code')||q.has('error')))return false;try{history.replaceState(history.state,'',location.pathname);localStorage.removeItem('mt.spv')}catch{}
  if(!SPOTIFY||p?.st!=st||!(Date.now()-p.em<36e5))return true;
  setTimeout(async()=>{if(q.has('error'))return toast('O Spotify não foi ligado.');try{jset('mt.sp',await spToken({grant_type:'authorization_code',code:q.get('code'),redirect_uri:SPR(),code_verifier:p.v}));SP.nao=0;const r=await spPede();SP.m=r.m;render();toast('Spotify ligado')}
    catch(e){if(e.c=='nao')SP.nao=1;else if(!spTem())return toast('O Spotify não respondeu. Tente ligar de novo.');render();toast(SP.nao?'Esta conta do Spotify ainda não foi liberada.':'Spotify ligado')}});return true}
function spEsquece(){clearTimeout(SP.tm);SP.m=null;SP.nao=0;for(const k of ['mt.sp','mt.spm','mt.spv'])try{localStorage.removeItem(k)}catch{}somPinta()}
/* um pedido de renovação por vez. Outra aba pode ter renovado antes: por isso lê de novo do aparelho */
const spAt=forca=>SP.tk??=(async()=>{const s=jget('mt.sp');if(!s?.rt)throw spFalha('velho');if(!forca&&s.at&&s.ex>Date.now())return s.at;
  try{const n=await spToken({grant_type:'refresh_token',refresh_token:s.rt});if(jget('mt.sp')?.rt!=s.rt)throw spFalha('rede');jset('mt.sp',n);return n.at}
  catch(e){const a=jget('mt.sp');if(e.c!='velho'||a?.rt!=s.rt)throw a?.rt&&a.rt!=s.rt?spFalha('rede'):e;localStorage.removeItem('mt.sp');throw e}})().finally(()=>SP.tk=null);
/* devolve {m: música ou null, ms: quando perguntar de novo} */
async function spPede(dnv){const at=await spAt(dnv);let q;try{q=await prazo(fetch('https://api.spotify.com/v1/me/player/currently-playing',{headers:{Authorization:'Bearer '+at}}))}catch{throw spFalha('rede')}
  if(q.status==401&&!dnv)return spPede(1);if(q.status==204)return{m:null,ms:45e3};let d={};try{d=await q.json()}catch{}
  if(q.status==403)throw spFalha('nao');if(q.status==429)throw spFalha('calma',d?.error?.reason=='QUOTA_EXCEEDED'||d?.reason=='QUOTA_EXCEEDED'?18e5:Math.max(60,+q.headers.get('Retry-After')||0)*1e3);if(!q.ok)throw spFalha('rede');
  const t=d?.item,im=t?.album?.images,m=d?.is_playing&&t?.type=='track'?musOk({i:t.id,n:t.name,a:t.artists?.map(a=>a.name).join(', '),c:Array.isArray(im)?(im.find(x=>x.width==300)||im[0])?.url:''}):null;
  return{m,ms:m?Math.max(5e3,Math.min(3e4,(t.duration_ms-d.progress_ms||3e4)+1500)):45e3}}
/* só pergunta com a tela do treino ou do cardio ao vivo na frente */
const spOnde=()=>fora()?0:ui.tab=='treino'&&ui.v=='sessao'&&S()&&!S().fim?S().ini:ui.tab=='cardio'&&ui.cl?ui.cl.ini:0;
function spOlha(){if(!spTem()||SP.nao||document.hidden||!spOnde()){clearTimeout(SP.tm);SP.tm=0;return somPinta()}somPinta();if(!SP.tm&&!SP.vez)spEm(Math.max(0,SP.em-Date.now()))}
function spEm(ms){clearTimeout(SP.tm);SP.em=Date.now()+ms;SP.tm=setTimeout(()=>{SP.tm=0;spVe()},ms)}
function spVe(){const ini=spOnde();if(SP.vez||!ini||document.hidden||!spTem())return;let ms=6e4;
  SP.vez=spPede().then(r=>{if(!spTem())return;SP.m=r.m;ms=r.ms;if(r.m&&musLista(ini).at(-1)?.i!=r.m.i)musGuarda(ini,r.m)}).catch(e=>{SP.m=null;if(e.ms){ms=e.ms;SP.cal=Date.now()+ms}if(e.c=='nao'){SP.nao=1;toast('Esta conta do Spotify ainda não foi liberada.')}else if(e.c=='velho')toast('O Spotify pediu para você entrar de novo.',spLiga,'Ligar')})
    .finally(()=>{SP.vez=null;SP.em=Date.now()+ms;spOlha()})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)SP.em=SP.cal;spOlha()});
/* sobe a tela se o painel de baixo tapa a série da vez; meio = só se ela já estava à vista */
function livra(meio){const v=document.querySelector('.set:not(.done):not(.mut)')||document.querySelector('#rrC .sug')||document.querySelector('#app .tec'),lim=(['rest','som'].map($).filter(x=>!x.hidden).map(x=>x.getBoundingClientRect().top)[0]??innerHeight-68)-12;if(v&&(!meio||v.getBoundingClientRect().top<lim)){const f=v.getBoundingClientRect().bottom-lim;if(f>0)scrollBy({top:f,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
/* ---------- Spotify: a linha e a luz ---------- */
let somAnt='';
function somPinta(){const m=spTem()&&spOnde()?SP.m:null,b=$('som'),k=m?m.i:'',abriu=m&&b.hidden;document.body.classList.toggle('toca',!!m);b.hidden=!m;if(abriu&&ui.v=='sessao'&&!$('rest').hidden&&!document.activeElement?.matches('input,textarea'))livra(1);if(k==somAnt)return;somAnt=k;if(!m)return;
  b.setAttribute('aria-label',`Tocando ${m.n}, de ${m.a}. Ver a música`);b.innerHTML=capa(m)+`<span class="g"><b>${esc(m.n)}</b> ${esc(m.a)}</span><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>${SPI}`;
  luzDe(m).then(c=>{if(somAnt==m.i)for(const e of [$('luz'),document.body]){e.style.setProperty('--luz',c[0]);e.style.setProperty('--luz2',c[1])}})}
/* cor mais viva da capa, escurecida até o texto por cima continuar legível. Sem capa ou sem permissão para ler, a cor do app */
async function luzDe(m){if(SP.cor[m.i])return SP.cor[m.i];let c='';try{if(!m.c)throw 0;const i=new Image();i.crossOrigin='anonymous';i.referrerPolicy='no-referrer';i.src=m.c;await i.decode();const k=document.createElement('canvas');k.width=k.height=24;const x=k.getContext('2d');x.drawImage(i,0,0,24,24);const d=x.getImageData(0,0,24,24).data;c=[luzCor(d),luzCor(d,1)]}catch{}return SP.cor[m.i]=c||['#0000','#0000']}
/* duas = a segunda cor da capa, a mais viva que seja bem diferente da primeira */
function luzCor(d,duas){const g={};for(let i=0;i<d.length;i+=4){const p=[d[i],d[i+1],d[i+2]],a=Math.max(...p),b=Math.min(...p),s=a?(a-b)/a:0,k=p.map(v=>v>>5).join(),o=g[k]??={w:0,p:[0,0,0],n:0};o.w+=.05+s*a/255;o.n++;p.forEach((v,j)=>o.p[j]+=v)}
  const l0=Object.values(g).sort((a,b)=>b.w-a.w),md=o=>o.p.map(v=>v/o.n),a0=md(l0[0]);let p=md(duas&&l0.find(o=>o.n>11&&md(o).reduce((t,v,j)=>t+Math.abs(v-a0[j]),0)>120)||l0[0]);if(duas)p=p.map((v,j)=>(v+a0[j])/2);const lum=q=>q.reduce((t,v,j)=>t+(v/255)**2.2*[.2126,.7152,.0722][j],0),l=lum(p);if(l>.045)p=p.map(v=>v*(.045/l)**(1/2.2));return`rgb(${p.map(Math.round).join(' ')})`}
/* ---------- Spotify: configurações e ações ---------- */
/* três estados: ligado, não ligado e conta não liberada. Só o convite para ligar usa a cor cheia */
const spCfg=()=>{if(window.claude)return'';const t=spTem(),n=t&&SP.nao,dica='no Spotify, toque em Compartilhar e escolha o Mickey. A música fica guardada no treino, para ir junto com a foto.';return `<section class="yc ysp" id="spot" tabindex="-1"><div class="ysh">${SPI}<div class="g"><h2>Música do treino</h2>${SPOTIFY?`<p class="yst ${n?'nao':t?'sim':''}">${n?'Conta não liberada':t?'Spotify ligado':'Spotify não ligado'}</p>`:''}</div>${t&&!n?'<button class="yb" data-a="spSai" aria-label="Desligar o Spotify">Desligar</button>':''}</div>
  ${SPOTIFY?`<p class="mut" role="status">${n?'O Spotify só aceita 5 contas convidadas no Mickey. Peça a quem administra o app.':t?'A música que estiver tocando aparece no treino, e você pode colocar no post da foto.':'Veja no treino a música que está tocando. O app não controla a sua música nem vê as suas playlists.'}</p>${n?'<div class="ybs"><button data-a="spDnv">Tentar de novo</button><button class="txt" data-a="spSai">Desligar o Spotify</button></div>':t?'':'<button class="pri yli" data-a="spEntra">Ligar o Spotify</button>'}
  <details><summary>Sem ligar a conta também dá${ico('baixo')}</summary><p class="mut">${maiu(dica)}</p></details>`:`<p class="mut">${maiu(dica)}</p>`}</section>`};
Object.assign(A,{
spEntra(){spLiga().catch(()=>toast('Não consegui abrir o Spotify. Tente de novo.'))},spDnv(){SP.nao=0;SP.em=0;spPede().then(()=>toast('Conta liberada')).catch(e=>{if(e.c=='nao')SP.nao=1;toast(SP.nao?'Ainda não foi liberada.':'O Spotify não respondeu. Tente de novo.')}).finally(()=>render())},
spSai(){pergunta('Desligar o Spotify?','O acesso e as músicas guardadas somem deste aparelho. O que já foi postado continua no grupo.',[['Desligar',()=>{spEsquece();render();toast('Spotify desligado')}],['Cancelar']])},
som(){const m=SP.m;if(!m)return;$('dlg').innerHTML=`<div class="stack dlx sfo">${capa(m,'capa')}<div class="row"><div><h2>${esc(m.n)}</h2><p class="mut">${esc(m.a)}</p></div>${SPI}</div><a class="big pri" href="${spUrl(m)}" target="_blank" rel="noopener noreferrer">Abrir no Spotify</a><button class="txt" data-o="x">Fechar</button></div>`;abreDlg(()=>{})},
musTroca(){const p=ui.po,s=p&&tgItem(p.s);if(!s)return;const l=musLista(s.ini).reverse(),a=musDe(p,s),poe=m=>{if(ui.po!=p)return;p.mu=m;saveUI();render()};
  tgDlg(`<div class="mtr ${l.length?'':'so'}"><h2>Música do treino${SPI}</h2>${l.length?`<p class="mut">Tocaram no seu treino</p><div class="exl">${l.map(m=>`<button data-o="${m.i}" class="mus ${a?.i==m.i?'aqui':''}" ${a?.i==m.i?'aria-current="true"':''}>${capa(m)}${musTx(m)}${a?.i==m.i?ico('ok'):''}</button>`).join('')}</div>`:''}<label for="mlk">${l.length?'Ou cole o link de outra música':'Link da música no Spotify'}</label><div class="mli"><input id="mlk" autocomplete="off" spellcheck="false" maxlength="400" placeholder="Compartilhar, Copiar link" aria-describedby="ger"><button class="pri" data-g="ok" data-w="Vendo…">Usar</button></div><p class="erro" id="ger" role="alert"></p><div class="two">${a?'<button class="txt" data-g="tira">Postar sem música</button>':''}<button class="txt" data-o="x">Cancelar</button></div></div>`,
  {ok:async()=>{const i=musLink($('mlk').value);if(!i)throw tgFalha('Cole o link de uma música do Spotify.','mlk');const m=await musBusca(i);musGuarda(s.ini,m);fechaDlg();poe(m)},tira:()=>{fechaDlg();poe(null)}});
  $('dlg').querySelectorAll('.exl [data-o]').forEach(b=>b.addEventListener('click',()=>poe(l.find(m=>m.i==b.dataset.o))))}});
