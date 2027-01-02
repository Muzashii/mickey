/* Procura erros no código sem abrir o app: nome que não existe, constante trocada, chave repetida e código morto.
   As partes de js/ dividem o mesmo escopo, na ordem do index.html, então são lidas aqui como um arquivo só. Uso: node revisa.js */
const {Linter} = require('eslint'), js = require('@eslint/js'), globals = require('globals'), fs = require('fs'), path = require('path');
const raiz = path.resolve(__dirname, '../..'), html = fs.readFileSync(raiz + '/index.html', 'utf8');
const partes = [...html.matchAll(/<script defer src="(js\/[\w-]+\.js)">/g)].map(m => m[1]);
const fora = fs.readdirSync(raiz + '/js').map(f => 'js/' + f).filter(f => !partes.includes(f));
if (!partes.length || fora.length) { console.error('Falta no index.html:', fora.join(', ') || 'todas as partes'); process.exit(1); }
const regras = {...js.configs.recommended.rules, 'no-empty': 0, 'no-cond-assign': 0, 'no-control-regex': 0, 'no-misleading-character-class': 0, 'no-sparse-arrays': 0, 'no-unused-vars': [2, {args: 'none', caughtErrors: 'none', ignoreRestSiblings: true}], 'no-useless-assignment': 0, 'preserve-caught-error': 0};
const ve = (codigo, g, tipo = 'script') => new Linter().verify(codigo, {languageOptions: {ecmaVersion: 'latest', sourceType: tipo, globals: g}, rules: regras});
let total = 0;
const mostra = (l, onde) => { for (const e of l) { total++; console.log(`${onde(e.line)}:${e.column} ${e.message} (${e.ruleId})`); } };
const textos = partes.map(f => fs.readFileSync(path.join(raiz, f), 'utf8').replace(/\n*$/, '\n'));
/* uma função com chaves em volta, para o que ninguém usa também aparecer */
mostra(ve('(()=>{\n' + textos.join('') + '})()', globals.browser), n => { let k = 0; n--; while (n > textos[k].split('\n').length - 1) n -= textos[k++].split('\n').length - 1; return partes[k] + ':' + n; });
mostra(ve(fs.readFileSync(raiz + '/sw.js', 'utf8'), globals.serviceworker), n => 'sw.js:' + n);
/* id procurado com $('…') que nenhuma tela cria: parte do index.html que sumiu */
const tudo = html + textos.join('');
for (const id of new Set([...tudo.matchAll(/\$\('([\w-]+)'\)/g)].map(m => m[1])))
  if (!new RegExp(`id=["']?${id}\\b`).test(tudo) && tudo.split(`'${id}'`).length == tudo.split(`$('${id}')`).length) { total++; console.log(`$('${id}') não existe em nenhuma tela`); }
console.log(total ? total + ' problema(s)' : `  ok código revisado, ${partes.length} partes`);
process.exit(total ? 1 : 0);
