/* ---------- grupo de amigos: telas. Os dados vêm da camada GR; aqui nada se inventa ----------
   Tudo o que vem de outra pessoa passa por tgT (texto), +x||0 (número) ou uma lista fechada (cor, foto, reação). */
const TG={n:40,rg:'',fu:{},aberto:'',url:'',blob:null,cam:0,indo:[],rot:{},nv:'',posta:0,erro:'',m:null,dia:'',np:10,h:new WeakMap()};
const tgOk=()=>N.on&&typeof grLista=='function',tgL=()=>tgOk()?grLista():[],tgG=g=>GR.g?.[g],tgEu=()=>N.user?.uid||N.e.uid;
const tgId=()=>{const l=tgL();if(l.some(g=>g.id==ui.gid))return ui.gid;const a=l.length&&typeof grAtual=='function'?grAtual():'';const id=a?.id||a;return l.some(g=>g.id==id)?id:l[0]?.id||''};
const tgT=t=>esc(String(t??'').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'')),tgErro=(e,p)=>e?.txt||p||'Não deu certo agora. Confira a internet e tente de novo.';
const tgN=m=>m?nomeRk(m.n):'Saiu do grupo',tgM=(g,u)=>tgG(g)?.m?.[u],tgPid=q=>String(q.id??q.pid),tgMs=t=>+(t?.toMillis?.()??t)||0,tgS=q=>tgMs(q.e)||tgMs(q.s);
const TGF=/^data:image\/jpeg;base64,[\w+/=]+$/,tgFoto=m=>typeof m?.f=='string'&&TGF.test(m.f)?m.f:'';
const tgAv=(m,x='')=>`<span class="gav" aria-hidden="true">${tgFoto(m)?`<img src="${tgFoto(m)}" alt="">`:esc([...tgN(m)][0]||'?').toUpperCase()}${x}</span>`;
const TGI={cam:'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.500 3.500 0 1 0 0 7a3.500 3.500 0 0 0 0-7',lixo:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',env:'M4 12L20 4l-5 16-3.500-6.500zM11.500 13.500L20 4',
  conv:'M10 11a4 4 0 1 0 0-8a4 4 0 0 0 0 8M3 20c.5-4 3-6 7-6M18 13v7M14.500 16.500h7'};
const tgI=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${TGI[k]}"/></svg>`,TGR=['💪','🔥','👏','😂','❤️'];
const tgHora=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),tgDia=t=>{const d=dias(t);return d=='hoje'||d=='ontem'?maiu(d):maiu(dtl(t))};
const tgData=d=>/^\d{4}-\d\d-\d\d$/.test(d)?new Date(d+'T12:00').getTime():0;
/* hora do post = e (quando chegou); s muda a cada reação */
/* resumo do treino: aceita texto ou objeto, com campos a mais ou a menos */
function tgRes(q){let j=q.j;try{if(typeof j=='string')j=JSON.parse(j)}catch{j=0}if(!j||typeof j!='object')j={};
  const n=(...k)=>{for(const x of k)if(typeof j[x]=='number'&&isFinite(j[x])&&j[x]>0)return Math.min(j[x],1e7);return 0},l=j.ex??j.exs??j.exercicios;
  const rc=j.rec??j.recs??j.recordes,ex=(Array.isArray(l)?l:[]).slice(0,60).filter(e=>e&&typeof e=='object');
  return{min:n('min'),ser:n('ser','series','ns'),kg:n('kg','vol'),km:n('km'),rec:Array.isArray(rc)?rc.length:Math.min(+rc||0,99),ex}}
const grJ2=j=>{try{return(typeof j=='string'?JSON.parse(j):j)||{}}catch{return{}}};
/* carga e séries de um exercício do amigo, no que vier: número, texto ou lista de séries */
const tgExL=e=>{const n=x=>(typeof x=='number'&&isFinite(x)||typeof x=='string')&&String(x).trim()?String(typeof x=='number'?br(x):x).slice(0,60):'',S=Array.isArray(e.sets)?e.sets:0,s=n(S?S.length:e.s),r=n(e.r??e.reps);
  const kg=n(e.kg??(S&&Math.max(0,...S.map(q=>+q?.kg||0))||'')),k2=n(e.kg2);return[s&&r?s+' × '+r:s?s+(s=='1'?' série':' séries'):r,kg&&kg!='0'?kg+(k2&&k2!='0'?' + '+k2:'')+' kg':''].filter(Boolean).map(tgT)};
const tgExs=l=>`<ul class="exs">${l.map(e=>{const [a,b]=tgExL(e);return `<li><span>${tgT(e.n)}${a&&b?`<br><span class="mut">${a}</span>`:''}</span>${a?`<b>${b||a}</b>`:''}</li>`}).join('')}</ul>`;
/* os mesmos números, grandes, para o post e a foto em tela cheia */
const tgNum=r=>{const l=[r.min&&[horas0(r.min),'tempo'],r.km&&[br(r.km)+' km','distância'],r.ser&&[r.ser,r.ser==1?'série':'séries'],r.kg&&[mil(Math.round(r.kg))+' kg','carga total'],r.rec&&[r.rec,r.rec==1?'recorde':'recordes','rec']].filter(Boolean);
  return l.length?`<div class="gnu">${l.map(q=>`<p class="${q[2]||''}"><b>${q[0]}</b> <small>${q[1]}</small></p>`).join('')}</div>`:''};
const horas0=m=>m<60?Math.max(1,Math.round(m))+' min':Math.floor(m/60)+' h'+(Math.round(m%60)?' '+Math.round(m%60)+' min':'');
/* o treino que ainda dá para postar: até 2 dias depois. s.gp = grupos em que já foi, s.gn = a pessoa não quer lembrete */
const tgItem=id=>{const s=items[id];return s&&!s.x&&(s.k=='s'&&s.fim||s.k=='r')?s:null},tgNome=s=>s.k=='r'?s.tipo:s.nome;
const tgVale=s=>nDias(dia0(s.ini),dia0(Date.now()))<=2,tgJa=(s,g)=>!!s.gp?.includes?.(g)||typeof grJaPostou=='function'&&grJaPostou(g,s.id),tgFalta=s=>tgL().filter(g=>!tgJa(s,g.id));
const tgDaPara=()=>[...feitas(),...cardios()].filter(tgVale).sort((a,b)=>b.ini-a.ini);
const tgEntrei=g=>{const e=tgM(g,tgEu())?.e;return +(e?.toMillis?.()??e)||0};
const tgPend=()=>tgOk()&&typeof grPendentes=='function'?grPendentes()||[]:[];
function lembraPost(x=''){if(!tgL().length)return '';const s=tgDaPara().find(s=>!s.gn&&tgFalta(s).length==tgL().length&&tgL().some(g=>(s.fim||s.ini)>=tgEntrei(g.id)));if(!s)return '';
  return `<section class="card lbp"><div><h2>Falta a foto de ${esc(tgNome(s))}</h2><p class="mut">${maiu(dias(s.ini))}. ${z('Sem foto no grupo, o dia não conta no placar.','Sem foto, ninguém no grupo acredita. Nem eu.')}</p></div>
  <button class="${x} cam" data-a="grTira" data-v="${esc(s.id)}">${tgI('cam')}Tirar foto</button><button class="txt" data-a="grGal" data-v="${esc(s.id)}">Da galeria</button><button class="txt" data-a="grNao" data-v="${esc(s.id)}">Não postar</button></section>`}
/* ações no fim do treino e do cardio. A cor cheia vai para a foto; depois de postado, para o início */
function fimPost(id){const s=tgItem(id);if(!s||!tgL().length||!tgVale(s))return '';if(!tgFalta(s).length)return `<p class="gfr">${tgI('cam').replace('class="ico"','class="ico" style="vertical-align:-6px"')} Postado no grupo</p>`;
  return `<button class="big pri cam" data-a="grTira" data-v="${esc(id)}">${tgI('cam')}Tirar foto e postar no grupo</button><button class="txt" data-a="grGal" data-v="${esc(id)}">Escolher da galeria</button>`}
const fimPri=id=>{const s=tgItem(id);return !!s&&!!tgL().length&&tgVale(s)&&!!tgFalta(s).length};
function fimCardio(){const c=ui.cf&&tgItem(ui.cf);if(!c||ui.cl||ui.cd||!tgL().length)return '';const p=fimPri(c.id);
  return `<section class="sis stack" id="cfim"><div><p class="aba">${z('Missão cumprida',
  'Contrato cumprido')}</p><h1>${esc(c.tipo)}</h1><p>${mmss(c.seg)}${c.km?', '+br(c.km)+' km':''}</p></div>${fimPost(c.id)}<button class="big ${p?'':'pri'}" data-a="tab" data-v="treino">Voltar ao início</button><button class="txt" data-a="grCf">Registrar outro cardio</button></section>`}
/* ---------- grupo: a tela da aba ---------- */
V.grupo=()=>{const gid=tgId(),G=gid&&tgG(gid);if(!gid)return tgVazio();if(ui.gid!=gid){ui.gid=gid;ui.gv=''}
  if(!G||!Object.keys(G.m||{}).length)return tgCab(gid)+(G?.erro||GR.erro?tgAviso():'<p class="mut" role="status">Carregando o grupo…</p>');
  if(ui.gv=='perfil'&&tgM(gid,ui.gu))return tgPerfil(gid,ui.gu);if(ui.gv=='aj')return tgAjustes(gid);ui.gv='';
  const c=ui.gs=='c',n=c?0:TG.novo||0;
  return tgCab(gid)+`<div class="seg gsg" role="group" aria-label="Ver"><button data-a="grVer" data-v="p" aria-pressed="${!c}">Placar</button><button data-a="grVer" data-v="c" aria-pressed="${c}">Conversa${n?`<i aria-hidden="true">${n>99?'99+':n}</i><span class="sr">, ${plur(n,
  'novidade','novidades')}</span>`:''}</button></div>
  <div id="gav2">${tgAviso()}</div>`+(c?`<div class="gfe" id="gfe"></div>${tgCampo(gid)}`:`<div id="gpl">${tgPlacar(gid)}</div>`)};
function tgVazio(){return `<h1 style="padding:22px 0 14px">Grupo</h1>${GR.erro?tgAviso():''}<section class="sis stack"><div><h2 style="font-size:28px">${z('Treine com seus amigos','Monte seu esquadrão')}</h2>
  <p style="margin-top:8px">${z('Cada treino com foto vale um dia no placar. Ganha quem for mais vezes.','Foto do treino vale um dia no placar. Quem aparece mais, ganha. Quem falta, vira piada.')}</p></div>
  <button class="big pri" data-a="grCriar">Criar grupo</button><button class="big" data-a="grConv">Entrar com convite</button></section>`}
const tgCab=gid=>{const g=tgL().find(g=>g.id==gid)||{},n=tgT(tgG(gid)?.n||g.n||'Grupo');
  return `<header class="gcab"><button class="gnm" data-a="grTroca" aria-label="${n}. Trocar de grupo"><h1>${n}</h1>${ico('baixo')}</button><button class="ic" data-a="grConvite" aria-label="Convidar para o grupo">${tgI('conv')}</button><button class="ic cfgb" style="margin-left:0" data-a="grAj" aria-label="Ajustes do grupo">${GEAR}</button></header>`};
function tgAviso(){if(!navigator.onLine)return '<p class="gav2" role="status">Sem internet. Aqui está o que já tinha chegado.</p>';
  const G=tgG(tgId()),e=G?G.erro:GR.erro;return e?`<div class="gav2" role="status">${tgT(e.txt||(typeof e=='string'?e:'Não consegui buscar as novidades do grupo.'))}${G?'<button class="txt" data-a="grDeNovo">Tentar de novo</button>':''}</div>`:''}
/* ---------- placar ---------- */
const TGP={s:['Semana','nesta semana'],m:['Mês','neste mês'],a:['Ano','neste ano']},tgPos=n=>n+'º';
function tgPlacar(gid){const p=TGP[ui.gp]?ui.gp:'m',L=grPlacar(gid,p)||[],so=L.length<2,tem=L.filter(q=>q.dias>0),top=tem.slice(0,3),rs=L.filter(q=>!top.includes(q)),eu=L.find(q=>q.eu);
  const d=n=>plur(+n||0,'dia','dias'),nm=q=>tgT(tgN(tgM(gid,q.uid)||q)),pess=q=>`data-a="grPerfil" data-v="${esc(q.uid)}"`;
  const ab=`<div class="per" role="group" aria-label="Período do placar">${Object.entries(TGP).map(([k,t])=>`<button data-a="grPer" data-v="${k}" aria-pressed="${k==p}">${t[0]}</button>`).join('')}</div>`;
  const pod=top.length?`<ol class="pod">${top.map(q=>`<li class="p${+q.pos} ${q.eu?'eu':''}"><button ${pess(q)} aria-label="${tgPos(+q.pos)} lugar, ${nm(q)}${q.eu?', você':''}, ${d(q.dias)}. Ver perfil">${tgAv(tgM(gid,
  q.uid)||q)}<i class="ps">${tgPos(+q.pos)}</i><span class="n">${q.eu?'Você':nm(q)}</span>
    <span class="b"><b>${+q.dias||0}</b> ${q.dias==1?'dia':'dias'}</span></button></li>`).join('')}</ol>`:'';
  const li=q=>{const m=tgM(gid,q.uid),sq=grSeq(gid,q.uid)|0;return `<li class="${q.eu?'eu':''}"><button ${pess(q)}><span class="p">${q.dias>0?tgPos(+q.pos):'<span class="sr">Sem posição</span>–'}</span>${tgAv(m||q)}<span class="n">${nm(q)}${q.eu?' (você)':''}<small>${sq>1?sq+' semanas seguidas':'Nível '+(+m?.l||1)}</small></span><span class="d">${+q.dias||0} <small>${q.dias==1?'dia':'dias'}</small></span></button></li>`};
  const sem=so?[]:grPlacar(gid,'s')||[],tres=sem.filter(q=>q.dias>=3).length,metaG=sem.length?`<p class="gmt"><b>${tres} de ${sem.length}</b> já ${tres==1?'treinou':'treinaram'} 3 dias nesta semana</p>`:'';
  let fr='';if(!tem.length)fr=z('Ninguém pontuou '+TGP[p][1]+'. O primeiro treino com foto abre o placar.','Placar zerado '+TGP[p][1]+'. Alguém levanta desse sofá e tira uma foto.');
  else if(eu&&!so){const em=tem.filter(q=>q.pos==eu.pos).length>1,ac=tem.filter(q=>q.dias>eu.dias).at(-1);fr=!ac&&eu.dias?em?'Você divide a liderança':z('Você está na frente',
  'Você está na frente. Não olha para trás.'):ac?`Faltam ${d(ac.dias-eu.dias)} para alcançar ${tgN(tgM(gid,ac.uid)||ac)}`.replace('Faltam 1 ','Falta 1 '):''}
  return ab+(so?`<section class="card alto stack" style="margin-top:16px"><div><h2>Falta gente neste grupo</h2><p class="mut">Mande o convite. O placar começa quando seus amigos entrarem.</p></div><button class="big pri" data-a="grConvite">Convidar amigos</button></section>`:'')
   +pod+(fr?`<p class="gfr">${tgT(fr)}</p>`:'')+metaG+(rs.length?`<ol class="gls" ${top.length?`start="${top.length+1}"`:''}>${rs.map(li).join('')}</ol>`:'')
   +(so?'':`<div style="margin-top:16px">${lembraPost(so?'':'pri')}</div>`)+'<p class="mut" style="margin-top:14px">Conta um dia para cada dia com foto de treino ou cardio no grupo.</p>'}
/* ---------- conversa ---------- */
const PONTOS='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.500v.1M12 12v.1M12 18.500v.1" stroke-width="3.500"/></svg>';
const CARA='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.500 14c1 1.700 2.200 2.500 3.500 2.500s2.500-.8 3.500-2.500M9 9.500v.1M15 9.500v.1"/></svg>';
const tgUrl=(g,p)=>TG.fu[g+'/'+p]||'';
function tgReac(gid,q,msg,pode){const r=q.r&&typeof q.r=='object'?q.r:{},eu=tgEu(),p=tgPid(q),c=TGR.map(e=>[e,Object.entries(r).filter(([u,x])=>x==e&&tgM(gid,u)).map(([u])=>u)]).filter(x=>x[1].length),ab=TG.rg==p;
  if(msg&&!c.length&&!ab)return '';const bt=(e,l)=>`<button data-a="grRe" data-v="${esc(p)}" data-c="${e}" aria-pressed="${r[eu]==e}" aria-label="${e} ${l?l.map(u=>u==eu?'você':tgT(tgN(tgM(gid,u)))).join(', '):''}">${e}${l?' '+l.length:''}</button>`;
  return `<div class="grs ${ab?'ab':''}" role="group" aria-label="Reações">${ab?TGR.map(e=>bt(e)).join(''):c.map(([e,l])=>bt(e,
  l)).join('')}${ab&&pode?`<button class="rg" data-a="grApaga" data-v="${esc(p)}" aria-label="Apagar ${msg?'a mensagem':'o treino'}">${tgI('lixo')}</button>`:''}${msg&&!ab?'':`<button class="rg" data-a="grReg" data-v="${esc(p)}" aria-expanded="${ab}" aria-label="${ab?'Fechar as reações':'Reagir'}">${ab?ico('tira'):CARA}</button>`}</div>`}
function tgPost(gid,q,pend,jt){const p=tgPid(q),m=tgM(gid,q.u),eu=q.u==tgEu(),n=tgT(tgN(m)),h=tgS(q)?tgHora(tgS(q)):'',G=tgG(gid),pode=!pend&&(eu||G.dono==tgEu()),est=pend?'Vai quando a internet voltar':h;
  const lx=pode&&eu?`<button class="lix" data-a="grApaga" data-v="${esc(p)}" aria-label="Apagar seu treino, ${h}">${tgI('lixo')}</button>`:'',tx=q.tx?`<p class="gtx">${tgT(String(q.tx).slice(0,500))}</p>`:'';
  const op=pend?'':`<button class="lix" data-a="grReg" data-v="${esc(p)}" aria-expanded="${TG.rg==p}" aria-label="${eu?'Reagir ou apagar sua mensagem':'Reagir à mensagem de '+n}">${eu?PONTOS:CARA}</button>`;
  if(q.k!='t')return `<article class="gms ${eu?'eu':''} ${jt?'jt':''}" aria-label="Mensagem de ${eu?'você':n}, ${est}">${eu?op:`<button class="gpa" ${m?`data-a="grPerfil" data-v="${esc(q.u)}"`:'disabled'} aria-label="Perfil de ${n}">${tgAv(m)}</button>`}
  <div class="gbl">${eu?'':`<b>${n}</b>`}${tx}<small>${est}</small></div>${eu?'':op}${pend?'':tgReac(gid,q,1,pode)}</article>`;
  const r=tgRes(q),d=tgData(q.dia),ou=d&&tgS(q)&&iso(tgS(q))!=q.dia?', treino de '+dias(d):'',ti=tgT(String(q.ti||'Treino').slice(0,80)),u=tgUrl(gid,p),seg=/_\d$/.test(p);
  return `<article class="gp card" aria-label="${ti}, treino de ${eu?'você':n}, ${est}"><header class="gph"><button class="gpq" ${m?`data-a="grPerfil" data-v="${esc(q.u)}"`:'disabled'}>${tgAv(m)}<span class="g"><b>${eu?'Você':n}</b><small>${est}${ou}</small></span></button>${lx}</header>
  <button class="gft" data-a="grVe" data-v="${esc(p)}" aria-label="Foto do treino de ${eu?'você':n}. Abrir em tela cheia"><img ${u?`src="${esc(u)}"`:''} data-f="${esc(p)}" alt=""><span>Carregando a foto…</span>${q.g?'<i class="chip" style="font-style:normal">da galeria</i>':''}</button>
  <div class="gpc"><h3>${ti}</h3>${tgNum(r)}${tx}${musL(musOk(grJ2(q.j).m))}${seg?'<p class="mut">Mais um treino no mesmo dia. O dia conta uma vez.</p>':''}${r.ex.length?`<details data-k="${esc(p)}"><summary>Ver exercícios${ico('baixo')}</summary>${tgExs(r.ex)}</details>`:''}</div>${pend?'':tgReac(gid,
  q,0,pode&&!eu)}</article>`}
const tgVivos=gid=>(tgG(gid)?.p||[]).filter(q=>q&&!q.x&&(q.k=='t'||q.k=='m'));
/* lista de [chave, html]; o que não mudou não é redesenhado */
function tgFio(gid){const P=tgVivos(gid),v=P.slice(-TG.n),o=[],pd=tgPend().filter(q=>(q.gid??q.gr??gid)==gid);let dia='',an;
  if(P.length>v.length)o.push(['mais',`<button data-a="grMais">Ver anteriores</button>`]);
  if(!P.length&&!pd.length&&!TG.indo.length)o.push(['nada',`<div class="card stack" style="margin-top:8px"><h2>${z('Ninguém postou ainda','Silêncio constrangedor')}</h2><p class="mut">${z('Termine um treino, tire a foto e ela aparece aqui.',
  'Termina um treino, tira a foto e quebra o gelo.')}</p></div>`]);
  for(const q of v){const t=tgS(q),d=iso(t||Date.now()),jt=an&&d==dia&&q.k!='t'&&an.k!='t'&&q.u==an.u&&t-tgS(an)<6e5&&tgPid(q)!=TG.nv;an=q;if(d!=dia){dia=d;o.push(['d'+d,`<h2 class="gdia" style="font-family:inherit">${tgDia(t||Date.now())}</h2>`])}if(tgPid(q)==TG.nv)o.push(['nv','<p class="gdia nova">Novas</p>']);o.push(['p'+tgPid(q),tgPost(gid,q,0,jt)])}
  for(const q of pd)o.push(['w'+tgPid(q),tgPost(gid,{u:tgEu(),...q},1)]);
  for(const q of TG.indo)if(q.gid==gid&&!pd.some(x=>x.tx==q.tx))o.push(['i'+q.i,`<article class="gms eu"><div class="gbl"><p class="gtx">${esc(q.tx)}</p><small>Enviando…</small></div></article>`]);return o}
const tgFim=()=>document.documentElement.scrollHeight-innerHeight-scrollY<160,tgDesce=()=>scrollTo(0,document.documentElement.scrollHeight);
function tgPoeFio(fim){const b=$('gfe'),gid=ui.gid;if(!b||!tgG(gid))return;const no=fim??tgFim(),velho=new Map([...b.children].map(x=>[x.dataset.k,x])),tinha=b.lastElementChild?.dataset.k,nd=[];
  /* referência: o primeiro item à vista fica no mesmo lugar */
  const ref=!no&&[...b.children].find(x=>x.matches('article')&&x.getBoundingClientRect().bottom>60),y=ref&&ref.getBoundingClientRect().top,fo=document.activeElement,fs=b.contains(fo)&&fo.dataset.a?`[data-a="${fo.dataset.a}"][data-v="${CSS.escape(fo.dataset.v||'')}"]`:'';
  for(const [k,h] of tgFio(gid)){let x=velho.get(k);if(!x||TG.h.get(x)!=h){const t=document.createElement('template');t.innerHTML=h;const a=t.content.firstElementChild;a.dataset.k=k;TG.h.set(a,h);
  if(x?.querySelector('details')?.open)a.querySelector('details')?.setAttribute('open','');x=a}nd.push(x)}
  const mudou=nd.length!=b.children.length||nd.some((x,i)=>x!=b.children[i]);if(mudou)b.replaceChildren(...nd);
  if(mudou&&fs&&document.activeElement!=fo)b.querySelector(fs)?.focus({preventScroll:true});else if(mudou&&fo?.isConnected&&b.contains(fo))fo.focus({preventScroll:true});
  tgCor(b);tgOlha();if(no)tgDesce();else if(ref&&ref.isConnected&&y!=null)scrollBy(0,ref.getBoundingClientRect().top-y);
  if(tinha&&nd.at(-1)?.dataset.k!=tinha){const q=tgVivos(gid).at(-1);if(q&&q.u!=tgEu()&&'p'+tgPid(q)==nd.at(-1)?.dataset.k)$('anun').textContent=(q.k=='t'?'Novo treino de ':'Nova mensagem de ')+tgN(tgM(gid,q.u))}
  if(!no&&tinha&&nd.at(-1)?.dataset.k!=tinha&&nd.at(-1)?.dataset.k[0]=='p')tgBaixo(1)}
/* a peça da música ganha a cor da capa. Muda só o estilo, depois de montada: o HTML guardado para comparar não muda */
function tgCor(b){for(const a of b.querySelectorAll('a.mus:not([data-l])')){a.dataset.l=1;const c=a.querySelector('.cpa')?.src;if(c)luzDe({i:c,c}).then(c=>{if(c!='#0000')a.style.setProperty('--m',c)})}}
function tgBaixo(on){const b=$('gdn');if(b)b.hidden=!on}
addEventListener('scroll',()=>{if($('gdn')&&!$('gdn').hidden&&tgFim())tgBaixo(0)},{passive:true});
const tgCampo=gid=>`<button class="gdn" id="gdn" data-a="grFim" hidden>${ico('baixo')}Novidades</button><div class="gcp"><form id="gfm"><button type="button" data-a="grEsc" aria-label="Postar um treino com foto">${tgI('cam')}</button><textarea id="gmsg" data-i="gmsg" rows="1" maxlength="500" placeholder="${z('Mensagem para o grupo',
  'Fala, esquadrão')}" aria-label="Mensagem para o grupo">${esc(ui.gtx?.[gid]||'')}</textarea><button class="env" aria-label="Enviar mensagem">${tgI('env')}</button></form></div>`;
/* fotos: só as que estão perto da tela são buscadas */
let tgOb=null;
function tgOlha(){tgOb?.disconnect();const l=[...document.querySelectorAll('#app img[data-f]:not([src])')];if(!l.length)return;tgOb??=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){tgOb.unobserve(e.target);tgPegaF(e.target)}},{rootMargin:'500px 0px'});
  l.forEach(x=>tgOb.observe(x))}
async function tgPegaF(i){const g=ui.gid,p=i.dataset.f,tx=t=>{const s=i.nextElementSibling;if(s)s.textContent=t};
  try{const u=await grFoto(g,p);if(!u)throw 0;TG.fu[g+'/'+p]=u;for(const x of document.querySelectorAll('#app img[data-f]'))if(x.dataset.f==p&&ui.gid==g)x.src=u}catch{tx(navigator.onLine?'A foto não chegou. Toque para tentar de novo.':'A foto aparece quando a internet voltar.')}}
/* endereço que deixou de valer: busca a foto outra vez, uma vez só */
document.addEventListener('error',e=>{const i=e.target;if(!i.matches?.('img[data-f][src]'))return;const k=ui.gid+'/'+i.dataset.f;delete TG.fu[k];i.removeAttribute('src');if(!i.dataset.t){i.dataset.t=1;tgPegaF(i)}},true);
/* a camada GR chama a cada busca: muda o fio, o placar e o contador, nunca o campo de mensagem */
function grPinta(){tgConta();if(ui.tab!='grupo'||poVe()||fora())return;const l=tgL().map(g=>g.id+!!tgG(g.id)).join();
  if(l!=TG.l){if(document.activeElement?.id=='gmsg'&&tgG(ui.gid))return tgPoeFio();return render()}
  const a=$('gav2'),h=tgAviso();if(a&&TG.h.get(a)!=h){a.innerHTML=h;TG.h.set(a,h)}
  if($('gfe'))tgPoeFio();else if($('gpl')){const b=$('gpl'),h=tgPlacar(ui.gid);if(TG.h.get(b)!=h){const f=document.activeElement,s=b.contains(f)&&f.dataset.a?`[data-a="${f.dataset.a}"][data-v="${CSS.escape(f.dataset.v||'')}"]`:'';b.innerHTML=h;TG.h.set(b,h);
  if(s)b.querySelector(s)?.focus({preventScroll:true})}}}
function tgConta(){const b=$('navg');if(!b)return;const n=tgOk()&&tgL().length&&ui.tab!='grupo'?+grNovos()||0:0,t=n>99?'99+':String(n);b.hidden=!n;b.innerHTML=n?`<span aria-hidden="true">${t}</span><span class="sr">, ${plur(n,'novidade','novidades')}</span>`:'';
  b.parentNode.hidden=!N.on}
/* depois de cada desenho: liga ou desliga a busca de 15 s e põe o fio no lugar */
/* com a câmera aberta, ui.po já existe, mas a tela de postar ainda não aparece */
const poVe=()=>!!ui.po&&!!(ui.po.ab||!TG.cam);
function tgTela(topo){const on=ui.tab=='grupo'&&!poVe()&&!fora(),g=on?tgId():'';TG.l=tgL().map(g=>g.id+!!tgG(g.id)).join();
  if(g!=TG.aberto){const a=TG.aberto;TG.aberto=g;if(g){tgNovas(g);if(topo||!a)TG.n=40;if(ui.gs!='c'&&TG.novo)render();grAbre(g)}else if(tgOk())grFecha()}
  if($('gfe')){tgPoeFio(topo?true:undefined);const nv=topo&&document.querySelector('#gfe [data-k=nv]');if(nv&&nv.getBoundingClientRect().top<70)scrollBy(0,nv.getBoundingClientRect().top-70)}
  else tgOlha();if(ui.po)tgVoltouPo();else if(TG.blob||!TG.lim){TG.lim=1;tgPoeB(null);idb('readwrite',s=>s.delete('gpo')).catch(()=>{})}if(!$('gmsg'))document.body.classList.remove('digita');tgConta()}
/* onde começam as novidades, antes de a tela aberta marcar tudo como visto */
function tgNovas(g){const n=+(tgG(g)?.novo??tgL().find(x=>x.id==g)?.novo)||0,l=tgVivos(g).filter(q=>q.u!=tgEu());TG.novo=Math.min(n,l.length);TG.nv=TG.novo?tgPid(l[l.length-TG.novo]):''}
/* teclado aberto: em parte dos aparelhos ele cobre a página em vez de encolher */
const tgTec=()=>{const v=visualViewport;if(v)document.body.style.setProperty('--tec',Math.max(0,Math.round(innerHeight-v.height-v.offsetTop))+'px')};
visualViewport?.addEventListener('resize',tgTec);
/* quem estava no fim da conversa continua no fim quando o teclado abre */
for(const v of [window,visualViewport])v?.addEventListener('resize',()=>{if(TG.fd&&document.body.classList.contains('digita'))requestAnimationFrame(tgDesce)});
addEventListener('touchmove',()=>{TG.fd=0},{passive:true});
visualViewport?.addEventListener('scroll',tgTec);
document.addEventListener('focusin',e=>{if(e.target.id!='gmsg')return;TG.fd=tgFim();tgTec();document.body.classList.add('digita');if(TG.fd)setTimeout(()=>TG.fd&&tgDesce(),250)});
document.addEventListener('focusout',e=>{if(e.target.id=='gmsg')setTimeout(()=>{if(document.activeElement?.id!='gmsg')document.body.classList.remove('digita')},120)});
/* tocar em Enviar não fecha o teclado */
document.addEventListener('pointerdown',e=>{if(e.target.closest('.gcp .env'))e.preventDefault()});document.addEventListener('mousedown',e=>{if(e.target.closest('.gcp .env'))e.preventDefault()});
document.addEventListener('submit',e=>{if(e.target.id!='gfm')return;e.preventDefault();tgEnvia()});
document.addEventListener('input',e=>{const t=e.target;if(t.id=='gmsg'){(ui.gtx??={})[ui.gid]=t.value;saveUI()}else if(t.id=='potx'&&ui.po){ui.po.tx=t.value;saveUI()}else if(t.dataset.i=='pog'&&ui.po){const g=t.dataset.v,a=new Set(ui.po.gs);t.checked?a.add(g):a.delete(g);
  ui.po.gs=[...a];saveUI()}});
async function tgEnvia(){const c=$('gmsg'),gid=ui.gid,tx=c.value.trim();if(!tx)return c.focus();const q={gid,tx,i:uid('m')};c.value='';(ui.gtx??={})[gid]='';saveUI();TG.indo.push(q);TG.nv='';tgPoeFio(true);
  try{await grMsg(gid,tx)}catch(e){/* o texto volta para o campo, sem apagar o que já foi escrito depois */const v=ui.gtx[gid];ui.gtx[gid]=(tx+(v?'\n'+v:'')).slice(0,500);saveUI();if($('gmsg')&&ui.gid==gid)$('gmsg').value=ui.gtx[gid];
  toast(tgErro(e,'A mensagem não foi enviada. Ela voltou para o campo.'))}
  TG.indo=TG.indo.filter(x=>x!=q);if(ui.gid==gid&&$('gfe'))tgPoeFio(true)}
/* ---------- perfil do amigo ---------- */
const tgTopo=(t,h='h2')=>`<div class="row" style="padding:12px 0"><button class="ic" data-a="grVolta" aria-label="Voltar para o grupo">${ico('volta')}</button><${h} class="g" style="font-size:20px">${t}</${h}></div>`;
function tgPerfil(gid,u){const m=tgM(gid,u),eu=u==tgEu(),n=tgT(tgN(m)),nv=Math.min(999,Math.max(1,+m.l||1)),rk=RANKS.some(r=>r[0]==m.r)?m.r:rank(nv),D=new Set(grDias(gid,u)||[]),ma=mk(Date.now()),mm=Math.min(ma,TG.m??ma),a=iniMes(mm),b=iniMes(mm+1),pf=iso(a).slice(0,7),
  hj=dia0(Date.now());
  const T=tgVivos(gid).filter(q=>q.k=='t'&&q.u==u).reverse(),noM=[...D].filter(d=>String(d).startsWith(pf)).length,pl=(grPlacar(gid,'m')||[]).find(q=>q.uid==u),sq=grSeq(gid,u)|0,mAt=[...D].filter(d=>String(d).startsWith(iso(iniMes(ma)).slice(0,7))).length;
  let h='';for(let i=(new Date(a).getDay()+6)%7;i>0;i--)h+='<span></span>';
  for(const d=new Date(a);+d<b;d.setDate(d.getDate()+1)){const t=+d,k=iso(t),o=t==hj?' hoje':'',f=D.has(k);
  h+=f?`<button class="tr1${o}" style="--c:var(--acc);--t:var(--bg)" data-a="grDia" data-v="${k}" aria-pressed="${TG.dia==k}" aria-label="${d.getDate()} de ${nMes(mm).toLowerCase()}: treinou">${d.getDate()}</button>`:`<span class="${t>hj?'fut':''}${o}">${d.getDate()}</span>`}
  const ini=Math.min(ma,mk(Math.min(+(m.e?.toMillis?.()??m.e)||Date.now(),...[...D].map(tgData).filter(Boolean)))),L=TG.dia?T.filter(q=>q.dia==TG.dia):T.slice(0,TG.np);
  return tgTopo(eu?'Seu perfil no grupo':'Perfil')+`<div class="pfg"><section class="pf">${tgAv(m,emblema(rk)).replace('class="gav"',
  'class="gav gr"')}<div><h1>${n}</h1><p class="gold"><span class="sr">Rank ${rk}: </span>${rnome(nv)}</p><p class="mut">Nível ${nv}${m.q>0?', '+plTr(+m.q):''}</p></div></section>
  ${eu?'<p class="mut">É isto que o grupo vê de você.</p>':''}<div class="tres">${[[mAt,mAt==1?'dia no mês':'dias no mês'],[pl?.dias>0?tgPos(+pl.pos):'–','no placar do mês'],[sq,
  sq==1?'semana seguida':'semanas seguidas']].map(q=>`<p><b>${q[0]}</b><small>${q[1]}</small></p>`).join('')}</div>
  <section><div class="mes"><div class="g"><h2 id="gmT">${nMes(mm)}</h2><p class="mut">${noM?plur(noM,'dia treinado',
  'dias treinados'):'Nenhum treino postado'}</p></div><button class="ic" data-a="grMes" data-v="-1" aria-label="Mês anterior" ${mm>ini?'':'disabled'}>${ico('volta')}</button><button class="ic" data-a="grMes" data-v="1" aria-label="Próximo mês" ${mm<ma?'':'disabled'}>${ico('ir')}</button></div>
  <div class="cal cm" role="group" aria-label="Dias de ${nMes(mm).toLowerCase()}">${[1,2,3,4,5,6,0].map(w=>`<small aria-hidden="true">${DIAS[w]}</small>`).join('')}${h}</div></section>
  <section id="grot"><h2 style="margin-bottom:8px">${eu?'Sua rotina':'Rotina'}</h2><div id="groc">${tgRotina(gid,u)}</div></section>
  <section id="gtr"><div class="cab"><h2>Treinos postados</h2>${TG.dia?`<button class="txt" data-a="grDia" data-v="">Ver todos</button>`:''}</div><div class="stack dia1">${L.map(q=>tgTreino(gid,
  q)).join('')||'<p class="mut">Nenhum treino postado ainda.</p>'}${!TG.dia&&T.length>TG.np?'<button data-a="grMaisT">Ver mais antigos</button>':''}</div></section></div>`}
const tgTreino=(gid,q)=>{const r=tgRes(q),p=esc(tgPid(q)),u=tgUrl(gid,tgPid(q)),ti=tgT(String(q.ti||'Treino').slice(0,80)),d=tgData(q.dia)||tgS(q);
  return `<details class="card tre" ${TG.dia?'open':''}><summary><span class="g"><b>${ti}</b><br><span class="mut">${maiu(dtl(d))}</span></span>${ico('baixo')}</summary>${tgNum(r)}<button class="gft" style="border-radius:var(--c1);overflow:hidden" data-a="grVe" data-v="${p}" aria-label="Foto de ${ti}. Abrir em tela cheia"><img ${u?`src="${esc(u)}"`:''} data-f="${p}" alt=""><span>Carregando a foto…</span>${q.g?'<i class="chip" style="font-style:normal">da galeria</i>':''}</button>${q.tx?`<p class="gtx" style="margin-top:8px">${tgT(String(q.tx).slice(0,
  500))}</p>`:''}${tgExs(r.ex)}</details>`};
function tgRotina(gid,u){const k=gid+'/'+u,R=TG.rot[k],eu=u==tgEu();if(!R){tgBuscaR(gid,u);return '<p class="mut" role="status">Carregando a rotina…</p>'}
  if(R.erro)return `<p>${tgT(R.erro)}</p><button class="txt" style="padding-left:0" data-a="grRot">Tentar de novo</button>`;if(R.indo)return '<p class="mut" role="status">Carregando a rotina…</p>';
  if(!R.l.length)return `<p class="mut">${eu?'Você ainda não tem treinos montados.':tgT(tgN(tgM(gid,u)))+' ainda não montou nenhum treino.'}</p>`;
  return `<div class="stack">${R.l.map((t,i)=>{const dd=tgDias(t),cr=/^#[\da-f]{6}$/i.test(t.cor)?t.cor:CORES[0];
return `<details class="card tre"><summary>${disco(cr)}<span class="g"><b>${tgT(t.nome??t.n)}</b><br><span class="mut">${dd.length?maiu(dd.map(d=>DIAL[d]).join(' e '))+', ':''}${plur(tgFx(t).length,'exercício',
  'exercícios')}</span></span>${ico('baixo')}</summary>${tgExs(tgFx(t))}${eu?'':`<button style="width:100%" data-a="grCopia" data-v="${i}">Copiar esta ficha</button>`}</details>`}).join('')}</div>`}
const tgFx=t=>(Array.isArray(t.ex)?t.ex:[]).filter(e=>e&&typeof e=='object'&&typeof e.n=='string').slice(0,60),tgDias=t=>(Array.isArray(t.dias)?t.dias:[]).filter(d=>Number.isInteger(d)&&d>=0&&d<7).slice(0,7);
async function tgBuscaR(gid,u){const k=gid+'/'+u,R=TG.rot[k]={indo:1};try{const l=await grRotina(gid,u);R.l=(Array.isArray(l)?l:[]).filter(t=>t&&typeof t=='object').slice(0,30)}catch(e){R.erro=tgErro(e,'A rotina não chegou. Confira a internet.')}delete R.indo;
  if($('groc')&&ui.gu==u&&ui.gid==gid)$('groc').innerHTML=tgRotina(gid,u)}
/* só passa para os meus treinos o que uma ficha tem, conferido como qualquer dado de fora */
function tgCopia(t,de){const s=v=>String(v??'').replace(/[<>"\u202a-\u202e\u2066-\u2069]/g,'').trim(),ex=tgFx(t).map(e=>({n:s(e.n).slice(0,120),s:Math.min(12,Math.max(1,parseInt(e.s)||3)),r:s(e.r||'10').slice(0,24).replace(/[^\p{L}\d\s.,+/()-]/gu,'')||'10',d:Math.min(600,
  Math.max(0,+(e.d??60)||0)),o:s(e.o).slice(0,140),w:Math.min(9,Math.max(0,parseInt(e.w)||0)),...(['drop','rest'].includes(e.tec)&&{tec:e.tec})})).filter(e=>e.n);
  return confere({id:uid('t'),k:'t',nome:(s(t.nome??t.n).slice(0,60)||'Treino')+' de '+de,cor:/^#[\da-f]{6}$/i.test(t.cor)?t.cor:CORES[0],ord:Date.now(),dias:[],ex})}
/* ---------- ajustes do grupo ---------- */
const tgMeu=g=>({pc:true,pf:true,...items['gr_'+g]});
function tgAjustes(gid){const G=tgG(gid),dn=G.dono==tgEu(),M=Object.entries(G.m||{}).sort((a,b)=>(b[0]==G.dono)-(a[0]==G.dono)||tgN(a[1]).localeCompare(tgN(b[1]),'pt')),o=tgMeu(gid);
  return tgTopo('Ajustes do grupo','h1')+`<div class="stack"><section class="card stack"><h2>${tgT(G.n)}</h2>${dn?'<button data-a="grNomeG">Mudar o nome</button>':''}<p class="cod"><small>Código do convite</small>${tgT(G.cod)}</p><button data-a="grConvite">Compartilhar convite</button>${dn?'<button class="txt" data-a="grNovoC">Gerar um convite novo</button>':''}</section>
  <section class="card stack"><h2>O que mostro neste grupo</h2><label class="sw"><input type="checkbox" id="gopc" data-a="grOpc" data-v="pc" ${o.pc===false||o.pc===0?'':'checked'}><span>Mostrar minhas cargas<small>Os kg da rotina e dos treinos postados</small></span></label><label class="sw"><input type="checkbox" id="gopf" data-a="grOpc" data-v="pf" ${o.pf===false||o.pf===0?'':'checked'}><span>Mostrar minha foto de perfil</span></label><button data-a="grApel">Mudar meu apelido</button><button class="txt" data-a="grPerfil" data-v="${esc(tgEu())}">Ver como o grupo me vê</button></section>
  <section class="card"><h2>${plur(M.length,'pessoa','pessoas')}</h2><p class="mut" style="margin-bottom:8px">Cabem 30.</p>${M.map(([u,
  m])=>`<div class="gmb">${tgAv(m)}<span class="g"><b>${tgT(tgN(m))}${u==tgEu()?' (você)':''}</b>${u==G.dono?'<small>Dono do grupo</small>':''}</span>${dn&&u!=tgEu()?`<button data-a="grTiraP" data-v="${esc(u)}" aria-label="Remover ${tgT(tgN(m))}">Remover</button>`:''}</div>`).join('')}</section><button class="big" data-a="grSaiG">Sair do grupo</button></div>`}
/* ---------- diálogos que esperam a internet: ficam abertos até dar certo e mostram o erro no lugar ---------- */
function tgDlg(html,ac,foc){const ja=!$('dlg').hidden,a=dAnt;$('dlg').innerHTML=`<div class="stack dlx">${html}</div>`;abreDlg(()=>{});if(ja)dAnt=a;const d=$('dlg').firstElementChild;
  d.onclick=async e=>{const b=e.target.closest('[data-g]');if(!b||d.dataset.on)return;const er=d.querySelector('.erro'),t=b.textContent;if(er)er.textContent='';d.dataset.on=1;b.setAttribute('aria-busy','true');if(b.dataset.w)b.textContent=b.dataset.w;
    try{await ac[b.dataset.g]()}catch(x){if(d.isConnected&&!$('dlg').hidden){if(er)er.textContent=tgErro(x);else toast(tgErro(x));if(x.campo)$(x.campo)?.focus()}else toast(tgErro(x))}finally{delete d.dataset.on;b.removeAttribute('aria-busy');b.textContent=t}};
  d.onkeydown=e=>{if(e.key=='Enter'&&e.target.matches('input:not([type=checkbox])')){e.preventDefault();d.querySelector('.pri[data-g]')?.click()}};if(foc)$(foc)?.focus()}
const tgFalha=(txt,campo)=>Object.assign(Error(txt),{txt,campo}),tgSim=(tit,txt,bt,f,
  w)=>tgDlg(`<h2>${esc(tit)}</h2><p>${esc(txt)}</p><p class="erro" role="alert"></p><button class="big" data-o="x">Cancelar</button><button class="big" data-g="ok" data-w="${w||'Um instante…'}">${esc(bt)}</button>`,{ok:async()=>{await f();fechaDlg()}});
/* criar ou entrar: a pessoa escolhe o apelido e vê antes o que os amigos vão ver */
function tgForm(cod,n){const c=cfg(),ap=[c.rkn,c.nick].find(x=>x&&apelidoOk(x))||sugereAp();
  tgDlg(`<h2>${cod?'Entrar em '+tgT(n):'Criar grupo'}</h2>${cod?'':'<label>Nome do grupo<input id="gn" maxlength="40" autocomplete="off" placeholder="Ex.: Treino das 7"></label>'}<label>Seu apelido no grupo<input id="gap" maxlength="24" autocomplete="off" value="${esc(ap)}" aria-describedby="ger"></label>
  <div><p><b>Quem está no grupo vai ver</b></p><ul class="gve"><li>Seu apelido, nível e número de treinos</li><li>Sua rotina: as fichas e os exercícios</li><li>Os treinos que você postar, com a foto</li></ul></div>
  <label class="sw"><input type="checkbox" id="gpc" checked><span>Mostrar minhas cargas</span></label><label class="sw"><input type="checkbox" id="gpf" checked><span>Mostrar minha foto de perfil</span></label><p class="mut">Seu e-mail nunca aparece. Dá para mudar isso depois, nos ajustes do grupo.</p><p class="erro" id="ger" role="alert"></p>
  <button class="big pri" data-g="ok" data-w="${cod?'Entrando…':'Criando…'}">${cod?'Entrar no grupo':'Criar grupo'}</button><button data-o="x">Cancelar</button>`,{ok:async()=>{const nm=cod?'':$('gn').value.trim(),v=$('gap').value;
    if(!cod&&!nm)throw tgFalha('Dê um nome ao grupo.','gn');if(!apelidoOk(v))throw tgFalha(/\p{L}/u.test(v)?'Escolha outro apelido. Esse não pode aparecer.':'Digite um apelido com pelo menos uma letra.','gap');if(!tgOk())throw tgFalha('Os grupos não estão disponíveis agora.');
    const o={ap:limpaAp(v),pc:$('gpc').checked,pf:$('gpf').checked},r=cod?await grEntra(cod,o):await grCria(nm,o),id=r?.gid||r;fechaDlg();tgVai(typeof id=='string'?id:'');zoa('grEntra');if(!cod)A.grConvite();else toast('Você entrou em '+n)}},cod?'gap':'gn')}
function tgVai(gid,s='p'){if(gid)ui.gid=gid;ui.gs=s;ui.gv='';ui.po=null;ui.tab='treino';A.tab('grupo')}
/* ---------- postar ---------- */
/* o que ficou guardado do post passa por aqui ao abrir: a foto fica no idb, o resto na tela guardada */
function tgPrep(id,gal){const s=tgItem(id);if(!s)return 0;if(!tgVale(s)){toast('Só dá para postar até 2 dias depois do treino.');return 0}
  if(ui.po?.s!=id){const f=tgFalta(s).map(g=>g.id);ui.po={s:id,gs:f.includes(ui.gid)||f.length<2?[...f]:f,tx:'',gal:0,foto:0,cam:0,ab:0};if(!f.length)ui.po.gs=tgL().map(g=>g.id)}ui.po.cam=1;TG.cam=1;saveUI();return 1}
/* a câmera é outro app: se o Android fechar esta página, ui.po diz em que ponto a pessoa estava */
function tgAbre(id,gal){if(!tgPrep(id,gal))return;$(gal?'gfg':'gfc').click()}
function tgDesiste(){TG.cam=0;if(!ui.po)return;ui.po.cam=0;if(!ui.po.ab)ui.po=null;saveUI()}
for(const i of ['gfc','gfg']){$(i).addEventListener('cancel',tgDesiste);$(i).addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f||!ui.po)return tgDesiste();const gal=i=='gfg'?1:0,po=ui.po;TG.cam=0;po.cam=0;po.ab=1;TG.erro='';TG.lendo=1;
  if(!po.foto)render(1);
  try{const b=await tgComprime(f);if(ui.po!=po)return;tgPoeB(b);po.gal=gal;po.foto=1;await idb('readwrite',s=>s.put(b,'gpo')).catch(()=>{})}catch(x){TG.erro=tgErro(x,'Não consegui abrir essa foto. Tire outra.')}
  finally{TG.lendo=0}saveUI();if(ui.po==po)render(1)})}
const tgPoeB=b=>{if(TG.url)URL.revokeObjectURL(TG.url);TG.blob=b;TG.url=b?URL.createObjectURL(b):''},tgLimpaPo=()=>{ui.po=null;TG.erro='';TG.cam=0;tgPoeB(null);saveUI();idb('readwrite',s=>s.delete('gpo')).catch(()=>{})};
/* a página voltou depois de descarregada: a foto pronta volta do idb; a que estava na câmera se perdeu, o treino não */
async function tgVoltouPo(){const p=ui.po;if(p.foto&&!TG.blob&&!TG.busca){TG.busca=1;const b=await idb('readonly',s=>s.get('gpo')).catch(()=>null);TG.busca=0;if(ui.po!=p)return;if(b instanceof Blob)tgPoeB(b);else{p.foto=0;TG.erro='A foto não ficou guardada. Tire de novo.'}render()}}
/* foto do post: JPEG de até 960 px, 60 a 90 KB, no máximo 200 KB. Redesenhar tira a localização e os outros dados da câmera; o navegador já gira pela orientação */
async function tgComprime(file){const ruim=t=>Object.assign(Error(t),{txt:t}),u=URL.createObjectURL(file),i=new Image();
  try{if(!file.size)throw ruim('Essa foto veio vazia. Tire outra.');i.src=u;
    try{await i.decode()}catch{throw ruim(/hei[cf]/i.test(file.type+file.name)?'Este celular não abre fotos HEIC no app. Tire a foto pela câmera daqui ou escolha uma em JPG.':'Não consegui abrir esse arquivo. Escolha uma foto em JPG ou PNG.')}
    const w=i.naturalWidth,h=i.naturalHeight,c=document.createElement('canvas');let bom=null;if(!w||!h)throw ruim('Não consegui abrir esse arquivo. Escolha uma foto em JPG ou PNG.');
    for(const l of [960,800,640]){const k=Math.min(1,l/Math.max(w,h));c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const x=c.getContext('2d');if(!x)break;x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
  x.drawImage(i,0,0,c.width,c.height);
      for(const q of [.8,.7,.6,.5,.42]){const b=await new Promise(k=>c.toBlob(k,'image/jpeg',q));if(!b||b.type!='image/jpeg')continue;if(b.size<=9e4)return b;if(b.size<=2e5&&(!bom||b.size<bom.size))bom=b}if(bom)return bom}
    throw ruim('Faltou memória para preparar a foto. Feche outros apps e tente de novo.')}finally{URL.revokeObjectURL(u)}}
V.postar=()=>{const p=ui.po,s=p&&tgItem(p.s);if(!s||!tgL().length){tgLimpaPo();return V[ui.tab=='treino'?ui.v||'home':ui.tab]?.()||V.home()}
  const L=tgL(),x=s.k=='s'?plur(s.ex.flatMap(e=>e.sets).filter(q=>q.ok).length,'série','séries')+', '+horas0((s.fim-s.ini)/6e4):mmss(s.seg)+(s.km?', '+br(s.km)+' km':''),gs=p.gs.filter(g=>L.some(q=>q.id==g)),pr=p.foto&&TG.url,perd=p.cam&&!TG.cam,at=TG.posta?'disabled':'';
  const um=L.length==1,bt=(a,c,i,n)=>`<button class="${c} cam" data-a="${a}" data-v="${esc(p.s)}" ${at}>${i?tgI('cam'):''}${n}</button>`;
  return `<div class="po stack"><div class="row poh"><button class="ic" data-a="grPoSai" aria-label="Voltar sem postar">${ico('volta')}</button><h1 class="g">Postar ${um?'em '+tgT(L[0].n):'no grupo'}</h1></div>
  ${perd?'<p class="gav2" role="alert">A foto não chegou: o celular fechou o app enquanto a câmera estava aberta. Seu treino está salvo. Tire de novo ou escolha da galeria.</p>':''}${TG.erro?`<p class="erro" role="alert">${tgT(TG.erro)}</p>`:''}
  <section class="card pca"><div class="pfd">${pr?`<img class="pfo" src="${esc(TG.url)}" alt="Foto que vai para o grupo"><div class="pft">${bt('grTira','',1,'Tirar outra')}${bt('grGal','',0,'Galeria')}</div>`
   :TG.lendo||p.foto?'<div class="pvz" role="status">Preparando a foto…</div>':`<div class="pvz">${tgI('cam')}<p>${z('A foto prova que você foi. Vale você, o aparelho ou o espelho.','A foto é a prova do crime. Vale você, o ferro ou o espelho.')}</p></div>`}</div>
  <div class="ptx"><h2>${esc(tgNome(s))}</h2><p class="mut">${maiu(dias(s.ini))}, ${x}</p></div>
  ${pr?`<label class="plg"><span class="sr">Legenda</span><textarea id="potx" rows="1" maxlength="500" placeholder="Escreva uma legenda" ${at}>${esc(p.tx)}</textarea></label>${musPo(p,s,at)}`:''}</section>
  ${!um?`<fieldset class="pgs"><legend class="mut">Postar em</legend>${L.map(g=>{const ja=tgJa(s,g.id);
  return `<label class="sw"><span>${tgT(g.n)}${ja?'<small>Já postado aqui</small>':''}</span><input type="checkbox" data-i="pog" id="pog_${esc(g.id)}" data-v="${esc(g.id)}" ${gs.includes(g.id)?'checked':''} ${at}></label>`}).join('')}</fieldset>`:''}${pr?'<p class="mut pqm">O grupo também vê os exercícios do treino.</p>':''}
  ${pr?`<div class="pop"><button class="big pri" id="pobt" data-a="grPosta" ${at}>${TG.posta?'Postando…':'Postar'}</button></div>`:TG.lendo||p.foto?'':`<div class="pop">${bt('grTira','big pri',1,'Tirar foto')}${bt('grGal','txt',0,'Escolher da galeria')}</div>`}</div>`};
/* ---------- grupo: ações ---------- */
const tabG=A.tab,fotoG=A.foto;
Object.assign(A,{
tab(v){ui.cf='';ui.gv='';TG.rg='';TG.erro='';if(v!='grupo')TG.novo=0;tabG(v)},
grVer(v){ui.gs=v;TG.n=40;TG.rg='';if(v=='c')TG.novo=0;render(1)},grPer(v){ui.gp=v;render()},
grDeNovo(){tgBusca()},grFim(){tgBaixo(0);tgDesce()},
grMais(){TG.n+=40;tgPoeFio(false)},grMaisT(){TG.np+=20;render()},
grTroca(){const l=tgL();$('dlg').innerHTML=`<div class="stack exl"><h2>Seus grupos</h2>${l.map(g=>`<button data-o="g${esc(g.id)}" class="${g.id==ui.gid?'aqui':''}"><b>${tgT(g.n)}</b><span class="mut">${g.id==ui.gid?'aberto':g.novo?plur(+g.novo,'novidade',
  'novidades'):''}</span></button>`).join('')}
  <button data-o="criar"><b>+ Criar grupo</b></button><button data-o="conv"><b>Entrar com convite</b></button><button class="txt" style="justify-content:center" data-o="x">Fechar</button></div>`;
  abreDlg(o=>{if(o=='criar')A.grCriar();else if(o=='conv')A.grConv();else if(o?.[0]=='g'){ui.gid=o.slice(1);ui.gv='';TG.rg='';render(1)}})},
grCriar(){tgForm()},
grConv(v){tgDlg(`<h2>Entrar com convite</h2><label>Código ou link do convite<input id="gcod" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="200" value="${esc(typeof v=='string'?v:'')}" aria-describedby="ger"></label><p class="erro" id="ger" role="alert"></p><button class="big pri" data-g="ok" data-w="Procurando…">Continuar</button><button data-o="x">Cancelar</button>`,
  {ok:async()=>{const t=$('gcod').value.trim(),c=(t.match(/[?&]g=([\w-]+)/)?.[1]||t).replace(/[\s-]/g,'').toUpperCase();if(!/^[A-Z0-9]{4,16}$/.test(c))throw tgFalha('Confira o código. Ele tem 8 letras e números.','gcod');await tgConvite(c)}},'gcod')},
/* chamada também pelo link ?g=CODIGO */
async grConvida(c){toast('Abrindo o convite…');try{await tgConvite(String(c).toUpperCase());$('toast').hidden=true}catch(e){pergunta('Convite não aberto',tgErro(e),[['Tentar de novo',()=>A.grConv(String(c))],['Fechar']])}},
grConvite(){const gid=tgId(),G=tgG(gid);if(!G)return toast('Espere o grupo carregar.');const u=grLink(gid),tx=`Entra no meu grupo de treino "${G.n}". O código é ${G.cod}.`,sh=!!navigator.share;
  tgDlg(`<h2>Convidar amigos</h2><p>Quem abrir o link entra no grupo. Cada pessoa precisa ter conta no app.</p><p class="cod"><small>Código do convite</small>${tgT(G.cod)}</p>${sh?'<button class="big pri" data-g="env">Compartilhar convite</button>':''}<button class="big ${sh?'':'pri'}" data-g="cop">Copiar link</button><p class="erro" role="alert"></p><button class="txt" data-o="x">Fechar</button>`,
  {env:async()=>{try{await navigator.share({title:G.n,text:tx,url:u})}catch(e){if(e?.name!='AbortError')await tgCop(u)}},cop:()=>tgCop(u)})},
grPerfil(v){if(!tgM(ui.gid,v))return;if(ui.gv!='perfil'){ui.gy=ui.gv?0:scrollY;ui.gde=ui.gv}Object.assign(TG,{m:null,dia:'',np:10});delete TG.rot[ui.gid+'/'+v];ui.gu=v;ui.gv='perfil';render(1)},
grAj(){if(!tgG(ui.gid))return toast('Espere o grupo carregar.');ui.gv='aj';ui.gy=0;render(1)},
grVolta(){const p=ui.gv=='perfil',y=ui.gy,u=ui.gu;ui.gv=p&&ui.gde=='aj'?'aj':'';ui.gde='';render(1);if(p&&!ui.gv){if(y)scrollTo(0,y);document.querySelector(`#app [data-a=grPerfil][data-v="${CSS.escape(u)}"]`)?.focus({preventScroll:true})}},
grMes(v){TG.m=(TG.m??mk(Date.now()))+ +v;if(TG.m>=mk(Date.now()))TG.m=null;TG.dia='';render();$('anun').textContent=$('gmT').textContent+': '+$('gmT').nextElementSibling.textContent},
grDia(v){TG.dia=TG.dia==v?'':v;render();if(TG.dia)$('gtr').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},
grRot(){delete TG.rot[ui.gid+'/'+ui.gu];$('groc').innerHTML=tgRotina(ui.gid,ui.gu)},
grCopia(v){const t=TG.rot[ui.gid+'/'+ui.gu]?.l?.[+v],de=tgN(tgM(ui.gid,ui.gu));if(!t||!tgFx(t).length)return toast('Essa ficha está vazia.');const n=tgCopia(t,de);
  pergunta('Copiar esta ficha?',`${n.nome} entra em Meus treinos, com ${plur(n.ex.length,'exercício','exercícios')}. As cargas não vêm junto: você começa com as suas.`,[['Copiar ficha',()=>{put(n);
  toast('Ficha copiada para Meus treinos',()=>put({...items[n.id],x:1}))}],['Cancelar']])},
grReg(v){TG.rg=TG.rg==v?'':v;tgPoeFio(false);if(TG.rg)$('gfe').querySelector(`[data-a=grRe][data-v="${CSS.escape(v)}"]`)?.focus({preventScroll:true})},
async grRe(v,_,b){const gid=ui.gid,e=b.dataset.c,q=tgVivos(gid).find(q=>tgPid(q)==v);if(!q)return;const x=q.r?.[tgEu()]==e?'':e;TG.rg='';
  try{const p=grReage(gid,v,x);tgPoeFio(false);$('gfe')?.querySelector(`[data-a=grReg][data-v="${CSS.escape(v)}"]`)?.focus({preventScroll:true});await p}catch(e){toast(tgErro(e,'A reação não foi enviada.'))}if(ui.gid==gid&&$('gfe'))tgPoeFio(false)},
grApaga(v){const gid=ui.gid,q=tgVivos(gid).find(q=>tgPid(q)==v);if(!q)return;const t=q.k=='t',eu=q.u==tgEu();
  tgSim(t?'Apagar este treino do grupo?':'Apagar esta mensagem?',t?'A foto some para todo mundo e o dia pode deixar de contar no placar.'+(eu?' Seu histórico não muda.':''):'Ela some para todo mundo.','Apagar',async()=>{await grApaga(gid,v);
    if(t&&eu)for(const s of [...feitas(),...cardios()])if(iso(s.ini)==q.dia&&s.gp?.includes(gid)){s.gp=s.gp.filter(g=>g!=gid);s.gn=1;put(s)}delete TG.fu[gid+'/'+v];if($('gfe'))tgPoeFio(false);else render();toast('Apagado')},'Apagando…')},
async grVe(v){const gid=ui.gid,q=tgVivos(gid).concat(tgPend()).find(q=>tgPid(q)==v);if(!q)return;let u=tgUrl(gid,v);if(!u){const i=[...document.querySelectorAll('#app img[data-f]')].find(x=>x.dataset.f==v);if(i){i.nextElementSibling.textContent='Carregando a foto…';
  await tgPegaF(i)}u=tgUrl(gid,v);if(!u||!$('dlg').hidden)return}
  const n=q.u==tgEu()?'você':tgT(tgN(tgM(gid,q.u))),t=tgT(String(q.ti||'Treino').slice(0,80));
  $('dlg').innerHTML=`<div class="gz"><div><h2>${t}<small>${maiu(n)}, ${dias(tgData(q.dia)||tgS(q)||Date.now())}</small></h2><button class="ic" data-o="x" aria-label="Fechar a foto">${ico('tira')}</button></div><img src="${esc(u)}" alt="Foto do treino de ${n}"><div class="gzp">${tgNum(tgRes(q))}${musL(musOk(grJ2(q.j).m))}</div></div>`;abreDlg(()=>{});tgCor($('dlg'))},
/* postar */
grTira(v){tgAbre(v,0)},grGal(v){tgAbre(v,1)},grCf(){ui.cf='';render(1)},
/* vale também para os outros que estavam esperando, para o lembrete não voltar com o treino de anteontem */
grNao(){const l=tgDaPara().filter(s=>!s.gn&&!s.gp?.length);for(const s of l){s.gn=1;put(s)}render();toast('Certo, sem lembrete',()=>{for(const s of l){delete s.gn;put(s)}render()})},
grEsc(){const l=tgDaPara();if(!l.length)return pergunta('Nenhum treino para postar','Termine um treino ou registre um cardio. Ele pode ser postado até 2 dias depois.',[['Ir para o treino',()=>A.tab('treino')],['Fechar']]);
  $('dlg').innerHTML=`<div class="stack exl"><h2>Qual treino?</h2>${l.map(s=>`<button data-o="${esc(s.id)}"><b>${esc(tgNome(s))}</b><span class="mut">${tgJa(s,
  ui.gid)?'já postado':dias(s.ini)}</span></button>`).join('')}<button class="txt" style="justify-content:center" data-o="">Cancelar</button></div>`;
  abreDlg(o=>{if(!o)return;const s=items[o];if(tgJa(s,ui.gid)&&!tgFalta(s).length)return toast('Esse treino já está no grupo.');TG.erro='';ui.po={s:o,gs:tgFalta(s).map(g=>g.id),tx:'',gal:0,foto:0,cam:0,ab:1};render(1)})},
grPoSai(){if(TG.posta)return toast('A foto ainda está sendo enviada.');const s=tgItem(ui.po?.s);tgLimpaPo();render(1);if(s&&!s.gp?.length)toast('Seu treino está salvo. Dá para postar até 2 dias depois.')},
async grPosta(){const p=ui.po,s=p&&tgItem(p.s);if(!s||!TG.blob||TG.posta)return;const L=tgL(),gs=p.gs.filter(g=>L.some(q=>q.id==g));if(!gs.length)return toast('Escolha pelo menos um grupo.');
  if(!tgVale(s))return toast('Só dá para postar até 2 dias depois do treino.');TG.posta=1;TG.erro='';render();
  try{await grTreino(gs,s,{blob:TG.blob,galeria:!!p.gal,tx:p.tx.trim(),mu:musDe(p,s)});const a=items[p.s];if(a){a.gp=[...new Set([...(a.gp||[]),...gs])];put(a)}TG.posta=0;tgLimpaPo();if(ui.v=='fim')ui.v='';tgVai(gs.includes(ui.gid)?ui.gid:gs[0],'c');const off=tgPend().length&&!navigator.onLine;
    toast(off?'Sem internet. A foto vai sozinha quando a conexão voltar.':z('Treino postado','Postado. Agora ninguém pode duvidar.'));zoa('grFoto')}
  catch(e){TG.posta=0;TG.erro=tgErro(e,'A foto não foi enviada. Confira a internet e tente de novo.');if(ui.po){render();document.querySelector('.po .erro')?.scrollIntoView({block:'center'})}else toast(TG.erro)}},
/* ajustes */
grNomeG(){const gid=ui.gid;tgDlg(`<h2>Nome do grupo</h2><label>Nome<input id="gn" maxlength="40" autocomplete="off" value="${tgT(tgG(gid).n)}" aria-describedby="ger"></label><p class="erro" id="ger" role="alert"></p><button class="big pri" data-g="ok" data-w="Salvando…">Salvar</button><button data-o="x">Cancelar</button>`,
  {ok:async()=>{const n=$('gn').value.trim();if(!n)throw tgFalha('Digite um nome.','gn');await grNome(gid,n);fechaDlg();render();toast('Nome mudado')}},'gn')},
grNovoC(){const gid=ui.gid;tgSim('Gerar um convite novo?','O link e o código de agora param de funcionar. Quem já entrou continua no grupo.','Gerar convite novo',async()=>{await grNovoCod(gid);render();toast('Convite novo pronto')})},
grTiraP(v){const gid=ui.gid,n=tgN(tgM(gid,v));tgSim('Remover '+n+'?','Essa pessoa sai do grupo e deixa de ver a conversa. O código do convite também muda, para ela não voltar com o antigo.','Remover '+n,async()=>{await grRemove(gid,v);render();
  toast(n+' saiu do grupo')},'Removendo…')},
grSaiG(){const gid=ui.gid,G=tgG(gid),dn=G.dono==tgEu(),so=Object.keys(G.m||{}).length<2;tgSim('Sair de '+G.n+'?',
(so?'Você é a única pessoa aqui, então o grupo e a conversa serão apagados.':'Você deixa de ver a conversa e sai do placar. Seus posts e suas fotos deste grupo são apagados de vez.'+(dn?' O grupo passa para quem entrou primeiro.':''))+' Seus treinos continuam no app.','Sair do grupo',async()=>{await grSai(gid);ui.gid='';ui.gv='';
  TG.aberto='';render(1);toast('Você saiu do grupo');zoa('grSai')},'Saindo…')},
grApel(){const gid=ui.gid;tgDlg(`<h2>Seu apelido no grupo</h2><label>Apelido<input id="gap" maxlength="24" autocomplete="off" value="${esc(tgN(tgM(gid,
  tgEu())))}" aria-describedby="ger"></label><p class="erro" id="ger" role="alert"></p><button class="big pri" data-g="ok" data-w="Salvando…">Salvar</button><button data-o="x">Cancelar</button>`,
  {ok:async()=>{const v=$('gap').value;if(!apelidoOk(v))throw tgFalha('Escolha outro apelido, com pelo menos uma letra.','gap');await tgOpc(gid,{ap:limpaAp(v)});fechaDlg();render();toast('Apelido mudado')}},'gap')},
async grOpc(k){const gid=ui.gid,v=$('gop'+k[1]).checked,o={[k]:v};try{await tgOpc(gid,o);toast(k=='pc'&&!v?'Salvo para os próximos. Os treinos já postados continuam com as cargas; apague os que não quiser mostrar.':'Salvo')}catch(e){render();toast(tgErro(e))}},
/* a foto de perfil agora também pode aparecer nos grupos */
foto(){if(!foto()||!tgL().length)return fotoG();pergunta('Sua foto','Ela aparece nos seus grupos, se você deixou essa opção ligada.',[['Escolher outra',()=>$('fotoi').click()],['Tirar a foto',()=>{put({id:'foto',k:'f',x:1});render();
  toast('Foto retirada')}],['Cancelar']])}});
async function tgOpc(gid,o){if(typeof grOpcoes=='function')await grOpcoes(gid,o);else put({id:'gr_'+gid,k:'g',g:gid,...items['gr_'+gid],...o})}
async function tgConvite(c){if(!tgOk())throw tgFalha('Os grupos não estão disponíveis agora.');const r=await grConvite(c);if(!r?.ok)throw tgFalha(r?.erro?.txt||r?.erro||'Esse convite não vale mais. Peça outro a quem criou o grupo.','gcod');
  if(r.gid&&tgL().some(g=>g.id==r.gid)){if(!$('dlg').hidden)fechaDlg();tgVai(r.gid);return toast('Você já está nesse grupo')}tgForm(c,r.n)}
async function tgCop(u){try{await navigator.clipboard.writeText(u);toast('Link copiado')}catch{throw tgFalha('Não consegui copiar. Passe o código para seus amigos.')}}
async function tgBusca(){try{await grBusca(ui.gid,1)}catch(e){toast(tgErro(e))}grPinta()}
addEventListener('online',()=>grPinta());addEventListener('offline',()=>grPinta());
