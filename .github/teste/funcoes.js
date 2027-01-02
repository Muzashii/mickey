/* Confere as contas e as regras do app por dentro, com a internet simulada. Uso: node funcoes.js <pasta _site>
   Cada teste começa com um aparelho limpo, já com conta, a menos que peça o contrário. */
const {chromium} = require('playwright'), fs = require('fs'), http = require('http'), path = require('path');
const pasta = path.resolve(process.argv[2] || '_site');
const TIPO = {html: 'text/html', css: 'text/css', woff2: 'font/woff2', js: 'text/javascript', mp3: 'audio/mpeg', png: 'image/png', webm: 'video/webm', webmanifest: 'application/manifest+json'};
const servidor = http.createServer((q, r) => {
  const f = path.join(pasta, decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html');
  if (!f.startsWith(pasta) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'Content-Type': TIPO[f.split('.').pop()] || 'application/json'}); r.end(fs.readFileSync(f));
});
const igual = (a, b, o = '') => { a = JSON.stringify(a); b = JSON.stringify(b); if (a !== b) throw Error(`${o} esperava ${b}, veio ${a}`); };
const certo = (v, o) => { if (!v) throw Error(o); };
/* ficha e treinos de mentira: 8 treinos, um a cada 3 dias, o último há 3 dias */
const semente = () => {
  const D = 864e5, h = new Date().setHours(12, 0, 0, 0), it = {};
  it.tP = {id: 'tP', k: 't', nome: 'Pernas', cor: '#e0a800', ord: 1, dias: [1, 4], u: 1, ex: [{n: 'Agachamento livre', s: 3, r: '8-12', d: 90, w: 1}, {n: 'Mesa flexora', s: 3, r: '10', d: 60}, {n: 'Barra fixa', s: 2, r: '8', d: 60}]};
  for (let k = 1; k <= 8; k++) it['s' + k] = {id: 's' + k, k: 's', tid: 'tP', nome: 'Pernas', cor: '#e0a800', ini: h - k * 3 * D, fim: h - k * 3 * D + 36e5, i: 0, u: 1,
    ex: [['Agachamento livre', 80, 10, 3, 1], ['Mesa flexora', 30, 10, 3, 0], ['Barra fixa', null, 8, 2, 0]].map(([n, kg, r, q, w]) => ({n, r: w ? '8-12' : String(r), d: 60, o: '', w, sets: Array.from({length: q}, (_, j) => ({kg: j < w ? kg / 2 : kg, reps: String(r), ok: true, t: h - k * 3 * D + j * 1e5}))}))};
  for (const [id, d, km] of [['r1', 4, 5], ['r2', 9, 4]]) it[id] = {id, k: 'r', tipo: 'Corrida', seg: km * 360, km, ini: h - d * D, u: 1};
  it.cfg = {id: 'cfg', k: 'c', al: 'nada', auto: true, nick: 'Robô', voz: false, falas: false, u: 1};
  return it;
};
/* Firebase de mentira: anota o que o app pediu */
const FB = {
  app: 'export const initializeApp=()=>({});',
  auth: `let cb;const w=window.__fb={};const a={currentUser:null};export const getAuth=()=>a,onAuthStateChanged=(_,f)=>{cb=f;f(null)},
    createUserWithEmailAndPassword=async(_,e)=>{const user={uid:'novo',email:e,providerData:[]};a.currentUser=user;cb(user);return{user}},signInWithEmailAndPassword=createUserWithEmailAndPassword,
    sendEmailVerification=async u=>{w.confirma=u.email},signInWithPopup=async(_,p)=>{w.google=p.p;throw{code:'auth/popup-closed-by-user'}},sendPasswordResetEmail=async()=>{},signOut=async()=>{};
    export class GoogleAuthProvider{setCustomParameters(p){this.p=p;return this}}`,
  'firestore-lite': `const r={docs:[],exists:()=>false,data:()=>undefined};export const getFirestore=()=>({}),collection=()=>({}),doc=()=>({}),query=()=>({}),where=()=>({}),orderBy=()=>({}),limit=()=>({}),getDocs=async()=>r,getDoc=async()=>r,setDoc=async()=>{},deleteDoc=async()=>{},serverTimestamp=()=>0,
    writeBatch=()=>({set(){},delete(){},update(){},commit:async()=>{}}),Timestamp={fromMillis:x=>x,now:()=>0};`,
};
const testes = {
  'número absurdo ou negativo não estraga a cópia dos treinos': async p => {
    const r = await p.evaluate(() => {
      comecar('tP'); setKg(0, num('999999'), 1); A.kg('5', 0, {dataset: {c: 'kg'}}); const s = ativa(); let passa = 1; try { confere(JSON.parse(JSON.stringify(s)), 1); } catch { passa = 0; }
      ui.cd = {tipo: 'Corrida', min: '-3', seg: '', km: '5', data: iso(Date.now()), esf: ''}; const g = segForm(); ui.cd = null; return [s.ex[0].sets[0].kg, passa, g];
    });
    igual(r, [99999, 1, 0]);
  },
  'em outro dia o app abre no treino; no mesmo dia, onde parou': async (p, url) => {
    const abre = async d => { await p.evaluate(d => { A.tab('hist'); const u = JSON.parse(localStorage['mt.ui']); u.dia -= d * 864e5; localStorage['mt.ui'] = JSON.stringify(u); }, d); await p.goto(url); await p.waitForFunction(() => !document.querySelector('.chega')); return p.evaluate(() => ui.tab); };
    igual([await abre(0), await abre(1)], ['hist', 'treino']);
  },
  'mesmo treino em dois aparelhos: nenhuma série feita se perde': async p => {
    const r = await p.evaluate(async () => {
      const S = (kg, ok) => ({kg, reps: '10', ok}), base = {id: 'sX', k: 's', tid: 'tP', nome: 'Pernas', cor: '#e0a800', ini: Date.now() - 6e5, fim: 0, i: 0};
      const aqui = {...base, u: 2000, ex: [{n: 'Agachamento livre', r: '10', d: 60, sets: [S(80, true), S(80, false), S(80, false)]}, {n: 'Mesa flexora', r: '10', d: 60, sets: [S(30, true)]}]};
      const la = {...base, i: 1, u: 3000, ex: [{n: 'Agachamento livre', r: '10', d: 60, sets: [S(85, false), S(85, true), S(85, false)]}, {n: 'Mesa flexora', r: '10', d: 60, sets: [S(30, false), S(35, true)]}]};
      const volta = async (a, b, env) => {
        const foi = {}; items.sX = a; N.e.env = Object.fromEntries(Object.values(items).map(i => [i.id, i.u])); N.e.env.sX = env; N.e.visto = 0; N.user = {uid: 'u'};
        N.m = Promise.resolve({collection: () => ({}), query: () => ({}), where: () => ({}), Timestamp: {fromMillis: x => x}, serverTimestamp: () => 0, doc: (_, id) => id, getDoc: async () => ({exists: () => false, data: () => null}), setDoc: async () => {},
          getDocs: async () => ({docs: b ? [{id: 'sX', data: () => ({j: JSON.stringify(b), u: b.u, s: {toMillis: () => 5}})}] : []}), writeBatch: () => ({set: (id, v) => { foi[id] = JSON.parse(v.j); }, commit: async () => {}})});
        await sincroniza(); N.user = null; return [items.sX.ex.map(e => e.sets.map(q => q.ok ? q.kg : 0)), !!foi.sX, items.sX.fim];
      };
      const c = x => JSON.parse(JSON.stringify(x));
      return {conflito: await volta(c(aqui), c(la), 1000), soLa: await volta(c(aqui), c(la), 2000), soAqui: await volta({...c(aqui), u: 4000}, c(la), 3000), encerrado: (await volta(c(aqui), {...c(la), fim: 9e11}, 1000))[2]};
    });
    igual(r, {conflito: [[[80, 85, 0], [30, 35]], true, 0], soLa: [[[0, 85, 0], [0, 35]], false, 0], soAqui: [[[80, 0, 0], [30]], true, 0], encerrado: 9e11});
  },
  'ajudas do jogo em Missões e maiores cargas em Evolução': async p => {
    await p.evaluate(() => A.mis('n')); igual(await p.locator('#app .yls summary h2').allTextContents(), ['Como ganhar XP', 'Ranks']);
    await p.evaluate(() => A.tab('perfil')); igual(await p.locator('#app summary h2').allTextContents(), ['Ver todas as conquistas', 'Seus totais']);
    await p.evaluate(() => A.tab('hist')); await p.locator('summary', {hasText: 'Maiores cargas'}).click(); certo((await p.locator('details[open]').textContent()).includes('80 kg'), 'sem a maior carga');
  },
  'treino esquecido entra no dia certo, sem contar duas vezes': async p => {
    const r = await p.evaluate(() => {
      const d = new Date(dia0(Date.now())); d.setDate(d.getDate() - 2); const a = jogo().n;
      CA.d = +d; ui.tab = 'hist'; A.esqT('tP'); const s = items[ui.cs];
      return {n: jogo().n - a, dia: dia0(s.ini) == +d, fim: s.fim > s.ini && s.fim < +d + 864e5, ok: s.ex.every(e => e.sets.every(q => q.ok)), kg: s.ex[0].sets.map(q => q.kg), tela: ui.hv, de7: podeEsq(+d), hoje: podeEsq(dia0(Date.now())), velho: podeEsq(+d - 9 * 864e5), passa: !!confere(JSON.parse(JSON.stringify(s)), 1)};
    });
    igual(r, {n: 1, dia: true, fim: true, ok: true, kg: [40, 80, 80], tela: 'cor', de7: true, hoje: false, velho: false, passa: true});
    await p.locator('#toast button').click();
    igual(await p.evaluate(() => jogo().n), 8, 'desfazer');
  },
  'correção guarda carga e repetições na tabela': async p => {
    await p.evaluate(() => { ui.tab = 'hist'; A.corrige('s1'); });
    await p.fill('#co0_1_kg', '82,5'); await p.fill('#co0_1_reps', '9'); await p.keyboard.press('Tab');
    igual(await p.evaluate(() => [items.s1.ex[0].sets[1].kg, items.s1.ex[0].sets[1].reps]), [82.5, '9']);
    await p.locator('.cst .chk').nth(1).click();
    igual(await p.evaluate(() => items.s1.ex[0].sets[1].ok), false);
  },
  'peso do corpo: anota, compara, passa na cópia e não muda o XP': async p => {
    const xp = await p.evaluate(() => { ui.tab = 'hist'; render(); return jogo().xp; });
    for (const [kg, d] of [['74', 28], ['72,5', 0]]) {
      await p.click('[data-a=pesoN]'); await p.fill('#pekg', kg); await p.fill('#pedt', await p.evaluate(d => iso(Date.now() - d * 864e5), d)); await p.click('#dlg [data-o=ok]');
    }
    certo((await p.textContent('.pesv')).includes('−1,5 kg em 4 semanas'), await p.textContent('.pesv'));
    igual(await p.evaluate(() => [jogo().xp, juntaDados(textoDados()), pesos().map(q => confere(q, 1).kg)]), [xp, 0, [74, 72.5]]);
    await p.click('[data-a=pesoN]'); await p.fill('#pekg', '7'); await p.click('#dlg [data-o=ok]');
    igual(await p.evaluate(() => pesos().length), 2, 'peso impossível');
  },
  'troca mostra primeiro o mesmo movimento': async p => {
    igual(await p.evaluate(() => [['Supino reto', 'Flexão', 'Crucifixo', 'Puxada frontal', 'Remada curvada', 'Elevação frontal', 'Mesa flexora', 'Stiff', 'Agachamento búlgaro', 'Elevação lateral na polia', 'Crucifixo inverso'].map(movDe), porMov('Remada curvada', ['Puxada frontal', 'Remada baixa', 'Barra fixa'])]),
      [['empurrar', 'empurrar', 'abrir o peito', 'puxar de cima', 'remada', 'ombro à frente', 'perna atrás', 'quadril', 'passada', 'ombro de lado', 'ombro atrás'], [['Remada baixa'], ['Barra fixa', 'Puxada frontal']]]);
    igual(await p.evaluate(() => COMUNS.filter(n => !grupo(n) || !movDe(n))), [], 'exercício comum sem músculo ou movimento');
  },
  'pernas separadas por parte, com a mesma soma do grupo': async p => {
    igual(await p.evaluate(() => ['Agachamento livre', 'Leg press', 'Mesa flexora', 'Stiff', 'Elevação pélvica', 'Cadeira abdutora', 'Panturrilha em pé'].map(parteP)), ['Quadríceps', 'Quadríceps', 'Posterior', 'Posterior', 'Glúteo', 'Glúteo', 'Panturrilha']);
    const [t, s] = await p.evaluate(() => { const i = Date.now() - 8 * 864e5, d = document.createElement('div'); d.innerHTML = pernasHTML(i); return [[...d.querySelectorAll('b')].reduce((a, b) => a + +b.textContent, 0), seriesMusculo(i).Pernas]; });
    igual(t, s);
  },
  'recorde de repetições só sem carga e só quando passa': async p => {
    igual(await p.evaluate(() => { const e = {n: 'Barra fixa', r: '8', w: 0, sets: []}, f = (r, kg, n) => { const q = {kg: kg ?? null, reps: String(r), ok: true}; return recReps({...e, n: n || e.n, sets: [q]}, q, 0); }; return [f(8), f(9), f(12, 10), f(99, null, 'Mesa flexora')]; }), [0, 9, 0, 0]);
  },
  'corrida: limite tranquilo e aviso de salto': async p => {
    igual(await p.evaluate(() => { const m = maiorC(Date.now()); put({id: 'rX', k: 'r', tipo: 'Corrida', seg: 3600, km: 8, ini: Date.now()}); put({id: 'rY', k: 'r', tipo: 'Corrida', seg: 1900, km: 5.5, ini: Date.now() - 864e5}); return [m, pulou('rX'), pulou('rY')]; }), [5, true, false]);
  },
  'aviso de folga depois de 7 dias seguidos': async p => {
    igual(await p.evaluate(() => { const a = folgaHTML(); for (let i = 0; i < 7; i++) { const s = clone(items.s1); s.id = 'f' + i; const d = new Date(); d.setHours(0, 1, 0, 0); d.setDate(d.getDate() - i); s.ini = +d; s.fim = s.ini + 1; put(s); } return [a, /7 dias seguidos/.test(folgaHTML())]; }), ['', true]);
  },
  'agenda: um evento por ficha, nos dias certos': async p => {
    const t = await p.evaluate(() => textoIcs('19:30', 30));
    certo(t.includes('RRULE:FREQ=WEEKLY;BYDAY=MO,TH') && /DTSTART:\d{8}T193000\r\n/.test(t) && t.includes('TRIGGER:-PT30M') && t.split('BEGIN:VEVENT').length == 2 && t.split('\r\n').every(l => l.length <= 75), t);
  },
  'ficha recebida pelo Compartilhar abre na conferência': async (p, url) => {
    await p.goto(url + '?text=' + encodeURIComponent('Treino A - Peito (segunda)\nSupino reto 4x8-12 90s\nCrucifixo 3x12 60s'));
    await p.waitForFunction(() => ui.v == 'cola' && ui.cola.fs);
    igual(await p.evaluate(() => [ui.cola.fs[0].ex.map(e => e.n), treinos().length, location.search]), [['Supino reto', 'Crucifixo'], 1, '']);
  },
  'conta nova: senha de 8, e-mail de confirmação e escolha da conta Google': {fora: 1, f: async p => {
    await p.click('[data-a=entra]'); await p.waitForFunction(() => window.__fb?.google);
    igual(await p.evaluate(() => __fb.google), {prompt: 'select_account'});
    await p.click('[data-a=modoL][data-v=criar]'); await p.fill('#lemail', 'robo@exemplo.com'); await p.fill('#lsenha', '1234567'); await p.click('#ent .pri');
    certo((await p.textContent('#lmsg')).includes('8 caracteres'), 'senha curta passou');
    await p.fill('#lsenha', '12345678'); await p.click('#ent .pri');
    await p.waitForFunction(() => window.__fb?.confirma && !fora());
    igual(await p.evaluate(() => __fb.confirma), 'robo@exemplo.com');
  }},
  'endereços do login e do Spotify passam na proteção, e um estranho não': async p => {
    const r = await p.evaluate(async () => {
      const v = new Set(); addEventListener('securitypolicyviolation', e => v.add(new URL(e.blockedURI).host));
      const s = u => new Promise(k => { const x = document.createElement('script'); x.src = u; x.onload = x.onerror = k; document.head.append(x); });
      const q = document.createElement('iframe'); q.src = 'https://mickey-treino.firebaseapp.com/__/auth/iframe'; document.body.append(q);
      await Promise.all([s('https://apis.google.com/js/api.js'), ...['identitytoolkit.googleapis.com/v1', 'securetoken.googleapis.com/v1', 'firestore.googleapis.com/v1', 'accounts.spotify.com/api', 'api.spotify.com/v1', 'open.spotify.com/oembed'].map(u => fetch('https://' + u).catch(() => {}))]);
      const bons = [...v]; v.clear(); await s('https://estranho.example/x.js'); await fetch('https://estranho.example/').catch(() => {}); await new Promise(k => setTimeout(k, 50));
      return [bons, [...v]];
    });
    igual(r, [[], ['estranho.example']]);
  },
};
(async () => {
  await new Promise(k => servidor.listen(0, k));
  const b = await chromium.launch({args: ['--no-proxy-server']}), url = `http://localhost:${servidor.address().port}/`, fila = Object.entries(testes);
  let falhou = 0;
  const um = async ([nome, t]) => {
    const c = await b.newContext({viewport: {width: 360, height: 740}, hasTouch: true, isMobile: true, locale: 'pt-BR', serviceWorkers: 'block'}), erros = [];
    try {
      await c.route(u => u.hostname != 'localhost', r => { const m = r.request().url().match(/firebasejs\/[\d.]+\/firebase-([\w-]+)\.js/); return r.fulfill({headers: {'access-control-allow-origin': '*'}, contentType: m || r.request().url().endsWith('.js') ? 'text/javascript' : 'text/html', body: m ? FB[m[1]] : ''}); });
      const p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => erros.push(e.message));
      await c.addInitScript(([it, fora]) => { if (localStorage.robo) return; localStorage.robo = 1; if (fora) return; localStorage['mt.nuvem'] = JSON.stringify({uid: '', visto: 0, env: {}, dentro: 1}); localStorage['mt.items'] = JSON.stringify(it); }, [semente(), !!t.fora]);
      /* sem conta conectada: o app segue com o que está no aparelho */
      if (!t.fora) await c.route(/firebasejs/, r => r.abort());
      await p.goto(url); await p.waitForFunction(() => !document.querySelector('.chega'));
      await (t.f || t)(p, url);
      if (erros.length) throw Error(erros.join(' | '));
      console.log('  ok', nome);
    } catch (e) { falhou++; console.error('  FALHOU', nome + ':', e.message); }
    await c.close();
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (fila.length) await um(fila.shift()); }));
  await b.close(); servidor.close(); process.exit(falhou ? 1 : 0);
})();
