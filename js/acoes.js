/* ---------- ações ---------- */
function comecar(id){const t=items[id];$('toast').hidden=true;if(!t?.ex.length)return toast('Esse treino ainda não tem exercícios.');
  const s={id:uid('s'),k:'s',tid:t.id,nome:t.nome,cor:t.cor,ini:Date.now(),fim:0,i:0,ex:t.ex.map(e=>({n:e.n,r:e.r,d:+e.d,o:e.o||'',w:e.w||0,...(e.tec!=null&&{tec:e.tec}),sets:montaSets(e.n,e.r,e.s,e.w||0)})).map(alivia)};put(s);ui.v='sessao';ui.sid=s.id;render(1);const kp=dp()&&Math.random()<.5&&kPlano(s.ex[0]);falar(fala(kp||kDia(t),dp()?Math.random():hojeS()))}
/* se parou de marcar há mais de 30 min, o treino termina na última série */
const fimDe=s=>{const u=Math.max(0,...s.ex.flatMap(e=>e.sets.filter(q=>q.ok).map(q=>q.t||0)));return u&&Date.now()-u>18e5?Math.max(u,s.ini+6e4):Date.now()};
/* treino reaberto: só o trecho novo entra na duração. re = {f: fim anterior, t: quando reabriu} */
const fimT=s=>{const f=fimDe(s);return s.re?s.re.f+Math.max(0,f-s.re.t):f};
const inicioT=s=>s.re?s.ini+Math.max(0,s.re.t-s.re.f):s.ini;
const deHojeS=s=>!!s&&dia0(s.ini)==dia0(Date.now());
const reabreBt=s=>deHojeS(s)?`<button class="txt" data-a="reabrir" data-v="${s.id}">Reabrir</button>`:'';
const SEMPESO=/abdom|prancha|flexao (?!de perna|de joelho|plantar)|flexao$|barra fixa|chin.?up|pull.?up|mergulho|paralela|burpee|along|corda naval|polichinelo|elevacao de (pernas|joelhos)|escalador/;
const temSerie=s=>s.ex.some(e=>e.sets.some(q=>q.ok));
/* s.pl guarda o plano que valia neste treino */
function encerra(s){const a=jogo(),ta=titIds(a),ma=missoes().map(m=>m.id);s.fim=fimT(s);delete s.re;s.pl??=planoHoje();put(s);const d=jogo(),t=ganhos(d).filter(t=>!ta.includes(t[4])),m=missoes().filter(m=>!ma.includes(m.id));
  ui.ganho={xp:d.xp-a.xp,nv:a.L,tit:t.map(t=>t[0]),tid:t.map(t=>t[4]),mis:m.map(m=>m.id),fala:m.find(m=>m.fala)?.fala||'',ms:novasMs(a,d),chefe:d.chefes.find(c=>!a.chefes.includes(c))||0};if(T.rest)zerar()}
function descarta(s){s.x=1;put(s);zoa('descarta');if(T.rest)zerar();toast('Treino descartado',()=>{delete s.x;put(s);render()})}
function terminar(){const s=items[ui.sid],ok=s.ex.flatMap(e=>e.sets).filter(q=>q.ok).length,f=s.ex.flatMap(e=>e.sets).length-ok;const go=()=>{encerra(s);ui.v='fim';render(1);falar(falaFim(s))},desc=()=>{descarta(s);ui.v='';render(1)};
  if(!ok)return pergunta('Nenhuma série marcada','Marque as séries que você fez para elas entrarem no histórico.',[['Voltar ao treino'],['Descartar este treino',desc]]);
  if(f)return pergunta('Encerrar o treino?',(f==1?'Falta 1 série':'Faltam '+f+' séries')+' sem marcar. Só as marcadas entram no histórico.',[['Voltar ao treino'],['Encerrar com '+ok+' de '+(ok+f)+' séries',go]]);go()}
/* correção de um treino antigo: valor estranho só é gravado depois do "Está certo". fim = saiu do campo */
function corrigeV(t,fim){const s=items[ui.cs],e=s?.ex[+t.dataset.e],q=e?.sets[+t.dataset.j],c=t.dataset.c;if(!q)return;const reps=c=='reps',v=reps?intTxt(t.value):num(t.value);
  const grava=()=>{if(String(q[c]??'')!==String(v??'')){q[c]=v;put(s)}},mostra=()=>poeV(t.id,reps?q[c]??'':br(q[c])),d=v!==q[c]&&suspeito(e.n,c,+v,e.r,s.id);
  if(!d){grava();if(fim)mostra()}else if(fim)perguntaDv(d,()=>{grava();mostra()},()=>{mostra();$(t.id)?.focus()})}
/* cardio fora do possível para uma pessoa: quase sempre é ponto ou zero a mais */
function cardioAlto(f,g,km){const h=g/3600,vel={Bike:60,'Natação':8}[f.tipo]||25;
  return g>5*3600?mmss(g)+' de '+f.tipo:km>(f.tipo=='Bike'?250:100)||km/h>vel?br(km)+' km em '+mmss(g):''}
const foco=j=>document.querySelector(`#app [data-a=ok][data-j="${j}"]`)?.focus({preventScroll:true});
const S=()=>items[ui.sid],E=()=>S().ex[S().i];
/* muda a lista de exercícios do treino em andamento. novo diz para onde foi cada posição (-1 se saiu), para o descanso e a tela seguirem o mesmo exercício */
function mexe(f,aviso,novo=k=>k){const id=ui.sid,s=S(),a=s.ex,i=s.i,eu=novo(i),ed=s.ed;
  const leva=g=>{if(!T.rest)return;const de=g(T.de),px=T.prox>=0?g(T.prox):-1;if(de<0||T.prox>=0&&px<0){zerar();return tick()}T.serie=s.id+'.'+de+'.'+String(T.serie).split('.').pop();T.de=de;T.prox=px;saveT()};
  leva(novo);s.ex=f([...a]);s.i=Math.min(eu<0?i:eu,s.ex.length-1);s.ed=1;put(s);render(eu!=i);
  if(aviso)toast(aviso,()=>{const s=items[id];if(!s||s.fim)return;leva(k=>a.findIndex((_,z)=>novo(z)==k));s.ex=a;s.i=i;if(!ed)delete s.ed;put(s);render()})}
/* um dos dois lados do conjugado, com as cargas dele */
const soUm=(e,k)=>{const x={...e,n:par(e.n)[k],sets:e.sets.map(q=>{const o={...q,kg:k?q.kg2??null:q.kg,kg2:null};if(k){delete o.dr;delete o.rp}return o})};delete x.orig;return x};
const outroHTML=`<label>Ou escreva outro<input id="outro" list="exs" autocomplete="off" maxlength="120" placeholder="Nome do exercício"></label><button class="pri" style="justify-content:center" data-o="*">Usar este nome</button><button class="txt" style="justify-content:center;border:0" data-o="">Cancelar</button>`;
const fichaDe=s=>s.ex.map(e=>({n:e.n,s:e.lv||e.sets.length,r:e.r,d:e.d,o:e.o||'',w:e.w||0,...(e.tec!=null&&{tec:e.tec})}));
const mudouFicha=s=>{const t=items[s.tid],k=l=>JSON.stringify(l.map(e=>[e.n,+e.s,String(e.r),+e.d,e.w||0]));return !!s.ed&&t&&!t.x&&k(fichaDe(s))!=k(t.ex)};
/* a tela pode mostrar só a série da vez: campo que não existe é ignorado */
const poeV=(id,v)=>{const x=$(id);if(x)x.value=v};
function setKg(j,v,campo,c='kg'){const e=E(),q=e.sets,g='g'+c;q.forEach((z,i)=>z[g]??=i&&z[c]==q[i-1][c]?q[i-1][g]:i);const og=q[j][g];q[j][c]=v;q[j][g]=j;for(let k=j+1;k<(j<e.w?e.w:q.length);k++)if(!q[k].ok&&(q[k][g]==og||q[k][c]==null)){q[k][c]=v;q[k][g]=j;poeV(c+'_'+k,br(v))}if(!campo)poeV(c+'_'+j,br(v));q.forEach((_,k)=>drops(e,k));put(S());/* digitando, a faixa só muda ao sair do campo */if(!campo)pintaFaixa()}
/* atualiza as cargas sugeridas do drop quando a principal muda */
const drops=(e,j)=>{for(let n=0;n<5;n++){const x=$(`dk${j}_${n}`);if(x)x.placeholder=br(dropSug(e,e.sets[j],n))||'kg'}};
/* número muito acima do que já foi feito: provável erro de digitação. fora = treino que não serve de comparação */
function suspeito(n,c,v,r,fora){if(!v)return;
  if(c=='reps'){const lim=Math.max(tempoEx(n,r)?600:50,alvo(r,0)||0);return v>lim?{c,v,ref:0,n:parte(n),r}:undefined}
  const p=parte(n,c),ref=Math.max(0,...histP(p).filter(x=>x.id!=fora).flatMap(x=>x.sets.map(z=>z.kg||0)));if(ref?v>ref*1.4&&v-ref>=8:v>300)return{c,v,ref,n:p}}
function duvida(e,q){for(const c of ['kg','kg2','reps']){const v=c=='reps'?reps(q):q[c],d=v>(e['conf'+c]||0)&&suspeito(e.n,c,v,e.r);if(d)return d}}
/* dor ou lesão marcada e carga acima da última vez: pergunta uma vez por exercício */
const dorAlta=(e,q,j)=>{if(e.confDor||j<(e.w||0))return false;const p=pl(e),m=motivo(e,p);return !!p&&(m=='dor'||m=='lesao')&&p.cs.some((c,i)=>p.top[i]&&q[c]!=null&&(p.sg[i]<0?q[c]<p.top[i]:q[c]>p.top[i]))&&m};
const perguntaDv=(d,sim,nao)=>pergunta(br(d.v)+(d.c!='reps'?' kg':tempoEx(d.n,d.r)?' segundos':' repetições')+' está certo?',
  d.ref?'Seu máximo em '+d.n+' até agora foi '+br(d.ref)+' kg.':d.c=='reps'?'É um número bem alto para '+d.n+'.':'É uma carga bem alta para '+d.n+'.',[['Está certo',sim],['Corrigir',nao]]);
/* séries prontas com as cargas da última vez */
const DESCE=new Set(['pausa','meta','dor','lesao']);
const metade=(n,c,v)=>{const s=passo(n,c);return !v||assist(n,c)?v??null:Math.max(Math.min(s,v),Math.floor(v/2/s)*s)};
function montaSets(n,r,q,w=0){const h=alinha(base(n,r)[0],w),cs=par(n)?['kg','kg2']:['kg'];
  const l=Array.from({length:q},(_,j)=>{const p=h&&(h.todos[j]||h.todos.at(-1)),o={kg:p?p.kg:null,kg2:par(n)?p?.kg2??null:null,reps:String(h?.r===r&&p?.ok&&p.reps||metaN(r,j)[0]||p?.reps||''),ok:false};
    if(p?.vz)for(const c of cs)o[c]=metade(n,c,h.todos[w]?.[c]);return o});
  /* carga menor já aplicada quando a cheia seria arriscada: volta de pausa ou meta com mais repetições */
  const p=h&&plano(n,r,w);if(!p||!DESCE.has(p.t)||!p.d.some(v=>v))return l;
  l.forEach((o,j)=>{cs.forEach((c,i)=>{const v=o[c],s=passo(n,c),d=p.d[i];if(!v||!d)return;
    o[c]=Math.round((j<w&&p.sg[i]>0?Math.max(Math.min(s,v),Math.floor(v*(p.top[i]+d)/p.top[i]/s)*s):Math.max(Math.min(s,v),v+d))*100)/100});
    if(p.t=='pausa'&&j>=w&&!tempoEx(n,r))o.reps=String(chao(r,j)||o.reps)});return l}
/* repetições mudadas valem para as próximas séries que tinham o mesmo número */
function setReps(j,v){const e=E(),q=e.sets;q.forEach((x,i)=>x.gr??=i&&x.reps==q[i-1].reps?q[i-1].gr:i);const og=q[j].gr;q[j].reps=v;if(v){q[j].gr=j;for(let k=j+1;k<(j<e.w?e.w:q.length);k++)if(!q[k].ok&&q[k].gr==og){q[k].reps=v;q[k].gr=j;poeV('rp'+k,v)}}put(S())}
/* carga da última vez mais d; ao subir, as repetições recomeçam do mínimo da faixa */
/* carga maior que todas as anteriores, com o mínimo de repetições; olha os dois exercícios do conjugado */
function recorde(e,q,j){if(reps(q)<chao(e.r,j))return null;const outras=melhores({...e,sets:e.sets.filter(z=>z!=q)});
  return melhores({...e,sets:[q]}).find(x=>{const m=maxP(x.n);return m>0&&x.kg>m&&!(outras.find(z=>z.k==x.k)?.kg>m)})||null}
/* p.d pode baixar a carga: nunca passa de zero */
function poeCarga(e,p,d){e.sets.forEach((q,j)=>{if(j<(e.w||0)||q.ok)return;p.cs.forEach((c,i)=>{const v=antes(p,j,c);if(v)q[c]=Math.max(0,Math.round((v+(d?.[i]||0))*100)/100)});if(d)q.reps=String(chao(e.r,j)||q.reps||'');});const y=scrollY;put(S());render();scrollTo(0,y)}
/* ---------- semana leve: só a pedido ou quando o rendimento cai em dois exercícios ----------
   cfg.leve = dia em que começou; vale 7 dias. Os exercícios feitos assim ficam com men 'leve' e não contam como queda */
const fimLeve=()=>new Date(cfg().leve||0).setDate(new Date(cfg().leve||0).getDate()+7),leveOn=()=>!!cfg().leve&&Date.now()>=cfg().leve&&Date.now()<fimLeve();
/* caiu: último treino com carga igual ou menor e força estimada 3% abaixo do anterior, sem motivo marcado */
function caiu(n,r){const h=base(n,r),[a,b]=h,f=x=>Math.max(0,...x.todos.filter((q,j)=>j>=x.w&&q.ok&&q.kg).map(q=>epley(q.kg,Math.min(20,reps(q)))));
  if(!b||temAssist(n)||tempoEx(n,r)||[a,b].some(x=>x.men&&x.men!='bem')||Date.now()-a.d>10*864e5||a.d-b.d>PAUSA*864e5)return false;return topo(a)<=topo(b)&&f(b)>0&&f(a)<=f(b)*.97}
const cansado=()=>{const l=new Map(treinos().flatMap(t=>t.ex.map(e=>[nk(e.n),e])));return [...l.values()].filter(e=>caiu(e.n,e.r)).map(e=>e.n)};
function leveHTML(){const c=cfg();if(leveOn())return `<div class="card stack" style="margin-top:14px"><h2>Semana leve até ${dt(fimLeve())}</h2><p class="mut">Os treinos abrem com menos séries e cerca de 10% menos carga.</p><button data-a="leve" data-v="fim">Encerrar semana leve</button></div>`;
  if(Date.now()-(c.leveNao||0)<14*864e5||c.leve&&Date.now()-fimLeve()<21*864e5)return '';const l=cansado();if(l.length<2)return '';
  return `<div class="card stack" style="margin-top:14px"><h2>Quer uma semana leve?</h2><p class="mut">O rendimento caiu em ${esc(l.slice(0,2).join(' e '))}. Uma semana com menos séries e carga pode ajudar. Você volta ao normal quando quiser.</p><div class="two"><button data-a="leve" data-v="sim">Fazer</button><button data-a="leve" data-v="nao">Agora não</button></div></div>`}
/* 60% das séries e 90% da carga. Critério nosso. Com dor, lesão ou volta de pausa, já existe outro cuidado */
function alivia(e){if(!leveOn()||e.men||e.sets.some(q=>q.ok))return e;const p=pl(e),w=e.w||0,t=e.sets.length;if(!p||motivo(e,p)||t<=w)return e;
  e.lv=t;e.men='leve';e.sets=e.sets.slice(0,w+Math.ceil((t-w)*.6));
  e.sets.forEach((q,j)=>{if(j>=w)p.cs.forEach((c,i)=>{const v=q[c],s=passo(e.n,c);if(v)q[c]=p.sg[i]<0?Math.round(v/.9/s)*s:Math.min(v,Math.max(s,Math.round(v*.9/s)*s))})});return e}
function cheio(e){if(e.men!='leve')return;const m=montaSets(e.n,e.r,Math.max(e.lv||0,e.sets.length),e.w||0);e.sets=m.map((q,j)=>e.sets[j]?.ok?e.sets[j]:q);delete e.men;delete e.lv}
/* o dia virou com o app aberto: Início, sequência e missões precisam ser refeitos */
let diaTela=dia0(Date.now());
function viraDia(){const d=dia0(Date.now());if(d==diaTela||document.hidden||ocupado()||ringing)return;diaTela=d;GC=null;if(ui.v!='sessao')render()}
document.addEventListener('visibilitychange',viraDia);
function mudaAj(n,o){const a=items[eid(n)]||{id:eid(n),k:'e'};delete a.x;put(Object.assign(a,{n},o))}
const limpo=()=>{const d=ui.draft,o=items[d.id];return JSON.stringify([d.nome,d.cor,d.dias||[],d.ex])==JSON.stringify(o?[o.nome,o.cor,o.dias||[],o.ex]:['',d.cor,[],[{n:'',s:3,r:'10',d:60}]])};
const A={
pausaJ(){const p=pausas(),a=p.find(q=>!q[1]);if(a)a[1]=Date.now();else p.push([Date.now(),0]);put({...items.pausaJ,id:'pausaJ',k:'c',x:0,p});render();toast(a?'Pausa encerrada. Bom retorno!':'Sequência pausada');zoa(a?'seqVolta':'seqPausa')},
tab(v){pararPrevia();if(!$('toast').querySelector('button'))$('toast').hidden=true;ui.tab=v;if(v=='treino'){if(!['edit','sessao','cola'].includes(ui.v))ui.v=''}else if(v=='hist')ui.hv='';else if(v=='perfil')ui.pv='';render(1)},
sair(){ui.v='';render(1)},reabrir(v){const s=items[v];if(!s||ativa())return toast('Encerre antes o treino que está aberto.');if(!deHojeS(s))return toast('Só dá para reabrir treinos de hoje. Use Corrigir para mudar as séries.');s.re={f:s.fim,t:Date.now()};s.fim=0;ui.tab='treino';put(s);ui.sid=v;ui.v='sessao';ui.ganho=null;render(1);toast('Treino reaberto');zoa('reabre')},config(){pararPrevia();ui.tab='perfil';ui.pv='cfg';render(1);$('config').focus({preventScroll:true})},voltaP(){if(ui.pv=='priv')return A.config();ui.pv='';render(1)},salvaAb(v){const a=items[v];if(!temSerie(a)){descarta(a);return render(1)}encerra(a);ui.sid=v;ui.v='fim';render(1);falar(falaFim(a))},voltarS(v){ui.sid=v;ui.v='sessao';render(1)},comecar(v){const a=ativa();if(a)return pergunta('Já existe um treino em andamento',a.nome+' ainda não foi encerrado.',[[temSerie(a)?'Salvar '+a.nome+' e começar este':'Descartar '+a.nome+' e começar este',()=>{temSerie(a)?encerra(a):descarta(a);comecar(v)}],['Continuar '+a.nome,()=>A.voltarS(a.id)],['Cancelar']]);comecar(v)},
novo(){ui.draft={id:uid('t'),k:'t',nome:'',cor:CORES[treinos().length%CORES.length],ord:Date.now(),ex:[{n:'',s:3,r:'10',d:60}]};ui.v='edit';render(1)},
editar(v){ui.draft=clone(items[v]);ui.v='edit';render(1)},
cancelar(){const f=()=>{ui.v='';ui.draft=null;render(1)};limpo()?f():pergunta('Sair sem salvar?','As mudanças neste treino serão perdidas.',[['Continuar editando'],['Salvar',A.salvar],['Sair sem salvar',f]])},
salvar(){const d=ui.draft,sn=d.ex.findIndex(e=>!limpaN(e.n)&&e.mx);if(sn>=0){d.ex[sn].falta=1;render();const c=$('en'+sn)||$('en'+sn+'0');c.scrollIntoView({block:'center'});return c.focus({preventScroll:true})}d.ex=d.ex.map(exLimpo).filter(e=>e.n);if(!d.ex.length){d.ex=[{n:'',s:3,r:'10',d:60}];render();return toast('Coloque pelo menos um exercício.')}d.nome=d.nome.trim()||'Treino '+(treinos().length+1);put(d);ui.draft=null;ui.v='';render(1);toast(d.nome+' salvo, '+resumo(d))},
apagaT(){const t=items[ui.draft.id];t.x=1;put(t);ui.v='';ui.draft=null;render(1);toast('Treino apagado',()=>{delete t.x;put(t);render()})},
apagaS(v){const s=items[v];s.x=1;put(s);render();toast('Apagado do histórico',()=>{delete s.x;put(s);render()})},
dia(v){const d=ui.draft,a=new Set(d.dias||[]);v=+v;a.has(v)?a.delete(v):a.add(v);d.dias=[...a].sort((x,y)=>(x||7)-(y||7));render()},
cor(v){ui.draft.cor=v;render()},addE(){const u=ui.draft.ex.at(-1);ui.draft.ex.push({n:'',s:u?.s||3,r:u?.r||'10',d:u?.d??60});render();$('en'+(ui.draft.ex.length-1)).focus()},
tira(_,j){const d=ui.draft,e=d.ex.splice(j,1)[0];render();if(e.n)toast(e.n+' saiu da ficha',()=>{if(ui.draft==d){d.ex.splice(j,0,e);render()}})},sobe(_,j){const x=ui.draft.ex;[x[j-1],x[j]]=[x[j],x[j-1]];render()},
ir(v){const s=S();v=+v;if(v<0||v>=s.ex.length)return;s.i=v;put(s);render(1)},
kg(v,j,b){const c=b.dataset.c;setKg(j,Math.round(Math.min(99999,Math.max(0,(E().sets[j][c]||0)+ +v))*100)/100,0,c)},
ok(_,j,el){const s=S(),e=E(),q=e.sets[j],dv=!q.ok&&duvida(e,q);
  if(dv)return perguntaDv(dv,()=>{e['conf'+dv.c]=dv.v;A.ok(_,j,document.querySelector(`#app [data-a=ok][data-j="${j}"]`))},()=>$(dv.c=='reps'?'rp'+j:dv.c+'_'+j)?.focus());
  const da=!q.ok&&dorAlta(e,q,j);if(da){const p=pl(e);return pergunta('Você marcou '+(da=='dor'?'dor':'lesão')+'. Quer mesmo subir?','Da última vez foram '+kgs(e,p.top)+'. Hoje está em '+kgs(e,p.cs.map(c=>q[c]||0))+'.',
    [['Voltar e baixar',()=>$('kg_'+j)?.focus()],['Fazer assim mesmo',()=>{e.confDor=1;A.ok(_,j,document.querySelector(`#app [data-a=ok][data-j="${j}"]`))}]])}
  const chave=s.id+'.'+s.i+'.'+j;q.ok=!q.ok;let rec=null,recR=0;const eraRR=e.rr,eraT=q.t;if(!q.ok)delete e.rr;
  if(q.ok){const mo=motivo(e,pl(e));if(mo=='dor'||mo=='lesao')e.men=mo;q.t=Date.now();recR=!semRec(e)&&recReps(e,q,j);rec=!semRec(e)&&(!nova(s.ini)||ehRecorde(s,e,q))?recorde(e,q,j):null;const b=el.getBoundingClientRect(),d=document.createElement('div');d.className='voa';d.ariaHidden='true';d.textContent='+'+(j<(e.w||0)?XP.aquec:XP.serie)+' XP';d.style.cssText=`left:${b.left-30}px;top:${b.top-10}px;${rec?'color:var(--gold)':''}`;document.body.append(d);setTimeout(()=>d.remove(),1000)}
  put(s);const y=scrollY,fy=()=>$('faixaC')?.nextElementSibling?.getBoundingClientRect().top||0,y0=fy();render();scrollTo(0,y);/* a faixa mudou de altura: a série não sai do lugar */if(fy()!=y0)scrollBy(0,fy()-y0);
  if(rec){falar(fala('recorde',chave+q.kg));toast('Recorde de carga! '+rec.n+': '+br(rec.kg)+' kg. '+fala('recorde',chave+q.kg));$('toast').classList.add('rec')}
  else if(recR){toast('Recorde de repetições! '+e.n+': '+recR);$('toast').classList.add('rec')}
  /* exercício com peso e série sem carga: avisa uma vez, sem travar */
  else if(q.ok&&q.kg==null&&q.kg2==null&&!e.semKg&&!SEMPESO.test(nk(e.n))&&!hist(e.n).length){e.semKg=1;put(s);toast('Série '+(j+1)+' feita sem carga. Quanto você usou?',()=>{const c=$('kg_'+j);c?.scrollIntoView({block:'center'});c?.focus()},'Anotar carga')}
  if(!q.ok){const id=s.id,i=s.i,t=T.rest&&T.serie===chave?{...T}:null;if(t){zerar();tick()}
    toast('Série desmarcada',()=>{const s=items[id],x=s&&!s.fim&&!s.x&&(s.ex.flatMap(e=>e.sets).includes(q)?q:s.ex[i]?.sets[j]);if(!x||x.ok)return;x.ok=true;x.t=eraT;if(eraRR!=null){const d=s.ex.find(e=>e.sets.includes(x));if(d)d.rr=eraRR}put(s);
      if(t&&!T.run&&(!t.run||t.end>Date.now())){T=t;saveT();agendar()}render();tick();foco(j)});return foco(j)}
  const px=proxI(s,s.i),falta=e.sets.some(z=>!z.ok);
  if(e.d&&cfg().auto&&(falta||px>=0)){const ant=T.run&&!T.rest&&{...T};if(!T.rest)ui.manual=T.dur;if(ant&&!rec)toast('O descanso entrou no lugar do cronômetro.',()=>{T=ant;saveT();agendar();tick()});iniciar(e.d,falta?e.n:s.ex[px].n,{serie:chave,de:s.i,prox:falta?-1:px})}
  else if(T.rest&&completo(s))zerar();
  tick();
  foco(j);document.querySelector(`#app [data-a=ok][data-j="${j}"]`)?.classList.add('bat');
  /* a próxima série não pode ficar embaixo da barra de descanso */
  livra()},
sobeC(){const e=E(),p=pl(e);if(p)poeCarga(e,p,p.d)},voltaC(){const e=E(),p=pl(e);if(p)poeCarga(e,p)},
porque(v){E().men=v;put(S());pintaFaixa()},
dor(){A.porque('dor');$('faixaC')?.scrollIntoView({block:'center'});toast('Anotado. Hoje ninguém cobra carga aqui.',()=>{const e=E();if(e){delete e.men;put(S());render()}})},
/* volta de pausa, menos ajuda e peso intermediário usam a mesma troca de carga */
pausaC(){A.sobeC()},cheiaC(){A.voltaC()},ajudaC(){A.sobeC()},
interC(){const e=E(),p=pl(e),n=e.n,a=aj(n).passo??null;if(!p?.inter)return;poeCarga(e,p,[p.inter-p.top[0]]);mudaAj(n,{passo:Math.round(passo(n,'kg')*50)/100});render();
  toast('Os botões − e + agora mudam '+br(passo(n,'kg'))+' kg aqui.',()=>{mudaAj(n,{passo:a});poeCarga(E(),p)})},
sobra(v){const e=E();if(v=='nao'){const c=cfg();c.rir=false;put(c);render();return toast('Não pergunto mais. Dá para ligar de novo em Editar, Ajustes.',()=>{c.rir=true;put(c);render()})}
  e.rr=+v;put(S());pintaFaixa();toast('Anotado: '+(+v?RR.find(q=>q[0]==v)[1]+' de sobra':'foi no limite'),()=>{delete e.rr;put(S());render()})},
leveN(){cheio(E());put(S());render()},
leve(v){const c=cfg(),era=clone({leve:c.leve||0,leveNao:c.leveNao||0}),s=ativa(),a=s&&clone(s.ex),volta=()=>{put(Object.assign(cfg(),era));if(s&&!items[s.id].fim){items[s.id].ex=a;put(items[s.id])}render()};
  if(v=='nao')c.leveNao=Date.now();else c.leve=v=='fim'?0:dia0(Date.now());if(v=='fim')c.leveNao=Date.now();put(c);
  if(s&&v!='nao'){s.ex.forEach(e=>v=='fim'?e.sets.some(q=>q.ok)||cheio(e):alivia(e));put(s)}
  render();toast(v=='nao'?'Tudo bem, sem semana leve':v=='fim'?'Semana leve encerrada':'Semana leve até '+dt(fimLeve()),volta)},
corOk(v,j){const s=items[ui.cs],q=s.ex[+v].sets[j];if(q.ok&&s.ex.flatMap(e=>e.sets).filter(x=>x.ok).length==1)return toast('Para tirar tudo, apague o treino em Evolução, na aba Treinos.');
  const d=!q.ok&&duvida(s.ex[+v],q),vai=()=>{q.ok=!q.ok;if(q.ok)q.t??=s.fim;put(s);render()};d?perguntaDv(d,vai,()=>$('co'+v+'_'+j+'_'+d.c)?.focus()):vai()},
menuE(){const s=S(),e=E(),pr=par(e.n),b=(o,t,x='')=>`<button data-o="${o}"><b>${t}</b>${x?`<span class="mut">${x}</span>`:''}</button>`;
  $('dlg').innerHTML=`<div class="stack exl"><h2>${pr?'Editar conjugado':esc(e.n)}</h2>${b('dor','Senti dor','sem cobrança de carga')}<p class="mut">Só no treino de hoje</p>${pr?pr.map((n,k)=>`<div class="par"><b><span class="ab">${'AB'[k]}</span> ${esc(n)}</b><div class="two"><button data-o="troca${k}">Trocar</button><button data-o="apaga${k}" aria-label="Tirar ${esc(n)}">Tirar</button></div></div>`).join('')+b('separa','Separar em dois exercícios'):b('troca',e.orig?'Voltar ao original':'Trocar exercício')+(e.sets.some(q=>q.ok)?'':b('junta','Juntar com outro','conjugado'))}${pr&&e.orig?b('troca','Voltar ao original'):''}${b('alvo','Repetições, descanso e aquecimento')}${b('hoje','Técnica e anotação de hoje')}${pr?pr.map((n,k)=>b('video'+k,'Ver vídeos de '+esc(n),'YouTube')).join(''):b('video','Ver vídeos de como fazer','YouTube')}${b('poe','Adicionar exercício')}${s.ex.length>1?b('tiraS',pr?'Tirar os dois do treino':'Tirar do treino'):''}${b('verTodos','Mudar a ordem')}<p class="mut">Sempre neste exercício</p>${b('ajustes','Ajustes e anotação')}${barraDe(e.n)?b('calcE','Calculadora de anilhas'):''}${leveOn()?'':'<p class="mut">Todos os treinos</p>'+b('leve','Fazer uma semana leve','por 7 dias')}<button class="txt" style="justify-content:center;border:0" data-o="">Fechar</button></div>`;
  abreDlg(o=>{if(!o)return;const m=o.match(/^(troca|apaga)([01])$/);o.startsWith('video')?verVideo(pr?pr[+o[5]]:e.n):m?A[m[1]=='troca'?'troca':'apagaP'](+m[2]):A[o]()})},
/* tira um dos dois do conjugado; as séries já feitas do outro ficam */
apagaP(k){const s=S(),i=s.i,e=E(),pr=par(e.n),x=soUm(e,1-k);mexe(l=>{l[i]=x;return l},pr[k]+' saiu do treino')},
separa(){const s=S(),i=s.i,e=E();mexe(l=>{l.splice(i,1,soUm(e,0),soUm(e,1));return l},'Separados em dois exercícios',k=>k>i?k+1:k)},
junta(){const s=S(),i=s.i,e=E(),l=s.ex.map((x,j)=>[x,j]).filter(([x,j])=>j!=i&&!par(x.n)&&!x.sets.some(q=>q.ok));
  $('dlg').innerHTML=`<div class="stack exl"><h2>Juntar ${esc(e.n)} com</h2>${l.map(([x,j])=>`<button data-o="${j}"><b>${esc(x.n)}</b></button>`).join('')}${outroHTML}</div>`;
  abreDlg(o=>{if(!o)return;const j=o=='*'?-1:+o,n=o=='*'?$('outro').value.trim():s.ex[j].n;if(!n)return;if(n.includes(' + '))return toast('Escolha um exercício só.');const b=j<0?montaSets(n,e.r,e.sets.length,e.w):s.ex[j].sets;
    const x={...e,n:e.n+' + '+n,o:[e.o,j<0?'':s.ex[j].o].filter(Boolean).join('. '),sets:e.sets.map((q,z)=>({...q,kg2:(b[z]||b.at(-1)).kg}))};delete x.orig;
    mexe(l=>{l[i]=x;return j<0?l:l.filter((_,z)=>z!=j)},'Juntados em um conjugado',z=>z==j?-1:j>=0&&z>j?z-1:z)})},
alvo(){const e=E(),D=[0,30,45,60,90,120,180],w0=e.w||0,livre=!e.sets.some(q=>q.ok);if(!D.includes(e.d))D.push(e.d);D.sort((a,b)=>a-b);let d=e.d,w=w0;
  const tip=(id,l,at,f)=>`<div class="tip" id="${id}" style="flex-wrap:wrap">${l.map(v=>`<button type="button" data-d="${v}" aria-pressed="${v==at}">${f(v)}</button>`).join('')}</div>`;
  $('dlg').innerHTML=`<div class="stack dlx"><h2>Repetições e descanso</h2><label>Repetições<input id="alr" autocomplete="off" maxlength="40" value="${esc(e.r)}" placeholder="Ex.: 10 ou 8-12"></label><div role="group" aria-label="Descanso"><p class="mut">Descanso</p>${tip('ald',D,d,v=>v?mmss(v):'Sem')}</div>${livre?`<div role="group" aria-label="Séries de aquecimento"><p class="mut">Séries de aquecimento, além das de trabalho</p>${tip('alw',[...new Set([0,1,2,3,w0])],w,v=>v||'Nenhuma')}</div>`:''}<button class="big pri" data-o="ok">Salvar</button><button class="txt" data-o="">Cancelar</button></div>`;
  const liga=(id,f)=>{if($(id))$(id).onclick=v=>{const b=v.target.closest('[data-d]');if(!b)return;f(+b.dataset.d);for(const x of $(id).children)x.setAttribute('aria-pressed',x==b)}};liga('ald',v=>d=v);liga('alw',v=>w=v);
  abreDlg(o=>{if(o!='ok')return;const i=S().i,r=$('alr').value.trim(),muda=r!=e.r;if(!muda&&d==e.d&&w==w0)return;let l=e.sets;
    if(w!=w0){const tb=l.slice(w0).map(q=>{const {gkg,gkg2,gr,...z}=q;return z}),t=tb[0]||{};l=[...Array.from({length:w},(_,j)=>j<w0?l[j]:{kg:metade(e.n,'kg',t.kg),kg2:par(e.n)?metade(e.n,'kg2',t.kg2):null,reps:t.reps||'',ok:false}),...tb]}
    /* meta nova: a carga acompanha quando a antiga ficaria pesada demais, e volta se a meta voltar */
    const aj=muda&&[plano(e.n,e.r,w),plano(e.n,r,w)].some(p=>p?.mt),m=aj&&montaSets(e.n,r,l.length,w);
    const x={...e,r,d,w,sets:l.map((q,j)=>q.ok||!muda?q:{...q,...(aj&&{kg:m[j].kg,kg2:m[j].kg2}),reps:String(metaN(r,j)[0]||q.reps||'')})};mexe(l=>{l[i]=x;return l},'Exercício mudado')})},
poe(){const s=S(),i=s.i,ja=new Set(s.ex.flatMap(x=>par(x.n)||[x.n]).map(nk)),gs=new Set(s.ex.map(x=>grupo(x.n))),l=[...new Map([...treinos().flatMap(t=>t.ex.map(x=>x.n)),...COMUNS].map(n=>[nk(n),n])).values()].filter(n=>!ja.has(nk(n))&&!par(n)&&gs.has(grupo(n))).slice(0,8);
  $('dlg').innerHTML=`<div class="stack exl"><h2>Adicionar exercício</h2><p class="mut">Entra logo depois de ${esc(s.ex[i].n)}.</p>${l.map(n=>`<button data-o="${esc(n)}"><b>${esc(n)}</b><span class="mut">${hist(n)[0]?br(topo(hist(n)[0]))+' kg':''}</span></button>`).join('')}${outroHTML}</div>`;
  abreDlg(o=>{const n=o=='*'?$('outro').value.trim():o;if(!n)return;const h=hist(n)[0],r=h?.r||'10';mexe(l=>{l.splice(i+1,0,{n,r,d:s.ex[i].d||60,o:'',w:0,sets:montaSets(n,r,3,0)});return l},n+' entra depois deste',k=>k>i?k+1:k);zoa('maisExercicio')})},
tiraS(v){const s=S(),i=v==null?s.i:+v,e=s.ex[i],n=e.sets.filter(q=>q.ok).length;if(s.ex.length<2)return toast('O treino precisa de pelo menos um exercício.');mexe(l=>{l.splice(i,1);return l},e.n+' saiu do treino'+(n?', com '+n+(n==1?' série feita':' séries feitas'):''),k=>k==i?-1:k>i?k-1:k);zoa('tiraExercicio')},
/* a ficha só muda se a pessoa pedir, no fim do treino */
ranking(){ui.pv='rank';render(1);leRk(RK.por)},rkPor(v){leRk(v,!!RK.erro)},
rkEntra(){pedeAp(sugereAp(),'',n=>{const c=cfg();c.rk=true;c.rkU=N.e.uid;c.rkn=n;put(c);toast('Você está no ranking');zoa('ranking');leRk(RK.por,1)})},
rkNome(){pedeAp(cfg().rkn||nomeRk(cfg().nick),'',n=>{const c=cfg();c.rkn=n;put(c);leRk(RK.por,1)})},
rkPessoa(v){const q=[...RK.l||[],...RK.perto].find(x=>x.id==v);if(!q)return;const n=nomeRk(q.n);
  pergunta(n,'Ocultar vale só para você, neste aparelho. Denunciar avisa quem administra o app.',[['Ocultar',()=>{ocultaRk(v,n);toast(n+' não aparece mais para você',()=>{delete RK.oc[v];jset('mt.oculta',RK.oc);render()})}],
    ['Denunciar',()=>pergunta('Por que denunciar?','A pessoa não fica sabendo.',[['Nome ofensivo',()=>denunciaRk(v,q.n,'nome')],['Finge ser outra pessoa',()=>denunciaRk(v,q.n,'imita')],['Pontuação falsa',()=>denunciaRk(v,q.n,'pontos')],['Cancelar']])],['Cancelar']])},
rkMostra(){RK.oc={};jset('mt.oculta',RK.oc);render()},
privacidade(){if(fora()){if(L.indo)return;L.modo='priv'}else{ui.tab='perfil';ui.pv='priv'}render(1)},voltaPriv(){fora()?A.modoL('entrar'):A.config()},
rkSai(){pergunta('Sair do ranking?','Seu nome e seus números somem da lista. Seus treinos continuam iguais.',[['Continuar no ranking'],['Sair do ranking',async()=>{try{const F=await carregaFB();await F.deleteDoc(F.doc(F.db,'ranking',N.user.uid));const c=cfg();c.rk=false;put(c);N.e.rk='';salvaN();toast('Você saiu do ranking');leRk(RK.por,1)}catch{toast('Não consegui sair agora. Confira a internet.')}}]])},
nomeP(f){$('dlg').innerHTML=`<div class="stack"><h2>Nome de jogador</h2><label>Como quer ser chamado<input id="nick" maxlength="24" autocomplete="off" value="${esc(cfg().nick||'')}"></label><button class="big pri" data-o="ok">Salvar</button><button data-o="x">Cancelar</button></div>`;const i=$('nick');abreDlg(o=>{const n=i.value.trim();if(o!='ok'||!n||n==cfg().nick)return;const c=cfg();c.nick=n;put(c);render();zoa('nick');if(typeof f=='function')f()});i.focus()},
foto(){if(!foto())return $('fotoi').click();pergunta('Sua foto','Ela aparece para você e, se você deixar, para as pessoas dos seus grupos.',[['Escolher outra',()=>$('fotoi').click()],['Tirar a foto',()=>{const a=items.foto;put({id:'foto',k:'f',x:1});render();toast('Foto retirada',()=>{put({...a,u:items.foto.u});render()})}],['Cancelar']])},
trazCopia(){pergunta('Trazer cópia','O que você já tem aqui continua. Em cada registro vale o mais novo.',[['Escolher arquivo',()=>A.abreArq()],['Colar texto do app antigo',()=>A.trazDados()],['Cancelar']])},
usaFicha(v){const s=items[v],t=items[s?.tid];if(!t||t.x)return;const a=t.ex;t.ex=fichaDe(s);put(t);render();toast('Ficha de '+t.nome+' atualizada',()=>{t.ex=a;put(t);render()})},
ajustes(){const e=E(),pr=par(e.n),a={...aj(e.n)},ns=pr||[e.n],tit=i=>pr?`<b><span class="ab">${'AB'[i]}</span> ${esc(ns[i])}</b>`:'';
  /* passo e lado ficam no nome completo, como sempre; o resto fica em cada exercício e vale também fora do conjugado */
  const ch=(t,c,ops,at,n)=>`<div role="group" aria-label="${t}"><p class="mut">${t}</p><div class="tip">${ops.map(([v,x])=>`<button data-a="aj" data-c="${c}" data-v="${v}" ${n!=null?`data-n="${esc(n)}"`:''} aria-pressed="${String(v)==String(at??'')}">${x}</button>`).join('')}</div></div>`;
  const mais=(n,i)=>{const x=aj(n),bar=x.bar??barraAuto(n),fora=![0,10,15,20].includes(bar);return tit(i)+ch('Músculo','gr',[['','Auto: '+(musAuto(n)||'nenhum')],...MUSG.map(g=>[g[0],g[0]])],x.gr,n)
    +ch('Barra, para calcular as anilhas','bar',[[20,'20 kg'],[15,'15 kg'],[10,'10 kg'],[0,'Não usa']],bar,n)+`<label>Outra barra (kg)<input data-i="barO" data-n="${esc(n)}" inputmode="decimal" autocomplete="off" maxlength="5" value="${fora?br(bar):''}" placeholder="Ex.: 12"></label>`
    +ch('A carga é ajuda, como no graviton','as',[['','Auto: '+(/gravitr?on|assistid/.test(nk(n))?'sim':'não')],[1,'Sim'],[0,'Não']],x.as,n)
    +ch('Conta em','tp',[['','Auto'],[0,'Repetições'],[1,'Segundos']],x.tp,n)};
  $('dlg').innerHTML=`<div class="stack dlx"><h2>${esc(e.n)}</h2><p class="mut">Vale sempre que você fizer este exercício.</p><label>Anotação<textarea id="nota" data-i="nota" rows="3" maxlength="300" placeholder="Ex.: banco no 4, pegada aberta">${esc(a.nota||'')}</textarea></label>
  ${ns.map((_,i)=>{const x=i?'2':'',c=i?'kg2':'kg';return tit(i)+ch('Quanto os botões − e + mudam (kg)','passo'+x,[[1,'1'],[2,'2'],[2.5,'2,5'],[5,'5'],[10,'10']],passo(e.n,c))+ch('A carga que você anota é','lado'+x,[[0,'Total'],[1,'De cada lado']],a['lado'+x]?1:0)}).join('')}
  <details><summary style="min-height:48px;display:flex;align-items:center"><b>Músculo, barra e contagem</b></summary><div class="stack" style="padding-top:6px">${ns.map(mais).join('')}</div></details>
  <details><summary style="min-height:48px;display:flex;align-items:center"><b>Em todos os exercícios</b></summary><div class="stack" style="padding-top:6px"><div role="group" aria-label="Anilhas que existem na sua academia"><p class="mut">Anilhas que existem na sua academia (kg)</p><div class="tip">${ANILHAS.map(v=>`<button data-a="anil" data-v="${v}" aria-pressed="${anilhasTem().includes(v)}">${br(v)}</button>`).join('')}</div></div>
  <label class="sw"><input type="checkbox" data-i="rir" ${cfg().rir===false?'':'checked'}>Perguntar quantas repetições ainda sairiam</label></div></details><button class="big pri" data-o="x">Pronto</button></div>`;
  abreDlg(()=>{if((aj(e.n).nota||'')!=(a.nota||'')&&aj(e.n).nota)zoa('nota')})},
/* só o treino de hoje: nada daqui aparece na próxima vez */
hoje(){const e=E(),k=tecnica(e)?.t||'';$('dlg').innerHTML=`<div class="stack dlx"><h2>${esc(e.n)}, só hoje</h2><div role="group" aria-label="Técnica na última série"><p class="mut">Técnica na última série</p><div class="tip">${[['','Nenhuma'],['drop','Drop'],['rest','Rest-pause']].map(([v,t])=>`<button data-a="aj" data-c="tec" data-v="${v}" aria-pressed="${v==k}">${t}</button>`).join('')}</div></div>
  <label>Anotação de hoje<textarea id="nh" data-i="nh" rows="3" maxlength="300" placeholder="Ex.: ombro cansado, banco ocupado">${esc(e.nh||'')}</textarea></label><p class="mut">Não aparece no próximo treino.</p><button class="big pri" data-o="x">Pronto</button></div>`;abreDlg(()=>{})},
anil(v,_,b){const c=cfg(),l=new Set(anilhasTem());v=+v;l.has(v)?l.size>1&&l.delete(v):l.add(v);c.an=[...l].sort((x,y)=>y-x);put(c);b.setAttribute('aria-pressed',l.has(v));render()},
aj(v,_,b){const e=E(),{c,n}=b.dataset;if(c=='tec'){e.tec=v;put(S())}else mudaAj(n??e.n,{[c]:v===''?null:c=='gr'?v:+v});for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x==b);
  if(c=='bar'){const o=b.closest('[role=group]').nextElementSibling.querySelector('input');if(o)o.value=''}render()},
troca(k){const s=S(),i=s.i,e=E(),pr=par(e.n),um=pr&&(k===0||k===1),alvo=um?pr[k]:e.n,feitas=e.sets.filter(q=>q.ok),resta=e.sets.filter(q=>!q.ok).length;
  if(e.orig&&!um){if(feitas.length)return toast('Desmarque as séries deste exercício antes de voltar ao original.');const x={...e,...e.orig};delete x.orig;return mexe(l=>{l[i]=x;return l},'De volta ao original')}
  if(!resta)return toast('As séries deste já foram feitas. Use "Adicionar exercício".');
  const g=grupo(alvo),ja=new Set(s.ex.flatMap(x=>[x.n,...par(x.n)||[]]).map(nk)),l=[...new Map([...treinos().flatMap(t=>t.ex.map(x=>x.n)),...COMUNS].map(n=>[nk(n),n])).values()].filter(n=>!ja.has(nk(n))&&g&&grupo(n)==g&&!par(n)),[igual,resto]=porMov(alvo,l),opT=n=>`<button data-o="${esc(n)}"><b>${esc(n)}</b><span class="mut">${[equip(n),hist(n)[0]&&topo(hist(n)[0])?br(topo(hist(n)[0]))+' kg':''].filter(Boolean).join(', ')}</span></button>`;
  $('dlg').innerHTML=`<div class="stack exl"><h2>Trocar ${esc(alvo)}</h2>${feitas.length?`<p class="mut">${feitas.length==1?'A série feita fica guardada':'As '+feitas.length+' séries feitas ficam guardadas'}. O novo entra nas que faltam.</p>`:''}${igual.length?`<p class="mut">Mesmo movimento</p>${igual.map(opT).join('')}`:''}${resto.length?`<p class="mut">${igual.length?'Outros para o mesmo músculo':'Para o mesmo músculo'}</p>${resto.map(opT).join('')}`:''}${outroHTML}</div>`;
  abreDlg(o=>{const n=o=='*'?$('outro').value.trim():o;if(!n)return;if(um&&n.includes(' + '))return toast('Escolha um exercício só.');const w=feitas.length?0:e.w,nn=um?(k?pr[0]+' + '+n:n+' + '+pr[1]):n;let m=montaSets(um?n:nn,e.r,resta,w);
    if(um){const v=e.sets.filter(q=>!q.ok);m=m.map((q,z)=>k?{...q,kg:v[z].kg,kg2:q.kg}:{...q,kg2:v[z].kg2??null})}
    const x={...e,n:nn,men:null,w,sets:m};delete x.orig;delete x.nh;delete x.rr;delete x.lv;
    if(!feitas.length){const {n:n0,sets,o:ob,w:w0,men,tec}=e;x.orig=e.orig||{n:n0,sets,o:ob,w:w0,men:men||null,...(tec==null?{}:{tec})};mexe(l=>{l[i]=x;return l},'Trocado no treino de hoje')}
    else mexe(l=>{l.splice(i,1,{...e,sets:feitas,w:Math.min(e.w||0,feitas.length)},x);return l},'As séries feitas ficaram em '+e.n,z=>z>=i?z+1:z);
    render(1);zoa('troca')})},
corrige(v){ui.cs=v;ui.hv='cor';render(1)},
irProx(){if(T.prox>=0){const p=T.prox;A.ir(p)}},
verTodos(){const s=S(),t=s.ex.length;$('dlg').innerHTML=`<div class="stack exl"><h2>Exercícios</h2>${s.ex.map((e,i)=>{const n=e.sets.filter(q=>q.ok).length;return `<div class="ordl"><button data-o="${i}" class="${i==s.i?'aqui':''}"><b>${esc(e.n)}</b><span class="${n==e.sets.length?'xp':'mut'}">${n==e.sets.length?ico('ok')+'<span class="sr">feito</span>':n+'/'+e.sets.length}</span></button><button class="ic" data-o="s${i}" aria-label="Subir ${esc(e.n)}" ${i?'':'disabled'}>${ico('sobe')}</button><button class="ic" data-o="d${i}" aria-label="Descer ${esc(e.n)}" ${i<t-1?'':'disabled'}>${ico('desce')}</button><button class="ic" data-o="t${i}" aria-label="Tirar ${esc(e.n)} do treino" ${t>1?'':'disabled'}>${ico('tira')}</button></div>`}).join('')}<button style="justify-content:center" data-o="poe"><b>+ Adicionar exercício</b></button><button class="txt" style="justify-content:center;border:0" data-o="x">Fechar</button></div>`;
  abreDlg(o=>{if(o==null||o=='x')return;if(o=='poe')return A.poe();const m=o.match(/^([sdt])(\d+)$/);if(!m)return A.ir(o);const i=+m[2];if(m[1]=='t')A.tiraS(i);else{const j=i+(m[1]=='s'?-1:1);mexe(l=>{[l[i],l[j]]=[l[j],l[i]];return l},'',k=>k==i?j:k==j?i:k)}
    A.verTodos();if(m[1]!='t')$('dlg').querySelector(`[data-o="${m[1]}${i+(m[1]=='s'?-1:1)}"]:not(:disabled)`)?.focus()})},
maisS(){const e=E(),u=e.sets.at(-1);e.sets.push({kg:u.kg,kg2:u.kg2??null,reps:u.reps,ok:false});put(S());render()},menosS(){const s=S(),e=E(),q=e.sets.pop(),y=scrollY;put(s);render();scrollTo(0,y);toast('Série tirada',()=>{e.sets.push(q);put(s);render()})},fim:terminar,
modo(v){ui.som=v;render()},pre(v){T={dur:+v,left:+v,end:0,run:false,rest:''};iniciar(+v);render()},vai(){if(T.dur<1)return toast('Escolha um tempo maior que zero.');iniciar(T.dur);render(1)},pausa(){pausar();render()},segue(){T.end=Date.now()+T.left*1000;T.run=true;saveT();agendar();tela();render()},zera(){zerar();render()},
mais(v){v=+v;if(T.run){T.end=Math.max(Date.now()+1000,T.end+v*1000);T.dur=Math.max(T.dur,Math.ceil((T.end-Date.now())/1000));agendar()}else{T.left=Math.max(1,T.left+v);T.dur=Math.max(T.dur,T.left)}saveT();tick()},
pular(){zerar();tick()},calar(){calar();const s=S();if(T.rest&&T.prox>=0&&s&&!s.fim&&s.i===T.de){s.i=T.prox;put(s);if(ui.tab=='treino')scrollTo(0,0)}if(T.rest)zerar();else T.left=T.dur;saveT();render()},soneca(){const r=T.rest,d=T.dur,x={serie:T.serie,de:T.de,prox:T.prox};calar();if(!r)ui.manual=d;iniciar(30,r,x);render()},
cv(){if(C.run){C.acc+=Date.now()-C.t0;C.run=false;tela()}else{C.t0=Date.now();C.run=true;tela()}saveT();render()},cz(){C={run:false,t0:0,acc:0};saveT();render()},
testaV(){vibrar(FORTE.slice(0,7))?toast('Vibrando por 4 segundos. Se não sentir nada, escolha um som abaixo.'):toast('Este aparelho não liberou a vibração. Escolha um som abaixo.')},
tipo(v){if(ui.cd)ui.cd.tipo=v;else ui.ct=v;render()},esf(v){ui.cd.esf=ui.cd.esf==v?'':v;render()},
clI(){ui.cl={tipo:ui.ct||'Corrida',run:true,t0:Date.now(),ini:Date.now(),acc:0};render(1);falar(fala('cardioIni',ui.cl.ini))},clP(){const l=ui.cl;if(l.run)l.acc=tempoCl();l.t0=Date.now();l.run=!l.run;render()},
clF(){const l=ui.cl,g=Math.floor(tempoCl()/1000);ui.cd={tipo:l.tipo,min:String(Math.floor(g/60)),seg:String(g%60).padStart(2,'0'),km:'',data:iso(l.ini),ini:l.ini,esf:'',cl:{...l,acc:tempoCl(),run:false}};ui.cl=null;render(1)},
cNovo(){ui.cd={tipo:ui.ct||'Corrida',min:'',seg:'',km:'',data:iso(Date.now()),esf:''};render(1)},cCanc(){const f=ui.cd;ui.cd=null;render(1);if(!f.id&&(f.min||f.km))toast('Registro descartado',()=>{ui.cd=f;render(1)})},
cEdit(v){const c=items[v];ui.cd={id:c.id,tipo:c.tipo,min:String(Math.floor(c.seg/60)),seg:String(c.seg%60).padStart(2,'0'),km:br(c.km),data:iso(c.ini),ini:c.ini,esf:c.esf||''};render(1)},
cSalva(){const f=ui.cd,g=segForm();if(!g)return toast('Coloque o tempo do cardio.');const hj=iso(Date.now());if(!/^\d{4}-\d\d-\d\d$/.test(f.data)||f.data>hj)return toast('Confira o dia do cardio.');
  const alto=cardioAlto(f,g,num(f.km)||0);if(alto&&f.conf!=alto)return pergunta(alto+' está certo?','É um número bem alto para um cardio.',[['Está certo',()=>{f.conf=alto;A.cSalva()}],['Corrigir',()=>$(g>18e3?'cm':'ck')?.focus()]]);
  const ini=f.ini&&iso(f.ini)==f.data?f.ini:f.data==hj?Date.now():new Date(f.data+'T12:00').getTime(),a=jogo(),ta=titulos(a),ma=missoes().map(m=>m.id),id=f.id||uid('r');put({...(items[id]||{}),id,k:'r',tipo:f.tipo,seg:g,km:num(f.km)||null,esf:f.esf,ini});ui.cd=null;ui.cf=f.id?'':id;const d=jogo(),nt=titulos(d).filter(t=>!ta.includes(t));render(1);
  const mn=missoes().filter(m=>!ma.includes(m.id)),mc=mn.filter(m=>m.fala),ms=novasMs(a,d),nm=ms.map(misInfo).map(m=>m.nome),km=num(f.km)||0,kc=!dp()?'cardio':ms.some(i=>i[0]=='u')?'ultra':ms.some(i=>i[0]=='t')?'trilha':mn.some(m=>m.id=='desafio')?'desafio':d.R[id].rc?'cardioLonge':mc.length?mc[0].fala:km>=4.5&&km<=5.5?'cardio5km':'cardio',fc=fala(kc,id);if(!f.id)falar(fc);toast(f.id?'Cardio atualizado':'+'+mil(d.xp-a.xp)+' XP'+(d.L>a.L?'. Você subiu para o nível '+d.L:'')+(nm.length?(nm.length==1?'. Missão cumprida: ':'. Missões cumpridas: ')+nm.slice(0,2).join(', ')+(nm.length>2?' e mais '+(nm.length-2):''):'')+(nt.length?'. Novo título: '+nt.slice(0,2).join(', ')+(nt.length>2?' e mais '+(nt.length-2):''):'')+(fc?'. '+fc:'')+(!f.id&&f.tipo=='Corrida'&&pulou(id)?'. Foi um salto grande. Na próxima, prefira uma corrida mais curta.':''))},
cApaga(v){const c=items[v];c.x=1;put(c);render();toast('Cardio apagado',()=>{delete c.x;put(c);render()})},
atualiza(){procuraAt(1)},
buscaDnv(){N.user?buscaPri():A.modoL('entrar')},semNuvem(){N.abre?.()},async outraConta(){const F=await carregaFB().catch(()=>null);if(F)await F.signOut(F.auth).catch(()=>{});N.user=null;L.modo='entrar';login()},
modoL(v){if(L.indo)return;L.modo=v;L.senha='';L.ver=0;L.erro=L.aviso='';render(1);if(v=='esqueci')$('lemail').focus()},verSenha(){L.ver=!L.ver;const c=$('lsenha'),b=document.querySelector('[data-a=verSenha]');c.type=L.ver?'text':'password';b.textContent=L.ver?'Ocultar':'Mostrar';b.setAttribute('aria-pressed',!!L.ver)},
async entra(){if(L.indo)return;login('Abrindo o Google…');try{const F=await carregaFB();await F.signInWithPopup(F.auth,new F.GoogleAuthProvider().setCustomParameters({prompt:'select_account'}));const c=F.auth.currentUser;if(c&&N.user?.uid!=c.uid&&$('dlg').hidden)entrou(F,c)}catch(e){login('',/closed-by-user|cancelled/.test(e?.code||'')?'':erroTxt(e))}},
async sai(){const F=await carregaFB().catch(()=>null);if(!F)return;await sincroniza();const n=faltam().length;
  const f=daqui=>async()=>{if(daqui&&faltam().length)return toast('Ainda há registros sem salvar na conta. Nada foi apagado.');try{await F.signOut(F.auth)}catch{return toast('Não consegui sair agora. Tente de novo.')}
    if(daqui){limpaAparelho();L.modo='entrar';render(1)}toast(daqui?'Você saiu e os treinos saíram deste aparelho':'Você saiu da conta')};
  n?pergunta('Sair agora?',n+(n==1?' registro ainda não foi salvo':' registros ainda não foram salvos')+' na sua conta. '+(n==1?'Ele fica guardado':'Eles ficam guardados')+' neste aparelho até você entrar de novo.',[['Continuar conectado'],['Sair',f()]])
   :pergunta('Sair da conta?','Está tudo salvo na sua conta. Se outra pessoa usa este aparelho, apague os treinos daqui. Eles voltam quando você entrar de novo.',[['Continuar conectado'],['Sair e manter os treinos aqui',f()],['Sair e apagar deste aparelho',f(1)]])},
apagaNuvem(){pergunta('Apagar sua conta?','Você vai confirmar o login antes. Depois, a conta, os treinos na nuvem, seu lugar no ranking e o que você postou nos grupos somem de vez.',[['Cancelar'],['Apagar a conta e manter os treinos aqui',()=>apagaConta()],['Apagar a conta e os treinos deste aparelho',()=>apagaConta(1)]])},
salvaArq(){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([textoDados()],{type:'application/json'}));a.href=u;a.download='mickey-'+iso(Date.now())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4);toast('Cópia salva em Downloads')},abreArq(){$('arq').click()},
async copiaDados(){const t=textoDados();try{await navigator.clipboard.writeText(t);toast('Dados copiados. No outro app, toque em Trazer meus dados.')}catch{const a=caixa('Copie seus dados','Segure o dedo no texto, escolha Selecionar tudo e Copiar.',1,'Fechar');a.value=t;a.select()}},
trazDados(){caixa('Traga seus dados','Cole aqui o texto copiado no outro app. O que você já tem aqui continua.',0,'Trazer',(o,t)=>{if(o=='ok')recebe(t,'Não reconheci esse texto. Copie de novo no outro app.')})},
rel(){ui.tab='hist';ui.hv='rel';render(1)},per(v){ui.per=+v;render()},
async copiaRel(){const t=textoRel();try{await navigator.clipboard.writeText(t);toast('Relatório copiado. É só colar onde quiser.')}catch{$('dlg').innerHTML=`<div class="stack"><h2>Copie o relatório</h2><p class="mut">Segure o dedo no texto e escolha Copiar.</p><textarea readonly rows="12" style="width:100%;font:inherit;font-size:15px;background:var(--bg);color:var(--ink);border:1px solid var(--line);padding:10px"></textarea><button class="big pri" data-o="x">Fechar</button></div>`;abreDlg(()=>{});const a=$('dlg').querySelector('textarea');a.value=t;a.focus();a.select()}},
async diz(v){if(dp()&&A.ult==v&&!vsrc){A.ult='';return falar(fala('denovo',0))}A.ult=v;if(vsrc?.f==v)return calaVoz();if(!vozes().buf&&!await carregaVoz())return toast(z('Não consegui carregar a voz. ',FALASD.erro[0]+' ')+'Confira a internet e tente de novo.');falar(v)},testaF(){const l=vozes().falas[z('gongo','testa')];calaVoz();A.diz(l[Math.random()*l.length|0])},
async ouvir(){if(previa){pararPrevia();return render()}await audio();previa=ctx.createBufferSource();previa.buffer=buffer();previa.loop=true;previa.connect(ctx.destination);previa.start();render()},musica(){$('mus').click()},
seg(v){ui.evs=v;render(1)},verE(v){ui.exde=ui.hv;ui.exn=ui.evx=v;ui.hv='exer';render(1)},lim(){ui.lim=(ui.lim||30)+50;render()}};
/* ---------- Evolução: ações ---------- */
Object.assign(A,{evEx(v){ui.evx=v;render()},evP(v){ui.evp=+v;render()},
evMes(v){CA.m=(CA.m??mk(Date.now()))+ +v;if(CA.m>=mk(Date.now()))delete CA.m;CA.d=0;render();$('anun').textContent=$('mesT').textContent+': '+$('mesT').nextElementSibling.textContent},
evDia(v){CA.d=CA.d==v?0:+v;render();const l=$('diaL');if(l&&l.getBoundingClientRect().bottom>innerHeight-80)l.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},
evLista(){ui.hv='exs';ui.exde='';render(1)},
/* do exercício, volta para a lista quando veio dela */
voltaH(){ui.hv=ui.hv=='exer'&&ui.exde=='exs'?'exs':'';ui.exde='';render(1)},
evCar(v){ui.tab='cardio';A.cEdit(v)}});
/* segundo toque sem querer: logo após o ✓ ou no instante em que o alarme abre */
let okT=-1e3;
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,agora=performance.now();if(['ok','pular','irProx','mais'].includes(a)&&agora-okT<500||b.closest('#ring:not(.faixa)')&&agora-ringT0<600)return;if(a=='ok')okT=agora;const v=b.dataset.v,j=+b.dataset.j,k=dp()&&ZOA[a]?.(v,j,b),p=pedido;A[a]?.(v,j,b);/* se a ação já falou, como no recorde, não fala por cima */if(k&&p==pedido)zoa(typeof k=='function'?k():k)});
document.addEventListener('input',e=>{const t=e.target,i=t.dataset.i,j=+t.dataset.j;if(!i)return;
  if(i=='kg')setKg(j,num(t.value),1,t.dataset.c);else if(i=='reps')setReps(j,intTxt(t.value))
  else if(i=='tec'){const e=E(),q=e.sets[j],n=+t.dataset.n,c=t.dataset.c;if(c=='rp'){q.rp=Array.from({length:Math.max(q.rp?.length||0,n+1)},(_,x)=>q.rp?.[x]??'');q.rp[n]=intTxt(t.value).slice(0,3)}else{q.dr=Array.from({length:Math.max(q.dr?.length||0,n+1)},(_,x)=>q.dr?.[x]||{kg:null,reps:''});if(c=='kg')q.dr[n].kg=num(t.value);else{q.dr[n].reps=intTxt(t.value).slice(0,3);if(q.dr[n].reps&&q.dr[n].kg==null){q.dr[n].kg=dropSug(e,q,n);$(`dk${j}_${n}`).value=br(q.dr[n].kg)}}drops(e,j)}put(S())}
  else if(i=='nota'){mudaAj(E().n,{nota:t.value.trim()});render()}
  else if(i=='cor')corrigeV(t)
  else if(i=='cd'){ui.cd[t.dataset.c]=t.value;$('rit').textContent=ritmoForm();saveUI()}
  else if(i=='falas'||i=='voz'){const c=cfg();c[i]=t.checked;if(!t.checked){calaVoz();if(i=='voz')zoa('vozOff')}put(c);if(i=='voz'&&t.checked)zoa('vozOn');render()}
  else if(i=='dp'){const c=cfg();c.dp=t.checked;calaVoz();if(!t.checked)zoa('desligaDP');put(c);render();audio().catch(()=>{});carregaVoz().then(()=>zoa('ligaDP'));toast(t.checked?'Modo Deadpool ligado. Esforço máximo!':'Modo Deadpool desligado')}
  
  else if(i=='nome'){ui.draft.nome=t.value;saveUI()}else if('nsrdo'.includes(i)){const x=ui.draft.ex[j];const pn=i=='n'&&t.dataset.c&&par(x.n);if(pn)pn[+t.dataset.c]=t.value.replace(/ \+ /g,' ');x[i]=pn?pn.join(' + '):t.value;if(i!='n')x.mx=1;else if(x.falta){delete x.falta;t.removeAttribute('aria-invalid');$('ef'+j)?.remove()}saveUI()}
  else if(i=='pm'||i=='ps'){const m=parseInt($('pm').value)||0,s=parseInt($('ps').value)||0;T.dur=T.left=Math.max(0,Math.min(35999,m*60+s));T.rest='';saveT()}
  else if(i=='flut'){const c=cfg();c.flut=t.checked;put(c);if(!t.checked)fechaFl();else{flUrl().catch(()=>{});if(T.run)flutua();if(window.Notification?.permission=='default')Notification.requestPermission().then(render).catch(()=>{})}render()}
  else if(i=='al'||i=='auto'||i=='tcheia'){const c=cfg();c[i]=i=='al'?t.value:t.checked;put(c);if(i=='al'){const o=previa;pararPrevia();if(o&&c.al!='nada')A.ouvir();else render();if(T.run)agendar()}}});
/* foto do perfil: recorte quadrado de 256 px, para caber na conta */
$('fotoi').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const u=URL.createObjectURL(f),i=new Image();i.src=u;await i.decode();const n=Math.min(i.naturalWidth,i.naturalHeight),c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(i,(i.naturalWidth-n)/2,(i.naturalHeight-n)/2,n,n,0,0,256,256);URL.revokeObjectURL(u);put({id:'foto',k:'f',d:c.toDataURL('image/jpeg',.82)});render();toast('Foto salva');zoa('foto')}catch{toast('Não consegui abrir essa imagem. Tente outra.')}});
document.addEventListener('toggle',e=>{if(e.target.open&&ui.tab=='hist'&&e.target.matches('#app details.tre'))zoa('abreAntigo')},true);
document.addEventListener('change',e=>{const t=e.target,i=t.dataset.i,j=+t.dataset.j;if(i=='kg')pintaFaixa();
  /* ao sair do campo, ele mostra o que foi gravado */
  else if(i=='reps'){const q=S()?.ex[S().i]?.sets[j];if(q)t.value=q.reps??''}
  else if(i=='tec'&&t.dataset.c!='kg')t.value=intTxt(t.value).slice(0,3)
  else if(i=='cor')corrigeV(t,1)
  else if(i=='barO'){const v=num(t.value);if(v!=null&&v<=50){mudaAj(t.dataset.n,{bar:v});render()}else t.value=''}
  else if(i=='nh'){E().nh=t.value.trim();put(S());render()}
  else if(i=='rir'){const c=cfg();c.rir=t.checked;put(c);render()}});
document.addEventListener('focusin',e=>{if(e.target.matches('.set input,.pick input'))e.target.select()});
$('mus').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;toast('Abrindo a música…');try{await lerMusica(f)}catch{return (zoa('erro'),toast('Não consegui abrir esse arquivo. Tente um MP3.'))}const c=cfg();c.al='meu';put(c);render();if(T.run)agendar();toast('Música escolhida');try{await idb('readwrite',s=>s.put(f,'m'))}catch{toast('Música pronta, mas só até fechar o app.')}});
/* ---------- tela de treino e Início: ações e pintura sem redesenhar ---------- */
const deCfg=A.config,deVolta=A.voltaP;
Object.assign(A,{
/* tocar numa ficha mostra o treino; começar é outro toque */
ver(v){const t=items[v],a=ativa(),n=estilo(t);$('dlg').innerHTML=`<div class="stack dlx"><div><h2>${esc(t.nome)}</h2><p class="mut">${frase(t)}${resumoT(t)}</p>${n?`<p class="mut">Estilo ${n}</p>`:''}</div>${exsHTML(t)}<button class="big pri" data-o="${a?.tid==v?'volta':'vai'}">${a?.tid==v?'Continuar treino':'Começar'}</button><button class="big" data-o="ed">Editar</button><button class="txt" data-o="x">Fechar</button></div>`;
  abreDlg(o=>{if(o=='vai')A.comecar(v);else if(o=='volta')A.voltarS(a.id);else if(o=='ed')A.editar(v)})},
config(){const o=ui.tab;deCfg();ui.deT=o=='perfil'?'':o},
ajDesc(){A.config();const d=$('descanso');d.scrollIntoView();d.focus({preventScroll:true})},
/* das Configurações, volta para a aba de onde veio */
/* a aba de origem fica em ui.deT, como nas Configurações */
mis(v){const o=ui.tab,ja=o=='perfil'&&ui.pv=='mis';pararPrevia();ui.ms=v;if(!ja){ui.deT=o=='perfil'?'':o;ui.tab='perfil';ui.pv='mis'}if(!cfg().vm)put({...cfg(),vm:1});render(ja?0:1);if(!ja)$('mist').focus({preventScroll:true})},
voltaP(){const o=(ui.pv=='cfg'||ui.pv=='mis')&&ui.deT;ui.deT='';o?A.tab(o):deVolta()}});
/* depois de cada toque ou tecla: anilhas por lado, número escolhido e texto do botão */
function pintaVez(){const b=$('lado');if(!b)return;const e=E(),q=e.sets[+b.parentNode.dataset.j];if(q)b.textContent=porLado(e,q)}
document.addEventListener('click',pintaVez);document.addEventListener('input',pintaVez);
/* ---------- editar ficha: conjugado e técnica sem escrever ---------- */
const NOMEG=30,limpaN=n=>String(n).replace(/^\s*\+\s+|\s+\+\s*$/g,'').trim();
const exLimpo=e=>({n:limpaN(e.n),s:Math.min(12,Math.max(1,parseInt(e.s)||3)),r:String(e.r).trim(),d:+e.d,o:(e.o||'').trim(),w:Math.min(e.w||0,Math.min(12,Math.max(1,parseInt(e.s)||3))-1),...(e.tec!=null&&{tec:e.tec})});
const txAq=e=>{const w=e.w||0,t=Math.max(0,(parseInt(e.s)||0)-w);return w?`${t} de trabalho e ${w} de aquecimento`:''};
const opD=d=>[...new Set([0,30,45,60,75,90,120,150,180,240,300,+d])].sort((a,b)=>a-b).map(x=>`<option value="${x}" ${x==d?'selected':''}>${x?mmss(x):'sem'}</option>`).join('');
/* guarda a técnica só quando ela não é a mesma que a observação já diz */
function poeTec(e,v){delete e.tec;if((tecnica(e)?.t||'')!=v)e.tec=v}
/* cardio escrito como exercício da ficha */
const ehCardio=n=>/^(esteira|corrida|bike|bicicleta|eliptico|transport|escada|caminhada|natacao|spinning)/.test(nk(n||''));
function cardEd(e,i,l){const p=par(e.n),m=i+1,px=l[i+1],k=tecnica(e)?.t||'';
  const nm=(v,c,t)=>`<input id="en${i}${c??''}" data-i="n" data-j="${i}" ${c==null?'':`data-c="${c}"`} list="exs" value="${esc(v)}" placeholder="Nome do exercício" aria-label="${t}" ${e.falta?`aria-invalid="true" aria-describedby="ef${i}"`:''} autocomplete="off" maxlength="120">
    <p class="mut nmg" id="ev${i}${c??''}" ${v.length>NOMEG?'':'hidden'}>${esc(v)}</p>`;
  return `<div class="card stack edc"><div class="row"><b class="g">${p?'Conjugado '+m:'Exercício '+m}</b><button class="ic" data-a="sobe" data-j="${i}" aria-label="Mover ${esc(e.n||'exercício '+m)} para cima" ${i?'':'disabled style="opacity:.35"'}>${ico('sobe')}</button><button class="ic" data-a="tira" data-j="${i}" aria-label="Tirar ${esc(e.n||'exercício '+m)}">${ico('tira')}</button></div>
  ${p?`<div class="cjg"><span class="ab" aria-hidden="true">A</span><div>${nm(p[0],0,'Primeiro exercício do conjugado '+m)}</div><span class="ab" aria-hidden="true">B</span><div>${nm(p[1],1,'Segundo exercício do conjugado '+m)}</div></div>`:nm(e.n,null,'Nome do exercício '+m)}
  ${ehCardio(e.n)?'<p class="mut">Cardio na ficha conta como séries. Para somar minutos, distância e trilhas, registre na aba Cardio.</p>':''}
  ${e.falta?`<p class="erro" id="ef${i}">Falta o nome deste exercício. Se não quiser, tire ele da ficha.</p>`:''}
  <div class="tri"><label>Séries<input id="es${i}" data-i="s" data-j="${i}" inputmode="numeric" value="${esc(e.s)}"></label><label>Reps<input id="er${i}" data-i="r" data-j="${i}" value="${esc(e.r)}" placeholder="10 ou 15/12/10" maxlength="60"></label><label>Descanso<select id="ed${i}" data-i="d" data-j="${i}">${opD(e.d)}</select></label></div>
  <label>Aquecimento<select id="ew${i}" data-i="aq" data-j="${i}">${[...new Set([0,1,2,3,e.w||0])].map(v=>`<option value="${v}" ${v==(e.w||0)?'selected':''}>${v?plur(v,'série','séries'):'Nenhum'}</option>`).join('')}</select></label><p class="mut" id="eq${i}" ${e.w?'':'hidden'}>${txAq(e)}</p>
  <label>Técnica<select id="et${i}" data-i="tc" data-j="${i}">${[['','Nenhuma'],['drop','Drop na última série'],['rest','Rest-pause na última série']].map(([v,t])=>`<option value="${v}" ${v==k?'selected':''}>${t}</option>`).join('')}</select></label>
  <label>Observação<input id="eo${i}" data-i="o" data-j="${i}" value="${esc(e.o||'')}" placeholder="Ex.: banco no 4" autocomplete="off" maxlength="140"></label>
  ${p?`<button data-a="separaF" data-j="${i}">Separar em dois exercícios</button>`:px&&!par(px.n)?`<button data-a="juntaF" data-j="${i}">Juntar com o próximo</button>`:''}</div>`}
document.addEventListener('input',e=>{const t=e.target,j=+t.dataset.j,x=ui.v=='edit'&&ui.draft?.ex[j];if(!x)return;
  if(t.dataset.i=='tc'){poeTec(x,t.value);x.mx=1;saveUI()}
  /* aquecimento entra a mais: as séries de trabalho continuam as mesmas */
  else if(t.dataset.i=='aq'){const v=+t.value,s=parseInt(x.s)||3;x.s=Math.min(12,Math.max(1,s-(x.w||0))+v);x.w=Math.min(v,x.s-1);x.mx=1;$('es'+j).value=x.s;saveUI()}
  if(/^(aq|s)$/.test(t.dataset.i)){const p=$('eq'+j);p.textContent=txAq(t.dataset.i=='s'?{...x,s:t.value}:x);p.hidden=!x.w}
  if(t.dataset.i=='o'&&$('et'+j))$('et'+j).value=tecnica(x)?.t||'';
  else if(t.dataset.i=='n'){const p=$('ev'+j+(t.dataset.c||''));if(p){p.textContent=t.value;p.hidden=t.value.length<=NOMEG}}});
const mudaD=(f,aviso)=>{const d=ui.draft,a=clone(d.ex);f(d.ex);render();toast(aviso,()=>{if(ui.draft==d){d.ex=a;render()}})};
