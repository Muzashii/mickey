const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CORES=['#c8141e','#1553b5','#e0a800','#1c8a3f','#6b6461','#d9581a'];
const COMUNS='Supino reto,Supino inclinado,Supino com halteres,Crucifixo,Crossover,Peck deck,Flexão,Desenvolvimento,Elevação lateral,Elevação frontal,Tríceps corda,Tríceps testa,Tríceps francês,Mergulho,Puxada frontal,Barra fixa,Remada curvada,Remada baixa,Remada unilateral,Pulldown,Face pull,Encolhimento,Rosca direta,Rosca alternada,Rosca martelo,Rosca scott,Agachamento livre,Agachamento búlgaro,Hack machine,Leg press,Cadeira extensora,Mesa flexora,Cadeira flexora,Stiff,Levantamento terra,Elevação pélvica,Afundo,Cadeira abdutora,Cadeira adutora,Panturrilha em pé,Panturrilha sentado,Abdominal,Prancha,Supino inclinado com halteres,Supino declinado,Supino máquina,Crucifixo inclinado,Puxada triângulo,Puxada supinada,Remada cavalinho,Remada máquina,Pullover,Desenvolvimento com halteres,Desenvolvimento máquina,Elevação lateral na polia,Crucifixo inverso,Remada alta,Tríceps barra,Tríceps banco,Rosca concentrada,Rosca na polia,Rosca inversa,Agachamento no smith,Agachamento sumô,Passada,Levantamento terra romeno,Glúteo na polia,Abdominal infra,Abdominal máquina,Elevação de pernas,Prancha lateral'.split(',');
/* ---------- memória cheia: aviso fixo enquanto o aparelho não conseguir gravar ---------- */
const CHEIO=new Set();
function cheioAviso(){let c=$('cheio');if(!CHEIO.size)return c?.remove();if(c)return;
  c=document.createElement('div');c.id='cheio';c.setAttribute('role','alert');
  c.innerHTML=`<p><b>Este aparelho não conseguiu guardar os últimos registros.</b> A memória pode estar cheia. Salve uma cópia e libere espaço antes de fechar o app.</p>
  <div class="two"><button data-b="copia">${window.claude?'Copiar os dados':'Salvar cópia'}</button><button data-b="tenta">Tentar de novo</button></div>`;
  c.onclick=e=>{const b=e.target.closest('[data-b]')?.dataset.b;if(b=='copia')A[window.claude?'copiaDados':'salvaArq']();
    if(b=='tenta'){jset('mt.items',items);saveT();saveUI();salvaN();toast(CHEIO.size?'Ainda não deu. Libere espaço no aparelho e tente de novo.':'Pronto, está tudo guardado.')}};
  document.body.prepend(c)}
const jget=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));CHEIO.delete(k)}catch{CHEIO.add(k)}cheioAviso()};
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6),clone=o=>JSON.parse(JSON.stringify(o));
/* guarda o resultado: a conta do jogo pede o mesmo nome milhares de vezes */
const NKS=new Map(),nk=s=>{s=String(s);let v=NKS.get(s);if(v==null){v=s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');if(NKS.size>4e3)NKS.clear();NKS.set(s,v)}return v};
const num=s=>{const n=parseFloat(String(s).replace(',','.'));/* acima disso a cópia dos treinos seria recusada na volta */return isFinite(n)&&n>=0?Math.min(n,99999):null};
const br=n=>n==null?'':n.toLocaleString('pt-BR',{maximumFractionDigits:2,useGrouping:false});
const mmss=s=>{s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600);return (h?h+':':'')+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
/* o ano só aparece quando faz falta: em janeiro, "31 de dez" já diz tudo */
const anoDe=t=>new Date(t).getFullYear()==new Date().getFullYear()||Math.abs(Date.now()-t)<180*864e5?{}:{year:'numeric'};
const dt=t=>new Date(t).toLocaleDateString('pt-BR',{day:'numeric',month:'short',...anoDe(t)}).replace('.','');
const dtl=t=>new Date(t).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',...anoDe(t)});
/* para listas: "qui, 31 de dez" */
const dts=t=>new Date(t).toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short',...anoDe(t)}).replace(/\./g,'');
const dias=t=>{const a=new Date(t),b=new Date();a.setHours(0,0,0,0);b.setHours(0,0,0,0);const n=Math.round((b-a)/864e5);return n<1?'hoje':n==1?'ontem':'há '+n+' dias'};
const DIAS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],DIAL=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const diasDe=t=>(t.dias||[]).map(d=>DIAL[d]).join(' e '),frase=t=>{const d=diasDe(t);return d?d[0].toUpperCase()+d.slice(1)+', ':''};
/* "15/12/10" = meta de cada série; um número só vale para todas */
const meta=(r,j)=>{const p=String(r||'').split('/');return (p[j]??p.at(-1)).trim()};
/* "A + B" = conjugado, com uma carga para cada exercício */
const par=n=>{const p=String(n).split(' + ');return p.length==2?p:null};
const serie=s=>(s.kg==null&&s.kg2==null?'sem carga':(s.kg==null?'–':br(s.kg))+(s.kg2!=null?' + '+br(s.kg2):'')+' kg')+(s.reps?' × '+s.reps:'');
