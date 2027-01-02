# Mickey

Aplicativo de treino para celular, gamificado como um RPG e com um treinador ranzinza que cobra em voz alta. O nome é uma homenagem ao treinador do Rocky.

## O que ele faz

- **Treinos:** ficha por dia da semana, exercício por exercício, com carga, repetições por série, conjugados, drop e rest-pause. O número de séries de aquecimento é escolhido em cada exercício.
- **Primeiro uso:** a pessoa diz em que dias treina e o app monta de 1 a 6 dias de treino, já nos dias certos. Também dá para criar do zero ou colar a ficha em texto.
- **Colar ficha:** lê textos como "Supino reto 4x8-12 90s", com títulos de treino e dias da semana. Mostra o que entendeu, aponta as linhas que não entendeu e só grava depois da confirmação.
- **Cartão do treino:** no fim, "Compartilhar treino" gera uma imagem de 1080 x 1350 no próprio aparelho, sem nome, foto nem e-mail.
- **Cargas:** últimas cargas de cada exercício, sugestão de progressão, aviso de carga fora do comum e gráfico de evolução.
- **Descanso:** cronômetro que começa ao marcar a série e avisa com vibração, gongo e a fala do Mickey. A barra fica presa ao menu e mostra a próxima série; com todas as séries feitas, vira o botão Concluir treino, e a tela fica acesa durante o treino.
- **Plano de carga:** em cada exercício, uma faixa diz se é hora de subir, quantas repetições faltam ou se você está abaixo do que já fez. A regra é a progressão dupla: chegue ao topo das repetições em todas as séries, suba um passo de carga e recomece do mínimo. Se o próximo peso for mais de 10% maior, o app pede 2 repetições a mais antes. Se a meta de repetições aumenta ou a pessoa volta depois de muitos dias, a carga já vem reduzida na tabela. Quem baixa a carga por dor, lesão ou técnica não é cobrado, e série com dor não vale recorde. A regra fica em `plano()`, em `js/carga.js`.
- **Cardio:** registro ao vivo ou manual, com distância, ritmo e XP. Enquanto conta, o tempo aparece na aba do menu, e dá para continuar depois de terminar sem querer.
- **Calculadora de anilhas:** no Cronômetro e no menu dos exercícios com barra.
- **Jogo:** XP, níveis, ranks de E a S, missões ligadas ao plano da ficha, sequência com proteção, chefe do mês, atributos e títulos. As regras estão em [Regras do jogo](#regras-do-jogo).
- **Missões:** 36 missões de nível em 12 fases, 8 trilhas de cardio com 5 paradas e 11 ultra missões. As regras estão em [Missões de uma vez só](#missões-de-uma-vez-só).
- **Grupos:** até 5 grupos de até 30 amigos, com convite por link, conversa, foto do treino e placar por dias treinados. As regras estão em [Grupos](#grupos).
- **Música do treino:** com o Spotify ligado, a música que está tocando aparece numa linha fina no treino, e o fundo ganha a cor da capa. Ela também vai no post da foto. As regras estão em [Música do treino](#música-do-treino).
- **Modo Deadpool:** em Perfil, Configurações. Troca as cores, a logo, os nomes do jogo e a voz do app inteiro por 874 falas do Deadpool, uma para cada momento. As falas têm palavrão. Os dados e as regras não mudam.
- **Atalhos do ícone:** no Android, segurar o ícone do app instalado abre "Treino de hoje" ou "Cronômetro".
- **Treino esquecido:** em Evolução, tocar num dia vazio da última semana registra o treino daquele dia, com as últimas cargas, e abre a correção.
- **Peso do corpo:** em Evolução, opcional. Um registro por dia (`k: 'p'`), fora do XP, dos grupos e do ranking.
- **Troca de exercício:** mostra primeiro o mesmo movimento (`MOVS`) e o equipamento. O menu do exercício também abre uma busca de vídeos no YouTube.
- **Agenda:** em Configurações, cria um arquivo `.ics` com os dias de treino das fichas.
- **Tela larga:** a partir de 900 pixels, o menu vai para o lado e o início fica em duas colunas.
- **Relatório:** resumo de 2, 4, 8 ou 12 semanas, com cópia em texto.

## Regras do jogo

Tudo sai do histórico, em `jogo()`: corrigir ou apagar um treino refaz a conta. Só dois dados são gravados: `pl` em cada treino (quantos dias o plano tinha naquele momento) e o registro `pausaJ` (trechos de pausa).

**Virada:** treinos até 3/1/2027 seguem a conta antiga. A partir de segunda, 4/1/2027 (`VIRADA`), valem as regras abaixo. O custo por nível novo vale para todo o histórico e nunca passa do antigo, então ninguém perde nível.

| Regra | Valor |
|---|---|
| Custo do nível L | o menor entre 300 + 100 × L e 2.300 XP |
| Séries | 10 XP, aquecimento 4, drop ou rest-pause mais 10, até 300 XP por dia |
| Treino completo | 100 XP, uma vez por dia, com 8 séries ou mais |
| Recorde | 50 XP, até 2 por dia, com o mínimo de repetições da meta. No conjugado, cada exercício conta |
| Cardio | 4 XP por minuto, até 60 min por dia e 150 por semana. Recorde de distância a partir de 10 min, no mesmo limite de 2 por dia |
| Cumpra seu plano | 250 XP; falta de 1 dia rende 125 em planos de 3 dias ou mais. Plano de 1 dia vale 125 |
| Outras missões da semana | 2 recordes, 75 XP; 60 min de cardio, 75 XP; desafio da semana, 75 XP |
| Chefe do mês | 300 XP e medalha com 75% dos treinos do plano, a partir de janeiro de 2027. No mínimo 3 treinos |

- **Plano:** número de dias da semana marcados nas fichas, até 6. Sem dias marcados, 3. Vale o plano do primeiro treino da semana (ou do mês, no chefe), para mudar a ficha não mexer no passado. Um dia conta com 3 séries ou mais.
- **Sequência:** semanas seguidas com o plano cumprido. A semana que falha é protegida, nesta ordem: pausa; semana leve, com pelo menos metade do plano, uma a cada 4 semanas; Curativo. Semana protegida não soma nem zera. Começa com 1 Curativo, ganha outro a cada 4 semanas cumpridas e guarda até 2. Nas semanas antigas a meta é 3 dias.
- **Pausa:** em Configurações. Congela a sequência e reduz a meta do chefe em até metade.
- **Desafio da semana:** sai de `DESAFIOS`, na ordem, igual para todo mundo. A conta do passado usa a mesma lista: mudar, reordenar ou acrescentar um item muda o XP de semanas antigas.
- **Títulos:** cada um tem um identificador fixo em `TIT`; nome e descrição mudam com o modo. Os secretos têm uma dica no lugar do nome até serem ganhos. Título não dá XP.
- **Festa:** `festa()` decide o que comemorar. Rank, título e chefe ganham tela cheia; nível mostra o número.

### Missões de uma vez só

Também saem do histórico, em `extras()`, e nada é gravado. O que a pessoa já tinha feito conta.

| Tipo | Regra | XP |
|---|---|---|
| Nível (`FASES`) | 12 fases, do nível 1 ao 70, com 3 missões cada. A fase só paga depois de abrir | 50 a 400 cada |
| Trilhas (`TRILHAS`) | Corrida, caminhada, bike, tempo total, escada/elíptico/corda, natação, constância e variedade, com 5 paradas | 50 a 250 cada |
| Ultra (`ULTRAS`) | Metas longas, algumas com várias partes, como as sete esferas | 600 a 1.200 cada |

Esse XP vale para o nível e o XP total. Fica fora do XP da semana, para ninguém subir no ranking por algo feito meses antes. Corrigir ou apagar um registro refaz a conta, e a missão pode deixar de estar cumprida. Nenhuma missão pede treino em dias seguidos nem acima dos tetos diários.

## Grupos

- **Placar:** um dia conta quando a pessoa posta um treino com foto. Dois treinos no mesmo dia contam um. O número sai dos posts, em `grPlacar()`, e nunca é informado por ninguém. Dá para postar até 2 dias depois.
- **Camada de dados:** `js/grupos-dados.js`, com o estado em `GR`. As telas só usam as funções dele, e o formato de cada dado está no comentário do começo do bloco.
- **Busca:** não há aviso em tempo real. Com o grupo aberto, o app busca o que mudou a cada 15 segundos; fora dele, só ao abrir ou voltar para a frente.
- **Sem internet:** o post entra numa fila no aparelho e vai sozinho depois. O id é escolhido antes, então reenviar não duplica.
- **Convite:** o link é `?g=CÓDIGO`. Gerar outro convite ou remover alguém troca o código, e o antigo para de valer.
- **Quem sai:** os posts e fotos da pessoa são apagados do grupo. Se o dono sai, quem entrou primeiro assume. Se estava sozinho, o grupo é apagado. Quem é removido some da tela, mas os posts só são apagados com a conta dele ou com o grupo.
- **Fotos:** JPEG de até 960 pixels e 200 KB, no próprio Firestore, porque o plano gratuito não inclui o Cloud Storage. Cada pessoa apaga as próprias depois de cerca de 180 dias, e o dia continua no placar.

| No Firestore | Conteúdo |
|---|---|
| `convites/{código}` | Grupo, nome e dono. Só abre quem sabe o código |
| `grupos/{gid}` | `n` nome, `d` dono, `c` código atual, `q` pessoas, `z` quem entrou ou saiu por último |
| `.../membros/{uid}` | Apelido, miniatura, nível, rank, treinos e quando entrou |
| `.../rotinas/{uid}` | Fichas da pessoa em JSON |
| `.../posts/{pid}` | Treino (`k` t) ou mensagem (`k` m). O id do treino é `uid_AAAA-MM-DD`, com `_2` e `_3` para os seguintes |
| `.../fotos/{pid}` | A foto do treino |

As regras garantem que só membro lê, que ninguém escreve por outra pessoa, que o treino chega com foto e na data certa, que a foto não é trocada e que o grupo não passa de 30 pessoas. Elas não garantem que a foto seja mesmo de um treino, nem o limite de 5 grupos por pessoa, que fica no app.

Uma estimativa para 10 pessoas ativas, cada uma com o grupo aberto 20 minutos por dia: 4 mil leituras (8% da cota diária gratuita), 150 gravações (menos de 1%), 165 MB guardados (16%) e 460 MB de tráfego por mês (5%).

## Música do treino

- **Ligar a conta:** em Configurações. O login é o PKCE do Spotify, sem servidor e sem chave secreta. O único acesso pedido é `user-read-currently-playing`. O Client ID fica na constante `SPOTIFY` de `js/spotify.js`; vazia, a opção de ligar some e o resto funciona.
- **Limite do Spotify:** no plano pessoal, só entram o dono do app no painel do Spotify, que precisa ter Premium, e mais 5 contas, liberadas uma a uma em User Management. As outras recebem 403, e o app avisa.
- **Sem ligar a conta:** no Android, com o app instalado, Compartilhar no Spotify mostra o Mickey (`share_target` no manifest). Também dá para colar o link ao postar. Pelo mesmo caminho, um texto com uma ficha abre a conferência de Colar ficha.
- **Busca:** só com o treino ou o cardio ao vivo na tela, no fim de cada música ou a cada 30 segundos. Com 429, espera.
- **Dados:** o acesso fica em `mt.sp` e as músicas dos últimos treinos em `mt.spm`, só no aparelho. O acesso vence 6 meses depois do login, e o app pede para ligar de novo. No post, a música vai em `j.m`, sem mudar `firestore.rules`.
- **Visual:** o Spotify pede a capa inteira, sem corte, filtro nem nada por cima, o símbolo dele junto e um link para a música. Mantenha isso ao mexer nessas telas.

## Fichas

- **Modelo:** `PLANOS` e `EXM`, em `js/fichas.js`. Cada item, como `sr4`, é um exercício e o número de séries. A partir de 3 dias, peito, costas, ombros, braços e pernas somam 10 séries ou mais por semana. É um critério do projeto, não uma prescrição.
- **Leitor de texto:** `leFicha()` devolve as fichas e as linhas não entendidas, sem gravar. Uma linha nova que ele deva aceitar entra como caso no teste do leitor.
- **Conjugado e técnica:** conjugado é um exercício com ` + ` no nome. A técnica sai da observação (drop, rest-pause); `tec` só é gravado quando a escolha da pessoa é diferente dela.

## Como rodar

O app é HTML, CSS e JavaScript puros, sem build e sem dependências para instalar. A voz é carregada por `fetch`, então abra por um servidor local:

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Atualização automática

A cada push na `main`, o workflow `publica.yml` monta o app, abre num navegador sem internet, faz um treino curto nos dois modos e só publica no GitHub Pages se tudo passar. São três etapas: `monta`, `testa` e `publica`; o pacote testado é o mesmo que vai ao ar. As actions ficam presas ao commit, e o Dependabot abre um pull request por mês com as versões novas. O mesmo teste roda nos pull requests, sem publicar. Para rodar no computador:

```bash
.github/publica.sh _site teste
cd .github/teste && npm ci && npx playwright install chromium
node revisa.js              # erros no código, sem abrir o app
node app.js ../../_site     # um treino curto, nos dois modos
node funcoes.js ../../_site # contas, regras e telas, com a internet simulada
```

A publicação inclui um `versao.json`, com o commit e o hash de cada arquivo. O `sw.js` consulta esse arquivo em toda abertura, sem depender da página, baixa só o que mudou e confere os hashes. A versão nova entra na abertura seguinte, ou na hora se nada estiver em andamento. Se uma versão sair com defeito, publicar a correção basta: o app se conserta na segunda abertura. Sem internet, abre a última versão baixada.

O primeiro acesso baixa cerca de 1,5 MB. As falas do Deadpool (16 MB) e os vídeos do cronômetro flutuante são extras: só são baixados quando a pessoa liga a opção, um por um, e ficam guardados. Eles aparecem em `arquivos` e em `extras` no `versao.json`, porque o `sw.js` antigo só conhece o primeiro.

Como artefato no Claude, essa atualização fica desligada, porque lá a página não pode acessar o GitHub.

Um arquivo novo em `js/` precisa entrar no `index.html`. Um endereço novo na internet precisa entrar na CSP do `index.html`, senão o navegador bloqueia. Qualquer outro arquivo novo precisa entrar na lista de `.github/publica.sh`: em `arquivos` se todos precisam dele, em `extras` se só uma opção usa.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Estrutura da página, lista das partes e a proteção de conteúdo (CSP) |
| `app.css` | Estilos dos dois modos |
| `js/` | O app em partes. São scripts comuns, que dividem o mesmo escopo: a ordem no `index.html` importa. `base` e `dados` vêm primeiro, `inicio` por último |
| `letras/` | As três fontes, guardadas com o app (licença OFL) |
| `telas/` | Imagens que o Android mostra na janela de instalação |
| `sukuna.mp3` | As 24 falas em um só áudio; o início e a duração de cada uma ficam na constante `VOZ` de `js/voz.js` |
| `deadpool.mp3`, `deadpool2.mp3`, `deadpool3.mp3`, `deadpool4.mp3` | As 874 falas do modo Deadpool, um MP3 curto depois do outro; a posição de cada uma fica em `VOZD`, e o momento em `FALASD` e `ZOA` |
| `sw.js` | Guarda o app no aparelho, para abrir sem internet, e baixa as versões novas |
| `manifest.webmanifest`, `icone-*.png` | Nome e ícone do app instalado. Ao trocar o ícone, mude o nome dos arquivos: o Chrome só percebe a troca pelo endereço. O `recorte` tem margem para o Android cortar em círculo |
| `firestore.rules` | Regras de acesso do Firestore, coladas no console do Firebase |
| `.github/` | Teste e publicação no GitHub Pages |

## Onde ficam os dados

Treinos e histórico ficam no `localStorage` do navegador. Quando o app roda como artefato no Claude, ele também sincroniza com a conta da pessoa. Fora do Claude, limpar os dados do navegador apaga o histórico. Em Configurações, "Cópia dos treinos" salva uma cópia em arquivo e a traz de volta, também em outro aparelho. O arquivo é conferido por inteiro antes de gravar: com um valor errado, nada muda. Se a memória do aparelho encher, um aviso fixo oferece salvar uma cópia.

Tudo o que vem de arquivo, da nuvem ou do `localStorage` passa por `confere()`, em `js/dados.js`. Um campo novo com formato próprio deve entrar lá; os que ela não conhece passam sem os sinais `<`, `>` e `"`. Registros que não abrem vão para `mt.ruins`, em vez de travar o app.

No app público, a primeira tela é a de entrada: com Google ou com e-mail e senha (Firebase Authentication). Depois do primeiro login o app abre direto, também sem internet. Os treinos são copiados para o Firestore, em `pessoas/{uid}/itens`, e voltam em outro aparelho. Se a primeira busca num aparelho novo falhar, o app avisa e oferece tentar de novo, em vez de abrir vazio. Durante um treino, as séries vão para a nuvem juntas, a cada 2 minutos, ao terminar ou ao sair do app. As regras em `firestore.rules` só deixam cada pessoa ler e gravar os próprios treinos. A configuração do projeto fica na constante `NUVEM` de `js/conta.js`; com `null`, o app abre sem login.

O ranking global fica em `ranking/{uid}` e só recebe quem escolhe participar, com um apelido: nível, XP, número de treinos e XP da semana. Os números são calculados no aparelho. As regras barram semana futura, nível impossível para o XP e nome sem letras, mas não garantem que os números sejam verdadeiros. O filtro de palavrões (`apelidoOk()`) fica no app.

Cada pessoa pode ocultar outra, só no próprio aparelho, ou denunciar. As denúncias ficam em `denuncias/{quem denuncia}_{denunciado}` e só aparecem no console do Firebase. Os motivos são `nome`, `imita` e `pontos`.

Mudanças em `firestore.rules` precisam ser coladas no console do Firebase. O app funciona com as regras antigas, mas sem as denúncias e sem os grupos.

Para apagar a conta, o app pede o login de novo antes de remover qualquer coisa. A tela Privacidade, na entrada e nas Configurações, diz o que é guardado e como apagar: mantenha-a de acordo com o app.

Nenhum dado pessoal ou de treino faz parte deste repositório.

## Limitações

- O alarme é confiável com o app aberto e a tela ligada. Com a tela bloqueada, o Android pode silenciá-lo.
- A vibração depende do suporte do navegador.

## Créditos

- Áudio das falas fornecido pelo autor do projeto.
- As referências a personagens de anime são homenagens em texto. Os personagens pertencem aos seus autores.
- O modo Deadpool é uma homenagem de fã, sem ligação com a Marvel. A máscara foi desenhada em SVG para este app.
