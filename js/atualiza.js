/* ---------- atualização pelo GitHub: o sw.js baixa e confere, aqui só se decide quando trocar ---------- */
const AT={on:!window.claude&&'serviceWorker' in navigator&&location.protocol.startsWith('http'),txt:'O app procura uma versão nova sempre que abre.',t:0};
const atTxt=t=>{AT.txt=t;if($('atx'))$('atx').textContent=t};
/* recarregar agora não pode interromper treino, cronômetro, cardio nem algo sendo digitado */
const livre=()=>!L.indo&&!['sessao','edit','fim','cola'].includes(ui.v)&&!ui.cd&&!ui.po&&!ui.cl&&!T.run&&!C.run&&!ringing&&$('dlg').hidden&&!document.activeElement?.matches('input,textarea,select');
async function procuraAt(manual){if(!AT.on||!manual&&Date.now()-AT.t<6e4)return;AT.t=Date.now();
  try{const sw=(await navigator.serviceWorker.ready).active;atTxt('Procurando atualização…');sw.postMessage({quer:extrasEmUso()});
    const r=await new Promise((ok,no)=>{const c=new MessageChannel();c.port1.onmessage=e=>ok(e.data);setTimeout(()=>no(Error('tempo')),12e4);sw.postMessage('procura',[c.port2])});
    if(r.estado=='pronta'){if(livre()){try{sessionStorage.setItem('mt.at','1')}catch{}return location.reload()}
      atTxt('Versão nova baixada. Ela entra na próxima vez que você abrir o app.');if(manual)toast('Versão nova baixada. Ela entra quando você abrir de novo.')}
    else if(r.estado=='em-dia'){atTxt('Você está na versão mais nova ('+String(r.v).slice(0,7)+').');if(manual)toast('Você já está na versão mais nova')}
    else throw Error(r.estado)}
  catch{atTxt('Não consegui procurar agora. O app tenta de novo quando você abrir.');if(manual)toast('Não consegui procurar. Confira a internet.')}}
function ligaAt(){if(!AT.on)return;try{if(sessionStorage.getItem('mt.at')){sessionStorage.removeItem('mt.at');toast('App atualizado para a versão nova')}}catch{}
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>procuraAt()).catch(()=>{AT.on=false});
  navigator.storage?.persist?.().catch(()=>{});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)procuraAt()})}

/* ---------- levar os dados para outro aparelho ou link ---------- */
const DADOS='mickey-dados-1';
/* junta com o que já existe: em cada registro vale o mais novo */
function juntaDados(t){const d=JSON.parse(t);if(d?.app!=DADOS||!d.items||typeof d.items!='object'||Array.isArray(d.items))throw Error('formato');const novos={},ag=Date.now();
  /* tudo é conferido antes de gravar: um valor errado recusa o arquivo e nada muda aqui */
  for(const [id,cru] of Object.entries(d.items)){const it=confere(cru,1);if(it.id!==id)throw Error('valor');
    if(it.u>ag+864e5)it.u=ag;if((items[id]?.u||0)>=(+it.u||0)&&items[id])continue;
    if(it.k=='c'){const m=items.cfg||{};it.rk=m.rk;it.rkU=m.rkU;it.rkn=m.rkn}novos[id]=it}
  const prox={...items,...novos},ids=Object.keys(novos);
  try{localStorage.setItem('mt.items',JSON.stringify(prox))}catch{throw Error('cheio')}
  items=prox;GC=null;for(const id of ids)queue(id,50);return ids.length}
const textoDados=()=>JSON.stringify({app:DADOS,items});
function recebe(t,erro){try{const n=juntaDados(t.trim());render(1);toast(n?'Pronto: '+n+(n==1?' registro trazido':' registros trazidos'):'Tudo isso já estava aqui')}
  catch(e){toast(e?.message=='cheio'?'Não há espaço neste aparelho para essa cópia. Nada foi mudado.':/^(valor|estrutura)$/.test(e?.message)?'Essa cópia tem dados com defeito. Nada foi mudado.':erro)}}
$('arq').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(f)recebe(await f.text().catch(()=>''),'Esse arquivo não é uma cópia do Mickey.')});
function caixa(tit,txt,ro,bt,f){$('dlg').innerHTML=`<div class="stack"><h2>${tit}</h2><p class="mut">${txt}</p><textarea aria-label="${tit}" ${ro?'readonly':''} rows="8" style="width:100%;font:inherit;font-size:15px;background:var(--bg);color:var(--ink);border:1px solid var(--line);padding:10px"></textarea><button class="big pri" data-o="ok">${bt}</button>${ro?'':'<button data-o="x">Cancelar</button>'}</div>`;const a=$('dlg').querySelector('textarea');abreDlg(o=>f?.(o,a.value));a.focus();return a}
