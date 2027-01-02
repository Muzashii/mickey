/* ---------- peso do corpo ---------- um registro por dia: {k:'p', id:'pe-AAAA-MM-DD', kg, ini}. Não entra em XP, grupo nem ranking */
const pesos=()=>all('p').filter(p=>p.kg).sort((a,b)=>a.ini-b.ini);
function pesoG(l){const W=320,H=96,v=l.map(p=>p.kg),lo=Math.min(...v),hi=Math.max(...v),d0=l[0].ini,R=l.at(-1).ini-d0,X=p=>8+(p.ini-d0)/R*(W-16),Y=k=>hi==lo?48:80-(k-lo)/(hi-lo)*58,u=l.at(-1);
  return `<svg class="pesg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Peso de ${br(v[0])} kg em ${dt(d0)} a ${br(u.kg)} kg em ${dt(u.ini)}"><path d="M${l.map(p=>X(p).toFixed(1)+' '+Y(p.kg).toFixed(1)).join('L')}" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(u)}" cy="${Y(u.kg)}" r="6" fill="var(--ink)"/></svg><p class="mut pesd"><span>${dt(d0)}</span><span>${dt(u.ini)}</span></p>`}
function pesoHTML(){const l=pesos(),u=l.at(-1),bt=`<button class="big" data-a="pesoN">Anotar peso</button>`;
  if(!u)return `<section class="card stack"><div><h2>Peso do corpo</h2><p class="mut" style="margin-top:4px">Opcional. Só você vê: não aparece no grupo nem no ranking.</p></div>${bt}</section>`;
  /* compara com o registro mais perto de 30 dias antes */
  const a=l.slice(0,-1).sort((x,y)=>Math.abs(u.ini-x.ini-30*864e5)-Math.abs(u.ini-y.ini-30*864e5))[0],d=a?Math.round((u.kg-a.kg)*10)/10:0,g=l.slice(-60);
  return `<section class="card stack"><div class="cab"><h2>Peso do corpo</h2><span>só você vê</span></div><div class="pesv"><b>${br(u.kg)} kg</b><span class="mut">${a?(d?(d>0?'+':'−')+br(Math.abs(d))+' kg ':'igual ')+evTempo(u.ini-a.ini):dias(u.ini)}</span></div>${g.length>1?`<div>${pesoG(g)}</div>`:''}${bt}
  <details><summary class="txt">Ver anotações</summary>${l.slice(-30).reverse().map(p=>`<div class="hrow pesl"><span>${dts(p.ini)}</span><span>${br(p.kg)} kg <button class="ic" data-a="pesoX" data-v="${p.id}" aria-label="Apagar o peso de ${dt(p.ini)}">${ico('tira')}</button></span></div>`).join('')}</details></section>`}
Object.assign(A,{
pesoN(){const hj=iso(Date.now());$('dlg').innerHTML=`<div class="stack"><h2>Anotar peso</h2><div class="two"><label>Peso (kg)<input id="pekg" inputmode="decimal" maxlength="6" autocomplete="off" placeholder="${br(pesos().at(-1)?.kg)||'Ex.: 72,5'}"></label><label>Dia<input id="pedt" type="date" max="${hj}" value="${hj}"></label></div><p class="mut">Pese sempre no mesmo horário para comparar melhor.</p><button class="big pri" data-o="ok">Salvar</button><button data-o="x">Cancelar</button></div>`;
  const c=$('pekg'),d=$('pedt');abreDlg(o=>{if(o!='ok')return;const kg=num(c.value),t=d.value;if(!(kg>=20&&kg<=400))return toast('Confira o peso. Ele precisa ficar entre 20 e 400 kg.');if(!/^\d{4}-\d\d-\d\d$/.test(t)||t>hj)return toast('Confira o dia.');
    const id='pe-'+t,a=items[id]&&clone(items[id]);put({id,k:'p',kg:Math.round(kg*10)/10,ini:new Date(t+'T12:00').getTime()});render();toast('Peso anotado',()=>{put(a&&!a.x?{...a}:{...items[id],x:1});render()})});
  c.onkeydown=e=>{if(e.key=='Enter')$('dlg').querySelector('[data-o=ok]').click()};c.focus()},
pesoX(v){const p=items[v];if(!p)return;put({...p,x:1});render();toast('Peso apagado',()=>{const q={...items[v]};delete q.x;put(q);render()})}});
/* ---------- treino que ficou sem anotar ---------- só em dias vazios da última semana; entra como feito, com as últimas cargas, e a tela de correção abre em seguida */
const podeEsq=t=>{const h=dia0(Date.now()),m=new Date(h);m.setDate(m.getDate()-7);return t<h&&t>=+m&&treinos().length>0};
const esqHTML=()=>{if(!CA.d||!podeEsq(CA.d))return '';const w=new Date(CA.d).getDay(),l=treinos(),tem=t=>t.dias?.includes(w)?0:1;
  return `<div class="card stack" id="diaL" style="margin-top:12px"><div><h2>${maiu(dtl(CA.d))}</h2><p class="mut" style="margin-top:4px">Treinou e esqueceu de anotar? Escolha o treino e depois acerte as cargas.</p></div>${[...l].sort((a,b)=>tem(a)-tem(b)).map(t=>`<button class="item" data-a="esqT" data-v="${t.id}">${disco(t.cor)}<span class="g"><b>${esc(t.nome)}</b><span class="mut">${resumo(t)}</span></span>${ico('ir')}</button>`).join('')}<button class="txt" data-a="esqC">Foi um cardio</button></div>`};
Object.assign(A,{
esqT(v){const t=items[v],d=CA.d;if(!t?.ex.length||!podeEsq(d))return;const ini=new Date(d).setHours(12),a=jogo();let k=0;
  const s={id:uid('s'),k:'s',tid:t.id,nome:t.nome,cor:t.cor,ini,fim:0,i:0,pl:planoHoje(),ex:t.ex.map(e=>({n:e.n,r:e.r,d:+e.d,o:e.o||'',w:e.w||0,...(e.tec!=null&&{tec:e.tec}),sets:montaSets(e.n,e.r,e.s,e.w||0).map(q=>({...q,ok:true,t:ini+ ++k*18e4}))}))};
  s.fim=ini+Math.max(10,k*3)*6e4;put(s);ui.cs=s.id;ui.hv='cor';render(1);toast('Treino registrado, +'+mil(Math.max(0,jogo().xp-a.xp))+' XP. Confira as cargas e as séries.',()=>{put({...items[s.id],x:1});ui.hv='';render(1)})},
esqC(){const d=CA.d;ui.tab='cardio';ui.cd={tipo:ui.ct||'Corrida',min:'',seg:'',km:'',data:iso(d),esf:''};render(1)}});
/* texto de ficha mandado pelo Compartilhar do Android */
function fichaChega(txt){if(!/\n/.test(txt.trim()))return false;const f=leFicha(txt.slice(0,2e4));if(!f.fs.some(x=>x.ex.length))return false;
  const abre=()=>{ui.draft=null;ui.cola={txt:txt.slice(0,2e4),fs:null,ruins:[]};ui.tab='treino';ui.v='cola';A.colaVe()};
  if(ui.v=='edit'&&ui.draft&&!limpo())pergunta('Abrir a ficha recebida?','O treino que você está escrevendo ainda não foi salvo.',[['Continuar editando'],['Descartar e abrir a ficha',abre]]);else abre();return true}
