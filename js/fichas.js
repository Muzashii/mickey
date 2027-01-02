/* ---------- ficha colada em texto: leitura ----------
   leFicha(texto) devolve {fs: fichas, ruins: linhas não entendidas} e nunca grava nada.
   Cada exercício guarda a linha de origem (ln, tx) e avisos (av) para a pessoa conferir. */
const semAc=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const LF=(()=>{const N='\\d{1,3}(?:\\s*(?:-|a|ate|/|,)\\s*\\d{1,3})*',F='(?:ate\\s+(?:a\\s+)?)?falha|max(?:imo)?(?![a-z])|amrap';
  const un='(?:segundos?|segs?|s|"|\'\'|(?:minutos?|min|\')(?:\\d\\d)?)(?![a-z\\d])',rp='(?:\\s*(?:repeticoes|repeticao|reps?)(?![a-z])\\.?)?';
  const R='('+N+'|'+F+')(?!\\d)(\\s*'+un+')?'+rp,I='(?<![\\d.,])',K='\\d{1,4}(?:[.,]\\d{1,2})?';
  const D='(?:\\d{1,3}\\s*(?:-|a|ate|/)\\s*)?(?:\\d{1,2}:\\d\\d|\\d{1,2}(?:[.,]\\d)?\\s*(?:minutos?|min\\.?|m(?![a-z])|\'(?!\'))(?:\\s*(?:e\\s*)?\\d\\d(?!\\d|\\s*x)\\s*(?:'+un+')?)?|\\d{1,3}\\s*(?:segundos?|segs?|s|"|\'\')(?![a-z])\\.?)';
  const r=(x,g='')=>new RegExp(x,g);
  return{kg:r(I+'(?:(?<!x\\s*)'+K+'(?:\\s*(?:-|a|/)\\s*'+K+')+|'+K+')\\s*(?:kgs?|quilos?)(?![a-z])'),
    x:r(I+'(\\d{1,2})\\s*(?:series?|sets?)?\\s*(?:de\\s*)?x\\s*(?:de\\s*)?'+R),
    de:r(I+'(\\d{1,2})\\s*(?:series?|sets?)\\s*(?:de|com|por|[-:/,.])?\\s*(?:de\\s*)?'+R),
    ser:r('(?:series?|sets?)\\s*[:=-]?\\s*(\\d{1,2})(?!\\d)'),rep:r('(?:repeticoes|repeticao|reps?)\\s*[:=.-]?\\s*'+R),
    rep2:r(I+'('+N+'|'+F+')()\\s*(?:repeticoes|repeticao|reps?)(?![a-z])'),so:r(I+'(\\d{1,2})\\s*(?:(?:series?|sets?)(?![a-z])|x(?![a-z\\d]))'),
    sol:r('^(.*[a-z].*?)[\\s|;:]+([1-9]|1[0-2])[\\s|;]+('+N+')(?:[\\s|;]+(\\d{2,3}))?[\\s|;\\u0001]*$'),
    dk:r('(?:com\\s+|c/\\s*)?('+D+')\\s*de\\s+(?:descanso|intervalo|pausa)|(?:(?:tempo\\s+de\\s+)?descanso|descansar|desc\\.?|intervalo|int\\.|pausa|rest(?![\\s-]*pause)(?![a-z]))\\s*(?:de|:|=|-)?\\s*('+D+'|\\d{1,3}(?![\\dx]))'),
    d:r(I+'('+D+')'),
    dia:r('(?<![a-z0-9])(?:(dom|seg|ter|qua|qui|sex|sab)(?:ingos?|undas?|cas?|rtas?|ntas?|tas?|ados?)?(?:[\\s-]*feiras?)?|([2-6])[aª](?:[\\s-]*feiras?)?)(?![a-z0-9])','g')}})();
const MUSN=new Set(('peito peitoral costas dorsal dorsais ombro ombros deltoide deltoides biceps triceps braco bracos antebraco antebracos perna pernas quadriceps'+
  ' posterior posteriores coxa coxas gluteo gluteos panturrilha panturrilhas abdomen abdominais abs core trapezio lombar inferior inferiores superior superiores membros'+
  ' push pull leg legs upper lower full body corpo todo completo inteiro empurrar puxar e de do da com foco').split(' '));
const soMus=t=>{const p=semAc(t).split(/[^a-z]+/).filter(Boolean);return p.length>0&&p.every(x=>MUSN.has(x))&&p.some(x=>x.length>3)};
/* "1min30", "1:30", "90s", "60 a 90s" (vale o maior) em segundos; sem unidade, até 10 são minutos */
function durSeg(t){t=semAc(t).split(/(?<=\d)\s*(?:-|ate|a|\/)\s*(?=\d)/).at(-1);let m=t.match(/(\d+):(\d\d)/);if(m)return m[1]*60+ +m[2];
  const v=parseFloat((t.match(/\d+(?:[.,]\d+)?/)||['0'])[0].replace(',','.'));if(/\d\s*(m|'(?!'))/.test(t)){m=t.match(/(?:m[a-z]*\.?|')\s*(?:e\s*)?(\d\d)/);return Math.round(v*60)+(m?+m[1]:0)}
  return /\d\s*(s|"|'')/.test(t)||v>10?v:v*60}
/* repetições no formato do app: "8-12" vale para todas, "12/10/8" é uma meta por série */
function repsLe(s,t,u,n,av){if(/[a-z]{3}/.test(t.replace(/ate(?=\s*\d)/g,'')))return{s,r:'até a falha'};
  let l=t.match(/\d+/g).map(Number),d=0;const tp=TEMPO.test(semAc(n));u=(u||'').trim();
  if(/\d/.test(u)&&(l.length<2||tp))return{s,r:durSeg(l.at(-1)+u)+'s'};
  if(u&&l.length>1&&!tp){d=durSeg(l.pop()+u);u=''}
  if(!u&&l.some(x=>x>200||x<1))return null;if(u)return{s,d,r:l.join('-')+(/^(m|'(?!'))/.test(u)?' min':'s')};
  if(l.length<2)return{s,d,r:String(l[0])};
  if(l.length==2&&!(l.length==s&&/[/,]/.test(t))){if(/,/.test(t))av.push('Confira as repetições.');return{s,d,r:Math.min(...l)+'-'+Math.max(...l)}}
  if(l.length>s){av.push('A linha tem mais metas do que séries. Confira.');s=l.length}return{s,d,r:l.join('/')}}
const MARCA='\u0001',pontas=t=>t.replace(/^[\s\-:;,.|/*_@=x\u0001]+(?![\p{L}\d])|^[\s\-:;,.|/*_@=\u0001]+/u,'').replace(/[\s\-:;,.|/*_@=\u0001]+$/,'');
function nomeLe(t){t=pontas(t.replace(/\s+/g,' ')).replace(/^\(([^()]*)\)$/,'$1');if(!t.includes('('))t=t.replace(/\)+$/,'');if(!t.includes(')'))t=t.replace(/\($|\((?=[^(]*$)/,'');
  t=pontas(t.replace(/\s(?:com|de|c\/|por|para|fazer)$/i,''));if(t.length>3&&t==t.toUpperCase())t=t.toLowerCase().replace(/^(treino|ficha) [a-h](?![a-z])/,x=>x.slice(0,-1)+x.at(-1).toUpperCase());
  t=t.replace(/^(?:de|do|da|com)\s+/i,'');return (t[0]||'').toUpperCase()+t.slice(1,120)}
/* uma linha de exercício. Devolve null se não achar nome nem séries; n vazio quando só há números */
function exLe(l){let t=l,m;const av=[],p=re=>{const m=semAc(t).match(re);if(m)t=t.slice(0,m.index)+MARCA+t.slice(m.index+m[0].length);return m};
  const kg=p(LF.kg)?.[0],ja=[];while(ja.length<6&&(m=p(LF.x)||p(LF.de)))ja.push([+m[1],m[2],m[3]]);
  let s=0,r='',d=0;const nome0=nomeLe(t.split(MARCA).find(x=>/\p{L}{2}/u.test(x))||'');
  if(ja.length){let [a,b,u]=ja[0];if(a>12&&+b<=12){[a,b]=[+b,String(a)];av.push('Li como '+a+' séries de '+b+'.')}
    const q=repsLe(a,b,u,nome0,av);if(!q)return null;({s,r}=q);d=q.d||0;
    if(ja.length>1){const o=ja.map(x=>repsLe(x[0],x[1],x[2],nome0,av));if(o.some(x=>!x||x.r.includes('/')))av.push('Confira as séries: a linha tem mais de um esquema.');
      else{s=o.reduce((a,x)=>a+x.s,0);if(o.some(x=>x.r!=r))r=o.flatMap(x=>Array(x.s).fill(x.r)).join('/');d=o.at(-1).d||d}}}
  else if(m=p(LF.ser)){s=+m[1];m=p(LF.rep)||p(LF.rep2);if(m)r=repsLe(s,m[1],m[2],nome0,av)?.r||''}
  const dk=p(LF.dk);let dn=dk?null:p(LF.d);if(dk)d=durSeg(dk[1]||dk[2]);
  if(!s){if(m=p(LF.so)){s=+m[1];m=p(LF.rep)||p(LF.rep2);r=m&&repsLe(s,m[1],m[2],nome0,av)?.r||''}else if(m=p(LF.rep2))r=repsLe(3,m[1],m[2],nome0,av)?.r||'';
    else if(m=semAc(t).match(LF.sol)){const q=repsLe(+m[2],m[3],'',m[1],av);if(q){s=q.s;r=q.r;if(m[4])d=+m[4];t=t.slice(0,m[1].length)+MARCA}}}
  const temN=t.split(MARCA).some(x=>/\p{L}{2}/u.test(x));
  if(dn){if(s||r||!temN)d=durSeg(dn[1]);else{const g=durSeg(dn[1]);s=1;r=g%60?g+'s':g/60+' min'}}
  const pt=t.split(MARCA),i=pt.findIndex(x=>/\p{L}{2}/u.test(x)&&!/^\W*(entre|cada|por) /i.test(x)),w=ja.length>1&&/aquec/.test(semAc(t))?ja[0][0]:0;
  let n=i<0||i>0&&!ja.length&&!s?'':nomeLe(pt[i]);if(w)n=nomeLe(n.replace(/\(?aquec\p{L}*\)?/iu,''));
  const sobra=pt.filter((_,k)=>k!=i).map(x=>pontas(x).replace(/^\(([^()]*)\)$/,'$1').replace(/^entre (as |cada )?(s[eé]ries?|exerc[ií]cios?)$/i,'')).filter(x=>/[\p{L}\d]{2}/u.test(x));
  if(kg)sobra.push('Carga: '+kg.trim().replace(/\s*(kgs?|quilos?)$/,' kg'));
  if(s>12){av.push('São '+s+' séries na linha. O app aceita até 12.');s=12}
  return{n,s,r,d:Math.min(900,d),o:sobra.join('. ').slice(0,140),w,av}}
/* título de treino: "Treino A - Peito", "Segunda: costas", "Seg/Qui", "Peito e tríceps" */
function tituloLe(l){const s=semAc(l),dias=[];let t=l,ult=null,m;LF.dia.lastIndex=0;const ach=[...s.matchAll(LF.dia)];
  for(const x of ach){const d=x[2]?x[2]-1:['dom','seg','ter','qua','qui','sex','sab'].indexOf(x[1]);
    if(ult&&/^\s*(a|ate)\s*$/.test(s.slice(ult.f,x.index)))for(let k=ult.d+1;k<d;k++)dias.push(k);dias.push(d);ult={d,f:x.index+x[0].length}}
  for(const x of [...ach].reverse())t=t.slice(0,x.index)+MARCA+t.slice(x.index+x[0].length);
  t=t.replace(/\u0001(?:\s*(?:,|\/|-|\+|&|e|a|até)\s*\u0001)*/g,MARCA).replace(/\(\s*\u0001\s*\)/g,MARCA).replace(/\s*[-:|/]?\s*\u0001\s*[-:|/]?\s*/g,MARCA);
  const ini=t.startsWith(MARCA),n=nomeLe(t.replace(/\u0001/g,' ').trim()),k=semAc(n),o={dias:[...new Set(dias)].sort((a,b)=>(a||7)-(b||7)),n};
  if(dias.length&&/^(off|folga|descanso|descansar|livre|rest|nada|repouso)( total| ativo)?$/.test(k))return{...o,folga:1};
  if(/^(treino|ficha|rotina|divisao|dia|workout)\s*[-:]?\s*([a-h]|\d{1,2})(?![a-z\d])/.test(k)||/^(serie|parte)\s+[a-h](?![a-z])/.test(k)||/^(treino|ficha|dia)\s+(de\s+)?[a-z]/.test(k)&&k.length<50)return{...o,exp:1};
  if(m=n.match(/^([A-H])(?:\s*[-:).]\s*(.*))?$/)){if(!m[2]||soMus(m[2]))return{...o,n:'Treino '+m[1]+(m[2]?' - '+m[2]:''),exp:1}}
  if(dias.length&&(!n||soMus(n)||ini&&n.length<50))return{...o,exp:1};
  return soMus(n)?{...o,sub:1}:null}
const TEC2=/drop|rest.?pause|falha|isometr|parcia|aquec|cluster/;
function leFicha(txt){const fs=[],ruins=[];let cur=null,exp=0,dPad=0,vaga=null;
  const ficha=(n='',dias=[])=>{cur={nome:n.slice(0,60),dias,ex:[],d:dPad};fs.push(cur);return cur};
  const ruim=(ln,t)=>{const r={ln,t:t.slice(0,200),f:Math.max(0,fs.indexOf(cur)),p:cur?.ex.length||0};ruins.push(r);vaga={r,ln}};
  const poe=(e,ln,tx)=>{cur??=ficha();if(!e.s){e.s=3;e.av.push('Sem número de séries. Usei 3.')}if(!e.r){e.r='10';e.av.push('Sem repetições. Usei 10.')}
    cur.ex.push({n:e.n,s:e.s,r:e.r,d:e.d||cur.d||dPad||60,o:e.o,w:Math.min(e.w,e.s-1),av:e.av.join(' '),ln,tx:tx.slice(0,200),pd:!e.d});return cur.ex.at(-1)};
  const titulo=(h,ln)=>{if(h.folga){cur=null;return}
    if(h.sub&&exp&&cur){if(!cur.ex.length&&!soMus(cur.nome.replace(/^.*[-:]/,'')))cur.nome=(cur.nome?cur.nome+' - ':'')+h.n;return}
    if(h.exp)exp=1;
    /* "Segunda" numa linha e "Treino A" na outra são o mesmo treino */
    if(cur&&!cur.ex.length&&(!h.n&&!cur.dias.length||h.n&&!cur.nome&&!h.dias.length)){cur.nome||=h.n;if(h.dias.length)cur.dias=h.dias;return}
    ficha(h.n,h.dias);cur.ln=ln;cur.tx=h.tx};
  const junto=(l,ln)=>{const bi=/^\s*(?:(?:bi|tri|super)[\s-]*(?:sets?|s[eé]ries?)|conjugad[oa]s?)\s*[:-]?\s*/i,b=bi.test(l);if(b)l=l.replace(bi,'');
    let q=l.split(/\s*\+\s*(?=\p{L}|\d+\s+\p{L})/u);if(b&&q.length<2)q=l.split(/\s+(?:e|com|c\/)\s+|\s*\/\s*(?=\p{L})/iu);
    if(q.length<2||q.some(x=>!/\p{L}{3}/u.test(x)||TEC2.test(semAc(x))&&!musAuto(x)))return exLe(l);
    const e=q.map(exLe);if(e.some(x=>!x?.n))return exLe(l);const a=e.find(x=>x.s)||e[0],av=a.av;
    if(e.some(x=>x.s&&(x.r!=a.r||x.s!=a.s)))av.push('Os exercícios juntos têm séries ou repetições diferentes. Ficou '+a.s+' × '+a.r+'.');
    if(e.length>2)av.push('São mais de dois exercícios juntos: só uma carga será anotada.');
    return{...a,n:e.map(x=>x.n).join(' + ').slice(0,120),d:Math.max(...e.map(x=>x.d)),o:e.map(x=>x.o).filter(Boolean).join('. ').slice(0,140),av}};
  String(txt).slice(0,2e4).normalize('NFC').split(/\r?\n/).forEach((cru,i)=>{const ln=i+1;
    let l=cru.replace(/\d\uFE0F?\u20E3/g,'').replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u0001]/gu,' ').replace(/[–—−]/g,'-').replace(/[“”″]/g,'"').replace(/[’′]/g,"'")
      .replace(/(\d)\s*[×✕✖*]\s*(?=\d)/g,'$1x').replace(/[*_~`]+/g,' ').replace(/\t/g,' | ').replace(/\s+/g,' ').trim();
    l=l.replace(/^\[[ xX]?\]\s*/,'').replace(/^[^\p{L}\d([]+/u,'').slice(0,300);if(!/[\p{L}\d]/u.test(l))return;
    if(/^\W*(exerc|nome)[a-z]*\W.*(serie|repet|reps)/.test(semAc(l))&&!/\d/.test(l))return;
    if(/https?:|www\./i.test(l))return ruim(ln,l);
    const num=x=>LF.x.test(semAc(x))||LF.de.test(semAc(x)),sr=num(l);let m;
    if(!sr){const h=tituloLe(l);if(h&&!(semAc(l).match(LF.ser)&&semAc(l).match(LF.rep)||LF.so.test(semAc(l)))){h.tx=cru.trim();return titulo(h,ln)}}
    else if(m=l.match(/^([^:]{1,50}):\s*(.+)$/)){const h=num(m[1])?null:tituloLe(m[1]);if(h&&!/^[A-H]\d?$/.test(m[1])){h.tx=cru.trim();titulo(h,ln);l=m[2]}}
    l=l.replace(/^\(?\d{1,2}\s*(?:[.)\-º°]+\s+|[.)])(?=\p{L})/u,'').replace(/^[A-Ha-h]\d?\s*[.):-]\s*(?=\p{L})/u,'');
    const ant=cur?.ex.at(-1);
    if(m=l.match(/^(?:obs\p{L}*|nota|dica)\s*[.:-]+\s*(.+)/iu)){if(!ant)return ruim(ln,l);ant.o=[ant.o,m[1]].filter(Boolean).join('. ').slice(0,140);return}
    const v=l.split(/\s*[,;]\s*(?=\p{L})/u);if(v.length>1&&v.every(x=>num(x)&&exLe(x)?.n)){for(const x of v)poe(junto(x,ln),ln,x);return}
    const e=junto(l,ln);if(!e)return ruim(ln,l);
    if(!e.n){/* só números: completa o exercício da linha de cima, ou o descanso padrão */
      if(e.s||e.r){if(ant&&ant.vg==ln-1){Object.assign(ant,{s:e.s||ant.s,r:e.r||ant.r,d:e.d||ant.d,o:[ant.o,e.o].filter(Boolean).join('. '),av:e.av.join(' '),pd:!e.d,vg:0});ant.tx+=' / '+l;return}
        if(vaga&&vaga.ln==ln-1){ruins.splice(ruins.indexOf(vaga.r),1);poe({...e,n:nomeLe(vaga.r.t)},ln-1,vaga.r.t+' / '+l);return}
        return ruim(ln,l)}
      if(e.d){if(ant&&ant.pd){if(ant.ln>=ln-2){ant.d=e.d;ant.pd=false}else return ruim(ln,l)}else if(!ant){if(cur)cur.d=e.d;else dPad=e.d}else return ruim(ln,l);return}
      return ruim(ln,l)}
    if(!e.s&&!e.r){/* nome conhecido sem números entra com aviso; o resto a pessoa decide */
      if(e.d&&!ant&&/^entre/i.test(e.n)){dPad=e.d;return}
      if(!musAuto(e.n)||e.n.length>50)return ruim(ln,l);poe(e,ln,l).vg=ln;return}
    poe(e,ln,l)});
  /* agenda no começo ("Segunda: Treino A") passa os dias para o treino de mesmo nome */
  const cv=f=>(semAc(f.nome).match(/^(?:treino|ficha|rotina|dia|workout)\s*[-:]?\s*(\w+)/)||[])[1]||semAc(f.nome);
  for(const f of fs)if(!f.ex.length){const g=f.nome&&fs.find(x=>x.ex.length&&cv(x)==cv(f));if(g)g.dias=[...new Set([...g.dias,...f.dias])].sort((a,b)=>(a||7)-(b||7));
    else if(f.ln)ruins.push({ln:f.ln,t:f.tx.slice(0,200),f:0,p:0,vz:1})}
  const o=fs.filter(f=>f.ex.length);for(const r of ruins)r.f=Math.max(0,o.indexOf(fs[r.f]));
  return{ruins:ruins.sort((a,b)=>a.ln-b.ln),fs:o.map(f=>({nome:f.nome||(f.dias.length?'Treino de '+DIAL[f.dias[0]]:''),dias:f.dias,ex:f.ex.map(({pd,vg,...e})=>e)}))}}
/* ---------- modelo pronto: fichas para 1 a 6 dias por semana ----------
   Com 3 dias ou mais, peito, costas, ombros, braços e pernas recebem 10 séries ou mais por semana. Critério do relatório de 31/12/2026. */
const EXM={sr:'Supino reto|8-12|90',si:'Supino inclinado|8-12|90',sh:'Supino com halteres|8-12|90',cx:'Crucifixo|12|60',ds:'Desenvolvimento|8-12|90',el:'Elevação lateral|12|60',
  tc:'Tríceps corda|12|60',tt:'Tríceps testa|12|60',tf:'Tríceps francês|12|60',pf:'Puxada frontal|8-12|90',rc:'Remada curvada|8-12|90',rb:'Remada baixa|8-12|90',ru:'Remada unilateral|10|60',
  rd:'Rosca direta|8-12|60',rm:'Rosca martelo|12|60',ra:'Rosca alternada|12|60',ag:'Agachamento livre|8-10|120',lp:'Leg press|10-12|90',st:'Stiff|8-12|90',ce:'Cadeira extensora|12|60',mf:'Mesa flexora|12|60',
  ep:'Elevação pélvica|10-12|90',pp:'Panturrilha em pé|15|45',ps:'Panturrilha sentado|15|45',ab:'Abdominal|15|45',pr:'Prancha|30s|45'};
const PLANOS=[['Corpo todo, com o essencial',['Corpo todo','ag4 sr4 rc4 ds3 rd2 tc2 ab2']],
  ['Corpo todo, com exercícios diferentes em cada dia',['Corpo todo A','ag4 sr4 rc4 ds3 rd3 ab2'],['Corpo todo B','lp3 st3 si4 pf4 el3 tc3']],
  ['Corpo todo, com exercícios diferentes em cada dia',['Corpo todo A','ag4 sr4 rc4 el3 tc3'],['Corpo todo B','st4 pf4 si3 ds4 rd3 ab2'],['Corpo todo C','lp4 cx3 rb3 el3 rm2 tt2 pr2']],
  ['Dois dias de braços e tronco, dois de pernas',['Superior A','sr4 rc4 ds3 el3 rd3 tc3'],['Inferior A','ag4 st3 ce3 pp4 ab3'],['Superior B','si3 cx3 pf4 rb3 el4 rm2 tt2'],['Inferior B','lp4 mf3 ep3 ps3 pr3']],
  ['Um grupo por dia no começo, corpo todo de novo no fim da semana',['Peito, ombro e tríceps','sr4 si3 ds3 el3 tc3'],['Costas e bíceps','pf4 rc3 rb3 rd3 rm2'],['Pernas','ag4 st3 ce3 pp4 ab3'],['Superior','sh4 ru4 el4 tf2 ra2'],['Inferior','lp4 mf3 ep3 ps3 pr3']],
  ['Três treinos, cada um duas vezes por semana',['Peito, ombro e tríceps','sr3 si3 ds3 el3 tc3'],['Costas e bíceps','pf3 rc3 ru2 rd3 ab3'],['Pernas','ag4 st3 ce2 mf2 pp3']]];
const segPri=(a,b)=>(a||7)-(b||7);
function modeloDe(dias){const ds=[...new Set(dias)].sort(segPri),p=PLANOS[Math.min(6,ds.length)-1];if(!p)return [];const l=p.slice(1);
  return l.map(([nome,x],i)=>({nome,cor:CORES[i],dias:ds.filter((_,k)=>k%l.length==i),ex:x.split(' ').map(y=>{const [n,r,d]=EXM[y.slice(0,2)].split('|');return{n,s:+y.slice(2),r,d:+d}})}))}
/* séries por músculo numa semana do modelo */
const volModelo=l=>{const o={};for(const t of l)for(const e of t.ex)for(const g of grupos(e.n))o[g]=(o[g]||0)+e.s*t.dias.length;return o};
const diasBt=(l,a,x='')=>`<div class="dias" role="group" aria-label="Dias da semana">${[1,2,3,4,5,6,0].map(n=>`<button data-a="${a}" data-v="${n}" ${x} aria-label="${DIAL[n]}" aria-pressed="${l.includes(n)}">${DIAS[n]}</button>`).join('')}</div>`;
function primeiroUso(){const ds=ui.pd||[],n=ds.length,l=n<7?modeloDe(ds):[],v=volModelo(l),q=['Peito','Costas','Ombros','Braços'].map(g=>v[g]||0),a=Math.min(...q),b=Math.max(...q);
  const seguidos=n>1&&n<4&&ds.some(d=>ds.includes((d+1)%7));
  const pv=!n?'<p class="mut">Toque nos dias e veja os treinos que o app sugere. Depois dá para mudar tudo.</p>':n>6?'<p class="mut">Deixe pelo menos um dia de descanso. O modelo vai até 6 dias.</p>'
    :`<div class="card" id="prev"><b>${n} ${n==1?'dia':'dias'} por semana</b><p class="mut">${PLANOS[n-1][0]}.</p><ul class="exs">${l.map(t=>`<li><span>${t.nome}<br><span class="mut">${frase(t).slice(0,-2)}</span></span><b>${nSeries(t)} séries</b></li>`).join('')}</ul>
    <p class="mut">Peito, costas, ombros e braços recebem ${a==b?a:'de '+a+' a '+b} séries por semana cada.${b<10||a<10?' Para ganhar massa, o melhor é chegar a 10, com 3 dias ou mais.':''}${seguidos?' Se der, deixe um dia livre entre um treino e outro.':''}</p></div>`;
  return `<h1>Em que dias você treina?</h1><p>O app monta os treinos e coloca cada um no dia certo.</p><div style="margin:14px 0">${diasBt(ds,'pdia')}</div>${pv}
  <button class="big pri" data-a="modelo">${l.length?'Criar '+(l.length==1?'1 treino':l.length+' treinos'):'Criar meus treinos'}</button><p class="mut" style="margin:18px 0 8px">Já tem um treino pronto?</p>
  <button class="big" style="margin:0" data-a="cola">Colar ficha em texto</button><button class="big" data-a="novo">Criar do zero</button>`}
