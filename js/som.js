/* ---------- som ---------- */
let ctx=null,vol=null,src=null,srcAt=0,meu=null,meuNome='',previa=null,ringing=false,lock=null;const bufs={};
const SR=22050,hz=m=>440*2**((m-69)/12);
function compor(tipo){
  const bpm={batida:128,rock:150,suave:84}[tipo]||120,st=60/bpm/4,steps=64,N=Math.round(st*steps*SR),b=new Float32Array(N);
  const add=(s,len,f)=>{const o=Math.round(s*st*SR),L=Math.round(len*SR);for(let i=0;i<L;i++)b[(o+i)%N]+=f(i/SR)};
  const saw=(p)=>2*(p%1)-1,sq=p=>p%1<.5?1:-1,tri=p=>4*Math.abs(p%1-.5)-1;
  const kick=s=>add(s,.25,t=>Math.sin(2*Math.PI*(45*t+9*(1-Math.exp(-t*28))))*Math.exp(-t*11)*.95),hat=(s,g)=>add(s,.05,t=>(Math.random()*2-1)*Math.exp(-t*75)*g),snare=s=>add(s,.2,t=>((Math.random()*2-1)*.5+Math.sin(1160*t)*.3)*Math.exp(-t*19));
  if(tipo=='batida'){const r=[45,41,48,43],m=[12,24,19,24,15,24,22,19];for(let s=0;s<steps;s++){const c=r[s>>4];if(s%4==0)kick(s);if(s%4==2)hat(s,.45);if(s%8==4)snare(s);if(s%4)add(s,st*.9,t=>saw(hz(c-12+(s%4==3?12:0))*t)*Math.exp(-t*9)*.3);if(s%2==0)add(s,.22,t=>sq(hz(c+12+m[(s>>1)%8]%25)*t)*Math.exp(-t*13)*.2)}}
  else if(tipo=='rock'){const r=[40,40,43,45],l=[64,67,69,71,69,67,69,64];for(let s=0;s<steps;s++){const c=r[s>>4];if([0,6,8,10].includes(s%16))kick(s);if(s%8==4)snare(s);if(s%2==0){hat(s,.35);add(s,st*1.8,t=>Math.tanh(3*(saw(hz(c)*t)+saw(hz(c+7)*t*1.003)))*Math.exp(-t*6)*.27)}if(s%4==0)add(s,st*3.6,t=>Math.tanh(2*saw(hz(l[(s>>2)%8]+(s>>5)*3)*(t+.0008*Math.sin(34*t))))*Math.exp(-t*4)*.2)}}
  else if(tipo=='suave'){const ch=[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]];for(let s=0;s<steps;s+=2){const c=ch[s>>4],n=c[(s>>1)%4]+((s>>1)%8>3?12:0);add(s,1.1,t=>(Math.sin(2*Math.PI*hz(n)*t)+.35*Math.sin(4*Math.PI*hz(n)*t))*Math.exp(-t*3.4)*Math.min(1,t*200)*.4);if(s%16==0)add(s,st*15,t=>tri(hz(c[0]-12)*t)*Math.exp(-t*1.2)*Math.min(1,t*90)*.35)}}
  else if(tipo=='curto')for(const s of [0,3,6])add(s,2.2,t=>[[1,.5,2.2],[1.51,.35,3],[2.37,.3,4.5],[3.13,.2,7],[4.6,.15,14]].reduce((a,[k,g,d])=>a+Math.sin(2*Math.PI*760*k*t)*g*Math.exp(-t*d),0)*Math.min(1,t*900));
  else for(let s=0;s<steps;s++)if(s%16<8&&s%2==0)add(s,.1,t=>sq(1900*t)*.5*Math.min(1,(.1-t)*200));
  let p=0;for(const v of b)p=Math.max(p,Math.abs(v));const a=new AudioBuffer({length:N,sampleRate:SR,numberOfChannels:1}),d=a.getChannelData(0);for(let i=0;i<N;i++)d[i]=b[i]/p*.95;return a}
const SONS=[['curto','Gongo de boxe, uma vez só'],['nada','Sem som, só vibrar'],['batida','Batida eletrônica'],['rock','Riff de rock'],['suave','Melodia suave'],['bipe','Bipe de despertador']];
const buffer=()=>{const s=cfg().al;if(s=='meu'&&meu)return meu;const t=s=='meu'?'curto':s;return bufs[t]??=compor(t)};
function audio(){ctx??=new (window.AudioContext||window.webkitAudioContext)();return ctx.state=='running'?Promise.resolve():ctx.resume()}
function parar(){if(src){try{src.stop()}catch{}src.disconnect();src=null}}
async function agendar(){parar();if(!T.run&&!ringing||cfg().al=='nada')return;try{await audio()}catch{return}if(!T.run&&!ringing)return;parar();
  const falta=ringing?0:Math.max(0,(T.end-Date.now())/1000);src=ctx.createBufferSource();src.buffer=buffer();src.loop=!(cfg().al=='curto'||cfg().al=='meu'&&!meu);vol=ctx.createGain();src.connect(vol);vol.connect(ctx.destination);srcAt=ctx.currentTime+falta;src.start(srcAt);src.stop(srcAt+300)}
/* vibração: trancos longos, repetidos até apertar Parar (no máximo 5 min) */
let vt=0,vfim=0;const FORTE=Array.from({length:18},(_,i)=>i%2?100:900);
const vibrar=p=>{try{return !!navigator.vibrate?.(p)}catch{return false}};
function vibraOn(){clearInterval(vt);vfim=Date.now()+3e5;vibrar(FORTE);vt=setInterval(()=>Date.now()>vfim?vibraOff():vibrar(FORTE),9000)}
function vibraOff(){clearInterval(vt);vt=0;vibrar(0)}
function pararPrevia(){if(previa){try{previa.stop()}catch{}previa=null}}
const idb=(m,f)=>new Promise((ok,no)=>{const r=indexedDB.open('mt',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onerror=()=>no(r.error);r.onsuccess=()=>{const q=f(r.result.transaction('f',m).objectStore('f'));q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}});
async function lerMusica(file){const a=await new OfflineAudioContext(1,1,44100).decodeAudioData(await file.arrayBuffer()),n=Math.min(a.length,a.sampleRate*90),o=new AudioBuffer({length:n,sampleRate:a.sampleRate,numberOfChannels:1}),d=o.getChannelData(0),k=a.numberOfChannels;for(let c=0;c<k;c++){const s=a.getChannelData(c);for(let i=0;i<n;i++)d[i]+=s[i]/k}meu=o;meuNome=file.name}
/* a tela fica acesa com o tempo correndo e durante o treino todo; 10 min sem tocar no treino soltam */
let toque=Date.now(),pedindo=false;
const acesa=()=>T.run||C.run||ui.v=='sessao'&&!!S()&&!S().fim&&Date.now()-toque<6e5;
async function tela(){const on=acesa();if(pedindo||on==!!lock)return;pedindo=true;try{if(on){lock=await navigator.wakeLock.request('screen');lock.onrelease=()=>lock=null}else{const l=lock;lock=null;await l.release()}}catch{lock=null}pedindo=false}
document.addEventListener('pointerdown',()=>{toque=Date.now();tela()},true);

/* ---------- cronômetro ---------- */
function iniciar(s,rest='',x={}){if(s<1)return;pararPrevia();T={dur:s,left:s,end:Date.now()+s*1000,run:true,rest,...x};saveT();agendar();tela();tick();if(cfg().flut)flutua()}
function pausar(){T.left=Math.max(1,(T.end-Date.now())/1000);T.run=false;saveT();parar();tela()}
function zerar(){T.run=false;T.left=T.dur;if(T.rest){T.rest='';T.dur=T.left=ui.manual||60}saveT();parar();tela()}
let ringT0=0;
function tocar(){ringing=true;T.run=false;saveT();const sx=items[ui.sid],ex=T.rest&&!(T.prox>=0)&&sx&&!sx.fim&&sx.ex[T.de],lt=ex&&ex.sets.length>1&&ex.sets.findIndex(q=>!q.ok)==ex.sets.length-1,fk=!T.rest?'tempo':lt?kUlt(ex):'gongo',fs=lt&&!dp()?sx.id+T.de:T.end;falar(fala(fk,fs),cfg().al=='nada'?.2:cfg().al=='curto'?1.2:.6);if(!src||!ctx||ctx.state!='running'||ctx.currentTime<srcAt-.4)agendar();vibraOn();avisaFim();
  $('ring').innerHTML=`${emblema('!','#fff','var(--ringt)').replace('emb','plate')}<div><h1>${T.rest?z('Hora da próxima série','Larga o celular. Próxima série!'):z('Tempo esgotado','Acabou a moleza')}</h1><p class="vp">${T.rest?'Volte para: '+esc(T.rest):'Passaram '+mmss(T.dur)}</p><p class="px">${T.rest?proxSerie():'Passaram '+mmss(T.dur)}</p></div>${balao(fk,fs,1)}<button class="big" data-a="calar">Parar</button><button class="txt" data-a="soneca" aria-label="Mais 30 segundos"><i>Mais 30 segundos</i><u>+30 s</u></button>`;ringT0=performance.now();poeFaixa();$('ring').hidden=false;$('ring').classList.contains('faixa')?rota():modal()}
function calar(){ringing=false;tiraAviso();calaVoz();$('ring').hidden=true;modal();parar();vibraOff();}
/* o que vem depois do descanso: a próxima série, com carga e repetições */
function proxSerie(curto){const q=items[ui.sid],e=T.rest&&q&&!q.fim&&q.ex[T.prox>=0?T.prox:T.de],j=e?e.sets.findIndex(x=>!x.ok):-1;if(!T.rest)return 'Cronômetro';return j<0?'Descanso':`<strong>${T.prox>=0&&!curto?esc(e.n):`Série ${j+1} de ${e.sets.length}`}</strong><small>${serie(e.sets[j])}</small>`}
let rlAnt='';
const completo=s=>!s.fim&&!s.x&&s.ex.length>0&&s.ex.every(e=>e.sets.length&&e.sets.every(q=>q.ok));
function tick(){if(lock&&!acesa())tela();if(FL)pintaFl();const f=T.run?(T.end-Date.now())/1000:T.left;if(T.run&&f<-300){zerar();render();/* de outro dia, o aviso não serve para nada */if(f>-3600)toast('O tempo acabou há '+Math.round(-f/60)+' min');return}if(T.run&&f<=0){tocar();if(ui.tab=='tempo'){T.left=T.dur;render()}}
  const q=ui.tab=='treino'&&ui.v=='sessao'&&items[ui.sid],ac=!!q&&completo(q),b=ac||T.run&&ui.tab!='tempo';$('rest').hidden=!b;
  if(b){const o=!ac&&q&&T.prox>=0&&q.i===T.de&&q.ex[T.prox],n=ac&&q.ex.flatMap(e=>e.sets).length,px=ac?`<strong>Treino completo</strong><small>${n} de ${n} séries</small>`:proxSerie(o),cx=$('rest').firstChild;
    if(!ac)relg($('rt'),mmss(f));if(px!=rlAnt)$('rl').innerHTML=rlAnt=px;cx.style.setProperty('--r',Math.min(100,f/T.dur*100)+'%');cx.classList.toggle('fimd',!ac&&f<=10);cx.classList.toggle('pronto',ac);$('rfim').hidden=!ac;
    $('rprox').hidden=!o;if(o){const t='Próximo: '+o.n;if($('rprox').textContent!=t)$('rprox').textContent=t}}
  const x=$('tt');if(x)relg(x,mmss(f));const a=$('arc');if(a)a.setAttribute('stroke-dasharray',`${Math.max(0,Math.min(100,f/T.dur*100))} 100`);
  const w=$('cw');if(w){const m=C.acc+(C.run?Date.now()-C.t0:0);relg(w,mmss(Math.floor(m/1000))+','+Math.floor(m%1000/100))}
  const cl=$('clt');if(cl&&ui.cl)relg(cl,mmss(Math.floor(tempoCl()/1000)));pintaCl();
  anuncia(f);const d=$('dura');if(d){const s=items[ui.sid];if(s)d.textContent=Math.floor((Date.now()-inicioT(s))/6e4)+' min'}}
/* tela cheia só se a pessoa pediu ou se o tempo acabou com o app fora da vista; digitando, nunca */
function poeFaixa(){const r=$('ring'),d=!!document.activeElement?.matches('#app input:not([type=checkbox]),#dlg input,#dlg textarea'),f=d||!cfg().tcheia&&!document.hidden;r.classList.toggle('faixa',f);r.setAttribute('role',f?'alert':'alertdialog')}
/* marcar a série seguinte ou mudar de exercício já responde ao alarme */
document.addEventListener('click',e=>{if(ringing&&e.target.closest('#app [data-a=ok],#app [data-a=ir],#app [data-a=comecar],#app [data-a=voltarS]')){calar();if(T.rest)zerar();else T.left=T.dur;saveT()}},true);
/* leitor de tela: diz quando o descanso começa, quando falta pouco e quando é pulado */
let anT='',anP=0;
const porExt=s=>{const m=Math.floor(s/60),g=Math.round(s%60);return [m?m+(m==1?' minuto':' minutos'):'',g?g+' segundos':''].filter(Boolean).join(' e ')};
function anuncia(f){const k=T.run&&T.rest?T.serie+'|'+T.rest:'',fala=t=>{$('anun').textContent=t};if(k!=anT){if(k){anP=f<=12;const a=document.createElement('i');a.innerHTML=proxSerie().replace('</strong>','</strong>, ');fala(`Descanso de ${porExt(T.dur)}. Depois: ${a.textContent}`)}else if(!ringing)fala('Descanso encerrado');anT=k}
  else if(k&&!anP&&f<=10){anP=1;fala('Faltam 10 segundos')}}
/* ajustes do descanso, juntos em Configurações */
const ySw=(i,t,p,v,x='')=>`<label class="sw yl">${x}<input type="checkbox" id="${i}" data-i="${i}" ${v?'checked':''}><span>${t}${p?`<small>${p}</small>`:''}</span></label>`;
const ajDescanso=()=>{const c=cfg();return `<section class="yg" id="descanso" tabindex="-1"><h2>Descanso e alarme</h2><div class="yc">${ySw('auto','Iniciar o descanso ao marcar uma série','',c.auto)}
  ${ySw('tcheia','Alarme em tela cheia','Desligado, o aviso vira uma faixa no topo.',c.tcheia)}
  ${FLOK()?ySw('flut','Cronômetro flutuante','Uma janelinha com o tempo, por cima dos outros apps. O celular avisa quando acaba.',c.flut)+(c.flut&&window.Notification?.permission=='denied'?'<p class="yav">Os avisos do Mickey estão bloqueados neste celular. Libere nas configurações do Android para ser chamado quando o descanso acabar.</p>':''):''}
  <label class="ysel"><span>Som junto com a vibração</span><select id="somV" data-i="al">${SONS.map(([k,n])=>`<option value="${k}" ${c.al==k?'selected':''}>${n}</option>`).join('')}${meu||c.al=='meu'?`<option value="meu" ${c.al=='meu'?'selected':''}>${esc(meuNome||'Som meu')}</option>`:''}</select>${ico('baixo')}</label>
  <div class="ybs"><button class="ouv" data-a="ouvir" ${c.al=='nada'?'disabled':''}>${previa?'Parar':'Ouvir'}</button><button data-a="musica">Usar som meu</button><button data-a="testaV">Testar vibração</button></div></div>
  <p class="yn">O celular vibra forte até você apertar Parar ou marcar a próxima série. ${c.flut?'Não bloqueie o celular enquanto o tempo corre.':'Deixe o app aberto e a tela ligada enquanto o tempo corre.'}</p></section>`};
/* cronômetro flutuante: um vídeo sem som em picture-in-picture, que o Android deixa por cima dos outros apps.
   O vídeo nunca toca: fica parado, e cada segundo é um quadro que o app procura (de 0 a 600 = segundos que faltam,
   601 = mais de 10 min, 602 e 603 = VOLTA! piscando; ferramentas/flutua.py gera os arquivos). Isso é de propósito:
   ao tocar um vídeo nessa janela, mesmo mudo, o Chrome toma o som do celular e pausa a música da pessoa.
   Só abre logo depois de um toque, por isso abre ao iniciar o descanso, e não ao minimizar.
   O ritmo vem de um Worker porque o Chrome atrasa os timers da página quando ela sai da tela. */
const FLOK=()=>!window.claude&&!!document.pictureInPictureEnabled&&!!document.createElement('video').canPlayType('video/webm; codecs="vp8"');
let FL=null;const flArq={};
const flUrl=()=>{const n=z('flutua-mickey.webm','flutua-deadpool.webm');return flArq[n]??=fetch(n).then(async r=>{if(!r.ok)throw Error(n);return URL.createObjectURL(await r.blob())}).catch(e=>{delete flArq[n];throw e})};
const flMidia=f=>{try{for(const a of ['play','pause'])navigator.mediaSession.setActionHandler(a,f)}catch{}};
async function flutua(){if(FL||!FLOK())return;solta();const v=document.createElement('video'),f=FL={v,w:null,i:-1};
  v.muted=v.playsInline=true;v.preload='auto';v.onplay=()=>v.pause();v.onleavepictureinpicture=()=>fechaFl(f);
  try{v.src=await flUrl();await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=no});if(FL!=f)return;pintaFl();if(FL!=f)return;flMidia(()=>{});
    await v.requestPictureInPicture();if(FL!=f){if(document.pictureInPictureElement==v)document.exitPictureInPicture().catch(()=>{});return}
    const u=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),250)'],{type:'text/javascript'}));f.w=new Worker(u);URL.revokeObjectURL(u);f.w.onmessage=()=>FL==f&&tick()}
  catch{fechaFl(f);toast('Não consegui abrir o cronômetro flutuante neste celular.')}}
function fechaFl(f=FL){if(!f)return;if(FL==f){FL=null;flMidia(null)}f.w?.terminate();const v=f.v;if(document.pictureInPictureElement==v)document.exitPictureInPicture().catch(()=>{});v.onerror=null;v.removeAttribute('src');v.load()}
function pintaFl(){if(!T.run&&!ringing&&T.left==T.dur)return fechaFl();const v=FL.v;if(v.readyState<1)return;
  const i=ringing?602+Math.floor(Date.now()/500)%2:Math.min(601,Math.max(0,Math.ceil(T.run?(T.end-Date.now())/1000:T.left)));
  if(i!=FL.i){FL.i=i;v.currentTime=(i+.5)/200}}
/* deixa o vídeo pronto, para a janelinha abrir logo no toque */
if(cfg().flut&&FLOK())flUrl().catch(()=>{});
/* aviso do Android no fim do descanso, só com o app fora da tela; tocar nele traz o app de volta */
const reg=()=>navigator.serviceWorker?.getRegistration();
async function avisaFim(){if(!cfg().flut||!document.hidden||!('Notification' in window)||Notification.permission!='granted')return;
  try{await (await reg())?.showNotification(T.rest?z('Hora da próxima série','Larga o celular. Próxima série!'):z('Tempo esgotado','Acabou a moleza'),{body:(T.rest?'Volte para: '+T.rest+'. ':'')+'Toque para abrir o app.',tag:'descanso',renotify:true,requireInteraction:true,vibrate:[900,100,900,100,900],icon:'icone-halter-192.png'});if(!ringing)tiraAviso()}catch{}}
async function tiraAviso(){try{for(const n of await (await reg())?.getNotifications({tag:'descanso'})||[])n.close()}catch{}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;tick();if(vt)vibraOn();tela();if(T.run&&ctx)agendar()});
document.addEventListener('pointerdown',()=>{if((T.run||ringing)&&!src)agendar()},true);
