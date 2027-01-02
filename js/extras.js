/* ---------- ficha colada: a pessoa confere antes de salvar ---------- */
const EXCOLA='Treino A - Peito (segunda)\nSupino reto 4x8-12 90s\nCrucifixo 3x12 60s\n\nTreino B - Costas (quinta)\nPuxada frontal 4 séries de 8 a 10';
const resC=e=>`${esc(e.s)} × ${esc(e.r)}, ${+e.d?'descanso '+mmss(e.d):'sem descanso'}`;
const exCola=(e,f,j)=>{const q=`data-i="cola" data-f="${f}" data-j="${j}"`,id=f+'_'+j;
  return `<details class="cxe" data-f="${f}" data-j="${j}" ${e.ab?'open':''}><summary><span class="g"><b id="cN${id}">${esc(e.n||'Sem nome')}</b><br><span class="mut" id="cR${id}">${resC(e)}</span></span>${e.av?'<span class="chip">Confira</span>':''}${ico('baixo')}</summary><div class="stack">
  ${e.av?`<p class="avs">${esc(e.av)}</p>`:''}${e.tx?`<p class="mut">Linha ${e.ln}: ${esc(e.tx)}</p>`:''}<label>Exercício<input id="cn${id}" ${q} data-c="n" list="exs" autocomplete="off" maxlength="120" value="${esc(e.n)}"></label>
  <div class="tri"><label>Séries<input id="cs${id}" ${q} data-c="s" inputmode="numeric" value="${esc(e.s)}"></label><label>Reps<input id="cr${id}" ${q} data-c="r" maxlength="60" value="${esc(e.r)}"></label><label>Descanso<select id="cd${id}" ${q} data-c="d">${opD(e.d)}</select></label></div>
  <label>Observação<input id="co${id}" ${q} data-c="o" maxlength="140" autocomplete="off" value="${esc(e.o||'')}"></label><button data-a="colaTira" data-f="${f}" data-j="${j}" aria-label="Tirar ${esc(e.n)}">Tirar este exercício</button></div></details>`};
V.cola=()=>{const c=ui.cola;if(!c){ui.v='';return V.home()}
  const topo=(t,a,l)=>`<div class="row" style="padding:12px 0"><button class="ic" data-a="${a}" aria-label="${l}">${ico('volta')}</button><h1 class="g t1">${t}</h1></div>`;
  if(!c.fs)return topo('Colar ficha em texto','colaSai','Voltar sem salvar')+`<div class="stack"><p>Cole a ficha como ela está, do WhatsApp, das notas ou de uma planilha. Um exercício por linha.</p>
    <label for="colat">Texto da ficha</label><textarea id="colat" data-i="colat" rows="10" maxlength="20000" placeholder="${esc(EXCOLA)}">${esc(c.txt)}</textarea>
    <button class="big pri" data-a="colaVe">Conferir</button><p class="mut">Nada é salvo agora. Primeiro você confere o que o app entendeu.</p></div>`;
  const n=c.fs.reduce((a,f)=>a+f.ex.length,0),av=c.fs.reduce((a,f)=>a+f.ex.filter(e=>e.av).length,0),r=c.ruins;
  const dono=d=>treinos().find(t=>t.dias?.includes(d));
  const ruim=(x,i)=>`<div class="ruim"><p><span class="mut">Linha ${x.ln}${x.vz?', treino sem exercícios':''}</span><br><b>${esc(x.t)}</b></p><div class="two"><button data-a="colaUsa" data-v="${i}" aria-label="Usar como exercício: ${esc(x.t)}">Usar como exercício</button><button data-a="colaIgn" data-v="${i}" aria-label="Ignorar: ${esc(x.t)}">Ignorar</button></div></div>`;
  return topo('Confira antes de salvar','colaTxt','Voltar ao texto')+`<div class="stack"><p>${n?`Entendi ${plur(c.fs.length,'treino','treinos')} e ${plur(n,'exercício','exercícios')}.${av?` Confira ${plur(av,'exercício marcado','exercícios marcados')}.`:''} Toque num exercício para mudar.`:'Não achei nenhum exercício nesse texto.'}</p>
  ${r.length?`<section class="card alto" id="ruins"><h2>${plur(r.length,'linha que não entendi','linhas que não entendi')}</h2>${r.map(ruim).join('')}</section>`:''}
  ${c.fs.map((f,i)=>{const dd=f.dias.map(d=>[d,dono(d)]).filter(x=>x[1]);return `<section class="card stack"><label>Nome do treino<input id="cf${i}" data-i="cola" data-f="${i}" data-c="nome" maxlength="60" autocomplete="off" value="${esc(f.nome)}" placeholder="Ex.: Peito e tríceps"></label>
    <div><p class="mut" style="margin-bottom:6px">Dias da semana</p>${diasBt(f.dias,'colaDia',`data-j="${i}"`)}${dd.length?`<p class="mut" style="margin-top:6px">${dd.map(([d,t])=>`${DIAL[d][0].toUpperCase()+DIAL[d].slice(1)} já tem ${esc(t.nome)}.`).join(' ')}</p>`:''}</div><div>${f.ex.map((e,j)=>exCola(e,i,j)).join('')}</div></section>`}).join('')}
  ${n?`<button class="big pri" data-a="colaOk">Salvar ${plur(c.fs.length,'treino','treinos')}</button>`:''}<button class="big" data-a="colaTxt">Voltar ao texto</button></div>`};
document.addEventListener('input',e=>{const t=e.target,i=t.dataset.i,c=ui.cola;if(!c||i!='cola'&&i!='colat')return;if(i=='colat')c.txt=t.value;
  else{const f=c.fs?.[+t.dataset.f],k=t.dataset.c;if(!f)return;if(k=='nome')f.nome=t.value;else{const j=+t.dataset.j,x=f.ex[j],id=t.dataset.f+'_'+j;if(!x)return;x[k]=t.value;$('cN'+id).textContent=x.n||'Sem nome';$('cR'+id).innerHTML=resC(x)}}
  saveUI()});
document.addEventListener('toggle',e=>{const d=e.target;if(!d.matches?.('.cxe'))return;const x=ui.cola?.fs?.[+d.dataset.f]?.ex[+d.dataset.j];if(x)x.ab=d.open},true);
function salvaCola(){const c=ui.cola,l=[],b=treinos().length;for(const f of c.fs){const ex=f.ex.map(exLimpo).filter(e=>e.n);if(ex.length)l.push({id:uid('t'),k:'t',nome:f.nome.trim()||'Treino '+(b+l.length+1),cor:CORES[(b+l.length)%CORES.length],ord:Date.now()+l.length,dias:f.dias,ex})}
  if(!l.length)return toast('Coloque o nome de pelo menos um exercício.');l.forEach(put);ui.cola=null;ui.v='';render(1);zoa('cola');
  toast(l.length==1?l[0].nome+' salvo':l.length+' treinos salvos',()=>{for(const t of l)put({...items[t.id],x:1});ui.cola=c;ui.v='cola';ui.tab='treino';render(1)})}
/* ---------- calculadora de anilhas avulsa: mesma conta da tela de treino ---------- */
const CORA={25:'#e0303a',20:'#2f74e0',15:'#e6b10a',10:'#2ca857'};
function calcTxt(v,b){const l=anilhas(v,b);if(l)return[l.length?'Por lado: '+l.map(br).join(' + '):'Só a barra, sem anilhas',l];
  if(v==null)return['Digite a carga total, com a barra.'];if(v<b)return['A carga é menor que a barra de '+br(b)+' kg.'];const perto=[];
  for(const s of [-1,1])for(let k=s<0?Math.floor(v*2):Math.ceil(v*2),i=0;i<60;i++,k+=s)if(k/2!=v&&anilhas(k/2,b)){perto.push(br(k/2)+' kg');break}
  return[`Com essas anilhas não dá ${br(v)} kg.${perto.length?' O mais perto é '+perto.join(' ou ')+'.':''}`]}
function calculadora(kg,bar){const c=ui.ca={kg:kg??ui.ca?.kg??60,bar:bar||ui.ca?.bar||20},bs=[...new Set([20,15,10,c.bar])].sort((a,b)=>b-a);
  $('dlg').innerHTML=`<div class="stack dlx" id="calc"><h2>Calculadora de anilhas</h2><div class="kg"><button type="button" data-k="-2.5" aria-label="Diminuir 2,5 kg">−</button><label><input id="cak" inputmode="decimal" autocomplete="off" maxlength="6" value="${br(c.kg)}" aria-label="Carga total em kg, com a barra">kg</label><button type="button" data-k="2.5" aria-label="Aumentar 2,5 kg">+</button></div>
  <div class="anl" id="cal" aria-hidden="true"></div><p id="car" role="status"></p><div role="group" aria-label="Peso da barra"><p class="mut">Peso da barra</p><div class="tip">${bs.map(x=>`<button type="button" data-b="${x}" aria-pressed="${x==c.bar}">${br(x)} kg</button>`).join('')}</div></div>
  <details><summary><b class="g">Anilhas que existem na sua academia</b>${ico('baixo')}</summary><div class="tip">${ANILHAS.map(v=>`<button type="button" data-a="anil" data-v="${v}" aria-pressed="${anilhasTem().includes(v)}">${br(v)}</button>`).join('')}</div></details><button class="big pri" data-o="x">Pronto</button></div>`;
  const pinta=()=>{const [t,l]=calcTxt(c.kg,c.bar);$('car').textContent=t;$('cal').innerHTML='<i class="brr"></i>'+(l||[]).map(p=>`<i class="anp" style="--c:${CORA[p]||'#cfd2da'};height:${34+Math.sqrt(Math.min(25,p))*11}px"></i>`).join('')+'<i class="brr p"></i>'};
  $('calc').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k){c.kg=Math.round(Math.max(0,(c.kg||0)+ +b.dataset.k)*100)/100;$('cak').value=br(c.kg)}
    if(b.dataset.b){c.bar=+b.dataset.b;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x==b)}/* a lista de anilhas muda depois deste toque */setTimeout(()=>$('calc')&&pinta())};
  $('cak').oninput=e=>{c.kg=num(e.target.value);if(c.kg>999)c.kg=999;pinta()};pinta();abreDlg(()=>{})}
/* a Saira do Google não tem algarismos de largura fixa: cada número ganha uma casa do mesmo tamanho */
function relg(e,t){if(e.dataset.t==t)return;e.dataset.t=t;e.innerHTML=[...t].map(c=>/\d/.test(c)?`<i>${c}</i>`:c).join('')}
/* ---------- cardio em andamento: o tempo aparece na aba do menu ---------- */
function pintaCl(){const s=$('navc'),l=ui.cl;if(!s)return;const g=l?Math.floor(tempoCl()/1000):0,t=l?mmss(g):'Cardio',b=s.parentNode;if(s.textContent==t)return;relg(s,t);b.classList.toggle('vivo',!!l);
  l?b.setAttribute('aria-label',`Cardio ${l.run?'em andamento':'pausado'}, ${g<60?'menos de 1 minuto':porExt(g-g%60)}`):b.removeAttribute('aria-label')}
/* ---------- cartão do treino em imagem, 1080 x 1350, desenhado no aparelho ----------
   Só entram: nome do treino, data, nível, séries, tempo, carga, recordes e exercícios. Nunca foto, e-mail ou nome da pessoa. */
async function fontesCartao(){const f=['700 80px "Chakra Petch"','600 34px "Saira Semi Condensed"','800 60px "Saira Semi Condensed"',...(dp()?['400 80px Bangers']:[])];
  try{await Promise.race([Promise.all(f.map(x=>document.fonts.load(x,'Aç0'))),new Promise(k=>setTimeout(k,2500))])}catch{}}
const figura=(svg,w,h)=>new Promise(k=>{const i=new Image();i.onload=()=>k(i);i.onerror=()=>k(null);
  i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `))});
const dadosCartao=s=>{const J=jogo(),x=J.S[s.id]||{ser:0,comp:0,recs:[]},ok=s.ex.flatMap(e=>e.sets.filter(q=>q.ok)).length,vol=s.ex.reduce((t,e)=>t+e.sets.reduce((b,q)=>b+(q.ok?volQ(e.n,q):0),0),0);
  return{nome:s.nome,data:new Date(s.ini).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'}),nivel:J.L,rk:rank(J.L),rnome:rnome(J.L),
    tres:[[Math.max(1,Math.round((s.fim-s.ini)/6e4))+' min','de treino'],[String(ok),ok==1?'série':'séries'],[mil(Math.round(vol))+' kg','levantados']],
    recs:x.recs.map(q=>[q.n,(q.a?br(q.a)+' → ':'')+br(q.kg)+' kg']),ex:s.ex.filter(e=>e.sets.some(q=>q.ok)).map(e=>[e.n,plur(e.sets.filter(q=>q.ok).length,'série','séries')]),
    bar:s.ex.slice(0,7).map(e=>e.sets.every(q=>q.ok))}};
async function cartao(s){await fontesCartao();const D=dadosCartao(s),W=1080,H=1350,M=72,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),est=getComputedStyle(document.documentElement);
  const v=k=>est.getPropertyValue('--'+k).trim(),rgb=(k,a)=>`rgba(${v(k).split(/\s+/).join(',')},${a})`,ink=v('ink'),mut=v('mut'),ouro=v('gold');
  const T1=z('"Chakra Petch","Saira Semi Condensed",sans-serif','Bangers,"Chakra Petch",sans-serif'),TX='"Saira Semi Condensed",system-ui,sans-serif',pt=z(700,400);
  const fonte=(p,t,f=TX)=>{g.font=`${p} ${t}px ${f}`},larg=t=>g.measureText(t).width;
  const corta=(t,m)=>{if(larg(t)<=m)return t;while(t&&larg(t+'…')>m)t=t.slice(0,-1);return t.trim()+'…'},txt=(t,x,y,cor,al='left')=>{g.fillStyle=cor;g.textAlign=al;g.fillText(t,x,y)};
  const caixa=(x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)};
  const cy=286,k=2.1,mx=W/2-60*k,my=cy-66*k,im=await figura(emblema(D.rk,undefined,undefined,''),144*k,150*k),fim=H-40;
  /* na segunda vez, ar = espaço que sobrou embaixo, dividido entre os blocos */
  const pinta=ar=>{g.fillStyle=v('bg');g.fillRect(0,0,W,H);let q=g.createRadialGradient(W/2,-120,0,W/2,-120,1000);q.addColorStop(0,v('topo'));q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,W,H);
  if(dp()){g.fillStyle='rgba(255,59,59,.14)';for(let y=18;y<H;y+=36)for(let x=18;x<W;x+=36){g.beginPath();g.arc(x,y,4,0,7);g.fill()}}
  q=g.createRadialGradient(W/2,cy,130,W/2,cy,600);q.addColorStop(0,rgb('a',.3));q.addColorStop(1,rgb('a',0));g.fillStyle=q;
  for(let i=0;i<18;i++){const a=i*Math.PI/9;g.beginPath();g.moveTo(W/2,cy);g.arc(W/2,cy,600,a,a+.12);g.fill()}
  /* topo */
  fonte(pt,z(46,56),T1);txt(nome(),M,104,ink);fonte(600,34);txt(D.data,W-M,102,mut,'right');
  /* medalha com o nível: o número vai por cima, porque o SVG solto não enxerga as fontes da página */
  if(im){if(!dp()){g.shadowColor=rgb('p',.8);g.shadowBlur=50}g.drawImage(im,mx-12*k,my-12*k,144*k,150*k);g.shadowBlur=0}
  const nv=String(D.nivel),i=nv.length-1;g.font=`700 ${(z([56,54,38],[31,27,20])[i]||z(28,13))*k}px "Chakra Petch",sans-serif`;txt(nv,W/2,my+z(i>1?79:85,i>1?120:i?122:123)*k,z('#fff','#b30f17'),'center');
  fonte(700,36);txt(corta(`Nível ${nv}, rank ${D.rk}: ${D.rnome}`,W-M*2),W/2,cy+204,ouro,'center');
  /* nome do treino, em até duas linhas */
  let y=cy+312+ar,tam=88,ls;for(;;){fonte(pt,tam,T1);ls=[''];for(const p of D.nome.split(/\s+/)){const u=ls.at(-1);if(u&&larg(u+' '+p)>W-M*2)ls.push(p);else ls[ls.length-1]=(u+' '+p).trim()}if(ls.length<3&&ls.every(l=>larg(l)<=W-M*2)||tam<60)break;tam-=6}
  if(ls.length>2)ls=[ls[0],ls.slice(1).join(' ')];for(const l of ls){txt(corta(l,W-M*2),W/2,y,ink,'center');y+=tam*1.04}
  /* barra com uma anilha por exercício */
  const PL=[['#e0303a',30,150],['#e0303a',30,150],['#2f74e0',26,130],['#e6b10a',23,106],['#2ca857',21,86],['#cfd2da',19,70],['#cfd2da',17,56]],by=y+34+ar;g.fillStyle='#aab0bd';caixa(M+40,by-8,W-M*2-80,16,8);g.fill();
  for(const sd of [-1,1]){let x=W/2+sd*170;D.bar.forEach((o,n)=>{const [c,w,h]=PL[n],x0=sd<0?x-w:x;caixa(x0,by-h/2,w,h,7);g.fillStyle=o?c:v('card2');g.fill();if(!o){g.strokeStyle=v('steel');g.lineWidth=4;g.stroke()}else{g.fillStyle='rgba(0,0,0,.25)';caixa(x0+w-6,by-h/2,6,h,3);g.fill()}x+=sd*(w+5)})}
  y=by+152+ar;D.tres.forEach(([a,b],n)=>{const x=M+(W-M*2)*(n+.5)/3;fonte(800,58);txt(corta(a,(W-M*2)/3-24),x,y,ink,'center');fonte(500,32);txt(b,x,y+42,mut,'center');if(n){g.fillStyle=v('line');g.fillRect(M+(W-M*2)*n/3-1,y-46,2,92)}});y+=80+ar;
  /* cartões: recordes em destaque e, no espaço que sobrar, os exercícios */
  const quadro=(tit,l,cor,alto,maxH)=>{const r=56,cab=74,cabe=Math.min(l.length,Math.floor((maxH-cab-14)/r)),n=cabe<l.length?cabe-1:cabe;if(n<1&&l.length)return 0;const h=cab+Math.max(1,cabe)*r+14,x=M,w=W-M*2;
    if(dp()){g.fillStyle='#000';caixa(x+9,y+9,w,h,18);g.fill()}caixa(x,y,w,h,18);g.fillStyle=v(alto?'card':'card2');g.fill();g.strokeStyle=dp()?'#000':alto?ouro:v('line');g.lineWidth=dp()?5:3;g.stroke();
    fonte(700,32);txt(tit,x+34,y+54,cor);let ly=y+cab+38;for(const [a,b] of l.slice(0,n)){fonte(800,alto?46:36);const lb=larg(b);txt(b,x+w-34,ly,alto?ouro:mut,'right');fonte(700,38);txt(corta(a,w-92-lb),x+34,ly,ink);ly+=r}
    if(n<l.length){fonte(500,34);txt('e mais '+(l.length-n),x+34,ly,mut)}return h};
  if(D.recs.length)y+=quadro(D.recs.length>1?'Recordes de hoje':'Recorde de hoje',D.recs,ouro,1,fim-y)+28;
  if(fim-y>150)y+=quadro('Exercícios',D.ex,mut,0,fim-y)+28;return fim+28-y};
  const sobra=pinta(0);if(sobra>40)pinta(Math.min(56,Math.floor(sobra/4)));return cv}
let fazendo=0;
async function compartilha(id){const s=items[id];if(!s||fazendo)return;fazendo=1;let blob,cv;try{cv=await cartao(s);blob=await new Promise(k=>cv.toBlob(k,'image/png'))}catch{}fazendo=0;
  if(!blob)return toast('Não consegui fazer a imagem agora. Tente de novo.');
  const arq='treino-'+iso(s.ini)+'.png',f=new File([blob],arq,{type:'image/png'}),url=URL.createObjectURL(blob);let pode=false;try{pode=!!navigator.canShare?.({files:[f]})&&!!navigator.share}catch{}
  const baixa=()=>{const a=document.createElement('a');a.href=url;a.download=arq;a.click();toast('Imagem salva em Downloads')};
  $('dlg').innerHTML=`<div class="stack dlx"><h2>Compartilhar treino</h2><img class="ctm" src="${url}" width="1080" height="1350" alt="Cartão do treino ${esc(s.nome)}, com data, nível, séries${jogo().S[s.id]?.recs.length?' e recorde':''}"><p class="mut">Seu nome, sua foto e seu e-mail não aparecem.</p>
  ${pode?'<button class="big pri" data-o="env">Compartilhar</button>':''}<button class="big ${pode?'':'pri'}" data-o="baixa">Baixar imagem</button><button class="txt" data-o="x">Fechar</button></div>`;
  abreDlg(async o=>{if(o=='baixa')baixa();else if(o=='env')try{await navigator.share({files:[f],title:s.nome})}catch(e){if(e?.name!='AbortError')baixa()}setTimeout(()=>URL.revokeObjectURL(url),6e4)})}
/* ---------- ações das telas novas ---------- */
Object.assign(A,{
pdia(v){const a=new Set(ui.pd||[]);v=+v;a.has(v)?a.delete(v):a.add(v);ui.pd=[...a].sort(segPri);render()},
modelo(){const n=(ui.pd||[]).length;if(!n)return toast('Escolha pelo menos um dia.');if(n>6)return toast('Deixe pelo menos um dia de descanso.');
  const l=modeloDe(ui.pd).map((t,i)=>({id:uid('t'),k:'t',ord:Date.now()+i,...t}));l.forEach(put);render(1);
  toast(plur(l.length,'treino criado','treinos criados'),()=>{for(const t of l)put({...items[t.id],x:1});render(1)})},
juntaF(_,j){const [a,b]=ui.draft.ex.slice(j,j+2);if(!b)return;if(!limpaN(a.n)||!limpaN(b.n)){(limpaN(a.n)?$('en'+(j+1)):$('en'+j))?.focus();return toast('Escreva o nome dos dois antes de juntar.')}
  const dif=String(a.r)!=String(b.r)||+a.s!=+b.s,x={...a,n:limpaN(a.n)+' + '+limpaN(b.n),d:Math.max(+a.d,+b.d),o:[a.o,b.o].filter(Boolean).join('. ').slice(0,140),mx:1};
  poeTec(x,(tecnica(a)||tecnica(b))?.t||'');mudaD(l=>l.splice(j,2,x),dif?'Juntados. As séries e repetições são as de '+limpaN(a.n)+'.':'Juntados em um conjugado')},
separaF(_,j){const e=ui.draft.ex[j],p=par(e.n);if(!p)return;const b={...e,n:p[1],o:''};delete b.tec;mudaD(l=>l.splice(j,1,{...e,n:p[0]},b),'Separados em dois exercícios')},
cola(){const d=ui.draft,vai=()=>{ui.draft=null;ui.cola??={txt:'',fs:null,ruins:[]};ui.v='cola';render(1);if(!ui.cola.fs)$('colat')?.focus()};
  if(ui.v=='edit'&&d&&!limpo())return pergunta('Colar uma ficha?','O treino que você está escrevendo ainda não foi salvo.',[['Continuar editando'],['Descartar e colar a ficha',vai]]);vai()},
colaVe(){const c=ui.cola;if(!c.txt.trim())return toast('Cole o texto da ficha primeiro.');Object.assign(c,leFicha(c.txt));for(const f of c.fs)for(const e of f.ex)e.ab=!!e.av;render(1)},
colaTxt(){ui.cola.fs=null;ui.cola.ruins=[];render(1)},
colaDia(v,j){const f=ui.cola.fs[j],a=new Set(f.dias);v=+v;a.has(v)?a.delete(v):a.add(v);f.dias=[...a].sort(segPri);render()},
colaUsa(v){const c=ui.cola,r=c.ruins.splice(+v,1)[0];if(!c.fs.length)c.fs.push({nome:'',dias:[],ex:[]});const f=c.fs[r.f]||c.fs.at(-1),k=f.ex.findIndex(e=>e.ln>r.ln);
  f.ex.splice(k<0?f.ex.length:k,0,{n:r.t.slice(0,120),s:3,r:'10',d:60,o:'',w:0,av:'Confira o nome, as séries e as repetições.',ln:r.ln,tx:r.t,ab:true});render()},
colaIgn(v){const c=ui.cola,r=c.ruins.splice(+v,1)[0];render();toast('Linha '+r.ln+' ignorada',()=>{if(ui.cola==c){c.ruins.splice(+v,0,r);render()}})},
colaTira(_,j,b){const c=ui.cola,i=+b.dataset.f,f=c.fs[i],e=f.ex.splice(j,1)[0];if(!f.ex.length)c.fs.splice(i,1);render();
  toast((e.n||'Exercício')+' saiu da ficha',()=>{if(ui.cola!=c)return;f.ex.splice(j,0,e);if(!c.fs.includes(f))c.fs.splice(i,0,f);render()})},
colaOk(){const c=ui.cola,vz=c.fs.findIndex(f=>f.ex.some(e=>!limpaN(e.n)));if(vz>=0){const j=c.fs[vz].ex.findIndex(e=>!limpaN(e.n));c.fs[vz].ex[j].ab=true;render();$('cn'+vz+'_'+j).focus();return toast('Falta o nome de um exercício.')}
  const n=c.ruins.length;n?pergunta('Salvar sem '+(n==1?'essa linha':'essas linhas')+'?',plur(n,'linha que não entendi fica','linhas que não entendi ficam')+' de fora.',[['Voltar e conferir',()=>$('ruins')?.scrollIntoView()],['Salvar assim',salvaCola]]):salvaCola()},
colaSai(){const f=()=>{ui.cola=null;ui.v='';render(1)};ui.cola?.txt.trim()?pergunta('Sair sem salvar?','A ficha colada ainda não foi salva.',[['Continuar aqui'],['Sair sem salvar',f]]):f()},
calcA(){calculadora()},calcE(){const e=E(),q=e.sets.find(x=>!x.ok)||e.sets.at(-1);calculadora(q.kg??undefined,barraDe(e.n))},
/* o cardio volta do ponto em que parou, como numa pausa */
clC(){const l=ui.cd?.cl;if(!(l?.acc>=0))return;ui.cl={...l,tipo:ui.cd.tipo,run:true,t0:Date.now()};ui.cd=null;render(1)},
compartilhar(v){compartilha(v)}});
Object.assign(ZOA,{juntaF:()=>'conjugado',colaOk:()=>()=>ui.v!='cola'&&'salvar',clC:()=>'cardioVolta'});
