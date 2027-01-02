/* ---------- jogo: XP, nível e títulos saem do histórico, nada é gravado à parte ---------- */
let GC=null;
const XP={serie:10,aquec:4,completo:100,recorde:50,tec:10,min:4,teto:60},RANKS=[['E',1],['D',10],['C',20],['B',35],['A',50],['S',70]];
/* músculo de cada exercício. A ordem das regras importa: "rosca femoral" é perna, "tríceps coice" é braço */
const MUSG=[['Pernas'],['Ombros'],['Braços'],['Peito'],['Costas'],['Core']];
const MUS=[
['Core',/abdom|obliquo|\bprancha|\bplank|lombar|crunch|canivete|sit.?up/],
['Pernas',/femoral|flex(ao|ora|or) (de |das? |dos? )?(pernas?|joelhos?)|flexao nordica|plantar|agach|squat|panturr|calcanhar|\bcalf|gemeos|solear|tibial|coxa|quadriceps|glute|pelvic|hip ?thrust|quadril|extensora|flexora|\bleg (press|curl|ext\w*|45)/],
['Core',/\binfra|\bsupra\b|\bcore\b|\bab ?(wheel|machine)|roda abd|russian|\brusso|twist|vacuum|hollow|dead ?bug|bird ?dog|perdigueiro|inseto morto|pallof|lenhador|wood ?chop|escalador|mountain|pernas? suspens|toes to bar|\bl-?sit|leg raise|rotacao d[eo] tronco|(extensao|flexao)( lateral)? d[eo] tronco|flexao lateral|superman|hiperextensao|cadeira romana|banco romano|remador\b/],
['Core',/elevac\w+ (\w+ )?(de |das? |dos? )?(pernas?|joelhos?)/],
['Braços',/rosca|triceps|biceps|antebraco|punho|cotovelo|skull|mergulho|\bcurl|farmer|fazendeiro/],
['Ombros',/(crucifixo|voador|peck|fly|cross\w*).*(invers|invert|posterior)|reverse fly|desenvolv|face ?pull|encolh|shrug|ombro|deltoide|manguito|militar|arnold|shoulder|overhead|push press|remada alta|trapezio|rotacao (externa|interna)|parada de mao|\bpike\b|elevac\w+( \w+)? (lateral|frontal)|(lateral|front) raise|naval/],
['Costas',/remada|puxad|pull.?down|pull.?up|chin.?up|barra fixa|gravitr?on|pull ?-?over|serrote|cavalinho|dorsal|costas|\brow\b|\blat\b|muscle.?up|pulley/],
['Peito',/supino|crucifixo|voador|peck|\bfly|cross ?-?over|\bcross\b|flexao|push.?up|paralela|peito|bench|chest|\bdips?\b/],
['Pernas',/\bleg\b|stiff|terra\b|deadlift|afundo|passada|avanco|lunge|abdu|adut|aduc|bulgar|hack|step|subida|sissy|coice|kick ?back|bom dia|good morning|romeno|\brdl\b|sumo|cadeirinha|wall ?sit|\bponte|swing|salto|clean|snatch|arranco|thruster|\bpernas?\b|flexor|pistol/],
['Braços',/martelo|scott|concentrad|frances|testa\b/],['Ombros',/elevacao/],['Costas',/\bbarra\b/]];
const musC=new Map(),musAuto=n=>{const k=nk(n);if(!musC.has(k))musC.set(k,MUS.find(m=>m[1].test(k))?.[0]);return musC.get(k)};
const grupos=n=>[...new Set((String(n).split(' + ')).map(x=>{const g=aj(x).gr;return MUSG.some(q=>q[0]==g)?g:musAuto(x)}).filter(Boolean))];
const grupo=n=>grupos(n)[0];
/* séries de trabalho por músculo entre duas datas; no conjugado cada exercício conta a sua */
function seriesMusculo(ini,fim=Infinity){const o={};for(const s of feitas())if(s.ini>=ini&&s.ini<fim)for(const e of s.ex){const n=e.sets.filter((q,j)=>j>=(e.w||0)&&q.ok).length;if(n)for(const x of par(e.n)||[e.n])for(const g of grupos(x))o[g]=(o[g]||0)+n}return o}
const seg=t=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()},dia0=t=>new Date(t).setHours(0,0,0,0);
/* o custo do nível para de subir no nível 20; nunca passa do antigo, então ninguém perde nível */
const custo=L=>Math.min(300+100*L,2300),nivel=x=>{let L=1;while(x>=custo(L)){x-=custo(L);L++}return{L,at:x,de:custo(L)}},rank=L=>RANKS.filter(r=>L>=r[1]).at(-1)[0];
/* nomes que mudam com o modo: a chave é a mesma nos dois, só o texto troca */
const porModo=(a,b)=>Object.defineProperties({},Object.fromEntries(Object.keys(a).map(k=>[k,{enumerable:true,get:()=>z(a,b)[k]}])));
const RN=porModo({E:['Saitama com cabelo','Todo mundo começa aqui. Até ele.'],D:['Rock Lee com pesos','A força já está aí, escondida nas pernas.'],
  C:['Lâmina do Zoro','Se perde no caminho, nunca no treino.'],B:['Fúria do Guts','Carrega o que ninguém mais levanta.'],
  A:['Força de Toji','Sem maldição, sem truque. Só músculo.'],S:['Costas de Yujiro','O chão treme quando você entra.']},
 {E:['Figurante de uniforme','Aparece no fundo da cena e apanha primeiro.'],D:['Mercenário estagiário','Busca o café, tira xerox e já sonha com duas katanas.'],
  C:['Fator de cura ativado','A dor de ontem já virou piada.'],B:['Tagarela de aluguel','Cobra por série e fala de graça.'],
  A:['Anti-herói de elite','Os X-Men ligaram. Ele deixou tocar.'],S:['Regenerado Supremo','Nem a segunda-feira derruba.']});
const rnome=L=>RN[rank(L)][0];
/* cada grupo muscular tem seu lutador; o estilo do treino vem do grupo com mais séries */
const HEROI=porModo({Pernas:'Rock Lee',Ombros:'Guts','Braços':'Zoro',Peito:'Baki',Costas:'Yujiro Hanma',Core:'Luffy','Fôlego':'Might Guy'},
 {Pernas:'Fanático',Ombros:'Cable','Braços':'Wolverine',Peito:'Colossus',Costas:'Dentes-de-Sabre',Core:'Dominó','Fôlego':'Mercúrio'});
const estilo=t=>{const c={};for(const e of t.ex){const g=grupo(e.n);if(g)c[g]=(c[g]||0)+(+e.s||0)}const m=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return m?HEROI[m[0]]:''};
/* ---------- regras de XP: até 3/1/2027 vale a conta antiga; as semanas a partir de segunda, 4/1/2027, usam a nova ---------- */
const VIRADA=new Date(2027,0,4).getTime(),nova=t=>t>=VIRADA;
const JG={dia:300,min:8,conta:3,recs:2,plano:250,parte:125,rec:75,cardio:75,sem:150,chefe:300,padrao:3,cura:2,desafio:75};
/* missões da conta antiga: [descrição, meta, XP, valor, nome] */
const nomeV=(t,i,a,b)=>Object.defineProperty(t,i,{enumerable:true,get:()=>z(a,b)});
const SEMANA=[['Treine em 3 dias',3,150,w=>w.d.size,'Rotina do Saitama','Contrato cumprido'],['Treine em 5 dias',5,250,w=>w.d.size,'Obsessão do Zoro','Hora extra sem pagamento'],
 ['Bata 3 recordes de carga',3,100,w=>w.r,'Orgulho do Vegeta','Exibido profissional'],['Faça 60 min de cardio',60,100,w=>Math.floor(w.c),'Voltas em Konoha','Fuga do cobrador']].map(m=>nomeV(m.slice(0,4),4,m[4],m[5]));
/* dias de treino por semana marcados na ficha; sem dia marcado, 3 */
const diasPl=()=>new Set(treinos().flatMap(t=>t.dias||[])).size,planoHoje=()=>Math.min(6,diasPl()||JG.padrao);
const missao=(id,nome,desc,v,meta,xp,parte=0,fala='')=>({id,nome,desc,f:Math.min(meta,v),meta,xp,ok:v>=meta,ganho:v>=meta?xp:parte,fala});
/* desafio da semana: um só, igual para todos, na ordem da lista; p = dias do plano, w = a semana.
   A lista é refeita para o passado também: não mude nem reordene, senão o XP de semanas antigas muda */
const DESAFIOS=[[['Maratona de shonen','Montagem dos anos 80'],p=>`Faça ${12*p} séries`,p=>12*p,w=>w.st],
 [['Dois episódios','Sessão dupla'],()=>'Faça 2 cardios de 20 min ou mais',()=>2,w=>w.c20],
 [['Pernas do Sanji','Pernas de herói, pouso incluso'],()=>'Faça 12 séries de pernas',()=>12,w=>w.gs.Pernas||0],
 [['Trilha do Pokémon','Fuga a pé'],()=>'Percorra 5 km de cardio',()=>5,w=>w.km],
 [['Sem filler','Sem cortes'],p=>p>2?'Termine 2 treinos sem pular série':'Termine 1 treino sem pular série',p=>p>2?2:1,w=>w.ch],
 [['Dois estilos','Dublê versátil'],()=>'Faça 2 tipos de cardio, com 10 min ou mais em cada',()=>2,w=>Object.values(w.tp).filter(m=>m>=10).length],
 [['Asas da liberdade','Costas para duas katanas'],()=>'Faça 12 séries de costas',()=>12,w=>w.gs.Costas||0],
 [['Fusão','Crossover'],()=>'Treine e faça 10 min de cardio no mesmo dia',()=>1,w=>[...w.v].some(d=>w.dc.has(d))?1:0],
 [['Time completo','Elenco inteiro'],()=>'Treine 4 grupos musculares, com 3 séries ou mais em cada',()=>4,w=>Object.values(w.gs).filter(n=>n>=3).length],
 [['Barriga de borracha','Tanquinho de borracha'],()=>'Faça 6 séries de core',()=>6,w=>w.gs.Core||0]];
const desafioDe=k=>DESAFIOS[Math.round((k-VIRADA)/6048e5)%DESAFIOS.length];
/* missões da semana que começa em k; w = o que foi feito nela; ganho = XP já recebido */
function missoesDe(k,w){if(!nova(k))return SEMANA.map((m,i)=>missao('v'+i,m[4],m[0],m[3](w),m[1],m[2],0,'missao'+i));
  const D=desafioDe(k),p=w.meta,n=w.v.size,parte=p>2&&n==p-1?JG.parte:0,dica=diasPl()?', como no seu plano':'. Marque os dias na ficha para mudar a meta';
  return[missao('plano',z('Rotina do Saitama','Contrato cumprido'),parte?`Falta 1 dia. Você já recebeu ${parte} XP`:`Treine em ${p} ${p==1?'dia':'dias'}${dica}`,n,p,p>1?JG.plano:JG.parte,parte,{3:'missao0',5:'missao1'}[p]),
    missao('rec',z('Orgulho do Vegeta','Exibido profissional'),'Bata 2 recordes de carga',w.r,2,JG.rec,0,w.r==3?'missao2':''),
    missao('cardio',z('Voltas em Konoha','Fuga do cobrador'),'Faça 60 min de cardio',Math.floor(w.c),60,JG.cardio,0,'missao3'),
    missao('desafio','Desafio da semana: '+z(...D[0]),D[1](p),D[3](w),D[2](p),JG.desafio)]}
const semHoje=()=>jogo().sem[seg(Date.now())],missoesHoje=()=>missoesDe(seg(Date.now()),semHoje());
/* XP das missões desta semana, com a parte já recebida */
const xpMissoes=()=>missoesHoje().reduce((a,m)=>a+m.ganho,0);
/* ---------- pausa por lesão, doença ou viagem: congela a sequência; cada trecho é [início, fim], com 0 enquanto dura ---------- */
const pausas=()=>{const p=items.pausaJ;return p&&!p.x&&Array.isArray(p.p)?p.p.filter(q=>Array.isArray(q)&&q[0]>0):[]},pausado=()=>pausas().some(q=>!q[1]);
const amanha=()=>new Date(Date.now()).setHours(24,0,0,0),nDias=(a,b)=>Math.max(0,Math.round((b-a)/864e5));
const diasPausa=(a,b)=>pausas().reduce((t,[i,f])=>t+nDias(Math.max(a,dia0(i)),Math.min(b,f?dia0(f):amanha())),0);
const pausaHTML=()=>`<section class="yg"><h2>Pausa por lesão ou viagem</h2><div class="yc">${yLin('pausaJ',pausado()?'Voltar da pausa':'Pausar a sequência',pausado()?`Pausada desde ${dt(pausas().find(q=>!q[1])[0])}. Treinar durante a pausa também conta.`:'Ela fica congelada até você voltar. Os dias parados saem da conta do chefe do mês.')}</div></section>`;
/* ---------- chefe do mês, a partir de janeiro de 2027: vence quem faz 75% dos treinos do plano ---------- */
const mk=t=>{const d=new Date(t);return d.getFullYear()*12+d.getMonth()},MES1=2027*12,iniMes=m=>new Date(Math.floor(m/12),m%12,1).getTime();
const CHEFES=['Freeza','Kaidô','Griffith','Madara','Aizen','Dio','Majin Boo','Pain','Muzan','Cell','Doflamingo','Meruem'];
const CHEFESD=['Boleto do IPTU','Ressaca do Carnaval','Leão do Imposto de Renda','Coelho da Páscoa com faca','Colchão de adamantium','Quentão radioativo',
 'Cobertor de vibranium','Agosto, o mês que não acaba','Capanga com plano de saúde','Palhaço do bueiro','Black Friday em pessoa','Tio do pavê'];
const nomeChefe=m=>z(CHEFES,CHEFESD)[m%12];
/* medalhas ganhas: [{m, nome, mes}], da mais antiga para a mais nova */
const medalhas=()=>jogo().chefes.map(m=>({m,nome:nomeChefe(m),mes:new Date(iniMes(m)).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}));
/* treinos para vencer: a pausa até o dia "ate" reduz a meta, no máximo pela metade; quem começou no meio do mês responde só pelo resto */
function metaMes(m,pl,ate,pri){const a=Math.max(iniMes(m),pri||0),b=iniMes(m+1),c=nDias(a,b),v=.75*pl/7;return Math.max(3,Math.ceil(Math.max(c-diasPausa(a,Math.min(b,ate)),c/2)*v-1e-9))}
/* ---------- séries e recordes ---------- */
const xpBruto=s=>s.ex.reduce((a,e)=>a+e.sets.reduce((b,q,j)=>b+(q.ok?(j<(e.w||0)?XP.aquec:XP.serie)+(temTec(q)?XP.tec:0):0),0),0);
/* XP das séries do treino aberto, já com o teto do dia */
const xpSeries=s=>nova(s.ini)?Math.min(xpBruto(s),Math.max(0,JG.dia-(jogo().dias[dia0(s.ini)]?.ser||0))):xpBruto(s);
const cheia=q=>q.ok&&(q.kg||q.kg2||parseInt(q.reps)>0),nCheias=s=>s.ex.reduce((a,e)=>a+e.sets.filter(cheia).length,0);
/* maior carga de cada exercício; no conjugado, melhores() separa os dois */
const maiores=e=>e.sets.some(q=>q.ok)?(typeof melhores=='function'?melhores(e):[{k:nk(e.n),n:e.n,kg:topo({sets:e.sets.filter(q=>q.ok)})}]):[];
/* só vale recorde a série que chegou ao mínimo de repetições */
const validas=e=>({...e,sets:e.sets.filter((q,j)=>q.ok&&parseInt(q.reps)>=Math.max(1,chao(e.r,j)))});
/* com dor ou lesão marcada, subir a carga não é comemorado nem rende XP */
const semRec=e=>e.men=='dor'||e.men=='lesao';
/* a série q, recém-marcada no treino aberto, é recorde com XP? */
function ehRecorde(s,e,q){const J=jogo(),b=J.best;
  if(!nova(s.ini)){const m=J.antigo.get(nk(e.n));return m!=null&&q.kg>m&&!e.sets.some(x=>x!=q&&x.ok&&x.kg>m)}
  const bate=x=>semRec(x)?[]:maiores(validas(x)).filter(m=>b.get(m.k)>0&&m.kg>b.get(m.k)).map(m=>m.k),sem={...e,sets:e.sets.map(x=>x==q?{...x,ok:false}:x)},tinha=bate(sem);
  const antes=s.ex.reduce((a,x)=>a+bate(x==e?sem:x).length,J.dias[dia0(s.ini)]?.rec||0);return antes<JG.recs&&bate(e).some(k=>!tinha.includes(k))}
/* ---------- a conta inteira, refeita do histórico a cada mudança ---------- */
function jogo(){const hj=dia0(Date.now());if(GC&&GC.hj==hj)return GC;
  const best=new Map(),antigo=new Map(),S={},sem={},mes={},ds={},gr={},cheio=new Set(),nvS=()=>({d:new Set(),v:new Set(),r:0,c:0,x:0,pl:0,meta:3,st:0,gs:{},ch:0,km:0,c20:0,tp:{},dc:new Set()});
  /* contagens da vida toda, usadas nas missões e nos títulos */
  const E={st:0,vt:0,tec:0,manha:0,noite:0,volta:0,ano1:0,sex13:0,m42:0,pi:0,duplo:0,perf:0,boasT:0,tCorr:0,kCam:0,kBike:0,mTorre:0,mAgua:0},pri1=new Map(),dv=new Set(),hib={},tp={};let antes=0;
  const marco=(t,d=new Date(t))=>{if(!d.getMonth()&&d.getDate()==1)E.ano1=1;if(d.getDay()==5&&d.getDate()==13)E.sex13=1};
  let xp=0,rec=0,maxV=0,maxK=0,n=0,pri=0;
  for(const s of feitas().reverse()){const nv=nova(s.ini),dd=dia0(s.ini),k=seg(s.ini),w=sem[k]??=nvS(),q=ds[dd]??={ser:0,rec:0,n:0},x={ser:xpBruto(s),comp:0,recs:[],mais:[]};let v=0;
    n++;pri||=dd;w.d.add(dd);const M=mes[mk(dd)]??={d:[],pl:0},pl=s.pl>0?Math.min(6,s.pl|0):0;w.pl||=pl;M.pl||=pl;
    const nc=nCheias(s);if(q.n<JG.conta&&q.n+nc>=JG.conta){w.v.add(dd);M.d.push(dd);dv.add(dd);(hib[mk(dd)]??={n:0,m:0}).n++}q.n+=nc;
    if(nc>=JG.conta){const h=new Date(s.ini).getHours();if(h>4&&h<9)E.manha++;if(h>19)E.noite++;if(Math.floor((s.fim-s.ini)/6e4)==42)E.m42=1;if(antes&&dd-antes>=21*864e5)E.volta++;antes=dd;marco(dd)}
    for(const e of s.ex){const ok=e.sets.filter(q=>q.ok);if(!ok.length)continue;const c=nk(e.n),t=topo({sets:ok}),g=grupo(e.n);if(g){gr[g]=(gr[g]||0)+ok.length;w.gs[g]=(w.gs[g]||0)+ok.length}E.st+=ok.length;w.st+=ok.length;E.tec+=ok.filter(temTec).length;v+=ok.reduce((a,q)=>a+volQ(e.n,q),0);
      if(!nv&&antigo.has(c)&&t>antigo.get(c))x.recs.push({n:e.n,kg:t,a:antigo.get(c)});antigo.set(c,Math.max(t,antigo.get(c)||0));maxK=Math.max(maxK,t);
      for(const m of maiores(nv?validas(e):e)){if(!(m.kg>0))continue;const a=best.get(m.k);if(nv&&a&&m.kg>a&&!semRec(e))x.recs.push({n:m.n,kg:m.kg,a});if(!pri1.has(m.k))pri1.set(m.k,m.kg);best.set(m.k,Math.max(m.kg,a||0))}}
    if(nv){x.ser=Math.min(x.ser,JG.dia-q.ser);x.recs.sort((a,b)=>b.kg/b.a-a.kg/a.a);x.mais=x.recs.splice(Math.max(0,JG.recs-q.rec))}
    if(s.ex.every(e=>e.sets.every(q=>q.ok))&&!cheio.has(dd)&&(!nv||nc>=JG.min)){x.comp=XP.completo;cheio.add(dd);w.ch++}
    q.ser+=x.ser;q.rec+=x.recs.length;w.r+=x.recs.length+x.mais.length;rec+=x.recs.length;maxV=Math.max(maxV,v);E.vt+=v;xp+=x.ser+x.comp+x.recs.length*XP.recorde;S[s.id]=x}
  /* cardio: 4 XP por minuto, até 60 min por dia; na conta nova, também até 150 min por semana e recorde só a partir de 10 min */
  const R={},usado={},longe={};let cMin=0,cKm=0,cMax=0;
  for(const c of cardios().reverse()){const nv=nova(c.ini),w=sem[seg(c.ini)]??=nvS(),m=c.seg/60,d=dia0(c.ini),q=ds[d]??={ser:0,rec:0,n:0},v=Math.max(0,Math.min(m,XP.teto-(usado[d]||0),nv?JG.sem-w.x:m));
    usado[d]=(usado[d]||0)+v;w.x+=v;w.c+=m;cMin+=m;cKm+=c.km||0;cMax=Math.max(cMax,c.km||0);w.km+=c.km||0;w.tp[c.tipo]=(w.tp[c.tipo]||0)+m;tp[c.tipo]=(tp[c.tipo]||0)+m;(hib[mk(d)]??={n:0,m:0}).m+=m;if(m>=20)w.c20++;if(m>=10){w.dc.add(d);marco(d)}if(c.km==3.14)E.pi=1;
    if(c.tipo=='Corrida'||c.tipo=='Esteira')E.tCorr=Math.max(E.tCorr,c.km||0);else if(c.tipo=='Caminhada')E.kCam+=c.km||0;else if(c.tipo=='Bike')E.kBike+=c.km||0;else if(c.tipo=='Natação')E.mAgua+=m;else if(c.tipo!='Outro')E.mTorre+=m;
    const rc=!!(c.km&&longe[c.tipo]&&c.km>longe[c.tipo])&&(!nv||m>=10&&q.rec<JG.recs);if(rc)q.rec++;if(c.km)longe[c.tipo]=Math.max(longe[c.tipo]||0,c.km);
    R[c.id]={xp:Math.round(v*XP.min)+(rc?XP.recorde:0),rc};xp+=R[c.id].xp}
  /* semana a semana: a meta é a do plano que valia no primeiro treino dela, para mudar a ficha não mexer no passado.
     Quem não cumpre a meta fica protegido, nesta ordem: pausa, semana leve (metade do plano, uma a cada 4 semanas) e Curativo */
  const at=seg(hj);sem[at]??=nvS();let fila=0,maxF=0,prot=0,cura=1,boas=0,leve=-9,ult=0,i=0;
  for(const d=new Date(Math.min(...Object.keys(sem).map(Number)));+d<=at;d.setDate(d.getDate()+7),i++){const k=+d,w=sem[k],nv=nova(k);
    if(w&&nv)w.meta=w.pl||k<at&&ult||planoHoje();if(w)ult=w.pl||ult;const m=w?w.meta:0,f=!w?0:nv?w.v.size:w.d.size;
    if(w){const l=missoesDe(k,w);for(const q of l)xp+=q.ganho;if(nv&&l.every(q=>q.ok))E.perf++;for(const d of w.v)if(w.dc.has(d))E.duplo++}
    if(w&&f>=m){fila++;E.boasT++;maxF=Math.max(maxF,fila);if(++boas%4==0)cura=Math.min(JG.cura,cura+1);continue}
    if(k==at||!fila)continue;const f7=new Date(k);f7.setDate(f7.getDate()+7);
    if(diasPausa(k,+f7))prot++;else if(f&&f>=m/2&&i-leve>=4){leve=i;prot++}else if(cura){cura--;prot++}else{fila=prot=boas=0;cura=1}}
  /* chefe: cada mês é decidido num dia de treino, com o plano do primeiro treino do mês */
  const ma=mk(hj),chefes=[];let chefe=null,up=0;mes[ma]??={d:[],pl:0};
  for(const m of Object.keys(mes).map(Number).sort((a,b)=>a-b)){const q=mes[m],pl=q.pl||up||planoHoje();up=q.pl||up;if(m<MES1||m>ma)continue;
    const p=m==ma&&!q.pl?planoHoje():pl,g=q.d.findIndex((d,i)=>i+1>=metaMes(m,p,d,pri)),ok=g>=0;if(ok){chefes.push(m);xp+=JG.chefe}
    if(m==ma)chefe={feito:q.d.length,meta:metaMes(m,p,ok?q.d[g]:amanha(),pri),ok}}
  chefe={ativo:ma>=MES1,m:ma,feito:0,meta:0,ok:false,xp:JG.chefe,...chefe,get nome(){return nomeChefe(ma)}};
  const cont=o=>Object.values(o).filter(Boolean).length;
  Object.assign(E,{cMin,cKm,cMax,maxV,maxK,rec,n,maxF,cheio:cheio.size,exs:best.size,nch:chefes.length,s100:cont([...best.values()].map(k=>k>=100)),evo:cont([...best].map(([k,v])=>v>=pri1.get(k)*1.5&&v>=pri1.get(k)+10)),
    g20:cont(Object.values(gr).map(n=>n>=20)),tipos:cont(Object.values(tp).map(m=>m>=10)),sc60:cont(Object.values(sem).map(w=>w.c>=60)),hib:Math.max(0,...Object.values(hib).map(h=>Math.min(h.n/8,h.m/240)*100))});
  for(const g of MUSG)E['g'+g[0]]=gr[g[0]]||0;const X=extras(E,xp);xp+=X.xm;
  return GC={...E,...X,hj,R,cMin,cKm,cMax,xp,best,antigo,S,sem,dias:ds,gr,rec,maxV,maxK,n,maxF,fila,prot,cura,chefe,chefes,cheio:cheio.size,...nivel(xp)}}
/* ---------- missões que valem uma vez só: por nível, trilhas de cardio e ultra ----------
   Cada parte é [campo de jogo(), meta, texto]. Tudo sai do histórico, como o resto do jogo; nada é gravado.
   O XP conta para o nível e o XP total, mas não para o XP da semana: assim ninguém passa os amigos no ranking por algo feito meses atrás. */
const FASES=[[1,50,['O exame começa','Entrevista de emprego'],['n',3,'Termine 3 treinos'],['st',40,'Faça 40 séries'],['cMin',10,'Faça 10 min de cardio']],
 [3,50,['Casco do Mestre Kame','Primeiro contrato'],['cheio',2,'Termine 2 treinos sem pular série'],['exs',10,'Registre carga em 10 exercícios diferentes'],['rec',3,'Bata 3 recordes']],
 [6,75,['Exame Chunin','Uniforme novo'],['n',10,'Termine 10 treinos'],['cMin',60,'Some 60 min de cardio'],['vt',3e4,'Levante 30 toneladas no total']],
 [10,75,['Torneio de artes marciais','Briga no corredor'],['g20',4,'Chegue a 20 séries em 4 grupos musculares'],['boasT',4,'Cumpra o plano em 4 semanas'],['rec',10,'Bata 10 recordes']],
 [15,100,['Templo sagrado','Pouso de super-herói'],['n',40,'Termine 40 treinos'],['cKm',25,'Some 25 km de cardio'],['cheio',15,'Termine 15 treinos sem pular série']],
 [20,100,['Sociedade das Almas','Sequência aprovada'],['st',1e3,'Faça 1.000 séries'],['vt',3e5,'Levante 300 toneladas no total'],['perf',1,'Cumpra todas as missões de uma semana']],
 [25,150,['Enies Lobby','Recrutando a X-Force'],['exs',25,'Registre carga em 25 exercícios diferentes'],['cMin',600,'Some 10 horas de cardio'],['nch',1,'Vença 1 chefe do mês']],
 [30,150,['Sala do Tempo','Viagem no tempo barata'],['n',120,'Termine 120 treinos'],['rec',50,'Bata 50 recordes'],['boasT',30,'Cumpra o plano em 30 semanas']],
 [40,200,['Guerra de Marineford','Crossover de respeito'],['cKm',100,'Some 100 km de cardio'],['st',3500,'Faça 3.500 séries'],['nch',4,'Vença 4 chefes do mês']],
 [50,250,['Noite do Eclipse','Corte do diretor'],['n',220,'Termine 220 treinos'],['cMin',2e3,'Some 2.000 min de cardio'],['perf',8,'Cumpra todas as missões em 8 semanas']],
 [60,300,['Incidente de Shibuya','Multiverso da dor muscular'],['rec',120,'Bata 120 recordes'],['vt',12e5,'Levante 1.200 toneladas no total'],['boasT',75,'Cumpra o plano em 75 semanas']],
 [70,400,['O topo do mundo','Cena pós-créditos'],['n',350,'Termine 350 treinos'],['cKm',300,'Some 300 km de cardio'],['nch',12,'Vença 12 chefes do mês']]];
/* trilhas: [campo, unidade, o que conta, nomes, metas, paradas do modo normal, paradas do Deadpool] */
const TRX=[50,75,100,150,250];
const TRILHAS=[['tCorr','km','Maior distância em uma corrida ou esteira',['Rumo à Grand Line','Correndo do boleto'],[1,3,5,10,21],['Vila Foosha','Loguetown','Alabasta','Water 7','Laugh Tale'],['Até a esquina','Até o food truck','Até outro bairro','Até outra franquia','Fora do mapa']],
 ['kCam','km','Distância total em caminhadas',['Caminho da Serpente','Passeio com o Dogpool'],[5,20,50,120,250],['Portão do Enma','Cauda','Barriga','Cabeça','Planeta do Senhor Kaiô'],['Primeiro poste','Praça','Parque','Cidade vizinha','O cachorro pediu Uber']],
 ['kBike','km','Distância total de bike',['Subida de Hakone','Unicórnio de duas rodas'],[20,75,200,500,1e3],['Planície','Primeira curva','Serra','Rei da montanha','Camisa amarela'],['Rodinhas','Sem as mãos','Empinando','Arco-íris','Galope lendário']],
 ['cMin','min','Tempo total em qualquer cardio',['Respiração total','Pulmão regenerado'],[60,300,900,2400,6e3],['Água','Trovão','Fera','Chamas','Sol'],['Ofegante','Falante','Tagarela','Monólogo inteiro','Musical completo']],
 ['mTorre','min','Tempo total em escada, elíptico e corda',['Torre do Mestre Karin','Prédio sem elevador'],[15,60,180,480,1e3],['Base','Nuvens','Casa do Karin','Água sagrada','Templo de Kami-Sama'],['Térreo','Mezanino','Cobertura','Heliponto','Aeronave dos X-Men']],
 ['mAgua','min','Tempo total de natação',['Ilha dos Homens-Peixe','Piscina do Namor'],[15,60,200,500,1200],['Praia','Recife','Mar aberto','Fundo do mar','Palácio Ryugu'],['Boia de pato','Raso','Fundo','Alto-mar','Atlântida']],
 ['sc60','semanas','Semanas com 60 min de cardio ou mais',['Juventude do Might Guy','Relação séria com a esteira'],[1,4,10,24,52],['Aquecimento','Pesos nas pernas','Primeiro portão','Quinto portão','Oitavo portão'],['Primeiro encontro','Namoro','Aliança','Casamento','Bodas de suor']],
 ['tipos','tipos','Tipos de cardio com 10 min ou mais',['Ninja que copia','Dublê para tudo'],[2,3,4,5,6],['Um sharingan','Dois sharingans','Cem técnicas','Quinhentas técnicas','Mil técnicas'],['Figurante','Dublê','Dublê principal','Coreógrafo','Elenco inteiro']]];
/* ultra: [id, XP, nomes, texto, partes...]; parte = [campo, meta, nome curto] */
const ULTRAS=[['esferas',1e3,['As sete esferas','As sete chimichangas'],'Junte as sete: 100 séries em cada grupo muscular e 600 min de cardio',...['Pernas','Ombros','Braços','Peito','Costas','Core'].map(g=>['g'+g,100,g]),['cMin',600,'Fôlego']],
 ['cem',1e3,['Cem, cem e cem','Combo triplo sem fritas'],'100 treinos, 100 km de cardio e 100 recordes',['n',100,'Treinos'],['cKm',100,'Km de cardio'],['rec',100,'Recordes']],
 ['plus',800,['Plus Ultra','Fator de cura no máximo'],'Aumente em 50% a carga que você usou na primeira vez, em 5 exercícios, com pelo menos 10 kg a mais',['evo',5,'Exercícios']],
 ['trio',600,['Trindade de aço','Três capangas pesados'],'Use 100 kg ou mais em 3 exercícios',['s100',3,'Exercícios']],
 ['hib',600,['Corpo de Kengan','Meio tanque, meio foguete'],'No mesmo mês, treine em 8 dias e faça 240 min de cardio',['hib',100,'Melhor mês, em %']],
 ['perf',800,['Dez semanas perfeitas','Dez semanas sem levar bronca'],'Cumpra todas as missões da semana, desafio incluso, em 10 semanas',['perf',10,'Semanas']],
 ['chefes',800,['Caçador de chefes','Lista de desafetos'],'Vença 6 chefes do mês',['nch',6,'Chefes']],
 ['mundo',1e3,['Carregador de montanhas','Mudança da mansão X'],'Levante 1.500 toneladas, somando todos os treinos',['vt',15e5,'Toneladas']],
 ['rio',1200,['De São Paulo ao Rio','Perdeu o ônibus para o Rio'],'Some 430 km de cardio, a distância pela estrada',['cKm',430,'Km']],
 ['ano',1200,['Um ano de dojô','Contrato vitalício'],'Cumpra o plano em 52 semanas. Não precisam ser seguidas',['boasT',52,'Semanas']],
 ['guia',1e3,['Mestre das trilhas','Guia turístico'],'Chegue ao fim de 3 trilhas de cardio',['nTr',3,'Trilhas']]];
/* o que já foi cumprido: ids f<fase>_<i>, t<trilha>_<i> e u<id>. O XP de uma missão pode subir o nível e abrir a fase seguinte, por isso o laço */
function extras(E,base){const ms=new Set();let xm=0;E.nTr=E.nUl=E.nFa=0;const da=(id,x)=>{ms.add(id);xm+=x};
  TRILHAS.forEach((t,i)=>{t[4].forEach((m,j)=>{if((E[t[0]]||0)>=m)da('t'+i+'_'+j,TRX[j])});if((E[t[0]]||0)>=t[4].at(-1))E.nTr++});
  for(const [id,x,,,...p] of ULTRAS)if(p.every(q=>(E[q[0]]||0)>=q[1])){da('u'+id,x);E.nUl++}
  let i=0;for(;i<FASES.length&&nivel(base+xm).L>=FASES[i][0];i++){const [,x,,...p]=FASES[i];let n=0;p.forEach((q,j)=>{if((E[q[0]]||0)>=q[1]){da('f'+i+'_'+j,x);n++}});if(n==p.length)E.nFa++}
  return{ms,xm,nTr:E.nTr,nUl:E.nUl,nFa:E.nFa}}
/* nome e XP de uma missão pelo id, para os avisos */
function misInfo(id){if(id[0]=='u'){const u=ULTRAS.find(u=>'u'+u[0]==id);return{nome:'Ultra: '+z(...u[2]),xp:u[1],ultra:z(...u[2])}}const [i,j]=id.slice(1).split('_').map(Number);
  return id[0]=='f'?{nome:FASES[i][3+j][2],xp:FASES[i][1]}:{nome:z(...TRILHAS[i][3])+': '+z(TRILHAS[i][5],TRILHAS[i][6])[j],xp:TRX[j]}}
const novasMs=(a,d)=>[...d.ms].filter(m=>!a.ms.has(m));
/* linhas de "Como ganhar XP" */
const comoXP=()=>{const v=nova(Date.now()),a=[[v?`Série feita, até ${JG.dia} XP por dia`:'Série feita',XP.serie],['Série de aquecimento',XP.aquec],['Drop ou rest-pause registrado',XP.tec],
  [v?`Treino completo, com ${JG.min} séries ou mais, uma vez por dia`:'Treino completo, uma vez por dia',XP.completo],[v?'Recorde de carga com o mínimo de repetições, até 2 por dia':'Recorde de carga em um exercício',XP.recorde],
  [v?'Minuto de cardio, até 60 por dia e 150 por semana':'Minuto de cardio, até 60 por dia',XP.min],['Maior distância em um tipo de cardio',XP.recorde]];
  for(const m of missoesHoje())a.push([m.nome+': '+(m.id=='plano'?'cumpra o plano da semana':m.desc[0].toLowerCase()+m.desc.slice(1)),m.xp]);if(v)a.push(['Chefe do mês: faça 75% dos treinos do plano',JG.chefe]);a.push(['Missão de nível, uma vez cada','50 a 400'],['Parada de trilha de cardio, uma vez cada','50 a 250'],['Ultra missão, uma vez cada','600 a 1.200']);return a};
/* sequência e chefe, no cartão das missões */
const seqHTML=()=>{const J=jogo(),c=J.chefe,s=n=>n+(n==1?' semana':' semanas'),l=[];if(J.fila)l.push(`Sequência de ${s(J.fila)}`);if(pausado())l.push('Sequência pausada');
  if(J.prot)l.push(s(J.prot)+(J.prot==1?' protegida':' protegidas'));if(J.fila)l.push(J.cura==1?'1 Curativo guardado, para salvar uma semana de folga':J.cura?J.cura+' Curativos guardados, um para cada semana de folga':'Nenhum Curativo guardado, cumpra o plano para ganhar outro');
  return (c.ativo?`<div class="mis ${c.ok?'ok':''}"><div class="row"><span><b>${c.ok?'✓ ':''}Chefe do mês: ${c.nome}</b><br><span class="mut">${c.ok?'Vencido com '+c.meta+' treinos':c.meta-c.feito>nDias(dia0(Date.now()),iniMes(c.m+1))?'Não dá mais tempo neste mês. O próximo chefe chega no dia 1º, e os treinos de agora valem XP normal.':'Faça '+c.meta+' treinos no mês, '+c.feito+' de '+c.meta}</span></span>
    <span class="${c.ok?'mut':'xp'}">${c.ok?'recebido':'+'+c.xp+' XP'}</span></div>${barra(c.feito,c.meta)}</div>`:'')+(J.chefes.length?`<p class="mut">Medalhas de chefe: ${J.chefes.length}</p>`:'')+(l.length?`<p class="mut" style="margin-top:8px">${l.join('. ')}.</p>`:'')};
/* títulos: [nome, descrição, campo de jogo(), meta, id, texto curto da medalha]; o nome muda com o modo, o id não */
const TIT=[['dia1','n',1,'1','Primeiro dia no dojô','Primeiro dia de contrato','Termine 1 treino'],
 ['cardio1','cMin',1,'GO','Volta em Konoha','Corridinha da vergonha','Registre 1 cardio'],
 ['cheio1','cheio',1,'100%','Cem de cada','Serviço completo','Complete todas as séries de um treino, como o Saitama','Complete todas as séries de um treino, sem deixar capanga de pé'],
 ['rec1','rec',1,'+1','Rock Lee sem os pesos','Katana afiada','Bata 1 recorde de carga'],
 ['sem4','maxF',4,'4x','Juventude de Might Guy','Funcionário do mês','Cumpra seu plano em 4 semanas seguidas'],
 ['km10','cMax',10,'10','Fôlego de Luffy','Fugiu até do roteiro','Faça 10 km em um cardio'],
 ['vol10t','maxV',1e4,'10t','Matadora de Dragões','Mudança do Hulk','Mova 10 toneladas em um treino, no braço, como o Guts','Mova 10 toneladas em um treino, sofá e geladeira incluídos'],
 ['kg100','maxK',100,'100','Punho do Baki','Aperto de mão do Colossus','Use 100 kg em um exercício'],
 ['rec25','rec',25,'25','Câmara de gravidade','Colecionador de cicatrizes','Bata 25 recordes de carga, no ritmo do Vegeta','Bata 25 recordes de carga. Elas somem, o recorde fica'],
 ['t50','n',50,'50','Santoryu de ferro','Plano fidelidade do ferro','Termine 50 treinos'],
 ['km100','cKm',100,'100','Maratona de Might Guy','Turnê sem ônibus','Some 100 km de cardio'],
 ['sem12','maxF',12,'12x','Lobo faminto, Garou','Trilogia sem reboot','Cumpra seu plano em 12 semanas seguidas'],
 ['kg150','maxK',150,'150','Restrição Celestial','Esqueleto de adamantium','Use 150 kg em um exercício, força pura como Toji','Use 150 kg em um exercício. Wolverine quer o osso de volta'],
 ['t100','n',100,'100','Oitavo Portão','Cem vidas gastas','Termine 100 treinos'],
 ['t200','n',200,'200','Criatura mais forte da Terra','Imortal por insistência','Termine 200 treinos'],
 ['t25','n',25,'25','Estudante da U.A.','Uniforme já fede','Termine 25 treinos'],
 ['t365','n',365,'365','Rei dos Piratas','Temporada infinita','Termine 365 treinos'],
 ['cheio25','cheio',25,'25','Disciplina de Levi','Nenhum capanga de pé','Complete 25 treinos sem pular série'],
 ['cheio100','cheio',100,'100','Soco sério','Filmografia completa','Complete 100 treinos sem pular série'],
 ['st1000','st',1000,'1k','Mil cortes','Mil piadas e uma katana','Faça 1.000 séries'],
 ['st5000','st',5000,'5k','Quebra-limites','Metralhadora de séries','Faça 5.000 séries'],
 ['tec50','tec',50,'DROP','Último Suspiro','Pós-créditos da série','Registre 50 séries com drop ou rest-pause'],
 ['manha10','manha',10,'5H','Sol de Escanor','Café com chimichanga','Treine 10 vezes entre 5h e 9h'],
 ['noite10','noite',10,'20H','Caçador noturno','Vigilante de academia','Treine 10 vezes depois das 20h'],
 ['rec50','rec',50,'50','Instinto Superior','Recordista sem dublê','Bata 50 recordes de carga'],
 ['rec100','rec',100,'100','Super Saiyajin Blue','Cem marcas na katana','Bata 100 recordes de carga'],
 ['kg200','maxK',200,'200','Marcha 4','Braço do Cable','Use 200 kg em um exercício'],
 ['vt100','vt',1e5,'100t','Força de Titã','Porta-malas do Colossus','Levante 100 toneladas no total'],
 ['vt1000','vt',1e6,'1kt','Titã Colossal','Porta-aviões nas costas','Levante 1.000 toneladas no total'],
 ['exs30','exs',30,'30','Arsenal do Gilgamesh','Arsenal sem licença','Registre carga em 30 exercícios diferentes'],
 ['evo1','evo',1,'+50%','Primeira transformação','Upgrade de uniforme','Aumente em 50% a primeira carga de um exercício, com 10 kg a mais'],
 ['km5','cMax',5,'5','Entrega do Naruto','Entrega sem moto','Faça 5 km em um cardio'],
 ['km21','cMax',21,'21','Velocidade do Killua','Meia maratona, meia sanidade','Faça 21 km em um cardio'],
 ['km500','cKm',500,'500','Volta à Grand Line','Milhas acumuladas','Some 500 km de cardio'],
 ['h10','cMin',600,'10h','Concentração constante','Respirando por aparelhos','Some 10 horas de cardio'],
 ['h50','cMin',3000,'50h','Respiração do Sol','Coração de titânio','Some 50 horas de cardio'],
 ['tipos5','tipos',5,'5x','Mestre dos cinco elementos','Dublê versátil','Faça 5 tipos de cardio, com 10 min ou mais em cada'],
 ['duplo10','duplo',10,'2em1','Fusão perfeita','Filme duplo','Treine e faça cardio no mesmo dia, 10 vezes'],
 ['tr1','nTr',1,'FIM','Fim da jornada','Chegou e ninguém filmou','Complete uma trilha de cardio'],
 ['tr8','nTr',8,'8/8','Lenda dos oito caminhos','GPS humano','Complete as 8 trilhas de cardio'],
 ['sem26','maxF',26,'26x','Vontade de Ferro','Meio ano sem desculpa','Cumpra seu plano em 26 semanas seguidas'],
 ['sem52','maxF',52,'52x','Voto de um ano','Franquia consolidada','Cumpra seu plano em 52 semanas seguidas'],
 ['perf1','perf',1,'OK','Semana perfeita','Semana sem reclamação','Cumpra todas as missões de uma semana'],
 ['ch1','nch',1,'KO','Primeiro chefe vencido','Primeiro alvo riscado','Vença 1 chefe do mês'],
 ['ch12','nch',12,'12','Matador de reis','Lista de alvos zerada','Vença 12 chefes do mês'],
 ['fa6','nFa',6,'6','Arco completo','Trilogia dupla','Complete 6 fases das missões de nível'],
 ['fa12','nFa',12,'FIM','Final do anime','Créditos finais','Complete as 12 fases das missões de nível'],
 ['ul1','nUl',1,'UL','Além do limite','Orçamento estourado','Complete 1 ultra missão'],
 ['ul11','nUl',11,'ULTRA','Protagonista','O filme é meu','Complete as 11 ultra missões'],
 ['ano1','ano1',1,'1/1','Primeiro nascer do sol','Ressaca vencida','Treine ou faça cardio em 1º de janeiro',0,'O ano começa cedo para quem não descansa no feriado.'],
 ['sex13','sex13',1,'13','Sexta-feira amaldiçoada','Máscara errada, dia certo','Treine ou faça cardio em uma sexta-feira 13',0,'Um dia de azar para uns. Para você, dia de treino.'],
 ['m42','m42',1,'42','A resposta para tudo','Resposta do roteirista','Termine um treino em 42 minutos',0,'A resposta para a vida, o universo e tudo mais, em minutos de treino.'],
 ['pi','pi',1,'3,14','Cálculo do Senku','Torta depois do cardio','Registre um cardio de 3,14 km',0,'Um cardio com distância que nunca termina nas casas decimais.'],
 ['volta1','volta',1,'BIS','Voltou do outro mundo','Ninguém morre nesta franquia','Volte a treinar depois de 3 semanas ou mais parado',0,'Goku fez isso mais de uma vez.','Quem tem fator de cura conhece bem.']]
 .map(([id,c,m,s,a,b,d,e,h,i])=>{const t=nomeV(nomeV([,,c,m,id,s],0,a,b),1,d,e||d);return h?nomeV(t,6,h,i||h):t});
/* conquistas por assunto, na lista do Perfil; as secretas têm uma dica em t[6] e ficam por último */
const GTIT=[['Treino',['n','cheio','st','tec','manha','noite','exs']],['Força',['rec','maxV','maxK','vt','evo']],['Cardio',['cMin','cMax','cKm','tipos','duplo','nTr']],['Constância e chefes',['maxF','perf','nch']],['Missões',['nFa','nUl']]];
const ganhos=j=>TIT.filter(t=>j[t[2]]>=t[3]),titulos=j=>ganhos(j).map(t=>t[0]),titIds=j=>ganhos(j).map(t=>t[4]);
/* o que comemorar no fim do treino: tit = manchete, sel = o que a medalha mostra; só rank, ultra missão, título e chefe ganham tela cheia */
function festa(g){g=g||{};const L=jogo().L,sobe=g.nv&&L>g.nv,r=rank(L),t=TIT.find(t=>t[4]==g.tid?.[0]),f=(tipo,tit,sel,cheia=true)=>({tipo,tit,sel,cheia});
  if(sobe&&r!=rank(g.nv))return f('rank',`Rank ${r}: ${rnome(L)}`,r);const ul=(g.ms||[]).map(misInfo).find(m=>m.ultra);if(ul)return f('ultra','Ultra missão cumprida: '+ul.ultra,'MAX');if(t)return f('titulo','Novo título: '+t[0],t[5]);
  if(g.chefe)return f('chefe',z('Chefe vencido: ','Chefe eliminado: ')+nomeChefe(g.chefe),new Date(iniMes(g.chefe)).toLocaleDateString('pt-BR',{month:'short'}).replace('.','').toUpperCase());
  return sobe?f('nivel',z('Você subiu para o nível '+L,`Nível ${L}, parça!`),String(L),false):f('','','',false)}
