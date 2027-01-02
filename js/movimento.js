/* ---------- movimento, equipamento e parte da perna de cada exercício ----------
   Só organizam listas e textos: XP, desafios e atributos continuam usando os 6 grupos de jogo.js */
const MOVS=[['perna atrás',/femoral|flexora|leg curl|flex(ao|or) (de |das? |dos? )?(pernas?|joelhos?)|nordica/],['panturrilha',/panturr|calcanhar|\bcalf|gemeos|solear|plantar/],['quadril',/stiff|terra\b|romeno|deadlift|\brdl\b|bom dia|good morning/],
  ['glúteo',/glute|pelvic|hip ?thrust|coice|kick ?back|ponte/],['abrir a perna',/abdu/],['fechar a perna',/adut|aduc/],['estender a perna',/extensora/],['passada',/afundo|passada|avanco|bulgar|lunge|step/],['agachar',/agach|squat|\bleg\b|hack|sissy/],
  ['ombro atrás',/(crucifixo|voador|peck|fly|cross\w*).*(invers|invert|posterior)|face ?pull/],['ombro de lado',/lateral/],['ombro à frente',/frontal(?!.*puxad)(?<!puxada frontal)/],['encolher',/encolh|shrug|remada alta/],['empurrar acima da cabeça',/desenvolv|militar|arnold|shoulder|overhead/],
  ['tríceps',/triceps|testa\b|frances|mergulho|skull/],['rosca',/rosca|biceps|martelo|scott/],['abrir o peito',/crucifixo|voador|peck|\bfly|cross/],['empurrar',/supino|flexao|push.?up|paralela|bench|chest/],
  ['pullover',/pull ?-?over/],['remada',/remada|serrote|cavalinho|\brow\b/],['puxar de cima',/puxad|pull.?down|pull.?up|chin.?up|barra fixa|gravitr?on|pulley/],['prancha',/prancha|plank/],['abdominal',/abdom|crunch|elevac\w+ (de |das? )?(pernas?|joelhos?)|infra|supra/]];
const movDe=n=>MOVS.find(m=>m[1].test(nk(n)))?.[0]||'';
const EQUIP=[['halteres',/halter|\bdumb/],['smith',/smith/],['polia',/polia|corda|cross|pulley|puxad|pull.?down|face ?pull|\bcabo/],['máquina',/maquina|cadeira (ext|flex|abd|adu)|mesa |\bleg |hack|peck|voador|gravitr?on|articulad/]];
const equip=n=>{const k=nk(n);return EQUIP.find(q=>q[1].test(k))?.[0]||(SEMPESO.test(k)?'peso do corpo':barraAuto(n)>0?'barra':'')};
/* quem troca quer treinar o mesmo: primeiro o mesmo movimento, e dentro dele o que a pessoa já fez */
function porMov(alvo,l){const m=movDe(alvo),ja=n=>hist(n).length?0:1,o=l.sort((a,b)=>ja(a)-ja(b)),igual=m?o.filter(n=>movDe(n)==m).slice(0,6):[];return[igual,o.filter(n=>!igual.includes(n)).slice(0,Math.max(4,10-igual.length))]}
const verVideo=n=>window.open('https://www.youtube.com/results?search_query='+encodeURIComponent('como fazer '+n+' execução correta'),'_blank','noopener,noreferrer');
/* ---------- pernas por parte ---------- */
const PERNA=[['Panturrilha',/panturr|calcanhar|\bcalf|gemeos|solear|plantar|tibial/],['Posterior',/femoral|flexora|leg curl|flex(ao|or) (de |das? |dos? )?(pernas?|joelhos?)|nordica|stiff|terra\b|deadlift|romeno|\brdl\b|bom dia|good morning/],
  ['Glúteo',/glute|pelvic|hip ?thrust|quadril|abdu|adut|aduc|coice|kick ?back|ponte|sumo/]];
const parteP=n=>PERNA.find(p=>p[1].test(nk(n)))?.[0]||'Quadríceps';
function pernasHTML(ini){const o={'Quadríceps':0,Posterior:0,'Glúteo':0,Panturrilha:0};
  for(const s of feitas())if(s.ini>=ini)for(const e of s.ex){const n=e.sets.filter((q,j)=>j>=(e.w||0)&&q.ok).length;if(n)for(const x of par(e.n)||[e.n])if(grupos(x).includes('Pernas'))o[parteP(x)]+=n}
  return `<p class="mut prn">${Object.entries(o).map(([k,v])=>`<span>${k} <b>${v}</b></span>`).join(', ')}</p>`}
/* mais repetições do que nunca num exercício sem carga. Só comemora: o XP não muda */
function recReps(e,q,j){const n=e.n,r=reps(q);if(!r||par(n)||j<(e.w||0)||q.kg||tempoEx(n,e.r)||!SEMPESO.test(nk(n)))return 0;
  const h=histP(n).flatMap(x=>x.sets).filter(z=>!z.kg);if(!h.length)return 0;return r>Math.max(...h.map(reps),...e.sets.filter(z=>z!=q&&z.ok).map(reps))?r:0}
/* ---------- corrida: quanto dá para aumentar sem salto ----------
   Referência: a maior corrida dos últimos 30 dias e mais 10%. Passar disso foi o que mais pesou em lesão num estudo com 5 mil corredores (BJSM, 2025) */
const maiorC=(ate,fora)=>{const l=cardios().filter(c=>c.tipo=='Corrida'&&c.km>=1&&c.id!=fora&&c.ini<=ate&&c.ini>ate-30*864e5);return l.length>1?Math.max(...l.map(c=>c.km)):0};
const pulou=id=>{const c=items[id],m=maiorC(c.ini,id);return m>0&&c.km>=3&&c.km>m*1.2};
const distHTML=()=>{const m=maiorC(Date.now());return m?`<div class="card" style="margin-top:12px"><div class="hrow"><span>Próxima corrida, sem salto</span><span>até ${br(Math.floor(m*11)/10)} km</span></div><p class="mut">10% a mais que a sua maior dos últimos 30 dias. Aumentar aos poucos ajuda a evitar lesão.</p></div>`:''};
/* ---------- muitos dias seguidos ---------- */
function folgaHTML(){if(pausado())return '';const d=new Set(feitas().slice(0,40).map(s=>dia0(s.ini))),x=new Date(dia0(Date.now()));if(!d.has(+x))x.setDate(x.getDate()-1);let n=0;while(d.has(+x)){n++;x.setDate(x.getDate()-1)}
  return n<7?'':`<section class="card"><h2>${n} dias seguidos de treino</h2><p class="mut" style="margin-top:4px">${z('O músculo cresce no descanso. Um dia de folga não tira XP nem quebra a sequência de semanas.','Nem todo mundo tem fator de cura. Tira um dia de folga: não perde XP nem a sequência de semanas.')}</p></section>`}
