/* últimas cargas de um exercício, da mais nova para a mais antiga */
/* ajustes de cada exercício (passo, halter por lado, anotação) valem em todos os treinos */
const eid=n=>'e_'+nk(n).replace(/[^a-z0-9]+/g,'-').slice(0,120),aj=n=>{const a=items[eid(n)];return a&&!a.x?a:{}},passo=(n,c)=>aj(n)[c=='kg2'?'passo2':'passo']||passoAuto(n,c),lado=(n,c)=>aj(n)[c=='kg2'?'lado2':'lado']?2:1;
/* sem ajuste, deduz o passo pelas cargas da última vez: 40 e 42,5 dão 2,5; 14 e 16 dão 2; 19 dá 1 */
const passoAuto=(n,c)=>{const m=jogo().pa??={},k=c+nk(n);if(m[k])return m[k];const v=(hist(n)[0]?.sets||[]).map(q=>q[c]).filter(x=>x);return m[k]=v.every(x=>x%2.5==0)?2.5:v.every(x=>x%2==0)?2:v.every(x=>x%1==0)?1:2.5};
/* ---------- o que cada exercício é: conjugado, assistido, por tempo, com barra ----------
   O nome dá o palpite; a escolha da pessoa (em Ajustes) vale mais e fica no registro de cada parte do conjugado */
const parte=(n,c)=>par(n)?.[c=='kg2'?1:0]??n;
const ajMan=(n,k,auto)=>{const v=aj(n)[k];return v==null||v===''?auto:v};
/* na barra fixa assistida e no graviton a carga é ajuda: menos quilos é mais força */
const assist=(n,c='kg')=>{const p=parte(n,c);return !!ajMan(p,'as',/gravitr?on|assistid/.test(nk(p)))};
const temAssist=n=>assist(n)||!!par(n)&&assist(n,'kg2');
/* prancha e parecidos: o campo de repetições guarda segundos */
const TEMPO=/prancha|isometri|wall ?sit|cadeirinha|\bplank\b|vacuum|hollow hold|parada de mao|l-?sit\b/;
const DINAM=/remada|dinamic|com toque|escalador/;
const TEMPOR=/\d\s*(s|seg\w*|min\w*|"|'{1,2})\s*$|\d:\d\d/i;
const tempoEx=(n,r='')=>!!ajMan(parte(n),'tp',TEMPO.test(nk(parte(n)))&&!DINAM.test(nk(n))||TEMPOR.test(meta(r,0)));
const unid=e=>tempoEx(e.n,e.r)?'segundos':'repetições';
/* só o número inteiro do começo: "10,5" é 10, não 105 */
const intTxt=v=>(String(v).match(/\d+/)?.[0]||'').slice(0,4);
/* anilhas de cada lado, com o menor número de peças; null se a conta não fecha com as que existem */
const ANILHAS=[25,20,15,10,5,3,2.5,2,1.25,1,.5],anilhasTem=()=>cfg().an||[20,15,10,5,2.5,1.25];
function anilhas(total,barra){if(!(barra>0)||total==null||!(total>=barra))return null;
  const u=v=>Math.round(v*100),lado=u(total-barra)/2,tem=[...anilhasTem()].sort((a,b)=>b-a);
  if(lado%25||lado>4e4)return null;
  const n=lado/25,m=[0],de=[];
  for(let i=1;i<=n;i++){m[i]=1e9;for(const a of tem){const k=u(a)/25;if(k<=i&&m[i-k]+1<m[i]){m[i]=m[i-k]+1;de[i]=a}}}
  if(m[n]>=1e9)return null;
  const o=[];for(let i=n;i>0;i-=u(de[i])/25)o.push(de[i]);return o.sort((a,b)=>b-a)}
/* palpite cauteloso: na dúvida, 0, e nenhuma anilha aparece */
const SEMBARRA=/halter|maquina|polia|cabo|smith|guiad|articulad|hammer|pulley|fixa|graviton|assistid|barra t\b|cavalinho|paralela|abdom|prancha|elevacao de pernas|cross|unilateral/;
const COMBARRA=/^supino( (reto|inclinado|declinado|fechado))?$|^agachamento (livre|frontal|com barra)|^levantamento terra( romeno| sumo)?$|^remada curvada$|^desenvolvimento militar$/;
const barraAuto=n=>{const k=nk(n);if(SEMBARRA.test(k))return 0;if(/barra (w|ez|h)\b/.test(k)||/barra/.test(k)&&/rosca|triceps|antebraco/.test(k))return 10;
  return /\bbarra\b/.test(k)||COMBARRA.test(k)?20:0};
/* quem anota só um lado já vê na tela o peso de cada lado */
const barraDe=n=>{const p=parte(n);return lado(n,'kg')==2?0:+ajMan(p,'bar',barraAuto(p))||0};
const temTec=q=>(q.dr||[]).some(d=>parseInt(d.reps))||(q.rp||[]).some(x=>parseInt(x));
/* volume de uma série em kg, com drops, rest-pause e halteres dos dois lados */
/* ajuda e segundos não são quilos levantados */
const volQ=(n,q)=>temAssist(n)||tempoEx(n)?0:((q.kg||0)*lado(n,'kg')+(q.kg2||0)*lado(n,'kg2'))*(parseInt(q.reps)||0)+(q.dr||[]).reduce((a,d)=>a+(d.kg||0)*lado(n,'kg')*(parseInt(d.reps)||0),0)+(q.rp||[]).reduce((a,x)=>a+(q.kg||0)*lado(n,'kg')*(parseInt(x)||0),0);
const tecnica=e=>{const o=e.o||'',t=e.tec??(/drop/i.test(o)?'drop':/rest.?pause/i.test(o)?'rest':'');return t?{t,n:Math.min(5,+(o.match(/(\d+)\s*x/i)||[])[1]||3),pc:+(o.match(/(\d+)\s*%/)||[])[1]||20}:null};
const dropSug=(e,q,i)=>{const k=tecnica(e)||{pc:20},p=passo(e.n,'kg');let v=q.kg;for(let x=0;x<=i;x++){if(v==null)return null;v=x<i&&q.dr?.[x]?.kg!=null?q.dr[x].kg:Math.max(0,Math.round(v*(1-k.pc/100)/p)*p)}return Math.round(v*100)/100};
/* meta batida: todas as séries de trabalho feitas no topo da faixa de repetições */
/* números da meta: "8-12", "1 min" (60) e "1:30" (90) */
const metaN=(r,j)=>(meta(r,j).replace(/^\s*\d+\s*x\s*(?=\d)/i,'').replace(/(\d+):(\d\d)/g,(_,m,s)=>m*60+ +s)
  .replace(/(\d+)\s*(?:-|a)\s*(\d+)\s*min\w*/gi,(_,a,b)=>a*60+'-'+b*60).replace(/(\d+)\s*min\w*(?:\s*e?\s*(\d+))?/gi,(_,m,s)=>m*60+(+s||0)).match(/\d+/g)||[]).map(Number);
const alvo=(r,j)=>{const m=metaN(r,j);return m.length?Math.max(...m):null};
const pronto=(r,w,st)=>st.length>w&&st.slice(w).some(q=>q.kg||q.kg2)&&st.every((q,j)=>j<w||q.ok&&alvo(r,j)&&parseInt(q.reps)>=alvo(r,j));
/* rr = quantas ainda sairiam na última série; w = séries de aquecimento daquele dia */
const linhaH=(s,e,f=q=>q)=>{const t=e.sets.map(f),ok=t.filter(x=>x.ok);return ok.length&&{id:s.id,d:s.ini,r:e.r,sets:ok,todos:t,men:e.men||'',w:e.w||0,rr:e.rr}};
const hist=n=>{const k=nk(n),o=[];for(const s of feitas())for(const e of s.ex)if(nk(e.n)==k){const l=linhaH(s,e);if(l)o.push(l)}return o.length||par(n)?o:histP(n)};
/* o mesmo exercício, sozinho ou como metade de um conjugado */
const soB=q=>{const {dr,rp,...x}=q;return{...x,kg:q.kg2??null,kg2:null}};
const histP=n=>{const k=nk(n),o=[];for(const s of feitas())for(const e of s.ex)(par(e.n)||[e.n]).forEach((x,i)=>{if(nk(x)!=k)return;const l=linhaH(s,e,i?soB:q=>({...q,kg2:null}));if(l)o.push(l)});return o};
const maxP=n=>Math.max(0,...histP(n).map(topo));
/* maior carga de cada exercício, com o conjugado separado em dois. Assistido fica fora: lá mais quilos é mais ajuda. kg 0 = sem carga */
const melhores=e=>(par(e.n)||[e.n]).flatMap((n,i)=>assist(n)?[]:[{k:nk(n),n,kg:Math.max(0,...e.sets.filter(q=>q.ok).map(q=>q[i?'kg2':'kg']||0))}]);
const topo=h=>Math.max(...h.sets.map(s=>s.kg||0));
/* treinos que servem de comparação: os da mesma meta de repetições, se forem recentes; dia pesado e dia leve não se misturam */
/* semana leve não vira referência: depois dela, o plano continua de onde estava */
const base=(n,r)=>{const t=hist(n),f=t.filter(x=>x.men!='leve'),h=f.length?f:t,m=h.filter(x=>String(x.r)==String(r)&&h[0].d-x.d<35*864e5);return m.length?m:h};
/* se o número de aquecimentos mudou de um dia para o outro, compara trabalho com trabalho. vz = aquecimento que não existia */
const alinha=(x,w=0)=>{if(!x||x.w==w||x.todos.length<=x.w)return x;const q=x.todos;return{...x,w,todos:[...Array.from({length:w},(_,i)=>i<x.w?q[i]:{kg:null,kg2:null,reps:'',ok:false,vz:1}),...q.slice(x.w)]}};
/* meta de um número só vira faixa: 10 vale 8 a 10, 12 vale 10 a 12, 15 vale 12 a 15 */
const faixaMin=m=>m<=3?m:m<=5?m-1:m<=12?m-2:Math.round(m*.8);
const chao=(r,j)=>{const m=metaN(r,j);return !m.length?0:m.length>1?Math.min(...m):faixaMin(m[0])};
const reps=q=>parseInt(q?.reps)||0;
/* Epley (1985): força = carga × (1 + repetições / 30). Vale melhor até umas 10 repetições */
const epley=(kg,r)=>r>1?kg*(1+r/30):kg;
const pedeReps=(salto,min)=>Math.ceil(30*((1+salto)*(1+min/30)-1)-1e-6);
/* força estimada de cada treino, do mais antigo ao mais novo; séries acima de 20 repetições não entram */
const forca=n=>assist(n)||tempoEx(n)?[]:(par(n)?histP(parte(n)):histP(n)).map(x=>({d:x.d,kg:Math.round(10*Math.max(0,
  ...x.todos.filter((q,j)=>j>=x.w&&q.ok&&q.kg&&reps(q)>0&&reps(q)<=20).map(q=>epley(q.kg,reps(q)))))/10})).filter(x=>x.kg).reverse();
/* volta de pausa: 90% até 5 semanas, 80% até 8, 70% depois. Critério nosso, não de estudo */
const PAUSA=21,voltaPc=d=>d<35?.9:d<56?.8:.7;
function cargaVolta(v,ps,pc,sg){if(!v)return 0;const x=sg<0?v/pc:v*pc,l=[Math.floor(x/ps)*ps,Math.ceil(x/ps)*ps].filter(k=>k>0),
    bom=l.filter(k=>{const f=sg<0?v/k:k/v;return f>.699&&f<.901}),m=(bom.length?bom:l).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x))[0];
  return Math.round((sg<0?Math.max(m,v):Math.min(m,v))*100)/100}
/* plano de carga (progressão dupla): primeiro sobem as repetições até o topo da faixa, depois a carga, e as repetições voltam ao mínimo.
   t: sobe = meta batida; volta = já fez mais carga nas últimas 8 semanas de treino; ajuda = o mesmo que os dois, para exercício assistido;
   quase = o próximo peso é um salto acima de 10%, pede mais repetições antes; pesa = faltou repetição para o mínimo;
   parada = 3 treinos na mesma carga sem melhorar; segue = falta repetição; tempo = por segundos; corpo = sem carga, conta o total de repetições;
   pausa = 3 semanas sem o exercício; meta = a ficha agora pede mais repetições e a carga antiga não serve; dor e lesao = sem cobrança.
   Em pausa, meta, dor e lesao, d já vem aplicado nas séries do treino, em montaSets; mt = só a parte da meta nova.
   d = quanto somar, sg = -1 se a carga é ajuda, n = treinos seguidos na mesma carga, sem = quantos deles sem melhorar, tot = repetições no total, falta = repetições que faltam */
function plano(n,r,w=0,bem){const tr=x=>x.todos.slice(w).filter(q=>q.ok),h=base(n,r).map(x=>alinha(x,w)).filter(x=>tr(x).length),u=h[0];if(!u)return null;
  const cs=par(n)?['kg','kg2']:['kg'],sg=cs.map(c=>assist(n,c)?-1:1),ult=hist(n)[0],men=ult.men,tudo=x=>tr(x).reduce((a,q)=>a+reps(q),0);
  const mx=(x,c)=>{const v=tr(x).map(q=>q[c]||0).filter(k=>k);return v.length?(sg[cs.indexOf(c)]<0?Math.min:Math.max)(...v):0};
  const top=cs.map(c=>mx(u,c)),dias=(Date.now()-ult.d)/864e5,ps=cs.map(c=>passo(n,c)),a=alvo(r,w),tot=tudo(u),bat=u.todos.every((q,j)=>j<w||q.ok&&alvo(r,j)&&reps(q)>=alvo(r,j));
  /* meta com mais repetições que a da última vez: a carga sai da força estimada, arredondada para baixo. Com menos repetições, nada sobe sozinho */
  const a0=alvo(u.r,w),mt=cs.map((c,i)=>{if(sg[i]<0||!top[i]||!a||!a0||a<=a0||tempoEx(n,r)||tempoEx(n,u.r))return 0;
    const v=Math.floor(Math.max(0,...tr(u).filter(q=>q[c]&&reps(q)).map(q=>epley(q[c],Math.min(20,reps(q)))))/(1+a/30)/ps[i]+1e-9)*ps[i];return v&&v<top[i]*.95?Math.round((v-top[i])*100)/100:0});
  const parou=dias>PAUSA,pc=voltaPc(dias),leve=parou?{t:'pausa',dias:Math.round(dias),pc,d:cs.map((_,i)=>Math.round((cargaVolta(top[i]+mt[i],ps[i],pc,sg[i])-top[i])*100)/100)}:0;
  const o={u,cs,sg,top,d:cs.map(()=>0),n:1,sem:1,tot,bat,rr:u.rr,mt:mt.some(v=>v)?mt:0};
  if(!bem&&(men=='dor'||men=='lesao'))return{...o,t:men,d:parou?leve.d:mt};
  if(tempoEx(n,r)){const mn=Math.min(...tr(u).map(reps)),ok=a?bat:mn>0;if(!mn&&!a)return null;
    return{...o,...leve,t:parou?'pausa':'tempo',mn,bat:ok,prox:ok?Math.max(a||0,Math.floor(mn/5)*5+(mn>=60?10:5)):a}}
  if(!top.some(v=>v)){if(!tot||!SEMPESO.test(nk(n))&&!temAssist(n)&&!(h[1]&&cs.every(c=>!mx(h[1],c))))return null;return{...o,...leve,t:parou?'pausa':'corpo'}}
  if(parou)return{...o,...leve};
  if(o.mt)return{...o,t:'meta',d:mt};
  while(h[o.n]&&cs.every((c,i)=>mx(h[o.n],c)==top[i]))o.n++;
  /* melhora na mesma carga: mais repetições ou mais peso nas outras séries, comparando o mesmo número de séries */
  const roda=h.slice(0,o.n),k=Math.min(...roda.map(x=>tr(x).length)),val=x=>tr(x).slice(0,k).reduce((s,q)=>s+reps(q)*(sg.includes(-1)?1:cs.reduce((v,c)=>v+(q[c]||0),0)),0);
  for(let i=o.n-2,m=val(roda[o.n-1]);i>=0;i--){const v=val(roda[i]);if(v>m+.01){m=v;o.sem=1}else o.sem++}
  o.de=o.n>1&&tr(roda[1]).length==tr(u).length?tudo(roda[1]):tot;
  const x0=u.todos.findIndex((q,j)=>j>=w&&q.ok&&reps(q)<chao(r,j)),aj10=(v,i)=>Math.min(Math.abs(v-top[i]),Math.max(ps[i],Math.floor(top[i]*.1/ps[i])*ps[i]))*sg[i];
  if(x0<0){/* carga que já saiu com todas as repetições mínimas; a volta é de no máximo 10% por treino. As semanas paradas não contam no prazo */
    let ativo=0;const hr=hist(n).map(x=>alinha(x,w)).filter(x=>x.men!='leve'&&String(x.r)==String(u.r)&&x.d<=u.d&&tr(x).length),perto=hr.filter((x,i)=>{if(i){const g=(hr[i-1].d-x.d)/864e5;ativo+=g>180?999:Math.min(g,PAUSA)}return i&&ativo<56}),mais=(v,i)=>v&&(sg[i]<0?v<top[i]:v>top[i]);
    const fez=cs.map((c,i)=>(sg[i]<0?Math.min:Math.max)(top[i],...perto.filter(x=>x.todos.every((q,j)=>j<w||!q.ok||q[c]!=mx(x,c)||reps(q)>=chao(r,j))).map(x=>mx(x,c)).filter(v=>v)));
    if(fez.some(mais))return{...o,t:sg.includes(-1)?'ajuda':'volta',fez,d:fez.map((v,i)=>mais(v,i)?aj10(v,i):0)}}
  if(pronto(r,w,u.todos)){const d=ps.map((p,i)=>top[i]?sg[i]<0?-Math.min(p,top[i]):p:0);if(sg.includes(-1))return{...o,t:'ajuda',d};
    const salto=Math.max(...cs.map((c,i)=>top[i]?ps[i]/top[i]:0)),pede=j=>Math.max(alvo(r,j),salto>.101?pedeReps(salto,chao(r,j)):0);
    if(u.todos.every((q,j)=>j<w||reps(q)>=pede(j)))return{...o,t:'sobe',d};
    const grande=pede(w)>a+6||pede(w)>20;
    /* salto que repetição nenhuma resolve: 5 séries completas em dois treinos já bastam para experimentar */
    if(grande&&tr(u).length>4&&o.n>1&&pronto(r,w,roda[1].todos))return{...o,t:'sobe',d};
    return{...o,t:'quase',salto,pede:pede(w),grande,inter:grande&&cs.length==1&&ps[0]>=2?top[0]+ps[0]/2:0}}
  if(!a)return null;
  if(x0>=0)return{...o,t:'pesa'};
  return{...o,t:o.sem>=3?'parada':'segue',falta:u.todos.reduce((s,q,j)=>s+(j<w?0:Math.max(0,alvo(r,j)-(q.ok?reps(q):0))),0)}}
const pl=e=>plano(e.n,e.r,e.w||0,e.men=='bem');
/* carga da última vez na série j; só conta como conquistada se saiu com o mínimo de repetições */
const antes=(p,j,c)=>{const q=p.u.todos[j]||p.u.todos.at(-1);return q[c]||0},conq=(e,p,j,c)=>{const q=p.u.todos[j];return q&&q.ok&&reps(q)>=chao(e.r,j)?q[c]||0:0};
/* mais leve do que já fez; no assistido, é mais ajuda */
const abaixo=(e,p,j)=>!!p&&j>=(e.w||0)&&p.cs.some((c,i)=>{const v=e.sets[j][c],k=conq(e,p,j,c);return v!=null&&(p.sg[i]<0?k>0&&v>k:v<k)});
/* motivo para treinar mais leve: vale hoje e, se foi dor ou lesão, continua no treino seguinte até a pessoa dizer que passou */
const motivo=(e,p)=>e.men=='bem'?'':e.men||(['dor','lesao','pausa'].includes(p?.t)?p.t:'');
const kgs=(e,v)=>{const f=(x,c)=>!assist(e.n,c)?br(x):x?br(x)+' de ajuda':'sem ajuda';
  return par(e.n)?`A ${f(v[0])}, B ${f(v[1],'kg2')}`:assist(e.n)?v[0]?br(v[0])+' kg de ajuda':'sem ajuda':br(v[0])+' kg'};
const plur=(n,a,b)=>n+' '+(n==1?a:b);
/* perguntas e recados que vêm junto da faixa */
const notaHoje=e=>e.nh?`<p class="obs"><b>Só hoje:</b> ${esc(e.nh)}</p>`:'';
const RR=[[0,'Nenhuma'],[1,'1 a 2'],[3,'3 ou mais']];
const pedeRR=e=>cfg().rir!==false&&e.rr==null&&e.sets.length>(e.w||0)&&e.sets.every(q=>q.ok)&&!tempoEx(e.n,e.r)&&!motivo(e,pl(e));
const rrHTML=e=>!pedeRR(e)?'':`<div class="sug fim" role="group" aria-label="Quantas repetições ainda sairiam?"><div class="pq"><small>Quantas ainda sairiam na última série?</small>${RR.map(([v,t])=>`<button data-a="sobra" data-v="${v}">${t}</button>`).join('')}<button style="flex:none;width:48px" data-a="sobra" data-v="nao" aria-label="Não perguntar mais">×</button></div></div>`;
const faixa=e=>notaHoje(e)+faixaPl(e);
/* faixa acima das séries: diz o que fazer com a carga hoje */
function faixaPl(e){const p=pl(e),w=e.w||0,m=motivo(e,p);
  const fx=(b,s,bt='',c='fim')=>`<div class="sug ${c}"><span><b>${b}</b><small>${s}</small></span>${bt}</div>`,bem='<button class="cz" data-a="porque" data-v="bem">Já passou</button>';
  if(!p&&!m)return e.sets.some(q=>!q.ok)&&!hist(e.n).length&&!SEMPESO.test(nk(e.n))&&!tempoEx(e.n,e.r)&&!temAssist(e.n)?fx('Primeira vez aqui','Comece leve: um peso em que ainda sairiam 2 ou 3 repetições no fim da série.'):'';
  if(m=='dor')return fx('Sem pressa com a carga','Use um peso que não doa. Se a dor continuar, pare e procure um profissional.',bem);
  if(m=='lesao')return fx('Volta de lesão','Vá leve e suba aos poucos, sempre sem dor.',bem);
  if(m=='leve')return fx('Semana leve','Menos séries e carga menor. Termine sem chegar ao limite.','<button class="cz" data-a="leveN">Treinar normal</button>');
  if(m=='tecnica')return fx('Hoje o foco é a execução',p?.top.some(v=>v)?`Com o movimento certo, volte para ${kgs(e,p.top)}.`:'Faça cada repetição com calma.');
  if(!p)return '';
  const tem=p.top.some(v=>v),comecou=e.sets.some((q,j)=>j>=w&&q.ok),falta=e.sets.some((q,j)=>j>=w&&!q.ok),em=tem?' em '+kgs(e,p.top):'';
  const hj=p.cs.map((c,i)=>{const v=e.sets.slice(w).map(q=>q[c]).filter(x=>x!=null);return !v.length?p.sg[i]<0?p.top[i]:0:(p.sg[i]<0?Math.min:Math.max)(...v)});
  const subiu=hj.some((v,i)=>p.sg[i]<0?v<p.top[i]:v>p.top[i]),prox=kgs(e,p.top.map((v,i)=>v+p.d[i]));
  if(p.t=='pausa'){const mudou=hj.some((v,i)=>v!=p.top[i]);if(!tem)return fx(`Faz ${p.dias} dias`,`Foram ${p.tot} ${unid(e)} no total. Comece com menos hoje.`);
    if(mudou&&hj.every((v,i)=>v==p.top[i]+p.d[i]))return fx(`Faz ${p.dias} dias`,`Foram ${kgs(e,p.top)}. Hoje começa em ${kgs(e,hj)}.`,comecou||p.mt?'':`<button class="cz" data-a="cheiaC">Usar ${kgs(e,p.top)}</button>`);
    return fx(`Faz ${p.dias} dias`,mudou?`Hoje está em ${kgs(e,hj)}. Aumente aos poucos nos próximos treinos.`:`Foram ${kgs(e,p.top)}. Recomece mais leve.`,!mudou&&!comecou&&p.d.some(v=>v)?`<button data-a="pausaC">Usar ${prox}</button>`:'')}
  if(p.t=='meta')return fx(`Carga para ${metaTxt(e)}`,`Foram ${kgs(e,p.top)} na meta de ${esc(p.u.r)}. Hoje: ${kgs(e,hj)}.`,!comecou&&hj.some((v,i)=>v>p.top[i]+p.d[i])?`<button data-a="sobeC">Usar ${prox}</button>`:'');
  if(e.sets.some((_,j)=>abaixo(e,p,j)))return `<div class="sug desce"><span><b>Você já fez ${kgs(e,p.top)}</b><small>Hoje está em ${kgs(e,hj)}</small></span>${falta?'<button data-a="voltaC">Voltar</button>':''}<div class="pq"><small>${p.sg.includes(-1)?'Por que mais leve hoje?':'Baixou por quê?'}</small><button data-a="porque" data-v="dor">Dor</button><button data-a="porque" data-v="lesao">Lesão</button><button data-a="porque" data-v="tecnica">Técnica</button></div></div>`;
  if(subiu&&tem)return fx(`Carga de hoje: ${kgs(e,hj)}`,`${p.sg.includes(-1)?'Avançou em relação a':'Mais que os'} ${kgs(e,p.top)} da última vez. Faça com técnica.`);
  if(p.t=='tempo')return !p.bat?fx(`Busque ${p.prox} segundos`,`Última vez: ${p.u.todos.slice(w).filter(q=>q.ok).map(reps).join(', ')} segundos.`):p.mn>=120?fx('Você já segura 2 minutos','Tente uma variação mais difícil.'):fx('Meta batida',`Faça ${p.prox} segundos em cada série.`);
  if(p.t=='corpo')return fx(`Última vez: ${p.tot} no total`,p.bat?`Meta batida. Tente ${p.tot+1}, ou uma variação mais difícil.`:`Tente ${p.tot+1}.`);
  if(p.t=='ajuda'){if(comecou)return fx(`Hoje: ${kgs(e,hj)}`,`No próximo treino, tente ${prox}.`);
    return fx(p.fez?`Você já fez ${kgs(e,p.fez)}`:'Meta batida','Tente com menos ajuda.',`<button data-a="ajudaC">Usar ${prox}</button>`,'')}
  if(p.t=='sobe'||p.t=='volta'){if(comecou)return fx(`Carga de hoje: ${kgs(e,hj)}`,`No próximo treino, tente ${prox}.`);
    return fx(p.t=='volta'?`Você já fez ${kgs(e,p.fez)}`:'Meta batida',p.t=='volta'?`Última vez: ${kgs(e,p.top)}`:p.rr===0?'Foi no limite. Se preferir, repita a carga.':p.sem>=3?`${p.n} treinos em ${kgs(e,p.top)}`:p.tot>p.de?`Você subiu de ${p.de} para ${p.tot} repetições`:'Se a execução foi boa',`<button data-a="sobeC">Subir para ${prox}</button>`,'')}
  if(p.t=='quase'){const s=`O próximo peso é ${Math.round(p.salto*100)}% maior.`;if(!p.grande)return fx('Meta batida',`${s} Faça ${p.pede} repetições em cada série antes de subir.`);
    return `<div class="sug fim" style="flex-wrap:wrap"><span><b>Meta batida</b><small>${s} ${p.inter?`Se houver ${br(p.inter)} kg, use. Ou f`:'F'}aça mais uma série antes de subir.</small></span>${comecou?'':`<div class="pq">${p.inter?`<button data-a="interC">Usar ${br(p.inter)} kg</button>`:''}${e.sets.length-w<5?'<button data-a="maisS">Mais 1 série</button>':''}</div>`}</div>`}
  if(p.t=='pesa')return fx(p.sg.includes(-1)?`Ainda difícil${em}`:`${kgs(e,p.top)} ainda pesa`,`Busque ${chao(e.r,w)} repetições em cada série. Se não der, pode ${p.sg.includes(-1)?'usar um pouco mais de ajuda':'baixar um pouco'}.`);
  const f=`Falta${p.falta==1?'':'m'} ${plur(p.falta,'repetição','repetições')} no total para ${p.sg.includes(-1)?'reduzir a ajuda':'subir'}.`,sobrou=p.rr==3?' Na última vez ainda sobravam 3 ou mais.':'';
  if(p.t=='parada')return fx(`${p.n} treinos${em}`,p.n>p.sem?`${p.sem} sem melhorar. ${f}`:`${f} Tente 1 a mais em cada série.`);
  return p.tot>p.de?fx(`Você está evoluindo${em}`,`De ${p.de} para ${p.tot} repetições. ${f}`):fx(p.sg.includes(-1)?`Continue com ${kgs(e,p.top)}`:`Segure os ${kgs(e,p.top)}`,f+sobrou)}
/* troca só a faixa, sem redesenhar a tela: o teclado continua aberto e o botão tocado não sai do lugar */
function pintaFaixa(){const x=$('faixaC');if(!x)return;$('rrC').innerHTML=rrHTML(E());const h=faixa(E());if(x.innerHTML==h||x.dataset.h==h)return;x.dataset.h=h;const c=x.nextElementSibling,y=c.getBoundingClientRect().top;x.innerHTML=h;const d=c.getBoundingClientRect().top-y;if(d)scrollBy(0,d)}
