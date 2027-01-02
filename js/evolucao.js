/* ---------- evolução de um exercício: o número certo para cada tipo ----------
   força estimada quando há carga; ajuda (menos é melhor) no assistido; segundos na prancha; repetições sem carga */
const EV={f:['força estimada','kg'],k:['maior carga','kg'],a:['ajuda','kg'],s:['maior tempo','s'],r:['maior série','reps']};
function evo(n){const l=histP(n),semL=l.filter(x=>x.men!='leve'),h=(semL.length?semL:l).reverse();if(!h.length)return null;
  const feitasDe=x=>{const f=x.todos.filter((q,j)=>j>=x.w&&q.ok);return f.length?f:x.sets},mx=c=>x=>Math.max(0,...feitasDe(x).map(c));
  const carga=h.map(mx(q=>q.kg||0)),dias=new Set(h.map(x=>x.d)),pts=f=>h.map(x=>({d:x.d,v:f(x)})).filter(p=>p.v>0);let t,p;
  if(tempoEx(n,h.at(-1).r)){t='s';p=pts(mx(reps))}
  else if(assist(n)){t='a';p=pts(x=>Math.min(...feitasDe(x).map(q=>q.kg).filter(k=>k>0).concat(1e9))).filter(q=>q.v<1e9)}
  else if(carga.filter(k=>k).length*2>=h.length){const f=forca(n).filter(x=>dias.has(x.d)).map(x=>({d:x.d,v:Math.round(x.kg)}));t=f.length?'f':'k';p=f.length?f:pts(mx(q=>q.kg||0))}
  if(!p?.length){t='r';p=pts(mx(reps))}
  return{n,t,p,h,carga,menor:t=='a'}}
const evTempo=ms=>{const d=Math.round(ms/864e5),f=(n,a,b)=>`em ${n} ${n==1?a:b}`;return d<1?'no mesmo dia':d<14?f(d,'dia','dias'):d<100?f(Math.round(d/7),'semana','semanas'):d<700?f(Math.round(d/30.4),'mês','meses'):`em ${br(Math.round(d/36.5)/10)} anos`};
/* recorta o período pedido, marca os recordes e escreve o que mudou */
function evDados(n){const E=evo(n);if(!E?.p.length)return null;const {t,menor}=E,[rot,un]=EV[t],lim=ui.evp??92,fim=E.p.at(-1).d,dur=(fim-E.p[0].d)/864e5;
  let ant=null;for(const q of E.p){q.rec=ant!=null&&(menor?q.v<ant:q.v>ant);ant=ant==null?q.v:(menor?Math.min:Math.max)(ant,q.v)}
  let p=lim?E.p.filter(q=>q.d>=fim-lim*864e5):E.p;if(p.length<2)p=E.p.slice(-2);
  const a=p[0],b=p.at(-1),x=v=>br(v)+' '+un,dif=Math.round((b.v-a.v)*100)/100,bom=menor?dif<0:dif>0,best=p.reduce((m,q)=>(menor?q.v<m.v:q.v>m.v)?q:m),fr=[];
  const de=t=='f'?' de força estimada':t=='a'?' de ajuda':'';
  if(p.length<2)fr.push('Este é o primeiro registro. No próximo treino, o gráfico mostra a diferença.');
  else if(!dif)fr.push(`Você manteve ${x(b.v)}${de}.`);else fr.push(`${maiu(rot)}: de ${br(a.v)} para ${x(b.v)}.`);
  if(p.length>1&&best.v!=b.v&&best!=a)fr.push(`Seu melhor foi ${x(best.v)}, em ${dt(best.d)}.`);
  if(t=='a'&&bom)fr.push('Menos ajuda é mais força.');
  if(t=='f'&&p.length>1){const c=E.h.map((h,i)=>[h.d,E.carga[i]]).filter(c=>c[0]>=a.d&&c[1]),i=c[0]?.[1],f=c.at(-1)?.[1];
    if(i&&f&&i!=f)fr.push(`Carga: de ${br(i)} para ${br(f)} kg.`);else if(i&&bom)fr.push(`Com os mesmos ${br(f)} kg, você faz mais repetições.`)}
  return{...E,p,rot,un,a,b,dif,bom,txt:fr.join(' '),dur,lim,nome:n,hero:p.length<2||!dif?x(b.v):(dif>0?'+':'−')+x(Math.abs(dif)),quando:p.length<2?'primeiro registro':(dif?'':'igual ')+evTempo(b.d-a.d)}}
/* exercícios mais treinados, com um de cada grupo na frente */
function evTops(){const f=feitas(),m=new Map();if(!f.length)return[];const corte=f[0].ini-60*864e5;
  for(const s of f)if(s.ini>=corte)s.ex.forEach((e,i)=>{if(e.sets.some(q=>q.ok))for(const n of par(e.n)||[e.n]){const k=nk(n),o=m.get(k)||{n,q:0,i:0};o.q++;o.i+=i;m.set(k,o)}});
  const l=[...m.values()].sort((a,b)=>b.q-a.q||a.i/a.q-b.i/b.q),g=new Set(),um=l.filter(o=>{const x=grupo(o.n);return !g.has(x)&&g.add(x)});return [...new Set([...um,...l])].slice(0,3).map(o=>o.n)}
const evSel=()=>ui.evx&&histP(ui.evx).length?ui.evx:evTops()[0];
/* "Supino reto" vira "Supino" quando a primeira palavra basta */
const evCurto=(n,l)=>{const p=n.split(' ')[0];return /^(supino|agachamento|puxada|remada|rosca|desenvolvimento|stiff|levantamento|terra)$/.test(nk(p))&&l.filter(x=>nk(x.split(' ')[0])==nk(p)).length==1?p:n};
const evPer=D=>D.dur<=100?'':`<div class="per" role="group" aria-label="Período do gráfico">${[[92,'3 meses'],...(D.dur>380?[[366,'1 ano']]:[]),[0,'Tudo']].map(([v,t])=>`<button data-a="evP" data-v="${v}" aria-pressed="${v==D.lim}">${t}</button>`).join('')}</div>`;
const evTopo=(D,so)=>`<div class="evt"><p class="${D.bom?'bom':''}">${D.hero}</p><p><b>${so?maiu(D.rot):esc(D.nome)}</b>${so||D.t=='k'?'':(D.t=='a'?'de ajuda':D.rot)+'<br>'}${D.quando}</p></div>
  <svg id="graf" class="grf" role="img" aria-label="Gráfico de ${esc(D.nome)}, ${D.p.length} ${D.p.length==1?'treino':'treinos'}. ${esc(D.txt)}"></svg>${evPer(D)}<p style="margin-top:8px;font-size:15px">${esc(D.txt)}</p>`;
/* ---------- calendário do mês: CA = mês e dia abertos, só até fechar o app ---------- */
const CA={d:0},maiu=s=>s[0].toUpperCase()+s.slice(1);
const nMes=m=>{const d=new Date(iniMes(m)),s=d.toLocaleDateString('pt-BR',{month:'long'});return maiu(s)+(d.getFullYear()==new Date().getFullYear()?'':' de '+d.getFullYear())};
/* letra clara ou escura, a que tiver mais contraste com a cor do treino */
const letra=c=>{const h=/^#[\da-f]{6}$/i.test(c)?c:'#9a93a3',l=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),y=l[0]*.2126+l[1]*.7152+l[2]*.0722;return 1.05/(y+.05)>4.5?'#fff':'#140b02'},corCal=c=>{const x=tom(c);return x=='#2f74e0'?'#2b6fdb':x};
const plTr=n=>plur(n,'treino','treinos');
function calHTML(){const hj=dia0(Date.now()),ma=mk(hj),F=feitas(),C=cardios(),pri=mk(Math.min(hj,F.at(-1)?.ini??hj,C.at(-1)?.ini??hj)),m=Math.min(ma,Math.max(pri,CA.m??ma)),i0=iniMes(m),i1=iniMes(m+1),D={},cores=new Map();
  for(const s of F)if(s.ini>=i0&&s.ini<i1){(D[dia0(s.ini)]??={s:[],c:[]}).s.push(s);cores.set(s.nome+tom(s.cor),s)}
  for(const c of C)if(c.ini>=i0&&c.ini<i1)(D[dia0(c.ini)]??={s:[],c:[]}).c.push(c);
  const T=Object.values(D),nT=T.reduce((a,q)=>a+q.s.length,0),nC=T.reduce((a,q)=>a+q.c.length,0),J=jogo(),sub=[nT||!nC?plTr(nT):'',nC?plur(nC,'cardio','cardios'):'',m==ma&&J.fila?plur(J.fila,'semana seguida','semanas seguidas'):''].filter(Boolean).join(', ');
  let h='';for(let i=(new Date(i0).getDay()+6)%7;i>0;i--)h+='<span></span>';
  for(const d=new Date(i0);+d<i1;d.setDate(d.getDate()+1)){const t=+d,q=D[t],n=d.getDate(),hoje=t==hj?' hoje':'';if(!q&&podeEsq(t)){h+=`<button class="vago${hoje}" data-a="evDia" data-v="${t}" aria-pressed="${t==CA.d}" aria-label="${n} de ${nMes(m).toLowerCase()}, nada anotado. Registrar um treino esquecido">${n}</button>`;continue}if(!q){h+=`<span class="${t>hj?'fut':''}${hoje}">${n}</span>`;continue}
    const c=[...new Set(q.s.map(s=>corCal(s.cor)))],fundo=c.length>1?`linear-gradient(135deg,${c[0]} 50%,${c[1]} 50%)`:c[0],oq=[...q.s.map(s=>s.nome),...q.c.map(c=>'cardio, '+c.tipo)].join(' e ');
    h+=`<button class="${c.length?'tr1':''}${hoje}" ${c.length?`style="--c:${esc(fundo)};--t:${letra(c[0])}"`:''} data-a="evDia" data-v="${t}" aria-pressed="${t==CA.d}" aria-label="${n} de ${nMes(m).toLowerCase()}${hoje&&', hoje'}: ${esc(oq)}">${n}${q.c.length?'<i></i>':''}</button>`}
  const q=D[CA.d];
  return `<section><div class="mes"><div class="g"><h2 id="mesT">${nMes(m)}</h2><p class="mut">${sub}</p></div><button class="ic" data-a="evMes" data-v="-1" aria-label="Mês anterior" ${m>pri?'':'disabled'}>${ico('volta')}</button><button class="ic" data-a="evMes" data-v="1" aria-label="Próximo mês" ${m<ma?'':'disabled'}>${ico('ir')}</button></div>
  <div class="cal cm" role="group" aria-label="Dias de ${nMes(m).toLowerCase()}">${[1,2,3,4,5,6,0].map(w=>`<small aria-hidden="true">${DIAS[w]}</small>`).join('')}${h}</div>
  ${T.length?`<div class="leg">${[...cores.values()].slice(0,6).map(s=>`<span><i style="--c:${esc(tom(s.cor))}"></i>${esc(s.nome)}</span>`).join('')}${nC?'<span><i class="pt"></i>Cardio</span>':''}</div>`:'<p class="mut" style="margin-top:8px">Nenhum treino neste mês.</p>'}
  ${q?`<div class="stack" id="diaL" style="margin-top:12px"><h2>${maiu(dtl(CA.d))}</h2>${q.s.map(s=>cardS(s,1)).join('')}${q.c.map(c=>cardC(c,1)).join('')}</div>`:esqHTML()||`<p class="mut" style="margin-top:6px">${[T.length?'Toque em um dia treinado para ver o que você fez.':'',h.includes('class="vago')?'Esqueceu de anotar um treino? Toque no dia, até uma semana atrás.':''].filter(Boolean).join(' ')}</p>`}</section>`}
/* ---------- um treino ou um cardio na lista; aberto = já mostra tudo, sem precisar tocar ---------- */
const caixaT=(ab,cab,corpo)=>ab?`<div class="card"><div class="row" style="gap:14px;margin-bottom:4px">${cab}</div>${corpo}</div>`:`<details class="card tre"><summary>${cab}</summary>${corpo}</details>`;
const cardS=(s,ab)=>{const x=jogo().S[s.id],r=x?x.recs.length+x.mais.length:0;
  return caixaT(ab,`${disco(s.cor)}<span class="g"><b>${esc(s.nome)}</b>${ab?'':`<br><span class="mut">${dts(s.ini)}</span>`}</span>${x?`<span style="text-align:right;flex:none"><span class="xp">+${x.ser+x.comp+x.recs.length*XP.recorde} XP</span>${r?`<br><span class="gold">${plur(r,'recorde','recordes')}</span>`:''}</span>`:''}`,
   `${stats(s)}${s.ex.filter(e=>e.sets.some(q=>q.ok)).map(e=>`<div class="hrow"><span>${esc(e.n)}</span><span>${juntas(e.sets.filter(q=>q.ok)).join('<br>')}</span></div>`).join('')}
   <div class="row" style="justify-content:space-between"><button class="txt" data-a="corrige" data-v="${s.id}">Corrigir</button>${reabreBt(s)}<button class="txt" data-a="apagaS" data-v="${s.id}">Apagar</button></div>`)};
const ICAR='<span class="dcar"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg></span>';
const cardC=(c,ab)=>{const x=jogo().R[c.id];return caixaT(ab,`${ICAR}<span class="g"><b>${esc(c.tipo)}</b>${ab?'':`<br><span class="mut">${dts(c.ini)}</span>`}</span><span style="text-align:right;flex:none"><b>${c.km?br(c.km)+' km':mmss(c.seg)}</b><br><span class="xp">+${x?.xp||0} XP</span></span>`,
   `<div class="hrow"><span>Tempo</span><span>${mmss(c.seg)}</span></div>${c.km?`<div class="hrow"><span>${VEL.includes(c.tipo)?'Velocidade':'Ritmo'}</span><span>${ritmo(c)}</span></div>`:''}${c.esf?`<div class="hrow"><span>Esforço</span><span>${esc(c.esf)}</span></div>`:''}${x?.rc?'<p class="gold">Sua maior distância até então</p>':''}
   <div class="row" style="justify-content:space-between"><button class="txt" data-a="evCar" data-v="${c.id}">Editar</button><button class="txt" data-a="cApaga" data-v="${c.id}">Apagar</button></div>`)};
/* ---------- séries por músculo nos últimos 7 dias ---------- */
/* desenho próprio: [nome, contorno, {grupo: músculos}] só com a metade direita; a outra é o espelho */
const CORPO=[
 ['Frente',''+
   'M50 22H56C56 28 59 31 65 32.5C75 34 81 39 82.5 47C83.5 55 85 62 87 70C90 80 92 90 92.5 98C95 103 95 109 92 112C89 113.5 87.5 109 86.5 103C82 93 78 83 76 73C75 69 74.5 65 73.5 61C73 70 70.5 78 70 86C71 94 73.5 101 73.5 111C74 126 71.5 138 69 149C71 159 70 171 66 186C66 192 69 196 71 200C71 203.5 62 203.5 60 201.5C58.5 196 59.5 190 58.5 184C56.5 173 56.5 163 57 152C56 138 53.5 124 50 114'+
   'Z',{
  'Ombros':'M56 25.5C57 30 61 32 66 33.5L63.5 35.2C60 34 56 34.2 51.5 35.5L51.5 33C54.5 32 56 29 56 25.5ZM67 35C75 35 81 40 81.5 48C81.7 52 81 55 79.5 57C77.5 51 73.5 46 68 43C66 40.5 65.7 37 67 35Z',
  'Peito':'M51.2 38C56 35.7 62 35.8 64.7 37.8C65.5 42.5 69 45.5 74 49.5C73.5 55.5 67 60.5 59.5 60C55.5 59.7 52.5 58 51.2 55.5Z',
  'Braços':'M75.8 53C78 54.5 79.5 58 82 60C84 65 84.5 70 84 74C82.5 77 80.5 76.5 79.5 75C76.5 70 75 61 75.8 53ZM80.3 79C83 79 85 77 86.2 74C89 82 91 90 91 97C90 98.8 88.5 98.5 87.7 97C84.5 91 81.5 85.5 80.3 79Z',
  'Core':'M51.2 61.5C54 62.2 56.5 62.3 59.3 62C60 64.5 60 67 59.5 69.5H51.2ZM51.2 71.3H59.5C60 74 60 76.5 59.5 79H51.2ZM51.2 80.8H59.5C60 83.5 60 86 59.5 88.7H51.2ZM51.2 90.5H59.5C60 95 57 103 51.2 110Z'+
   'M61.5 62C66 61.5 69.5 59.8 72 57.2C72 66 69 74 68.3 82C67.8 88 69 91.5 69.8 95.5C67 97 63.5 95.5 61.5 91.5Z',
  'Pernas':'M70.8 98.5C73 108 73.5 122 71 134C70 139 68.5 141.5 66.8 141C67.5 128 67 112 64 99.5C66.5 100 69 99.8 70.8 98.5ZM61.8 98C65 110 65.8 126 64.8 140C61.5 134 58 122 56 109C58 106 60.5 102 61.8 98Z'+
   'M54.5 111C56.5 123 59.5 134 63 141C62 145 59.5 145.5 58.3 142C56.5 131 54 120 52 113.5ZM67.3 151C69 160 68.3 171 65 183C63.5 184 62.7 182 62.5 179C62 170 62.5 159 64 151ZM61.8 151C60.5 160 60.3 169 60.8 178C58.5 170 58 160 59 151.5Z'}],
 ['Costas',''+
   'M50 22H56C56 28 59 31 65 32.5C75 34 81 39 82.5 47C83.5 55 85 62 87 70C90 80 92 90 92.5 98C95 103 95 109 92 112C89 113.5 87.5 109 86.5 103C82 93 78 83 76 73C75 69 74.5 65 73.5 61C73 70 70.5 78 70 86C71 94 73.5 101 73.5 111C74 126 71.5 138 69 149C71.5 159 70.5 171 66 186C66 192 68 196 69 200C68 203.5 61 203.5 59.5 201.5C58.5 196 59.5 190 58.5 184C56 173 56 163 57 152C56 138 53.5 126 50 118'+
   'Z',{
  'Ombros':'M51.2 24H54.8C55.5 29.5 60 32.5 66 34.2C63 37.5 58.5 40 56 45C54 50 52.5 56 51.2 62ZM67.5 35C75 35 81 40 81.5 48C81.7 52 81 55 79.5 57C77 52 71.5 47.5 63.5 44.5C62 41 64 37.5 67.5 35Z',
  'Costas':'M61.5 45.8C67 48 71.5 51 74 54C74 65 70 74 68.3 83C61 80 55.5 73 52.5 64.5C53.5 57 56 47 61.5 45.8Z',
  'Braços':'M75.8 53.5C78 55 79.5 58 82 60C84 65 84.5 70 84 74C82.5 77 80.5 76.5 79.5 75C76.5 70 75 61 75.8 53.5ZM80.3 79C83 79 85 77 86.2 74C89 82 91 90 91 97C90 98.8 88.5 98.5 87.7 97C84.5 91 81.5 85.5 80.3 79Z',
  'Core':'M51.2 66.5C54.5 75 60 81.5 67.8 85C67.8 88 68.3 90.5 69 92.5C62.5 91 55.5 93 51.2 98.5Z',
  'Pernas':'M51.2 102C55 95 63 92.5 69.8 95C72.5 101 73 108 71 113C65 118.5 56.5 119 51.2 115ZM63.5 119.5C67 119 70 117.5 72 115.5C72.5 126 71 137 68 146C66.5 147.5 65.5 146.5 65 144.5C65 136 64.8 127 63.5 119.5Z'+
   'M52.5 118C55.5 119.8 58.5 120.2 61.5 119.8C63 127 63.5 136 63 145C61.5 147.5 59.5 147 58.7 144C57.5 135 55 126 52.5 118ZM64.8 150C68 150.5 70 156 69.3 164C68.7 169 67.5 172 65.5 173C64.5 166 64.3 158 64.8 150Z'+
   'M62.8 150C62.5 158 62.8 166 63.5 174C60 174 57.5 168 57.8 160C58 155 60 151 62.8 150ZM60.5 177C62 177.5 64.5 177 66 176C65.5 180 64.5 184 63.5 187.5C62 187.5 61 184 60.5 177Z'}]];
const METAM=10,forte=n=>n>=METAM?1:n>=5?.62:n?.32:0;
const ROTM=[['Ombros',0,34,'M54 32L89 46',0],['Peito',0,78,'M40 74L104 52',0],['Core',0,122,'M38 118L112 88',0],['Costas',1,34,'M290 34L244 62',0],['Braços',1,84,'M292 82L268 86',0],['Pernas',1,136,'M292 134L246 128',0]];
const mapaHTML=c=>`<svg class="mapa" viewBox="0 0 346 222" role="img" aria-label="Mapa do corpo, frente e costas. Séries em 7 dias: ${MUSG.map(g=>g[0]+' '+(c[g[0]]||0)).join(', ')}">${CORPO.map(([nome,s,m],i)=>`<g transform="translate(${i?178:68} 0)">${['','matrix(-1 0 0 1 100 0)'].map(t=>`<g transform="${t}"><path class="base" d="${s}"/>${Object.entries(m).map(([g,d])=>`<path d="${d}" fill="var(--acc)" fill-opacity="${forte(c[g]||0)}" stroke="var(--card2)" stroke-width=".7"/>`).join('')}</g>`).join('')}<ellipse class="base" cx="50" cy="11.500" rx="8.500" ry="10.500"/><text class="f" x="50" y="219" text-anchor="middle">${nome}</text></g>`).join('')}
  <g class="r">${ROTM.map(([g,dir,y,l])=>`<path d="${l}" stroke="var(--mut)" stroke-width="1" fill="none"/><text x="${dir?346:0}" y="${y}" ${dir?'text-anchor="end"':''}>${g}</text><text class="n" x="${dir?346:0}" y="${y+20}" ${dir?'text-anchor="end"':''}>${c[g]||0}</text>`).join('')}</g></svg>`;
/* conselho curto: o grupo da ficha com menos séries e o próximo treino que já tem ele. Sem cobrança em pausa, semana leve ou dor */
function dicaM(c,ini){const F=feitas();if(!F.length)return '';if(pausado())return 'Sua sequência está pausada. Volte no seu tempo.';if(leveOn())return 'Semana leve: ter menos séries é o esperado.';
  if(F.at(-1).ini>=ini)return 'Com 7 dias completos de treino, aqui aparece onde falta volume.';
  const doi=new Set(F.filter(s=>s.ini>Date.now()-21*864e5).flatMap(s=>s.ex.filter(e=>e.men=='dor'||e.men=='lesao').flatMap(e=>grupos(e.n)))),fi=treinos(),na=new Set(fi.flatMap(t=>t.ex.flatMap(e=>grupos(e.n))));
  const g=[...na].filter(x=>(c[x]||0)<METAM&&!doi.has(x)).sort((a,b)=>(c[a]||0)-(c[b]||0))[0];if(!g)return na.size&&!doi.size?`Todos os músculos da sua ficha passaram de ${METAM} séries.`:'';
  const n=c[g]||0,pl=/s$/.test(g),hj=new Date().getDay(),dia=t=>Math.min(...(t.dias||[]).map(d=>(d-hj+6)%7+1),99),t=fi.filter(t=>t.ex.some(e=>grupos(e.n).includes(g))).sort((a,b)=>dia(a)-dia(b))[0],q=Math.min(2,METAM-n);
  return `${g} ${pl?'estão':'está'} com pouco volume. Se estiver bem, some ${plur(q,'série','séries')} ${dia(t)<99?'no treino de '+DIAL[(hj+dia(t))%7]:'no próximo '+t.nome}.`}
function musHTML(){const d=new Date();d.setHours(0,0,0,0);/* antes do treino de hoje, os 7 dias terminam ontem: senão o treino da semana passada sumiria cedo demais */d.setDate(d.getDate()-(feitas().some(s=>s.ini>=+d)?6:7));const c=seriesMusculo(+d),l=MUSG.map(g=>[g[0],c[g[0]]||0]).sort((a,b)=>b[1]-a[1]),mx=Math.max(METAM*1.2,...l.map(g=>g[1])),dica=dicaM(c,+d);
  return `<section class="card"><div class="cab"><h2>Séries por músculo</h2><span>últimos 7 dias</span></div>${mapaHTML(c)}${l.map(([g,n])=>`<div class="gm ${n<5?'bx':''}" style="--m:${METAM/mx*100}%"><span>${g}</span><i aria-hidden="true"><u style="width:${n/mx*100}%"></u></i><b>${n}</b></div>${g=='Pernas'&&n?pernasHTML(+d):''}`).join('')}
  <p class="mut" style="margin-top:6px">O traço marca ${METAM} séries, referência por semana para ganhar músculo. Aquecimento não conta.</p>${dica?`<p style="margin-top:6px;font-size:15px">${esc(dica)}</p>`:''}</section>`}
/* ---------- recordes mais novos ---------- */
const recsDe=()=>feitas().flatMap(s=>{const x=jogo().S[s.id];return x?[...x.recs,...x.mais].map(r=>({...r,d:s.ini})):[]});
const recsHTML=()=>{const l=recsDe();return `<section class="card"><div class="cab"><h2>Recordes</h2>${l.length?`<span>${mil(l.length)} no total</span>`:''}</div>${l.length?l.slice(0,4).map(r=>`<div class="hrow"><span>${esc(r.n)}<br><span class="mut">${dt(r.d)}</span></span><span class="gold">${r.a?br(r.a)+' → ':''}${br(r.kg)} kg</span></div>`).join('')
  :'<p class="mut">Quando você passar da sua maior carga em um exercício, o recorde aparece aqui.</p>'}<button class="lnk" data-a="evLista"><span class="g">Ver todos os exercícios</span>${ico('ir')}</button></section>`};
/* ---------- medalhas do Perfil ---------- */
const medalha=(tx,c=z(['#ffcf5c','#ffe9b0','#b9841c','#1d1240','#fff'],['#ffd23f','#ffe88a','#c98a00','#8e0e15','#0b0203']))=>`<svg viewBox="0 0 120 130" aria-hidden="true"><path d="M60 3l54 31v62l-54 31L6 96V34z" fill="${c[0]}"/><path d="M60 3l54 31-54 31L6 34z" fill="${c[1]}"/><path d="M60 65l54-31v62l-54 31z" fill="${c[2]}"/><path d="M60 18l41 24v46l-41 24-41-24V42z" fill="${c[3]}" stroke="${c[4]}" stroke-width="2"/><text x="60" y="${tx.length>3?74:77}" text-anchor="middle" font-size="${[34,34,34,26][tx.length-1]||22}" font-weight="700" font-family="Chakra Petch,sans-serif" fill="#fff">${tx}</text></svg>`;
const anel=(v,m)=>{const t=v+'/'+m;return `<svg viewBox="0 0 64 69" aria-hidden="true"><circle cx="32" cy="34" r="27" fill="none" stroke="var(--card)" stroke-width="6"/>${v?`<circle cx="32" cy="34" r="27" fill="none" stroke="var(--acc)" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="${v/m*100} 100" transform="rotate(-90 32 34)"/>`:''}<text x="32" y="39.500" text-anchor="middle" font-size="${t.length>5?12.5:16}" font-weight="800" fill="var(--ink)">${t}</text></svg>`};
/* o que falta para o próximo título, em poucas palavras */
const FALTAT={n:m=>plTr(m),cMin:()=>'1 cardio',cheio:()=>'1 treino completo',rec:m=>plur(m,'recorde','recordes'),maxF:m=>m+' semanas seguidas',cMax:m=>m+' km em um cardio',maxV:m=>br(m/1e3)+' t em um treino',maxK:m=>m+' kg em um exercício',cKm:m=>m+' km de cardio',st:m=>mil(m)+' séries',tec:m=>m+' séries com técnica',manha:m=>m+' treinos cedo',noite:m=>m+' treinos à noite',vt:m=>mil(m/1e3)+' t no total',exs:m=>m+' exercícios',evo:()=>'50% a mais de carga',tipos:m=>m+' tipos de cardio',duplo:m=>m+' dias com treino e cardio',
  nTr:m=>plur(m,'trilha','trilhas'),perf:()=>'1 semana perfeita',nch:m=>plur(m,'chefe vencido','chefes vencidos'),nFa:m=>m+' fases',nUl:m=>plur(m,'ultra missão','ultra missões')};
