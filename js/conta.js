/* ---------- conta Google (Firebase), só no app público ----------
   O aparelho continua sendo a fonte: tudo funciona sem conta e sem internet. Com a conta, cada registro
   vai para pessoas/{uid}/itens/{id} como {j: JSON, u: última mudança, s: hora do servidor}.
   mt.nuvem guarda de quem são os dados deste aparelho, até onde já foi lido e o que já foi enviado. */
/* firebaseConfig do projeto: identifica o app, não é senha; quem protege os dados é o firestore.rules. Com null, o login não aparece */
const NUVEM={apiKey:'AIzaSyD3S2wmgdrHHSdCWGEj6huZE5rP1icvFT4',authDomain:'mickey-treino.firebaseapp.com',projectId:'mickey-treino',storageBucket:'mickey-treino.firebasestorage.app',messagingSenderId:'649742071138',appId:'1:649742071138:web:6e8232276c7362429ae83b'};
const FB='https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const N={on:!!NUVEM&&!window.claude,m:null,user:null,st:'',vez:null,tm:0,e:Object.assign({uid:'',visto:0,env:{}},jget('mt.nuvem'))};
/* no app público só se entra com conta. Depois do primeiro login o aparelho fica liberado (dentro), mesmo sem internet */
N.e.dentro??=N.e.uid?1:0;/* puxou = a nuvem já foi lida uma vez neste aparelho */N.e.puxou??=N.e.dentro;const fora=()=>N.on&&!N.e.dentro;
/* sem espaço para os treinos, não anota que eles chegaram: senão a nuvem não os mandaria de novo */
const salvaN=()=>{if(!CHEIO.has('mt.items'))jset('mt.nuvem',N.e)},faltam=()=>Object.values(items).filter(i=>(i.u||1)>(N.e.env[i.id]||0));
const ocupado=()=>{const f=document.activeElement;return ui.v=='edit'||ui.v=='cola'||!!ui.cd||!!ui.po||!$('dlg').hidden||!!f&&f.matches('#app input,#app textarea')};
const nuTxt=()=>!N.user?(N.st!='erro'&&navigator.onLine?'Conectando à sua conta…':'Sem conexão com a nuvem agora. Os treinos ficam guardados aqui e vão sozinhos depois.'):N.st=='erro'?'Sem conexão com a nuvem agora. O que falta enviar está guardado aqui e vai sozinho depois.':N.st=='junta'?'As séries deste treino estão guardadas aqui e vão para a conta em até 2 minutos.':N.st=='indo'||faltam().length?'Salvando na sua conta…':'Tudo salvo na sua conta.';
const nuSt=s=>{N.st=s;if($('nux'))$('nux').textContent=nuTxt()};
const carregaFB=()=>N.m??=(async()=>{const [a,b,c]=await Promise.all(['app','auth','firestore-lite'].map(x=>import(FB+x+'.js'))),app=a.initializeApp(NUVEM),F={...b,...c};F.auth=b.getAuth(app);F.db=c.getFirestore(app);
  F.auth.languageCode='pt-BR';b.onAuthStateChanged(F.auth,u=>entrou(F,u));return F})().catch(e=>{N.m=null;throw e});
const itensDe=F=>F.collection(F.db,'pessoas',N.user.uid,'itens');
/* primeira busca: sem ela, o app abriria vazio, como se os treinos tivessem sumido. Se a resposta chegar depois, sincroniza() abre sozinho */
async function buscaPri(){const u=N.user;L.modo='entrar';login('Buscando seus treinos…');await Promise.race([sincroniza(),new Promise(k=>setTimeout(k,8e3))]);
  if(N.user!=u)return N.user||login();if(!fora())return;if(N.e.puxou)return N.abre();L.modo='falhou';login()}
/* quem começou sem esperar a nuvem não apaga o que já havia nela: os ajustes se somam, e só o que foi mudado aqui vence */
function somaPri(a,b){if(b.id=='cfg'){const o={...b};for(const k in a)if(k!='u'&&a[k]!=={al:'curto',auto:true}[k])o[k]=a[k];return o}
  if(b.id=='pausaJ'){const t=x=>Array.isArray(x.p)?x.p:[];return{...b,x:0,p:[...t(b).filter(q=>q[1]),...t(a),...(t(a).some(q=>!q[1])?[]:t(b).filter(q=>!q[1]))].sort((x,y)=>x[0]-y[0])}}return null}
/* o mesmo treino aberto em dois aparelhos: vale o mais recente, e nenhuma série feita no outro se perde */
function juntaS(a,b){if(!a||!b||a.k!='s'||b.k!='s'||a.x||b.x||a.fim&&b.fim)return null;const [n,v]=(a.u||0)>(b.u||0)?[a,b]:[b,a],o=clone(n),vi={},feita=e=>e.sets.some(q=>q.ok);
  for(const e of v.ex){const k=nk(e.n),i=vi[k]=(vi[k]??-1)+1,m=o.ex.filter(x=>nk(x.n)==k)[i];
    if(!m){if(feita(e))o.ex.push(clone(e));continue}
    e.sets.forEach((q,j)=>{if(!q.ok)return;if(!m.sets[j])m.sets.push(clone(q));else if(!m.sets[j].ok)m.sets[j]=clone(q)})}
  o.fim=a.fim||b.fim||0;if(o.fim)delete o.re;return o}
function entrou(F,u){N.user=null;if(!u){if(N.e.dentro){N.e.dentro=0;salvaN();grLimpa();if(ringing)A.calar();if(T.run)A.zera();calaVoz();L.modo='entrar';render(1)}return}
  const segue=async()=>{N.user=u;if(N.e.uid!=u.uid)soltaRk(u.uid);Object.assign(RK,{l:null,t:{}});N.e.uid=u.uid;N.e.email=u.email||'';salvaN();if(!fora()){if(ui.tab=='perfil'&&!ocupado())render();return sincroniza()}
    /* primeira vez neste aparelho: espera os treinos chegarem para não abrir vazio */
    N.abre=()=>{if(N.user!=u||!fora())return;N.e.dentro=1;salvaN();if(L.nome&&!cfg().nick){const c=cfg();c.nick=L.nome;put(c)}Object.assign(L,{modo:'entrar',nome:'',email:'',senha:'',erro:'',aviso:'',indo:''});ui.tab='treino';render(1);grMostraConv()};
    await buscaPri()};
  if(!N.e.uid||N.e.uid==u.uid)return segue();
  /* os treinos deste aparelho são de outra conta: não misturar */
  const n=faltam().length,troca=()=>{limpaAparelho();segue();render(1)},cancela=['Cancelar',()=>F.signOut(F.auth)];
  pergunta('Trocar de conta?',(n?'Este aparelho tem '+n+(n==1?' registro':' registros')+' de outra conta que ainda não '+(n==1?'foi salvo':'foram salvos')+' na nuvem. ':'Os treinos da outra conta já estão salvos na nuvem dela. ')+
    'Este aparelho vai mostrar só os treinos de '+u.email+'.',n?[['Salvar cópia e trocar',()=>{A.salvaArq();troca()}],['Trocar e perder esses registros',troca],cancela]:[['Trocar de conta',troca],cancela]);login()}
/* o ranking é de uma conta só: quem entra depois neste aparelho não herda o nome nem o XP de ninguém. Sem mudar u, a escolha salva na nuvem continua valendo */
function soltaRk(id){const c=items.cfg;if(c?.rk&&c.rkU!=id){c.rk=false;delete c.rkn;delete c.rkU;jset('mt.items',items)}}
/* tira tudo o que é da pessoa deste aparelho */
function limpaAparelho(){if(ringing)A.calar();if(T.run)A.zera();calaVoz();items={};GC=null;ui=Object.assign({},UI0);T={dur:60,end:0,left:60,run:false,rest:''};C={run:false,t0:0,acc:0};
  N.e={uid:'',visto:0,env:{},dentro:0,puxou:0};clearTimeout(N.tm);N.tm=0;clearTimeout(N.rt);Object.assign(RK,{l:null,t:{},oc:{}});meu=null;meuNome='';
  jset('mt.items',items);saveUI();saveT();salvaN();spEsquece();for(const k of ['mt.ruins','mt.oculta'])try{localStorage.removeItem(k)}catch{}idb('readwrite',q=>q.delete('m')).catch(()=>{});grLimpa(1)}
/* apagar a conta: o login é confirmado antes de qualquer coisa sumir, porque o Firebase recusa apagar com login antigo */
function pedeSenha(erro){return new Promise(k=>{$('dlg').innerHTML=`<div class="stack"><h2>Confirme sua senha</h2><p>Falta só isso para apagar a conta ${esc(N.user?.email||'')}.</p>
  <label>Senha<input id="csenha" type="password" autocomplete="current-password" aria-describedby="cmsg" ${erro?'aria-invalid="true"':''}></label><p id="cmsg" role="alert" class="erro">${esc(erro||'')}</p>
  <button class="big pri" data-o="ok">Confirmar e apagar</button><button data-o="x">Cancelar</button></div>`;const c=$('csenha');
  abreDlg(o=>k(o=='ok'?c.value:null));c.onkeydown=e=>{if(e.key=='Enter')$('dlg').querySelector('[data-o=ok]').click()};c.focus()})}
async function confirmaLogin(F,u){if(u.providerData.some(p=>p.providerId=='google.com')){await F.reauthenticateWithPopup(u,new F.GoogleAuthProvider());return true}
  for(let erro='';;){const v=await pedeSenha(erro);if(v==null)return false;if(!v){erro='Digite sua senha.';continue}
    try{await F.reauthenticateWithCredential(u,F.EmailAuthProvider.credential(u.email,v));return true}
    catch(e){if(!/wrong-password|invalid-credential/.test(e?.code||''))throw e;erro='A senha não confere.'}}}
async function apagaConta(daqui){const u=N.user;if(!u)return toast('Espere o app conectar à sua conta e tente de novo.');let F;
  try{F=await carregaFB();if(!await confirmaLogin(F,u))return toast('Nada foi apagado.')}
  catch(e){const c=e?.code||'';return toast((/closed-by-user|cancelled/.test(c)?'':/user-mismatch/.test(c)?'Essa não é a conta conectada aqui. ':/too-many|blocked/.test(c)?erroTxt(e)+' ':'Não consegui confirmar o login. ')+'Nada foi apagado.')}
  toast('Apagando sua conta…');
  try{await grTudoFora(F);await N.vez;clearTimeout(N.tm);N.tm=0;clearTimeout(N.rt);const it=F.collection(F.db,'pessoas',u.uid,'itens');N.user=null;
    await F.deleteDoc(F.doc(F.db,'ranking',u.uid));const d=(await F.getDocs(it)).docs;
    for(let i=0;i<d.length;i+=100){const b=F.writeBatch(F.db);d.slice(i,i+100).forEach(x=>b.delete(x.ref));await b.commit()}
    await F.deleteUser(u)}
  catch{/* a conta continua: o que está aqui volta a valer como não enviado */
    N.user=F.auth.currentUser;Object.assign(N.e,{env:{},visto:0,rk:''});salvaN();render();return toast('Não consegui apagar tudo, e sua conta ainda existe. Confira a internet e tente de novo.')}
  if(daqui)limpaAparelho();else{N.e={uid:'',visto:0,env:{},dentro:0,puxou:0};soltaRk('');salvaN();grEsquece()}
  L.modo='entrar';render(1);toast(daqui?'Conta e treinos apagados':'Conta apagada. Os treinos continuam só neste aparelho.')}
/* cada série marcada já está no aparelho; para a nuvem elas vão juntas, a cada 2 min, ao terminar o treino ou ao sair do app */
function enviaLogo(ms=900,id=''){if(!N.user)return;const s=items[id],junta=s?.k=='s'&&!s.fim&&!s.x,q=junta?12e4:Math.max(ms,900),em=Date.now()+q;
  if(junta&&(N.vez||N.tm&&N.em<=em)){if(N.vez&&!N.tm)N.tm=setTimeout(sincroniza,q),N.em=em;return}
  clearTimeout(N.tm);N.em=em;N.tm=setTimeout(sincroniza,q);nuSt(junta?'junta':'indo')}
/* primeiro traz o que mudou em outros aparelhos, depois envia o que falta; uma volta por vez */
function sincroniza(){if(!N.user)return;if(N.vez){N.dnv=1;return N.vez}clearTimeout(N.tm);N.tm=0;nuSt('indo');const u=N.user;
  return N.vez=(async()=>{const F=await carregaFB(),col=itensDe(F),eu=()=>N.user==u;
    const q=await F.getDocs(F.query(col,F.where('s','>',F.Timestamp.fromMillis(Math.max(0,N.e.visto-6e4)))));if(!eu())return;let mud=false;
    for(const d of q.docs){const v=d.data(),env=N.e.env[d.id]||0;N.e.visto=Math.max(N.e.visto,v.s.toMillis());N.e.env[d.id]=Math.max(N.e.env[d.id]||0,v.u);
      const meu=!N.e.puxou&&items[d.id];if(meu&&!meu.x&&/^(cfg|pausaJ)$/.test(d.id)){try{const o=somaPri(meu,confere(JSON.parse(v.j)));o.u=Math.max(Date.now(),v.u+1,(meu.u||0)+1);items[d.id]=o;mud=true;continue}catch{}}
      /* os dois lados mudaram desde a última volta */
      if(items[d.id]?.k=='s'&&items[d.id].u>env&&v.u>env&&items[d.id].u!=v.u)try{const o=juntaS(items[d.id],confere(JSON.parse(v.j)));if(o){o.u=Math.max(Date.now(),v.u+1,items[d.id].u+1);items[d.id]=o;mud=true;continue}}catch{}
      if((items[d.id]?.u||0)<v.u){try{const it=confere(JSON.parse(v.j));if(it.id===d.id){items[d.id]=it;mud=true}}catch{}}}
    if(mud){GC=null;jset('mt.items',items);if(!ocupado())render()}N.e.puxou=1;salvaN();if(L.modo=='falhou'&&fora())N.abre?.();
    const l=faltam().map(clone);for(let i=0;i<l.length;i+=100){const b=F.writeBatch(F.db),p=l.slice(i,i+100);for(const it of p)b.set(F.doc(col,it.id),{j:JSON.stringify(it),u:it.u||1,s:F.serverTimestamp()});await b.commit();if(!eu())return;for(const it of p)N.e.env[it.id]=it.u||1;salvaN()}
    nuSt('');N.lido=Date.now();if(mud)usaExtras();await mandaRk(F).catch(()=>{});grSinc(F).catch(()=>{})})().catch(()=>{if(N.user==u){nuSt('erro');clearTimeout(N.tm);N.em=Date.now()+3e4;N.tm=setTimeout(sincroniza,3e4)}}).finally(()=>{N.vez=null;if(N.dnv){N.dnv=0;enviaLogo()}})}
function ligaNuvem(){if(!N.on)return;if(N.e.uid)carregaFB().catch(()=>nuSt('erro'));
  addEventListener('online',()=>N.e.uid&&carregaFB().then(sincroniza).catch(()=>{}));document.addEventListener('visibilitychange',()=>{if(N.user){if(faltam().length||!document.hidden&&Date.now()-(N.lido||0)>6e4)sincroniza()}else if(N.e.uid&&!document.hidden)carregaFB().catch(()=>nuSt('erro'))})}
/* linhas de Configurações: yLin = linha que se toca; yFix = texto com um botão pequeno ao lado */
const yLin=(a,t,p='',c='')=>`<button class="yl ${c}" data-a="${a}"><span class="g">${t}${p?`<small>${p}</small>`:''}</span>${c?'':ico('ir')}</button>`,yFix=(t,p,a='',b='')=>`<div class="yl"><span class="g">${t}${p}</span>${a?`<button class="yb" data-a="${a}">${b}</button>`:''}</div>`;
const contaHTML=()=>!N.on?'':`<div class="yl"><span class="g">${esc(N.user?.email||N.e.email||'Sua conta')}<small id="nux" role="status">${nuTxt()}</small></span></div>`;
const contaSai=()=>N.on&&N.user?`<div class="yp"><button class="txt" data-a="sai">Sair da conta</button><button class="txt" data-a="apagaNuvem">Apagar minha conta</button></div>`:'';
/* ---------- tela de entrada ---------- */
const L={modo:'entrar',nome:'',email:'',senha:'',ver:0,erro:'',aviso:'',indo:''};
const login=(indo='',erro='',aviso='')=>{Object.assign(L,{indo,erro,aviso});if(fora())render()};
const ERROS={'invalid-credential':'E-mail ou senha não conferem. Se a sua conta é do Google, use "Entrar com Google".','email-already-in-use':'Já existe uma conta com esse e-mail. Entre com a senha dela ou com o Google.','invalid-email':'Confira o e-mail. Ele parece incompleto.','weak-password':'A senha precisa ter pelo menos 8 caracteres.','too-many-requests':'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.','operation-not-allowed':'A entrada com e-mail e senha ainda não está ligada. Use "Entrar com Google".','user-disabled':'Essa conta foi desativada.','popup-blocked':'O navegador bloqueou a janela do Google. Toque de novo.'};
ERROS['wrong-password']=ERROS['user-not-found']=ERROS['invalid-credential'];
const erroTxt=e=>ERROS[String(e?.code||'').replace('auth/','')]||'Não consegui conectar. Confira a internet e tente de novo.';
/* o Google só abre a janela de login logo após o toque, então a biblioteca já fica carregada nesta tela */
const falhouHTML=()=>`<section class="ent stack"><h1>Não consegui buscar seus treinos</h1><p>Eles continuam guardados na sua conta. Confira a internet e tente de novo.</p><p class="mut">Se eles chegarem enquanto isso, o app abre sozinho.</p>
  <button class="big pri" data-a="buscaDnv">Tentar de novo</button><button class="big" data-a="semNuvem">Começar sem eles</button><p class="mut">Se começar sem eles, os treinos aparecem quando a conexão voltar. Não crie as fichas de novo.</p><button class="txt" data-a="outraConta">Usar outra conta</button></section>`;
const entradaHTML=()=>{if(L.modo=='priv')return V.privacidade();if(L.modo=='falhou')return falhouHTML();if(!L.indo)carregaFB().catch(()=>{});const m=L.modo,cr=m=='criar',es=m=='esqueci',d=L.indo?'disabled':'',n=Object.values(items).filter(i=>!i.x&&(i.k=='t'||i.k=='s')).length;
  return `<form class="ent stack" id="ent" novalidate><div class="entl">${z(`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17a8 8 0 0 1 16 0zM2 20h20M12 9V5M9 5h6"/></svg>`,logo)}<p class="fx">${nome()}</p></div>
  <h1>${cr?'Criar conta':es?'Esqueci a senha':'Entre para treinar'}</h1><p class="mut">${es?'Digite seu e-mail e enviamos um link para criar outra senha.':'Seus treinos, cargas e nível ficam salvos na sua conta e voltam em qualquer celular.'}</p>
  ${n&&!N.e.uid&&!es?'<p class="entn">Os treinos que já estão neste aparelho vão junto para a sua conta.</p>':''}
  ${es?'':`<button type="button" class="big ggl" data-a="entra" ${d}><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6C44.4 38 47 32 47 24.6z"/><path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.8 24c0-1.6.3-3.1.8-4.6l-8-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z"/></svg>Entrar com Google</button><p class="entou"><span>ou com e-mail</span></p>`}
  ${cr?`<label>Seu nome<input id="lnome" autocomplete="given-name" maxlength="24" value="${esc(L.nome)}" placeholder="Como quer ser chamado" ${d}></label>`:''}
  <label>E-mail<input id="lemail" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(L.email)}" aria-describedby="lmsg" ${d}></label>
  ${es?'':`<div class="ents"><label for="lsenha">Senha</label><div class="row"><input id="lsenha" type="${L.ver?'text':'password'}" autocomplete="${cr?'new-password':'current-password'}" autocapitalize="none" spellcheck="false" value="${esc(L.senha)}" ${cr?'placeholder="Pelo menos 8 caracteres"':''} aria-describedby="lmsg" ${d}><button type="button" data-a="verSenha" aria-pressed="${!!L.ver}" aria-label="Mostrar senha">${L.ver?'Ocultar':'Mostrar'}</button></div></div>`}
  <p id="lmsg" role="status" class="${L.erro?'erro':'mut'}">${esc(L.erro||L.indo||L.aviso)}</p>
  <button class="big pri" ${d}>${cr?'Criar conta':es?'Enviar link':'Entrar'}</button>
  ${m=='entrar'?`<button type="button" class="big" data-a="modoL" data-v="criar" ${d}>Criar conta com e-mail</button><button type="button" class="txt" data-a="modoL" data-v="esqueci" ${d}>Esqueci a senha</button>`:`<button type="button" class="txt" data-a="modoL" data-v="entrar" ${d}>Já tenho conta</button>`}
  <button type="button" class="txt" data-a="privacidade">Privacidade: o que o app guarda</button></form>`};
document.addEventListener('input',e=>{const k={lnome:'nome',lemail:'email',lsenha:'senha'}[e.target.id];if(k)L[k]=e.target.value});
document.addEventListener('submit',async e=>{if(e.target.id!='ent')return;e.preventDefault();if(L.indo)return;
  for(const [i,k] of [['lnome','nome'],['lemail','email'],['lsenha','senha']])if($(i))L[k]=$(i).value;L.nome=L.nome.trim();L.email=L.email.trim();
  const falha=(t,i)=>{login('',t);const c=$(i);if(c){c.setAttribute('aria-invalid','true');c.focus()}};
  if(!/^\S+@\S+\.\S+$/.test(L.email))return falha(L.email?ERROS['invalid-email']:'Digite seu e-mail.','lemail');
  if(L.modo!='esqueci'&&!L.senha)return falha('Digite sua senha.','lsenha');if(L.modo=='criar'&&L.senha.length<8)return falha(ERROS['weak-password'],'lsenha');
  const m=L.modo;login(m=='criar'?'Criando sua conta…':m=='esqueci'?'Enviando…':'Entrando…');
  try{const F=await carregaFB();if(m=='esqueci'){await F.sendPasswordResetEmail(F.auth,L.email);L.modo='entrar';return login('','','Se existe uma conta com senha nesse e-mail, o link chega em alguns minutos. Olhe também o spam.')}
    const c=(await F[m=='criar'?'createUserWithEmailAndPassword':'signInWithEmailAndPassword'](F.auth,L.email,L.senha)).user;
    /* confirmar o e-mail não trava ninguém: serve para recuperar a senha depois */if(m=='criar')F.sendEmailVerification(c).then(()=>toast('Conta criada. Enviamos um e-mail para você confirmar o endereço.')).catch(()=>{});if(N.user?.uid!=c.uid&&$('dlg').hidden)entrou(F,c)}
  catch(x){if(m=='esqueci'&&/user-not-found/.test(x?.code)){L.modo='entrar';return login('','','Se existe uma conta com senha nesse e-mail, o link chega em alguns minutos. Olhe também o spam.')}login('',erroTxt(x))}});
