/* Robô que abre o app já montado por publica.sh, sem internet, e faz um treino curto nos dois modos.
   Se algo falhar, a versão não é publicada. Uso: node app.js <pasta _site>
   Os passos usam data-a e os dados guardados, não o visual, para uma tela nova não quebrar o teste à toa. */
const {chromium} = require('playwright'), fs = require('fs'), http = require('http'), path = require('path');
const pasta = path.resolve(process.argv[2] || '_site');
const TIPO = {html: 'text/html', css: 'text/css', woff2: 'font/woff2', js: 'text/javascript', mp3: 'audio/mpeg', png: 'image/png', webm: 'video/webm', webmanifest: 'application/manifest+json'};
let caiu = false;
const servidor = http.createServer((q, r) => {
  if (caiu) return q.socket.destroy();
  const f = path.join(pasta, decodeURIComponent(q.url.split('?')[0]).replace(/^\/mickey\//, '') || 'index.html');
  if (!f.startsWith(pasta) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'Content-Type': TIPO[f.split('.').pop()] || 'application/json'});
  r.end(fs.readFileSync(f));
});
const confere = (nome, certo) => { if (!certo) throw Error(nome); console.log('  ok', nome); };

async function treino(b, url, dp) {
  const c = await b.newContext({viewport: {width: 412, height: 915}, hasTouch: true, isMobile: true, locale: 'pt-BR'});
  const p = await c.newPage(), erros = [];
  p.setDefaultTimeout(8000);
  p.on('pageerror', e => erros.push(e.message));
  /* endereço novo que ficou de fora da lista de permissões do index.html */
  p.on('console', m => /Content Security Policy/.test(m.text()) && erros.push(m.text()));
  /* aparelho que já entrou uma vez, com uma ficha para hoje */
  await c.addInitScript(dp => {
    if (localStorage.robo) return;
    localStorage.robo = 1;
    localStorage['mt.nuvem'] = JSON.stringify({uid: 'robo', visto: 0, env: {}, dentro: 1});
    localStorage['mt.items'] = JSON.stringify({
      tRobo: {id: 'tRobo', k: 't', nome: 'Treino do robô', cor: '#c8141e', ord: 1, dias: [new Date().getDay()], u: 1, ex: [{n: 'Supino reto', s: 2, r: '8-12', d: 30}]},
      cfg: {id: 'cfg', k: 'c', al: 'nada', auto: true, nick: 'Robô', dp, voz: false, u: 1}});
  }, dp);
  const itens = () => p.evaluate(() => Object.values(JSON.parse(localStorage['mt.items'])));
  const sessao = async () => (await itens()).find(i => i.k == 's' && !i.x);
  const visivel = s => p.locator(s).first().isVisible();
  const toca = l => l.first().click();
  try {
    await p.goto(url);
    await p.waitForFunction(() => !document.querySelector('.chega') && document.querySelector('#app').textContent.trim().length > 50);
    confere('abre com conteúdo', (await p.textContent('#app')).includes('Treino do robô'));

    /* tocar em começar pode abrir o treino direto ou uma prévia com outro botão de começar */
    await toca(p.locator('#app [data-a=comecar]'));
    for (let i = 0; i < 3 && !await p.locator('#app [data-a=ok]').count(); i++) {
      await p.waitForTimeout(400);
      const outro = p.locator('#dlg button, #app button').filter({hasText: /^\s*(Começar|Iniciar)/});
      if (!await p.locator('#app [data-a=ok]').count() && await outro.count()) await toca(outro);
    }
    await p.waitForSelector('#app [data-a=ok]');
    confere('treino aberto', !!await sessao());

    const feitas = async () => (await sessao()).ex.flatMap(e => e.sets).filter(q => q.ok).length;
    for (let n = 1; n <= 2; n++) {
      await toca(p.locator('#app [data-a=ok][aria-pressed=false]'));
      await p.waitForTimeout(900);
      if (await visivel('#dlg')) await p.keyboard.press('Escape'); /* perguntas opcionais */
      confere('série ' + n + ' marcada e gravada', await feitas() == n);
    }
    await p.reload();
    await p.waitForTimeout(800);
    confere('recarregar no meio mantém as séries', await feitas() == 2);
    if (!await p.locator('#app [data-a=fim]').count()) await toca(p.locator('#app [data-a=voltarS]'));
    await toca(p.locator('#app [data-a=fim]'));
    await p.waitForTimeout(500);
    if (!(await sessao()).fim && await visivel('#dlg')) await toca(p.locator('#dlg button').filter({hasText: /Terminar|Encerrar|Salvar/}));
    await p.waitForTimeout(500);
    confere('treino terminado', (await sessao()).fim > 0);

    /* a tela de fim pode esconder o menu */
    if (!await visivel('nav [data-v=cardio]')) await toca(p.locator('#app [data-a=tab][data-v=treino]'));
    for (const aba of ['cardio', 'tempo', 'hist', 'perfil', 'treino']) {
      await toca(p.locator(`nav [data-v=${aba}]`));
      await p.waitForTimeout(150);
      if (!(await p.textContent('#app')).trim()) throw Error('aba vazia: ' + aba);
    }
    confere('todas as abas abrem', true);

    await toca(p.locator('#app [data-a=mis]'));
    for (const v of ['t', 'u', 'n']) {
      await toca(p.locator(`#app .seg [data-a=mis][data-v=${v}]`));
      if (await p.locator('#app .card').count() < 5) throw Error('missões vazias: ' + v);
    }
    confere('missões de nível, trilhas e ultra abrem', true);

    /* a segunda abertura vem do aparelho: espera o sw.js guardar a versão e corta o servidor */
    await p.waitForFunction(async () => navigator.serviceWorker.controller && !!await (await caches.open('mickey-meta')).match(new URL('atual', location.href).href), null, {timeout: 30000});
    caiu = true;
    await p.reload();
    await p.waitForTimeout(1000);
    const s = await sessao();
    confere('abre sem internet com o treino salvo', (await p.textContent('#app')).trim().length > 50 && s.fim > 0 && await feitas() == 2);
    if (erros.length) throw Error('erros de JavaScript: ' + erros.join(' | '));
    confere('nenhum erro de JavaScript', true);
  } catch (e) {
    await p.screenshot({path: path.join(__dirname, 'falha-' + (dp ? 'deadpool' : 'normal') + '.png')}).catch(() => {});
    if (erros.length) console.error('  erros da página:', erros.join(' | '));
    throw e;
  } finally { caiu = false; await c.close(); }
}

(async () => {
  await new Promise(k => servidor.listen(0, k));
  const b = await chromium.launch({args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost']});
  let falhou = false;
  for (const dp of [false, true]) {
    console.log(dp ? 'Modo Deadpool' : 'Modo normal');
    try { await treino(b, `http://localhost:${servidor.address().port}/mickey/`, dp); }
    catch (e) { falhou = true; console.error('  FALHOU:', e.message); }
  }
  await b.close();
  servidor.close();
  process.exit(falhou ? 1 : 0);
})();
