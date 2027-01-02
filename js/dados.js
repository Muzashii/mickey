/* ---------- conferência dos dados que vêm de fora: arquivo, nuvem e memória do aparelho ----------
   Com rigor (cópia trazida), qualquer valor fora do tipo recusa o arquivo inteiro. Sem rigor, só o valor é consertado,
   e o registro só é deixado de lado quando não dá para abrir. Campo que esta versão não conhece passa, sem virar HTML. */
const IDOK=/^(?!__)[\w-]{1,140}$/,FIMT=41e11;
function confere(it,rigor){
  const ruim=d=>{if(rigor)throw Error('valor');return d},quebra=()=>{throw Error('estrutura')},eObj=o=>!!o&&typeof o=='object'&&!Array.isArray(o);
  const num0=(a,b,d=null)=>v=>v==null||typeof v=='number'&&v>=a&&v<=b||typeof v=='string'&&/^\d{0,9}([.,]\d{1,4})?$/.test(v)?v:ruim(d);
  const txt=n=>v=>v==null||typeof v=='string'?v?.slice(0,n)??v:typeof v=='number'?String(v):ruim('');
  const sim=v=>v==null||typeof v=='boolean'||v===0||v===1?v:ruim(!!v),ref=v=>v==null||v===''||IDOK.test(v)?v:ruim('');
  const cor=v=>v==null||/^#[\da-f]{3,8}$/i.test(v)?v:ruim(CORES[0]);
  const reps=v=>v==null||typeof v=='number'&&isFinite(v)||typeof v=='string'&&/^[\p{L}\d\s.,+/()-]{0,24}$/u.test(v)?v:ruim('');
  const lista=f=>v=>v==null?v:Array.isArray(v)&&v.length<2000?v.map(f):quebra();
  const solto=(v,n=0)=>v==null||typeof v=='boolean'?v:typeof v=='number'?isFinite(v)?v:ruim(null):typeof v=='string'?v.slice(0,5000).replace(/[<>"]/g,'')
    :n>6?ruim(null):Array.isArray(v)?v.slice(0,2000).map(x=>solto(x,n+1)):obj({},v,n+1);
  const obj=(spec,o,n=0)=>{const r={};for(const k of Object.keys(o)){if(!/^(?!__)[\w-]{1,140}$/.test(k)){ruim();continue}r[k]=Object.hasOwn(spec,k)?spec[k](o[k]):solto(o[k],n)}return r};
  const em=(spec,vazio)=>o=>eObj(o)?obj(spec,o):vazio&&o==null?null:quebra();
  const kg=num0(0,1e5),serieC={kg,kg2:kg,reps,ok:sim,t:num0(0,FIMT),gkg:num0(0,99),gkg2:num0(0,99),gr:num0(0,99),dr:lista(q=>em({kg,reps})(q??{kg:null,reps:''})),rp:lista(reps)};
  const nomeEx=v=>typeof v=='string'?v.slice(0,300):quebra(),exC={n:nomeEx,r:txt(60),d:num0(0,36e3,60),o:txt(2000),w:num0(0,99,0),men:txt(20),tec:txt(20)};
  const exT=em({...exC,s:num0(0,99,3)}),serieL=lista(em(serieC)),exS=em({...exC,sets:v=>Array.isArray(v)?serieL(v):quebra(),orig:em({...exC,sets:serieL},1),confkg:kg,confkg2:kg,semKg:sim});
  const dia=v=>typeof v=='number'&&v>0&&v<FIMT?v:quebra(),tempo=num0(0,FIMT,0);
  const C={t:{nome:txt(200),cor,ord:num0(-9e15,9e15,0),dias:lista(num0(0,6,0)),ex:lista(exT)},
    s:{tid:ref,nome:txt(200),cor,ini:dia,fim:tempo,i:num0(0,999,0),ex:lista(exS)},
    r:{tipo:txt(40),seg:num0(0,1e7,0),km:num0(0,1e5),esf:txt(20),ini:dia},
    e:{n:txt(300),nota:txt(2000)},p:{kg:num0(20,400),ini:dia},c:{nick:txt(60),al:txt(20)},
    g:{g:v=>/^\w{20}$/.test(v)?v:quebra(),n:v=>txt(40)(v)?.replace(/[<>"]/g,''),ap:v=>txt(24)(v)?.replace(/[<>"]/g,''),pc:sim,pf:sim,lf:v=>v==null||/^\d{4}-\d\d-\d\d$/.test(v)?v:ruim('')},
    f:{d:v=>v==null||/^data:image\/jpeg;base64,[\w+/=]+$/.test(v)?v:ruim('')}};
  if(!eObj(it)||!IDOK.test(it.id)||!/^[a-z]{1,8}$/.test(it.k))quebra();
  const r=obj({...C[it.k],id:v=>v,k:v=>v,u:num0(0,9e15,0),x:sim},it);
  if(r.k=='g'&&r.id!='gr_'+r.g)quebra();
  if(r.x)return r;
  if(r.ex?.some(e=>e.n==null||r.k=='s'&&!e.sets)||r.k=='t'&&!r.ex||(r.k=='s'||r.k=='r')&&!r.ini||r.k=='s'&&!r.ex?.length)quebra();
  if(r.k=='s'&&!(r.i<r.ex.length))r.i=0;
  return r}
/* o que não abre vai para mt.ruins, em vez de sumir ou de travar a tela */
function carrega(){const o={},ruins={};let cru=null,d;try{cru=localStorage.getItem('mt.items');d=JSON.parse(cru)}catch{}
  if(!d||typeof d!='object'||Array.isArray(d)){if(cru&&cru!='null')jset('mt.ruins',{...jget('mt.ruins'),['cru'+Date.now()]:cru});return o}
  for(const [id,it] of Object.entries(d))try{if(it?.id!==id)throw 0;o[id]=confere(it)}catch{ruins[id]=it}
  if(Object.keys(ruins).length)jset('mt.ruins',{...jget('mt.ruins'),...ruins});return o}
/* o que ficou guardado de uma conferência interrompida também passa por confere() */
function arrumaCola(c){if(!c||typeof c!='object')return null;const o={txt:String(c.txt||'').slice(0,2e4),fs:null,ruins:[]};
  try{if(Array.isArray(c.fs)){o.fs=c.fs.map((f,i)=>{const t=confere({id:'t'+i,k:'t',nome:f.nome,dias:f.dias,ex:f.ex});return{nome:t.nome||'',dias:t.dias||[],ex:t.ex}});
    o.ruins=(Array.isArray(c.ruins)?c.ruins:[]).filter(r=>r&&typeof r=='object').map(r=>({ln:+r.ln||0,t:String(r.t||''),f:+r.f||0,p:+r.p||0,vz:r.vz?1:0}))}}catch{o.fs=null;o.ruins=[]}return o}
function arrumaPo(p){if(!p||typeof p.s!='string'||!Array.isArray(p.gs))return null;return{s:p.s,gs:p.gs.filter(g=>typeof g=='string').slice(0,5),tx:String(p.tx||'').slice(0,500),gal:p.gal?1:0,foto:p.foto?1:0,cam:p.cam?1:0,ab:p.ab?1:0,mu:p.mu===null?null:musOk(p.mu)||undefined}}
/* uma música do Spotify, vinda do aparelho ou dos outros */
function musOk(m){if(!m||typeof m!='object'||!/^[A-Za-z0-9]{22}$/.test(m.i))return null;const t=v=>typeof v=='string'?v.replace(/[\u0000-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069<>"]/g,'').trim().slice(0,120):'';
  return{i:m.i,n:t(m.n)||'Música no Spotify',a:t(m.a),c:/^https:\/\/(i\.scdn\.co|image-cdn-[a-z]{2}\.spotifycdn\.com)\/image\/[\da-f]{40,64}$/.test(m.c)?m.c:''}}
/* a tela guardada também é conferida: um pedaço faltando não pode deixar o app em branco */
function arrumaUi(u){if(!u||typeof u!='object'||Array.isArray(u))return {};const o=k=>u[k]&&typeof u[k]=='object'?u[k]:null;
  try{u.draft=o('draft')&&confere(u.draft)}catch{u.draft=null}if(u.v=='edit'&&!u.draft?.ex?.length)u.v='';
  u.cl=o('cl');if(u.cl&&!(u.cl.t0>=0&&u.cl.acc>=0))u.cl=null;u.cd=o('cd');u.cola=arrumaCola(o('cola'));u.po=arrumaPo(o('po'));u.gtx=o('gtx')||{};if(u.v=='cola'&&!u.cola)u.v='';
  u.pd=Array.isArray(u.pd)?u.pd.filter(d=>d>=0&&d<7):[];return u}
const relogio=(t,p,ks)=>t&&typeof t=='object'&&ks.every(k=>typeof t[k]=='number'&&isFinite(t[k]))?t:p;

/* ---------- dados: ficam no aparelho e, quando dá, na conta ---------- */
let items=carrega(),col=null,push={},busy={};
const UI0={hv:'',tab:'treino',v:'',seg:'t',som:'timer',exn:'',draft:null,sid:''};
let ui=Object.assign({},UI0,arrumaUi(jget('mt.ui')));
let T=relogio(jget('mt.T'),{dur:60,end:0,left:60,run:false,rest:''},['dur','end','left']),C=relogio(jget('mt.C'),{run:false,t0:0,acc:0},['t0','acc']);
const saveUI=()=>{ui.dia=dia0(Date.now());jset('mt.ui',ui)},saveT=()=>{jset('mt.T',T);jset('mt.C',C)};
const cfg=()=>Object.assign({id:'cfg',k:'c',al:'curto',auto:true},items.cfg);
/* modo Deadpool: muda cores, logo, textos e voz; dados e regras são os mesmos */
const dp=()=>!!cfg().dp,z=(a,b)=>dp()?b:a,nome=()=>z('Mickey','Deadpool'),quem=()=>z('Sukuna','Deadpool');
const all=k=>Object.values(items).filter(i=>i.k==k&&!i.x);
const treinos=()=>all('t').sort((a,b)=>a.ord-b.ord),feitas=()=>all('s').filter(s=>s.fim).sort((a,b)=>b.ini-a.ini),cardios=()=>all('r').sort((a,b)=>b.ini-a.ini),ativa=()=>all('s').filter(s=>!s.fim).sort((a,b)=>b.ini-a.ini)[0];
/* o jogo só lê treinos encerrados: marcar série no treino aberto não refaz a conta */
function put(it){it.u=Math.max(Date.now(),(it.u||0)+1);items[it.id]=it;if(!(it.k=='s'&&!it.fim&&!it.x&&GC&&!GC.S[it.id]))GC=null;jset('mt.items',items);queue(it.id)}
function queue(id,ms=900){if(!col)return enviaLogo(ms,id);clearTimeout(push[id]);push[id]=setTimeout(async()=>{if(busy[id])return queue(id);busy[id]=1;const it=clone(items[id]);try{await col.doc(id).set(it)}catch{queue(id,20000)}busy[id]=0},ms)}
async function ligar(){try{
  const [db,user]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('user')]);const id=await user?.id?.();if(!db||!id)return;
  col=db.collection('data/users/'+id);let first=true;
  col.onSnapshot(sn=>{const rem={};let mud=false;for(const d of sn.docs){const r=d.data();if(!r)continue;rem[d.id]=r.u||0;if(!items[d.id]||(items[d.id].u||0)<rem[d.id])try{items[d.id]=confere(clone(r));mud=true}catch{}}
    if(mud){GC=null;jset('mt.items',items);const f=document.activeElement;if(ui.v!='edit'&&!ui.cd&&!(f&&f.matches('#app input')))render()}
    if(first&&!sn.metadata?.fromCache){first=false;for(const i in items)if((items[i].u||0)>(rem[i]||0))queue(i,50)}
  },()=>{});
}catch{}}
