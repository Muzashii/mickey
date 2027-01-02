/* ---------- grupos de amigos: dados (GR). As telas ficam em outro bloco e só usam as funções daqui ----------
   Servidor: convites/{código} e grupos/{gid} com membros, rotinas, posts e fotos; os campos estão em firestore.rules.
   GR.g[gid] = {id, n, dono, cod, m: {uid: {n, f, l, r, q, e}}, p: posts vivos de quem está no grupo, novo, em, erro}
   post = {id, k: 't'|'m', u, s: quando chegou (ms), tx, r: {uid: emoji}} e, no treino, {dia, ti, g: 1 se da galeria,
     j: {m: música {i, n, a, c}, i: id do treino, tipo: '' ou tipo do cardio, min, ser, km, kg, rec: [{n, kg}], ex: [{n, s, r, kg}]}}; sem "Mostrar minhas cargas", não há kg
   ficha da rotina = {nome, cor, dias, ex: [{n, s, r, d, kg, kg2}]}
   Tudo o que vem de outra pessoa passa por grPost, grGente ou grFichas. O texto continua texto: a tela usa esc(). */
const GR={volta:1,st:'',erro:'',g:{},ab:'',tm:0,fila:[],vista:new Set(),pronto:null,envio:null,url:new Map(),pt:0,rt:{}};
const GRX={gente:30,meus:5,msg:500,nome:40,foto:184,volta:371,msgs:400,fotos:150},ALFA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
/* só neste aparelho: l = até onde li cada grupo, rk = última rotina publicada, em = hora da última publicação, at = último grupo aberto */
const GL=(o=>({l:{},rk:{},em:{},at:'',...(o&&typeof o=='object'&&!Array.isArray(o)?o:{})}))(jget('mt.gr')),salvaGL=()=>jset('mt.gr',GL);
const grFalha=(txt,code='')=>Object.assign(Error(txt),{txt,code}),GRSEM='Sem internet agora. Tente de novo quando a conexão voltar.',GRDESL='Os grupos ainda não foram ligados no servidor.';
const grRec=e=>e?.code=='permission-denied',grErr=(e,nega)=>e?.txt?e:(console.warn('grupos',e),grRec(e))?grFalha(nega||'O servidor não aceitou. Tente de novo.','nega')
  :grFalha(e?.code=='resource-exhausted'?'Os grupos chegaram ao limite de uso de hoje. Tente amanhã.':GRSEM,'rede');
const grPt=()=>{if(typeof grPinta=='function')try{grPinta()}catch(e){console.error(e)}};
const grEu=()=>N.user?.uid||N.e.uid||'',grItem=g=>{const i=items['gr_'+g];return i&&!i.x?i:null},grMeus=()=>N.on?all('g').filter(i=>/^\w{20}$/.test(i.g)):[];
const sorteia=(n,a)=>{const m=256-256%a.length;let r='';while(r.length<n)for(const b of crypto.getRandomValues(new Uint8Array(n*2)))if(b<m&&r.length<n)r+=a[b%a.length];return r};
const idGr=()=>sorteia(20,ALFA+'abcdefghjkmnpqrstuvwxyz'),prazo=(p,ms=2e4)=>{let t;return Promise.race([p,new Promise((_,n)=>t=setTimeout(()=>n(Error('prazo')),ms))]).finally(()=>clearTimeout(t))};
const mil0=v=>v?.toMillis?.()||0,diaT=d=>{const p=d.split('-');return new Date(+p[0],p[1]-1,+p[2]).getTime()},diaOk=d=>typeof d=='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&iso(diaT(d))==d;
async function grFB(){if(!N.on)throw grFalha('Os grupos só funcionam no app com conta.');let F;try{F=await carregaFB()}catch{throw grFalha(GRSEM,'rede')}
  for(let i=0;!N.user&&i<25;i++)await new Promise(k=>setTimeout(k,300));if(!N.user)throw navigator.onLine?grFalha('Espere o app conectar à sua conta e tente de novo.'):grFalha(GRSEM,'rede');return F}
const gD=(F,g,...c)=>F.doc(F.db,'grupos',g,...c),gC=(F,g,c)=>F.collection(F.db,'grupos',g,c),gConv=(F,c)=>F.doc(F.db,'convites',c);
/* ---------- grupos: conferência do que vem dos outros ---------- */
const semCtl=(v,n)=>typeof v=='string'?v.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,n):'',tx1=(v,n)=>semCtl(v,n).replace(/[<>"\n]/g,'').trim();
const nuG=(v,m)=>typeof v=='number'&&v>=0&&v<=m?Math.round(v*100)/100:0,lisG=(v,n,f)=>Array.isArray(v)?v.slice(0,n).filter(x=>x&&typeof x=='object').map(f):[];
const comKg=(o,x)=>{for(const k of ['kg','kg2'])if(nuG(x[k],2e3))o[k]=nuG(x[k],2e3);return o},repG=v=>/^[\p{L}\d\s.,+/()-]{0,24}$/u.test(String(v??''))?String(v??''):'';
const emojiOk=v=>typeof v=='string'&&v.length<=8&&/^\p{Extended_Pictographic}[\p{Extended_Pictographic}\p{Emoji_Modifier}\ufe0f\u200d]*$/u.test(v);
const grJ=t=>{try{return typeof t=='string'?JSON.parse(t):null}catch{return null}};
function grResumo(t){const o=grJ(t),v=o&&typeof o=='object'&&!Array.isArray(o)?o:{};
  const r={i:typeof v.i=='string'&&IDOK.test(v.i)?v.i:'',tipo:tx1(v.tipo,40),min:nuG(v.min,1440),ser:nuG(v.ser,500),km:nuG(v.km,1e3)};if(nuG(v.kg,1e6))r.kg=nuG(v.kg,1e6);const m=musOk(v.m);if(m)r.m=m;
  r.rec=lisG(v.rec,20,x=>comKg({n:tx1(x.n,120)},x));r.ex=lisG(v.ex,40,x=>comKg({n:tx1(x.n,120),s:nuG(x.s,99),r:repG(x.r)},x));return r}
/* devolve null no que não serve e {x: 1} no que foi apagado; m = última mudança no servidor */
function grPost(id,d){if(!IDOK.test(id)||!d||typeof d.u!='string'||!IDOK.test(d.u)||!['t','m'].includes(d.k))return null;
  const p={id,k:d.k,u:d.u,s:mil0(d.e)||mil0(d.s),m:mil0(d.s)};if(d.x)return{...p,x:1};
  p.tx=semCtl(d.tx,GRX.msg).trim();p.r={};if(d.r&&typeof d.r=='object')for(const [u,e] of Object.entries(d.r).slice(0,60))if(IDOK.test(u)&&emojiOk(e))p.r[u]=e;
  if(d.k=='m')return p.tx?p:null;if(!diaOk(d.dia)||!id.startsWith(d.u+'_'+d.dia))return null;
  return Object.assign(p,{dia:d.dia,ti:tx1(d.ti,80)||'Treino',g:d.g?1:0,j:grResumo(d.j)})}
const FOTOG=/^data:image\/jpeg;base64,[\w+/=]+$/,grGente=d=>({n:nomeRk(d.n),f:typeof d.f=='string'&&d.f.length<=12288&&FOTOG.test(d.f)?d.f:'',l:Math.min(999,Math.max(1,nuG(d.l,999)|0)),
  r:RANKS.some(q=>q[0]==d.r)?d.r:'E',q:nuG(d.q,1e5)|0,e:mil0(d.e)});
const grFichas=t=>lisG(grJ(t),30,f=>({nome:tx1(f.nome,80)||'Treino',cor:/^#[\da-f]{6}$/i.test(f.cor)?f.cor:CORES[0],dias:Array.isArray(f.dias)?[...new Set(f.dias)].filter(x=>Number.isInteger(x)&&x>=0&&x<7):[],
  ex:lisG(f.ex,60,x=>comKg({n:tx1(x.n,120),s:nuG(x.s,99),r:repG(x.r),d:nuG(x.d,3600)},x))}));
/* ---------- grupos: memória do aparelho, chaves gr:{gid}, grf:{gid}/{pid}, gri (ordem das fotos) e grq (fila) no banco mt ---------- */
const grIdb=async(m,f)=>{const db=await(GR.db??=new Promise((ok,no)=>{const r=indexedDB.open('mt',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onerror=()=>no(r.error);r.onsuccess=()=>ok(r.result)}).catch(e=>{GR.db=null;throw e}));
  return new Promise((ok,no)=>{const q=f(db.transaction('f',m).objectStore('f'));q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})};
const grLe=k=>grIdb('readonly',s=>s.get(k)).catch(()=>null),grPoe=(k,v)=>grIdb('readwrite',s=>s.put(v,k)).catch(()=>{}),grTira=k=>grIdb('readwrite',s=>s.delete(k)).catch(()=>{});
const grNovoG=(id,n)=>({id,n,dono:'',cod:'',m:{},p:[],novo:0,em:0,erro:'',tp:{},pt:0,mt:0,gs:0,gem:0,mem:0});
const grGrava=g=>{clearTimeout(g.gv);g.gv=setTimeout(()=>{if(GR.g[g.id]==g){const {gv,vez,erro,p,...o}=g;grPoe('gr:'+g.id,{v:1,u:grEu(),g:clone(o)})}},400)};
/* põe em GR.g os grupos da pessoa e tira os que ela deixou em outro aparelho */
function grArruma(){const l=grMeus();for(const i of l)GR.g[i.g]??=grNovoG(i.g,i.n);for(const g in GR.g)if(!l.some(i=>i.g==g))grSolta(g)}
function grCarrega(){return GR.pronto??=(async()=>{const eu=grEu();for(const i of grMeus()){const c=await grLe('gr:'+i.g);if(c?.v==1&&c.u==eu&&c.g?.id==i.g&&!GR.g[i.g])GR.g[i.g]=grMonta({...grNovoG(i.g,i.n),...c.g,em:0,gem:0})}
  const q=await grLe('grq');if(Array.isArray(q))GR.fila=[...q.filter(x=>x?.u==eu&&grItem(x.g)),...GR.fila];grArruma();grPt()})()}
/* a lista da tela: sem os posts de quem não está mais no grupo; mensagens antigas saem da memória, treinos ficam um ano */
function grMonta(g){const l=Object.values(g.tp).sort((a,b)=>a.s-b.s),v=iso(Date.now()-GRX.volta*864e5),sobra=l.filter(p=>p.k=='m').length-GRX.msgs;let i=0;
  for(const p of l)if(p.k=='m'?i++<sobra:p.x?p.s<Date.now()-7*864e5:p.dia<v)delete g.tp[p.id];
  g.p=l.filter(p=>g.tp[p.id]&&!p.x&&g.m[p.u]);const eu=grEu(),ult=Math.max(0,...g.p.map(p=>p.s));
  if(GL.l[g.id]==null&&g.pt||GR.ab==g.id&&!document.hidden&&ult>(GL.l[g.id]||0)){GL.l[g.id]=ult;salvaGL()}
  g.novo=GL.l[g.id]==null?0:g.p.filter(p=>p.u!=eu&&p.s>GL.l[g.id]).length;return g}
function grSolta(g){delete GR.g[g];if(GR.ab==g)grFecha();for(const k of ['l','rk','em'])delete GL[k][g];if(GL.at==g)GL.at='';salvaGL();
  GR.fila=GR.fila.filter(q=>q.g!=g);grFila();for(const [k,u] of GR.url)if(k.startsWith(g+'/')){URL.revokeObjectURL(u);GR.url.delete(k)}
  grTira('gr:'+g);grIdb('readwrite',s=>s.delete(IDBKeyRange.bound('grf:'+g,'grf:'+g+'\uffff'))).catch(()=>{})}
const grFila=()=>GR.fila.length?grPoe('grq',GR.fila):grTira('grq');
/* sair ou trocar de conta: nada dos outros fica no aparelho. Sem "tudo", ficam só os posts da própria pessoa que ainda não foram enviados */
function grLimpa(tudo){grFecha();clearTimeout(GR.pt);clearTimeout(GR.rtm);for(const u of GR.url.values())URL.revokeObjectURL(u);
  for(const g of Object.values(GR.g))clearTimeout(g.gv);Object.assign(GR,{g:{},url:new Map(),rt:{},st:'',erro:'',pronto:null});Object.assign(GL,{l:{},rk:{},em:{},at:''});
  try{localStorage.removeItem('mt.gr')}catch{}const q=tudo?[]:GR.fila;GR.fila=[];
  grIdb('readwrite',s=>s.delete(IDBKeyRange.bound('gr','gr\uffff'))).then(()=>q.length&&grPoe('grq',q)).catch(()=>{})}
/* a conta foi apagada e os treinos ficaram: os grupos saem junto com ela */
function grEsquece(){for(const id in items)if(items[id].k=='g')delete items[id];jset('mt.items',items);grLimpa(1)}
/* ---------- grupos: o que os outros veem de mim ---------- */
async function grMini(){const f=foto();if(!f)return'';if(GR.mini?.[0]==f)return GR.mini[1];let r='';
  try{const i=new Image();i.src=f;await i.decode();for(const [t,q] of [[112,.75],[96,.6],[72,.5]]){const c=document.createElement('canvas');c.width=c.height=t;c.getContext('2d').drawImage(i,0,0,t,t);r=c.toDataURL('image/jpeg',q);if(r.length<=12288)break}}catch{}
  if(r.length>12288||!FOTOG.test(r))r='';GR.mini=[f,r];return r}
const grFicha=async it=>{const J=jogo();return{n:nomeRk(it.ap),f:it.pf?await grMini():'',l:Math.min(999,J.L),r:rank(J.L),q:Math.min(99999,J.n)}};
/* carga = a maior da última vez, só para quem deixou mostrar */
function grMinhaRotina(pc){const l=treinos().slice(0,30).map(t=>({nome:t.nome,cor:t.cor,dias:t.dias||[],ex:t.ex.slice(0,60).map(e=>{const x={n:e.n,s:+e.s||0,r:String(e.r??''),d:+e.d||0},h=pc&&base(e.n,e.r)[0];
    if(h){const m=k=>Math.max(0,...h.sets.map(s=>+s[k]||0));if(m('kg'))x.kg=m('kg');if(par(e.n)&&m('kg2'))x.kg2=m('kg2')}return x})}));
  while(JSON.stringify(l).length>59e3)l.pop();return JSON.stringify(l)}
/* só grava quando algo mudou, e no máximo a cada 10 min por grupo; durante um treino ou uma edição espera terminar */
async function grPublica(F,gid,ja){const it=grItem(gid),g=GR.g[gid],eu=N.user?.uid;if(!it||!eu||!g?.m[eu])return;const f=await grFicha(it),a=g.m[eu],b=F.writeBatch(F.db);
  const mf=['n','f','l','r','q'].some(k=>a[k]!==f[k]),j=grMinhaRotina(it.pc),mr=GL.rk[gid]!=soma(j);if(!mf&&!mr)return;
  const falta=6e5-(Date.now()-(GL.em[gid]||0)),ocup=['sessao','edit','cola'].includes(ui.v);
  if(!ja&&GL.rk[gid]&&(falta>0||ocup)){clearTimeout(GR.pt);GR.pt=setTimeout(()=>grSinc(F),Math.max(falta,6e4));return}
  if(mf)b.update(gD(F,gid,'membros',eu),{...f,s:F.serverTimestamp()});if(mr)b.set(gD(F,gid,'rotinas',eu),{j,s:F.serverTimestamp()});
  GL.em[gid]=Date.now();salvaGL();await prazo(b.commit());Object.assign(a,f);GL.rk[gid]=soma(j);salvaGL();delete GR.rt[gid+'/'+eu];grGrava(g)}
const soma=t=>{let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)+t.length};
/* ---------- grupos: buscar só o que mudou ---------- */
/* forca: 1 = tudo de novo agora; 'p' = só os posts, e o grupo se já passou 1 min */
async function grBusca(gid,forca){await grCarrega();grArruma();const g=GR.g[gid];if(!g)throw grFalha('Você não está neste grupo.');while(g.vez){await g.vez.catch(()=>{});if(forca!=1)return}
  if(GR.g[gid]!=g||!forca&&Date.now()-g.em<6e4)return;if(!navigator.onLine){g.erro=GRSEM;if(forca)throw grFalha(GRSEM,'rede');return}
  return g.vez=(async()=>{const F=await grFB(),eu=N.user.uid,vivo=()=>GR.g[gid]==g&&N.user?.uid==eu,ag=Date.now();let mud=!!g.erro;
    for(let v=0;;v++){if(v||forca==1||ag-g.gem>55e3){const d=(await prazo(F.getDoc(gD(F,gid)))).data();if(!vivo())return;if(!d)throw{code:'permission-denied'};const gs=mil0(d.s);g.gem=ag;
      if(gs!=g.gs||!g.mem){const q=await prazo(F.getDocs(F.query(gC(F,gid,'membros'),F.limit(50))));if(!vivo())return;await grPessoas(F,g,q.docs,!g.mem);
        Object.assign(g,{n:tx1(d.n,GRX.nome)||'Grupo',dono:String(d.d),cod:/^[A-Z2-9]{8}$/.test(d.c)?d.c:'',gs,mem:ag});mud=true;const i=grItem(gid);if(i&&i.n!=g.n)put({...i,n:g.n})}
      else if(ag-g.mem>6e5){const q=await prazo(F.getDocs(F.query(gC(F,gid,'membros'),F.where('s','>',F.Timestamp.fromMillis(g.mt)),F.orderBy('s'),F.limit(50))));g.mem=ag;
        for(const x of q.docs)if(g.m[x.id]){const v=x.data();g.mt=Math.max(g.mt,mil0(v.s)+1);g.m[x.id]=grGente(v);mud=true}}}
    const np=await grPosts(F,g);if(np)mud=true;if(!vivo())return;
    /* post de quem acabou de entrar: a lista de pessoas está velha, busca de novo já */
    if(v||!np||Object.values(g.tp).every(p=>g.m[p.u]))break}
    g.em=Date.now();g.erro='';if(GR.st=='desligado')GR.st='';if(mud){grMonta(g);grGrava(g);grPt()}
  })().catch(async e=>{if(grRec(e)&&await grFora(gid))return;g.em=Date.now();g.erro=GR.st=='desligado'?GRDESL:grErr(e).txt;grPt();if(forca)throw grFalha(g.erro)}).finally(()=>{g.vez=null})}
/* a lista completa só é lida de novo quando alguém entra, sai ou o nome muda. Quem volta traz de novo os posts antigos */
async function grPessoas(F,g,docs,pri){const m={};let mt=0;for(const x of docs)if(IDOK.test(x.id)){const v=x.data();m[x.id]=grGente(v);mt=Math.max(mt,mil0(v.s)+1)}
  const chegou=pri?[]:Object.keys(m).filter(u=>!g.m[u]);g.m=m;g.mt=mt;for(const p of Object.values(g.tp))if(!m[p.u])delete g.tp[p.id];
  for(const u of chegou)await grPag(F,g,[F.where('u','==',u)],5)}
async function grPag(F,g,cond,max){let ult=null,n=0,mud=0,t=0;for(let i=0;i<max;i++){const q=await prazo(F.getDocs(F.query(gC(F,g.id,'posts'),...cond,...(ult?[F.startAfter(ult)]:[]),F.limit(100))));
    for(const d of q.docs){const p=grPost(d.id,d.data());t=Math.max(t,mil0(d.data().s));if(p&&g.tp[p.id]?.m!==p.m){g.tp[p.id]=p;mud++;if(p.x)grSemFoto(g.id,p.id)}}
    n+=q.docs.length;if(q.docs.length<100)break;ult=q.docs.at(-1)}return{n,mud,t}}
async function grPosts(F,g){const ag=Date.now();
  if(g.pt&&ag-g.pt<60*864e5){const r=await grPag(F,g,[F.where('s','>',F.Timestamp.fromMillis(g.pt-3e3)),F.orderBy('s')],50);g.pt=Math.max(g.pt,r.t);return r.mud}
  /* primeira vez: os 100 posts mais novos e, para o placar, os treinos do último ano (mensagem não tem o campo dia) */
  g.tp={};const r=await grPag(F,g,[F.orderBy('s','desc')],1);if(r.n==100)await grPag(F,g,[F.where('dia','>=',iso(ag-GRX.volta*864e5)),F.orderBy('dia')],80);g.pt=r.t||1;return 1}
/* o servidor negou: ou a pessoa saiu do grupo, ou as regras novas ainda não estão lá. Devolve true se saiu */
async function grFora(gid){const it=grItem(gid),F=await grFB();if(!it)return true;let d;try{d=await prazo(F.getDoc(gD(F,gid,'membros',N.user.uid)))}catch(e){if(grRec(e)){GR.st='desligado';GR.erro=GRDESL}return false}
  if(d.exists())return false;put({...it,x:1});grSolta(gid);GR.erro=`Você não está mais no grupo ${it.n}.`;toast(GR.erro);grPt();return true}
/* depois de cada sincronização: envia o que ficou preso, busca novidades e publica o que mudou em mim */
function grSinc(F){return GR.sinc??=grSinc1(F).finally(()=>GR.sinc=null)}
async function grSinc1(F){if(!N.user||!grMeus().length&&!Object.values(items).some(i=>i.k=='g'&&i.lim)&&!GR.fila.length&&!Object.keys(GR.g).length)return;await grCarrega();grArruma();await grEnvia().catch(()=>{});
  const volta=GR.volta;GR.volta=0;for(const i of grMeus())try{if(volta||!GR.g[i.g].pt)await grBusca(i.g);if(grItem(i.g)&&!GR.g[i.g]?.erro){await grPublica(F,i.g);await grVelhas(F,grItem(i.g))}}catch{}
  for(const i of Object.values(items))if(i.k=='g'&&i.lim&&N.user)try{await grLimpaMeus(F,i.g,N.user.uid);const {lim,...o}=items[i.id];put(o)}catch{}}
function grAbre(gid){GR.ab=gid;GL.at=gid;salvaGL();clearInterval(GR.tm);const g=GR.g[gid];if(g)grMonta(g);grBusca(gid,'p').catch(()=>{});
  GR.tm=setInterval(()=>{if(!document.hidden&&navigator.onLine&&N.user)grBusca(gid,'p').catch(()=>{})},15e3)}
function grFecha(){clearInterval(GR.tm);GR.tm=0;GR.ab=''}
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;GR.volta=1;if(GR.ab&&N.user)grBusca(GR.ab,'p').catch(()=>{})});
addEventListener('online',()=>{GR.volta=1;if(N.user)grEnvia().catch(()=>{})});
const grLista=()=>{grArruma();return grMeus().map(i=>GR.g[i.g]).map(g=>({id:g.id,n:g.n,novo:g.novo,q:Object.keys(g.m).length,dono:!!g.dono&&g.dono==grEu(),erro:g.erro})).sort((a,b)=>a.n.localeCompare(b.n))};
const grAtual=()=>GR.g[GR.ab]||GR.g[GL.at]||Object.values(GR.g)[0]||null,grNovos=()=>grMeus().reduce((a,i)=>a+(GR.g[i.g]?.novo||0),0);
/* ---------- grupos: criar, entrar, sair e cuidar ---------- */
const limpaCod=c=>{const t=String(c??'');return (t.match(/[?&]g=([\w-]+)/)?.[1]||t).toUpperCase().replace(/[^A-Z0-9]/g,'')},codOk=c=>/^[A-HJ-NP-Z2-9]{8}$/.test(c);
const grLink=gid=>GR.g[gid]?.cod?'https://muzashii.github.io/mickey/?g='+GR.g[gid].cod:'';
function grNomeOk(n){n=tx1(n,200).replace(/\s+/g,' ');if(!n)throw grFalha('Digite o nome do grupo.');if(n.length>GRX.nome)throw grFalha(`O nome pode ter até ${GRX.nome} letras.`);return n}
function grOps(o={}){const ap=limpaAp(o.ap);if(!apelidoOk(o.ap))throw grFalha(/\p{L}/u.test(ap)?'Escolha outro apelido. Esse não pode aparecer no grupo.':'Digite um apelido com pelo menos uma letra.');return{ap,pc:o.pc!==false&&o.pc!==0,pf:o.pf!==false&&o.pf!==0}}
const grVaga=()=>{if(grMeus().length>=GRX.meus)throw grFalha(`Você já está em ${GRX.meus} grupos, o máximo. Saia de um deles antes.`)};
/* guarda o grupo nos dados da pessoa: assim ele aparece nos outros aparelhos dela. lf = até que dia as fotos antigas já foram apagadas */
async function grGuarda(F,gid,n,o){const a=items['gr_'+gid];await grCarrega();put({id:'gr_'+gid,k:'g',g:gid,n,...o,lf:a?.lf||iso(Date.now()-GRX.foto*864e5),u:a?.u||0});grArruma();
  await grBusca(gid,1).catch(()=>{});await grPublica(F,gid,1).catch(()=>{});grPt()}
async function grCria(nome,o){const n=grNomeOk(nome);o=grOps(o);grVaga();const F=await grFB(),eu=N.user.uid,gid=idGr(),c=sorteia(8,ALFA),s=F.serverTimestamp(),b=F.writeBatch(F.db);
  b.set(gD(F,gid),{n,d:eu,c,q:1,z:eu,s});b.set(gConv(F,c),{g:gid,n,d:eu,s});b.set(gD(F,gid,'membros',eu),{...await grFicha(o),e:s,c,s});
  try{await prazo(b.commit())}catch(e){throw grErr(e,GRDESL)}await grGuarda(F,gid,n,o);return gid}
/* diz de que grupo é o convite, antes de entrar */
async function grConvite(cod){const c=limpaCod(cod);if(!codOk(c))return{ok:false,n:'',erro:'Esse código não está certo. Ele tem 8 letras e números.'};
  try{const F=await grFB(),d=(await prazo(F.getDoc(gConv(F,c)))).data();if(!d||typeof d.g!='string'||!/^\w{20}$/.test(d.g))return{ok:false,n:'',erro:'Esse convite não vale mais. Peça outro a quem convidou.'};
    return{ok:true,gid:d.g,n:tx1(d.n,GRX.nome)||'Grupo',ja:!!grItem(d.g),erro:''}}catch(e){return{ok:false,n:'',erro:grErr(e,GRDESL).txt}}}
async function grEntra(cod,o){o=grOps(o);const v=await grConvite(cod);if(!v.ok)throw grFalha(v.erro);const {gid,n}=v,c=limpaCod(cod),F=await grFB(),eu=N.user.uid,m=gD(F,gid,'membros',eu),s=F.serverTimestamp();if(!v.ja)grVaga();
  try{if(!(await prazo(F.getDoc(m))).exists()){const b=F.writeBatch(F.db);b.set(m,{...await grFicha(o),e:s,c,s});b.update(gD(F,gid),{q:F.increment(1),z:eu,s});await prazo(b.commit())}}
  catch(e){if(!grRec(e))throw grErr(e);const d=await grConvite(c);throw grFalha(d.ok?`Este grupo já tem ${GRX.gente} pessoas, o máximo.`:d.erro)}
  await grGuarda(F,gid,n,o);return gid}
/* mudar apelido, cargas ou foto depois de entrar */
async function grOpcoes(gid,o){const it=grItem(gid);if(!it)throw grFalha('Você não está neste grupo.');put({...it,...grOps({...it,...o})});const F=await grFB();try{await grPublica(F,gid,1)}catch(e){throw grErr(e)}grPt()}
const grDados=async(F,gid)=>{const d=(await F.getDoc(gD(F,gid))).data();if(!d)throw{code:'permission-denied'};return d};
/* o grupo pode mudar entre a leitura e a gravação: uma nova tentativa lê de novo */
async function grMuda(gid,f,nega='Só o dono do grupo pode fazer isso.'){const F=await grFB();for(let i=0;;i++)try{const d=await prazo(grDados(F,gid)),b=F.writeBatch(F.db),r=await f(F,b,d,F.serverTimestamp());await prazo(b.commit());return r??F}
  catch(e){if(grRec(e)&&i<1)continue;if(grRec(e)&&await grFora(gid))throw grFalha('Você não está mais neste grupo.');throw grErr(e,GR.st=='desligado'?GRDESL:nega)}}
const grTroca=(F,b,d,gid,s,n=d.n)=>{const c=sorteia(8,ALFA);b.delete(gConv(F,d.c));b.set(gConv(F,c),{g:gid,n,d:d.d,s});return c};
async function grNome(gid,n){n=grNomeOk(n);await grMuda(gid,(F,b,d,s)=>{b.update(gD(F,gid),{n,s});b.update(gConv(F,d.c),{n,s})});await grBusca(gid,1)}
async function grNovoCod(gid){await grMuda(gid,(F,b,d,s)=>{b.update(gD(F,gid),{c:grTroca(F,b,d,gid,s),s})});await grBusca(gid,1);return GR.g[gid].cod}
/* quem é removido conhece o código, então ele muda junto */
async function grRemove(gid,u){if(u==grEu())throw grFalha('Para sair do grupo, use Sair.');await grMuda(gid,(F,b,d,s)=>{b.update(gD(F,gid),{c:grTroca(F,b,d,gid,s),q:F.increment(-1),z:u,s});b.delete(gD(F,gid,'membros',u));b.delete(gD(F,gid,'rotinas',u))});await grBusca(gid,1)}
/* sair leva junto os próprios posts e fotos. O dono passa o grupo para quem entrou primeiro; sozinho, apaga o grupo */
async function grSai(gid){const it=items['gr_'+gid],eu=grEu();
  const F=await grMuda(gid,async(F,b,d,s)=>{const g=gD(F,gid);if(d.d!=eu)b.update(g,{q:F.increment(-1),z:eu,s});
    else if(d.q>1){const l=(await F.getDocs(F.query(gC(F,gid,'membros'),F.limit(50)))).docs.filter(x=>x.id!=eu).sort((a,b)=>mil0(a.data().e)-mil0(b.data().e));if(!l[0])throw grFalha('Não consegui passar o grupo para outra pessoa. Tente de novo.');b.update(g,{d:l[0].id,q:F.increment(-1),z:eu,s});b.update(gConv(F,d.c),{d:l[0].id,s})}
    else{await grApagaPosts(F,gid);b.delete(g);b.delete(gConv(F,d.c))}
    b.delete(gD(F,gid,'membros',eu));b.delete(gD(F,gid,'rotinas',eu))},'Não consegui sair do grupo agora. Tente de novo.');
  if(it)put({...it,x:1,lim:1});grSolta(gid);grPt();try{await grLimpaMeus(F,gid,eu);if(it){const {lim,...o}=items[it.id];put(o)}}catch{/* tenta de novo na próxima sincronização */}}
/* as regras conferem até 20 documentos por lote, e cada treino usa 2 (post e foto) */
async function grApagaPosts(F,gid,...cond){for(;;){const d=(await F.getDocs(F.query(gC(F,gid,'posts'),...cond,F.limit(100)))).docs,t=d.filter(x=>x.data().k=='t'),l=[d.filter(x=>x.data().k!='t')];for(let i=0;i<t.length;i+=7)l.push(t.slice(i,i+7));
  for(const p of l)if(p.length){const b=F.writeBatch(F.db);for(const x of p){b.delete(x.ref);if(x.data().k=='t')b.delete(gD(F,gid,'fotos',x.id))}await b.commit()}if(d.length<100)return}}
const grLimpaMeus=(F,gid,u)=>grApagaPosts(F,gid,F.where('u','==',u));
/* antes de apagar a conta: sai de cada grupo e apaga os próprios posts, também nos grupos de onde a pessoa já saiu. Um erro aqui segura a conta */
async function grTudoFora(F){await sincroniza();if(N.st=='erro')throw Error('rede');for(const i of Object.values(items).filter(i=>i.k=='g'&&/^\w{20}$/.test(i.g))){
    if(!i.x)try{await grSai(i.g)}catch(e){if(GR.st=='desligado')continue;if(grItem(i.g))throw e}
    await grLimpaMeus(F,i.g,N.user.uid).catch(e=>{if(!grRec(e)||GR.st!='desligado')throw e})}}
/* fotos próprias com mais de 180 dias saem do servidor, uma vez por semana; o post fica, e o dia continua no placar */
async function grVelhas(F,it){const ate=iso(Date.now()-GRX.foto*864e5),eu=N.user.uid,id=F.documentId(),de=it.lf||'2026-01-01';if(diaT(ate)-diaT(de)<6.5*864e5)return;
  for(let ult=eu+'_'+de;;){const d=(await F.getDocs(F.query(gC(F,it.g,'posts'),F.where(id,'>',ult),F.where(id,'<',eu+'_'+ate),F.orderBy(id),F.limit(100)))).docs,t=d.filter(x=>x.data().k=='t'&&!x.data().x);
    if(t.length){const b=F.writeBatch(F.db);for(const x of t){b.delete(gD(F,it.g,'fotos',x.id));grSemFoto(it.g,x.id)}await b.commit()}if(d.length<100)break;ult=d.at(-1).id}
  const n=grItem(it.g);if(n)put({...n,lf:ate})}
/* ---------- grupos: postar. Tudo entra numa fila guardada no aparelho; o id é escolhido antes, então reenviar não duplica ---------- */
const grPendentes=()=>GR.fila.filter(q=>q.u==grEu()&&grItem(q.g)).map(q=>({id:q.p,gid:q.g,k:q.k,u:q.u,s:q.em,tx:q.tx,r:{},pend:1,...(q.k=='t'?{dia:q.dia,ti:q.ti,g:q.gal,j:grResumo(q.j)}:{})}));
async function grPoeFila(l){await grCarrega();GR.fila.push(...l);for(const q of l)GR.vista.add(q.id);await grFila();grPt();const e=await grEnvia(),r=l.map(q=>e.get(q.id)),ruim=r.filter(x=>x instanceof Error);
  if(ruim.length&&ruim.length==l.length)throw ruim[0];return{ids:l.map(q=>q.p),pend:l.filter(q=>GR.fila.includes(q)).length,erros:ruim.map(x=>x.txt)}}
async function grMsg(gid,tx){const t=semCtl(tx,1e4).trim();if(!t)throw grFalha('Escreva uma mensagem.');if(t.length>GRX.msg)throw grFalha(`A mensagem pode ter até ${GRX.msg} letras.`);if(!grItem(gid))throw grFalha('Você não está neste grupo.');
  return grPoeFila([{id:idGr(),k:'m',g:gid,p:'m'+idGr(),u:grEu(),tx:t,em:Date.now()}])}
/* foto: redesenhada em JPEG, lado maior de até 960, sem os dados de local e aparelho que a câmera grava */
async function grComprime(blob){const u=URL.createObjectURL(blob),i=new Image();try{i.src=u;await i.decode()}catch{throw grFalha('Não consegui abrir essa foto. Tente outra.')}finally{URL.revokeObjectURL(u)}
  const M=Math.max(i.naturalWidth,i.naturalHeight);if(Math.min(i.naturalWidth,i.naturalHeight)<60)throw grFalha('Essa foto é pequena demais. Tente outra.');let ult;
  for(const [l,q] of [[960,.8],[960,.7],[960,.6],[960,.5],[800,.5],[640,.5],[480,.4]]){const e=Math.min(1,l/M),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*e);c.height=Math.round(i.naturalHeight*e);
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);const b=await new Promise(k=>c.toBlob(k,'image/jpeg',q));if(!b)break;ult=b;if(b.size<=92160)break}
  if(!ult||ult.size>204800||ult.size<=1000)throw grFalha('Não consegui preparar essa foto. Tente outra.');return new Uint8Array(await ult.arrayBuffer())}
/* resumo do treino (k 's') ou cardio (k 'r') que vai no post */
function grJunta(s,pc,mu){const m=musOk(mu);if(s.k=='r')return{i:s.id,tipo:s.tipo||'Cardio',min:Math.round((+s.seg||0)/60),km:+s.km||0,ser:0,rec:[],ex:[],...(m?{m}:{})};
  const f=s.ex.map(e=>({e,q:e.sets.filter(q=>q.ok)})).filter(x=>x.q.length),x=jogo().S[s.id],r={i:s.id,tipo:'',min:Math.max(1,Math.round((s.fim-s.ini)/6e4)),ser:f.reduce((a,x)=>a+x.q.length,0),km:0,
    rec:(x?.recs||[]).slice(0,10).map(q=>pc?{n:q.n,kg:q.kg}:{n:q.n}),ex:f.slice(0,30).map(({e,q})=>{const o={n:e.n.slice(0,100),s:q.length,r:String(q.at(-1).reps??'').slice(0,12)},m=Math.max(0,...q.map(z=>+z.kg||0)),m2=Math.max(0,...q.map(z=>+z.kg2||0));
      if(pc&&m)o.kg=m;if(pc&&m2)o.kg2=m2;return o})};
  if(m)r.m=m;if(pc)r.kg=Math.round(f.reduce((a,x)=>a+x.q.reduce((b,q)=>b+volQ(x.e.n,q),0),0));while(JSON.stringify(r).length>8e3)r.ex.pop();return r}
/* 1º treino do dia: uid_dia; os seguintes, _2 e _3. Um id apagado não volta */
const grVagaDia=(g,u,dia,fora=[])=>{const b=u+'_'+dia;return [b,b+'_2',b+'_3'].find(p=>!GR.g[g]?.tp[p]&&!fora.includes(p)&&!GR.fila.some(q=>q.g==g&&q.p==p))};
/* o que já foi postado deste treino: a tela pode esconder o botão */
const grJaPostou=(gid,sid)=>!!GR.g[gid]?.p.some(p=>p.k=='t'&&p.u==grEu()&&p.j.i==sid)||GR.fila.some(q=>q.g==gid&&q.sid==sid),grNoPrazo=s=>nDias(dia0(s.ini),dia0(Date.now()))<=2;
async function grTreino(gids,s,{blob,galeria,tx,mu}={}){const it=items[s?.id],u=grEu();if(!it||it.x||it.k!='r'&&!(it.k=='s'&&it.fim))throw grFalha('Termine o treino antes de postar.');if(!blob)throw grFalha('Tire ou escolha uma foto do treino.');
  if(!grNoPrazo(it))throw grFalha('Dá para postar o treino até 2 dias depois. Esse já passou.');if(it.k=='s'&&!it.ex.some(e=>e.sets.some(q=>q.ok)))throw grFalha('Esse treino não tem nenhuma série feita.');
  await grCarrega();gids=[...new Set(gids)].filter(grItem);if(!gids.length)throw grFalha('Escolha um grupo.');const novos=gids.filter(g=>!grJaPostou(g,it.id)),dia=iso(it.ini);if(!novos.length)throw grFalha('Esse treino já está no grupo.');
  const b=await grComprime(blob),t=semCtl(tx,GRX.msg).trim(),l=[];for(const g of novos){const p=grVagaDia(g,u,dia);if(p)l.push({id:idGr(),k:'t',g,p,u,sid:it.id,dia,ti:tx1(it.nome||it.tipo,80)||'Treino',tx:t,gal:galeria?1:0,j:JSON.stringify(grJunta(it,grItem(g).pc,mu)),b,em:Date.now()})}
  if(!l.length)throw grFalha('Você já postou 3 treinos nesse dia.');return grPoeFila(l)}
/* envia um por vez; devolve Map(id da fila → true ou Error). Sem internet, o post espera a próxima chance */
function grEnvia(){return GR.envio=(GR.envio||Promise.resolve()).catch(()=>{}).then(async()=>{const res=new Map();if(!GR.fila.length||!navigator.onLine)return res;let F;try{F=await grFB()}catch{return res}const u=N.user.uid;
  for(const q of [...GR.fila]){if(!GR.fila.includes(q)||N.user?.uid!=u)continue;if(q.u!=u||!grItem(q.g)){res.set(q.id,grFalha('Você não está neste grupo.'));GR.fila=GR.fila.filter(x=>x!=q);continue}
    let r=true;try{await grManda(F,q)}catch(e){r=grErr(e);if(r.code=='rede'){clearTimeout(GR.rtm);GR.rtm=setTimeout(()=>grEnvia().catch(()=>{}),3e4);break}}
    res.set(q.id,r);GR.fila=GR.fila.filter(x=>x!=q);const g=GR.g[q.g];
    if(r===true&&g){const t=Date.now(),p={id:q.p,k:q.k,u,s:t,m:0,tx:q.tx,r:{}};if(!g.tp[p.id]){g.tp[p.id]=q.k=='t'?{...p,dia:q.dia,ti:q.ti,g:q.gal,j:grResumo(q.j)}:p;if(q.k=='t')grPoeFoto(q.g,q.p,q.b)}grMonta(g);grGrava(g)}
    else if(r!==true&&!GR.g[q.g]?.erro){GR.erro=r.txt;if(!GR.vista.has(q.id))toast(r.txt)}}
  await grFila();grPt();return res})}
async function grManda(F,q){const s=F.serverTimestamp(),t=q.k=='t';for(let i=0;i<4;i++){const b=F.writeBatch(F.db),d={k:q.k,u:q.u,s,e:s,r:{},tx:q.tx};if(t)Object.assign(d,{dia:q.dia,ti:q.ti,j:q.j,g:q.gal});
    b.set(gD(F,q.g,'posts',q.p),d);if(t)b.set(gD(F,q.g,'fotos',q.p),{u:q.u,b:F.Bytes.fromUint8Array(q.b),s});
    try{return await prazo(b.commit(),t?6e4:2e4)}catch(e){if(!grRec(e))throw e;let a;try{a=await prazo(F.getDoc(gD(F,q.g,'posts',q.p)))}catch(x){if(!grRec(x))throw x;throw grFalha(await grFora(q.g)?GR.erro:GR.st=='desligado'?GRDESL:'O servidor não aceitou o post.','nega')}
      /* já estava lá: ou a resposta se perdeu e o post é este mesmo, ou outro aparelho usou este lugar do dia */
      const v=a.exists()&&a.data();if(v&&!t)return;if(v&&!v.x&&grResumo(v.j).i==q.sid)return;if(!v)throw grFalha(t?'O servidor não aceitou o treino. Ele só entra até 2 dias depois; confira também a data do celular.':'O servidor não aceitou a mensagem.','nega');
      const usados=[...(q.usados||[]),q.p],p=grVagaDia(q.g,q.u,q.dia,usados);if(!p)throw grFalha('Você já postou 3 treinos nesse dia.','nega');q.usados=usados;q.p=p;await grFila()}}throw grFalha('O servidor não aceitou o treino.','nega')}
async function grApaga(gid,pid){const q=GR.fila.find(x=>x.g==gid&&x.p==pid);if(q){GR.fila=GR.fila.filter(x=>x!=q);await grFila();return grPt()}
  const g=GR.g[gid],p=g?.tp[pid];if(!p||p.x)return;if(p.u!=grEu()&&g.dono!=grEu())throw grFalha('Só quem postou ou o dono do grupo pode apagar.');const F=await grFB(),b=F.writeBatch(F.db),n=F.deleteField();
  b.update(gD(F,gid,'posts',pid),{tx:'',x:1,r:n,s:F.serverTimestamp(),...(p.k=='t'?{dia:n,ti:n,j:n,g:n}:{})});if(p.k=='t')b.delete(gD(F,gid,'fotos',pid));
  try{await prazo(b.commit())}catch(e){if(grRec(e)){await grBusca(gid,1).catch(()=>{});if(!GR.g[gid]?.tp[pid]||GR.g[gid].tp[pid].x)return}throw grErr(e,'Não consegui apagar esse post.')}
  g.tp[pid]={id:pid,k:p.k,u:p.u,s:p.s,m:0,x:1};grSemFoto(gid,pid);grMonta(g);grGrava(g);grPt()}
async function grReage(gid,pid,em){const g=GR.g[gid],p=g?.tp[pid],eu=grEu();if(!p||p.x)return;if(em&&!emojiOk(em))throw grFalha('Essa reação não pode ser usada.');const a=p.r[eu];if((a||'')==(em||''))return;
  const poe=v=>{if(v)p.r[eu]=v;else delete p.r[eu];grMonta(g);grPt()};poe(em);
  try{const F=await grFB();await prazo(F.updateDoc(gD(F,gid,'posts',pid),new F.FieldPath('r',eu),em||F.deleteField(),'s',F.serverTimestamp()));grGrava(g)}catch(e){poe(a);throw grErr(e,'Esse post foi apagado.')}}
/* ---------- grupos: fotos e rotinas dos outros ---------- */
const jpegOk=b=>b?.length>1000&&b.length<=204800&&b[0]==255&&b[1]==216&&b[2]==255;
function grUrl(k,b){let u=GR.url.get(k);if(!u){u=URL.createObjectURL(new Blob([b],{type:'image/jpeg'}));GR.url.set(k,u);if(GR.url.size>200){const [v,w]=GR.url.entries().next().value;URL.revokeObjectURL(w);GR.url.delete(v)}}return u}
async function grPoeFoto(gid,pid,b){const k='grf:'+gid+'/'+pid;await grPoe(k,b);const l=((await grLe('gri'))||[]).filter(x=>x!=k);l.push(k);while(l.length>GRX.fotos)await grTira(l.shift());await grPoe('gri',l)}
function grSemFoto(gid,pid){const k=gid+'/'+pid,u=GR.url.get(k);if(u){URL.revokeObjectURL(u);GR.url.delete(k)}grTira('grf:'+k)}
/* URL para <img>; '' quando a foto já foi apagada (depois de 180 dias ou com o post) */
function grFoto(gid,pid){const k=gid+'/'+pid,m=GR.fv??=new Map();if(GR.url.has(k))return Promise.resolve(GR.url.get(k));if(m.has(k))return m.get(k);
  const p=(async()=>{const q=GR.fila.find(x=>x.g==gid&&x.p==pid);if(q)return grUrl(k,q.b);const c=await grLe('grf:'+k);if(jpegOk(c))return grUrl(k,c);if(!navigator.onLine)throw grFalha(GRSEM,'rede');
    const F=await grFB();let d;try{d=(await prazo(F.getDoc(gD(F,gid,'fotos',pid)),6e4)).data()}catch(e){throw grErr(e,'Não consegui abrir a foto.')}const b=d?.b?.toUint8Array?.();if(!jpegOk(b))return'';if(!GR.g[gid])return'';grPoeFoto(gid,pid,b);return grUrl(k,b)})().finally(()=>m.delete(k));m.set(k,p);return p}
async function grRotina(gid,u){const k=gid+'/'+u,c=GR.rt[k];if(c&&Date.now()-c.em<3e5)return c.l;try{if(!navigator.onLine)throw grFalha(GRSEM,'rede');const F=await grFB(),d=(await prazo(F.getDoc(gD(F,gid,'rotinas',u)))).data(),l=d?grFichas(d.j):[];GR.rt[k]={l,em:Date.now()};return l}
  catch(e){if(c)return c.l;throw grErr(e,'Não consegui abrir a rotina dessa pessoa.')}}
/* ---------- grupos: placar, sempre contado dos posts com foto; um dia vale uma vez ---------- */
const grDias=(gid,u)=>[...new Set((GR.g[gid]?.p||[]).filter(p=>p.k=='t'&&p.u==u).map(p=>p.dia))].sort();
function grPlacar(gid,per='m'){const g=GR.g[gid];if(!g)return[];const h=new Date(),ini=per=='s'?iso(seg(Date.now())):per=='a'?h.getFullYear()+'-01-01':iso(new Date(h.getFullYear(),h.getMonth(),1)),eu=grEu();
  const l=Object.entries(g.m).map(([uid,m])=>({uid,n:m.n,dias:grDias(gid,uid).filter(d=>d>=ini).length,pos:0,eu:uid==eu})).sort((a,b)=>b.dias-a.dias||a.n.localeCompare(b.n));l.forEach((x,i)=>x.pos=i&&l[i-1].dias==x.dias?l[i-1].pos:i+1);return l}
/* semanas seguidas, de segunda a domingo, com 3 dias ou mais; a atual só soma quando chega a 3 e não quebra a conta */
function grSeq(gid,u){const c={};for(const d of grDias(gid,u)){const k=iso(seg(diaT(d)));c[k]=(c[k]||0)+1}const d=new Date(seg(Date.now()));let n=0;if(c[iso(d)]>=3)n++;for(;;){d.setDate(d.getDate()-7);if(!(c[iso(d)]>=3))return n;n++}}
/* ---------- grupos: link de convite ?g=CÓDIGO; quem ainda não entrou na conta vê o convite logo depois do login ---------- */
const grPriv=b=>b('Nos grupos, só se você entrar em um',['As pessoas do grupo veem seu apelido, nível, rank, número de treinos, suas fichas de treino e o que você postar: foto, dia, duração, séries, exercícios, música, mensagens e reações. Quem entrar depois também vê o que já foi postado.',
  'As cargas e sua foto de perfil aparecem só se você deixar ligado. Seu e-mail nunca aparece. Quem tem o convite vê o nome do grupo.','A foto do treino é reduzida no seu aparelho, e os dados de local e de câmera são retirados. Ela é apagada do servidor cerca de 180 dias depois. O dia continua no placar.',
  'As regras do servidor só deixam ler quem está no grupo. Quem administra o app consegue ver pelo painel do Firebase. Outra pessoa pode guardar uma captura da tela.','Se o dono remover você, seus posts somem da tela do grupo e ficam guardados até você apagar a conta ou o grupo acabar.']);
function grAtalho(){const q=new URLSearchParams(location.search),c=q.get('g');if(c==null)return;q.delete('g');const r=q.toString();try{history.replaceState(history.state,'',location.pathname+(r?'?'+r:''))}catch{}
  if(N.on)jset('mt.conv',{c:limpaCod(c).slice(0,20),em:Date.now()})}
function grMostraConv(){const v=jget('mt.conv');if(!v||!N.on||fora()||typeof A.grConvida!='function')return;try{localStorage.removeItem('mt.conv')}catch{}if(Date.now()-v.em<7*864e5&&typeof v.c=='string')A.grConvida(v.c)}
