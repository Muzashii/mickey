/* atalhos do ícone (manifest): ?ir=treino ou ?ir=tempo. Um treino em andamento ou uma ficha sendo editada continuam como estavam */
function atalho(){if(spVolta())return;grAtalho();musChega();const v=new URLSearchParams(location.search).get('ir');if(!v)return;try{history.replaceState(history.state,'',location.pathname)}catch{}
  if(v=='tempo')ui.tab='tempo';else if(v=='treino'){ui.tab='treino';const a=ativa();if(!['edit','cola'].includes(ui.v)){ui.v=a?'sessao':'';if(a)ui.sid=a.id}}}
/* tela guardada que não abre: volta para o início em vez de ficar em branco, e o erro continua aparecendo no console */
function abre1(){try{render()}catch(e){setTimeout(()=>{throw e});ui=Object.assign({},UI0);render()}}
/* os relógios só começam aqui, com todas as partes do app já carregadas */
/* em outro dia o app abre no treino, e não na aba em que parou. Formulário aberto e cronômetro ligado ficam onde estavam */
const novoDia=()=>{if(ui.dia&&ui.dia<dia0(Date.now())&&!C.run&&!ui.cd&&!ui.cl&&!ui.po){ui.tab='treino';ui.hv=ui.pv=ui.gv=''}};
function boot(d){setInterval(tick,200);setInterval(viraDia,15e3);if(d?.ui){ui=Object.assign({},UI0,d.ui);T=d.T||T;C=d.C||C}if(ui.v=='sessao'&&(!S()||dia0(S().ini)<dia0(Date.now())&&(!temSerie(S())||fimDe(S())<Date.now()-18e5)))ui.v='';novoDia();if(!window.claude)atalho();abre1();setTimeout(grMostraConv);try{scrollTo(0,+sessionStorage.getItem('mt.y')||0)}catch{}ligar();ligaAt();ligaNuvem();if(vozOn())carregaVoz();idb('readonly',s=>s.get('m')).then(async f=>{if(f){await lerMusica(f);if(ui.tab=='tempo'&&!document.activeElement?.matches('#app input'))render()}}).catch(()=>{})}
const hot=window.claude?.hot;hot?.snapshot?.(()=>clone({ui,T,C}));hot?.ready?hot.ready(boot):boot(hot?.data);
