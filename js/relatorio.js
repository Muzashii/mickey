/* relatório: janela de n semanas até hoje, comparada com as n anteriores */
const PER=[2,4,8,12];
function dados(n,fimD){const ini=new Date(fimD);ini.setDate(ini.getDate()-7*n);const a=ini.getTime(),b=fimD,J=jogo(),dentro=x=>x.ini>=a&&x.ini<b,ss=feitas().filter(dentro).reverse(),cs=cardios().filter(dentro).reverse();
  const o={a,b,n:ss.length,ss,cs,dias:new Set(ss.map(s=>dia0(s.ini))).size,series:0,vol:0,min:0,gr:{},rec:[],xp:0,cMin:cs.reduce((t,c)=>t+c.seg,0)/60,cKm:cs.reduce((t,c)=>t+(c.km||0),0)},ex=new Map();
  for(const s of ss){const x=J.S[s.id];o.xp+=x.ser+x.comp+x.recs.length*XP.recorde;o.rec.push(...x.recs);o.min+=(s.fim-s.ini)/6e4;
    for(const e of s.ex){const t=e.sets.filter((q,j)=>q.ok&&j>=(e.w||0)),ok=e.sets.filter(q=>q.ok);o.series+=ok.length;o.vol+=ok.reduce((v,q)=>v+volQ(e.n,q),0);if(!t.length)continue;for(const x of par(e.n)||[e.n])for(const g of grupos(x))o.gr[g]=(o.gr[g]||0)+t.length;const m=topo({sets:t});if(m){const k=nk(e.n);if(!ex.has(k))ex.set(k,{n:e.n,v:[]});ex.get(k).v.push(m)}}}
  for(const c of cs)o.xp+=J.R[c.id].xp;
  const ev=[...ex.values()].filter(e=>e.v.length>1).map(e=>({n:e.n,de:e.v[0],ate:e.v.at(-1),q:e.v.length,p:(e.v.at(-1)/e.v[0]-1)*100}));
  o.sobe=ev.filter(e=>e.ate>e.de).sort((x,y)=>y.p-x.p);o.igual=ev.filter(e=>e.ate==e.de);o.cai=ev.filter(e=>e.ate<e.de).sort((x,y)=>x.p-y.p);
  o.sem=Array.from({length:n},(_,i)=>{const d=new Date(a);d.setDate(d.getDate()+7*i);const f=new Date(d);f.setDate(f.getDate()+7);return{t:d.getTime(),n:new Set(ss.filter(s=>s.ini>=d&&s.ini<f).map(s=>dia0(s.ini))).size}});return o}
function relatorio(){const n=ui.per||4,am=new Date();am.setHours(24,0,0,0);const h=dados(n,am.getTime()),v=dados(n,h.a),prim=Math.min(...feitas().map(s=>dia0(s.ini)));
  /* dias previstos na ficha, só a partir do primeiro treino registrado; hoje só conta se já treinou */
  const dd=new Set(treinos().flatMap(t=>t.dias||[])),fez=new Set(h.ss.map(s=>dia0(s.ini)));let prev=0,cumpr=0;if(dd.size)for(const d=new Date(Math.max(h.a,prim));d<am;d.setDate(d.getDate()+1)){const t=dia0(d);if(!dd.has(d.getDay())||t==dia0(Date.now())&&!fez.has(t))continue;prev++;if(fez.has(t))cumpr++}
  /* só compara se o período anterior tiver registro desde a primeira semana dele */
  const pri0=Math.min(prim,...cardios().map(c=>dia0(c.ini))),naFicha=new Set(treinos().flatMap(t=>t.ex.map(e=>grupo(e.n)))),temAnt=v.n+v.cs.length>0&&pri0<v.a+7*864e5,gs=MUSG.map(g=>[g[0],h.gr[g[0]]||0]).filter(g=>g[1]||h.n&&naFicha.has(g[0])).sort((a,b)=>b[1]-a[1]),notas=[];
  if(prev)notas.push(`Você cumpriu ${cumpr} de ${prev} ${prev==1?'dia previsto':'dias previstos'} na sua ficha (${Math.round(cumpr/prev*100)}%).`);
  if(h.sobe[0])notas.push(`Maior evolução: ${h.sobe[0].n}, de ${br(h.sobe[0].de)} para ${br(h.sobe[0].ate)} kg.`);
  const par=h.igual.filter(e=>e.q>2);if(par.length)notas.push(`Sem mudança de carga em 3 treinos ou mais: ${par.slice(0,3).map(e=>e.n).join(', ')}${par.length>3?' e mais '+(par.length-3):''}.`);
  if(gs.length>1)notas.push(`Grupo com mais séries: ${gs[0][0]} (${gs[0][1]}). Com menos: ${gs.at(-1)[0]} (${gs.at(-1)[1]}).`);
  if(temAnt&&v.vol&&h.vol){const d=Math.round((h.vol/v.vol-1)*100);notas.push(d?`O volume total ${d>0?'subiu':'caiu'} ${Math.abs(d)}% em relação ao período anterior.`:'O volume total ficou igual ao do período anterior.')}
  return{n,h,v,temAnt,gs,notas,prim}}
const inteiro=x=>Math.round(x).toLocaleString('pt-BR'),horas=m=>m<60?Math.round(m)+' min':Math.floor(Math.round(m)/60)+' h'+(Math.round(m)%60?' '+Math.round(m)%60+' min':'');
const linhasRel=({h})=>[['Treinos',h.n,x=>x.n,inteiro],['Séries feitas',h.series,x=>x.series,inteiro],['Volume total',h.vol,x=>x.vol,x=>inteiro(x)+' kg'],['Tempo de musculação',h.min,x=>x.min,horas],['Recordes de carga',h.rec.length,x=>x.rec.length,inteiro],['Cardio',h.cMin,x=>x.cMin,horas],['Distância no cardio',h.cKm,x=>x.cKm,x=>br(Math.round(x*10)/10)+' km']];
function textoRel(){const R=relatorio(),{h,v}=R,L=[`${nome()}: relatório de treino${cfg().nick?' de '+cfg().nick:''}`,`${new Date(h.a).toLocaleDateString('pt-BR')} a ${new Date().toLocaleDateString('pt-BR')} (${R.n} semanas)`,''];
  for(const [t,x,f,m] of linhasRel(R))L.push(`${t}: ${m(x)}${R.temAnt?` (antes ${m(f(v))})`:''}`);
  if(R.notas.length)L.push('','Destaques',...R.notas.map(x=>'- '+x));
  if(R.gs.length)L.push('','Séries por grupo',...R.gs.map(g=>`- ${g[0]}: ${g[1]}`));
  for(const [t,a] of [['Cargas que subiram',h.sobe],['Cargas iguais',h.igual],['Cargas que caíram',h.cai]])if(a.length)L.push('',t,...a.map(e=>`- ${e.n}: ${e.de==e.ate?br(e.de):br(e.de)+' para '+br(e.ate)} kg`));
  return L.join('\n')}
