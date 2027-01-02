/* ---------- ranking global: ranking/{uid} = {n: nome, l: nível, x: XP, t: treinos, w: semana*1e6 + XP da semana, s: hora} ---------- */
/* oc: pessoas que esta pessoa preferiu não ver; fica só no aparelho */
const RK={por:'w',l:null,perto:[],erro:'',aviso:'',eu:0,t:{},oc:(o=>o&&typeof o=='object'&&!Array.isArray(o)?o:{})(jget('mt.oculta'))};
const nSem=()=>Math.round((seg(Date.now())-3456e5)/6048e5),noRk=()=>!!cfg().rk&&(!cfg().rkU||cfg().rkU==N.e.uid);
function xpSem(){const J=jogo(),a=seg(Date.now());let x=0;for(const s of feitas())if(s.ini>=a){const q=J.S[s.id];x+=q.ser+q.comp+q.recs.length*XP.recorde}for(const c of cardios())if(c.ini>=a)x+=J.R[c.id].xp;return x+xpMissoes()}
/* palavrão: raiz em qualquer ponto do nome (FEIO) ou palavra inteira (FEIA), para "disputa" e "acústico" passarem */
const FEIO=/caralh|bucet|punhet|boquet|xoxot|arrombad|filh[oa]d[ae]put|cuza[ou]|estupr|pedofil|hitler|nazis|nigger|nigga|faggot|motherf|fuck|bitch|pussy|foda.?se|vagabund|retardad/;
const FEIA=/^(cu|cus|puta|puto|putas|putos|putinha|putaria|porra|merda|foda|foder|fodido|fodida|fdp|vsf|vtnc|pqp|viado|viadinho|bixa|bicha|piroca|piru|rola|xota|xana|penis|anal|sexo|porno|nazi|shit|cunt|whore|slut|kkk)$/;
const TROCA={0:'o',1:'i',3:'e',4:'a',5:'s',7:'t','@':'a',$:'s','!':'i'};
/* o servidor só aceita letras, números, espaço, ponto, hífen e sublinhado */
const limpaAp=t=>[...String(t??'').normalize('NFC').replace(/[^\p{L}\p{M}\d ._-]/gu,'').replace(/(\p{M})\p{M}+/gu,'$1').replace(/\s+/g,' ')].slice(0,24).join('').trim();
function apelidoOk(t){if(!/\p{L}/u.test(limpaAp(t)))return false;const base=nk(t).replace(/[013457@$!]/g,c=>TROCA[c]);
  /* letras repetidas: "porrra" e "puuuta" */
  return [base,base.replace(/(.)\1{2,}/g,'$1$1'),base.replace(/(.)\1+/g,'$1')].every(n=>{const p=n.split(/[^a-z]+/).filter(Boolean),junto=p.length>1&&p.every(x=>x.length==1)?p.join(''):'';
    return !FEIO.test(n)&&!FEIO.test(junto)&&![...p,junto].some(x=>FEIA.test(x))})}
const nomeRk=t=>apelidoOk(t)?limpaAp(t):'Jogador';
const sugereAp=()=>{const s=l=>l[Math.random()*l.length|0];return s(['Halter','Anilha','Barra','Supino','Remada','Agacho','Kettlebell','Esteira'])+' '+s(['Firme','Forte','Veloz','Feroz','Leal','Gigante','Valente','Tenaz'])+' '+(10+Math.random()*90|0)};
const meuRk=()=>{const J=jogo();return{n:nomeRk(cfg().rkn||cfg().nick),l:J.L,x:Math.round(J.xp),t:J.n,w:nSem()*1e6+Math.min(999999,Math.round(xpSem()))}};
/* no máximo um envio por minuto: o que mudar antes disso vai junto no próximo */
async function mandaRk(F,ja){if(!N.user||!noRk())return;const d=meuRk(),k=JSON.stringify(d);if(N.e.rk==k)return;clearTimeout(N.rt);
  if(!ja&&Date.now()-(N.rkEm||0)<6e4){N.rt=setTimeout(()=>mandaRk(F,1).catch(()=>{}),6e4);return}
  N.rkEm=Date.now();await F.setDoc(F.doc(F.db,'ranking',N.user.uid),{...d,s:F.serverTimestamp()});N.e.rk=k;RK.t={};salvaN()}
/* 20 primeiros e, para quem está fora deles, até 7 pessoas em volta: no máximo 27 leituras por aba, guardadas por 5 min */
async function leRk(por,forca){RK.por=por;const g=RK.t[por];if(g&&!forca&&Date.now()-g.em<3e5){Object.assign(RK,{l:g.l,eu:g.eu,perto:g.perto,erro:''});return render()}
  Object.assign(RK,{l:null,perto:[],erro:'',aviso:''});render();
  try{const F=await carregaFB();for(let i=0;!N.user&&i<10;i++)await new Promise(k=>setTimeout(k,300));if(!N.user)throw Error('sem conta');
    await mandaRk(F,1).catch(e=>{if(e?.code=='permission-denied')RK.aviso='O servidor não aceitou seus números agora. Confira se a data e a hora do celular estão certas.'});
    const col=F.collection(F.db,'ranking'),sem=por=='w'?[F.where('w','>',nSem()*1e6)]:[],pega=async(...q)=>(await F.getDocs(F.query(col,...q))).docs.map(d=>({id:d.id,...d.data()}));
    const l=await pega(...sem,F.orderBy(por,'desc'),F.limit(20)),id=N.user.uid,eu=l.findIndex(x=>x.id==id)+1,d=meuRk(),v=d[por];let perto=[];
    if(!eu&&noRk()&&l.length==20&&(por!='w'||v%1e6)){const [a,b]=await Promise.all([pega(F.where(por,'>',v),F.orderBy(por,'asc'),F.limit(3)),pega(...sem,F.where(por,'<=',v),F.orderBy(por,'desc'),F.limit(4))]);
      perto=[...a.reverse(),...(b.some(x=>x.id==id)?[]:[{id,...d}]),...b].filter(x=>!l.some(y=>y.id==x.id))}
    RK.t[por]={l,eu,perto,em:Date.now()};if(RK.por==por)Object.assign(RK,{l,eu,perto})}
  catch(e){if(RK.por==por)RK.erro=e?.code=='permission-denied'?'O ranking ainda não foi ligado no servidor.':'Não consegui carregar o ranking. Confira a internet.'}
  if(ui.tab=='perfil'&&ui.pv=='rank'&&$('dlg').hidden)render()}
/* ocultar vale só neste aparelho; denunciar grava em denuncias/{quem}_{alvo}, que ninguém lê pelo app */
function ocultaRk(id,n){RK.oc[id]=n;jset('mt.oculta',RK.oc);render()}
async function denunciaRk(id,n,m){ocultaRk(id,n);try{const F=await carregaFB();if(!N.user)throw 0;await F.setDoc(F.doc(F.db,'denuncias',N.user.uid+'_'+id),{a:id,n:String(n).slice(0,24),m,s:F.serverTimestamp()});toast('Denúncia enviada. Essa pessoa foi ocultada para você.')}
  catch{toast('A denúncia não foi enviada, mas essa pessoa foi ocultada para você.')}}
/* apelido escolhido ao entrar: a sugestão evita mostrar o nome real sem querer */
function pedeAp(v,erro,f){$('dlg').innerHTML=`<div class="stack"><h2>Seu apelido no ranking</h2><p>Quem tem conta no app vai ver o apelido, seu nível, XP e número de treinos. Prefira não usar seu nome real.</p>
  <label>Apelido<input id="rkn" maxlength="24" autocomplete="off" value="${esc(v)}" aria-describedby="rkm" ${erro?'aria-invalid="true"':''}></label><p id="rkm" role="alert" class="erro">${esc(erro||'')}</p>
  <button type="button" id="rkd">Sortear outro</button><button class="big pri" data-o="ok">Usar este apelido</button><button data-o="x">Cancelar</button></div>`;const i=$('rkn');$('rkd').onclick=()=>{i.value=sugereAp()};
  abreDlg(o=>{if(o!='ok')return;const n=limpaAp(i.value);if(!apelidoOk(i.value))return pedeAp(i.value,/\p{L}/u.test(n)?'Escolha outro apelido. Esse não pode aparecer no ranking.':'Digite um apelido com pelo menos uma letra.',f);f(n)});i.focus()}
