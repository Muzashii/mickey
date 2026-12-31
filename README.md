# Mickey

Aplicativo de treino para celular, gamificado como um RPG e com um treinador ranzinza que cobra em voz alta. O nome é uma homenagem ao treinador do Rocky.

## O que ele faz

- **Treinos:** ficha por dia da semana, exercício por exercício, com carga, repetições por série, conjugados, aquecimento, drop e rest-pause.
- **Cargas:** últimas cargas de cada exercício, sugestão de progressão, aviso de carga fora do comum e gráfico de evolução.
- **Descanso:** cronômetro que começa ao marcar a série e avisa com vibração, gongo e a fala do Mickey. A barra mostra a próxima série, e a tela fica acesa durante o treino.
- **Plano de carga:** em cada exercício, uma faixa diz se é hora de subir, quantas repetições faltam ou se você está abaixo do que já fez. A regra é a progressão dupla: chegue ao topo das repetições em todas as séries, suba um passo de carga e recomece do mínimo. Se o próximo peso for mais de 10% maior, o app pede 2 repetições a mais antes. Quem baixa a carga por dor, lesão ou técnica não é cobrado. A regra fica em `plano()` no `index.html`.
- **Cardio:** registro ao vivo ou manual, com distância, ritmo e XP.
- **Jogo:** XP, níveis, ranks de E a S, missões ligadas ao plano da ficha, sequência com proteção, chefe do mês, atributos e títulos. As regras estão em [Regras do jogo](#regras-do-jogo).
- **Modo Deadpool:** em Perfil, Configurações. Troca as cores, a logo, os nomes do jogo e a voz do app inteiro por 719 falas do Deadpool, uma para cada momento. As falas têm palavrão. Os dados e as regras não mudam.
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
| Outras missões da semana | 2 recordes, 75 XP; 60 min de cardio, 75 XP |
| Chefe do mês | 300 XP e medalha com 75% dos treinos do plano, a partir de janeiro de 2027. No mínimo 3 treinos |

- **Plano:** número de dias da semana marcados nas fichas, até 6. Sem dias marcados, 3. Vale o plano do primeiro treino da semana (ou do mês, no chefe), para mudar a ficha não mexer no passado. Um dia conta com 3 séries ou mais.
- **Sequência:** semanas seguidas com o plano cumprido. A semana que falha é protegida, nesta ordem: pausa; semana leve, com pelo menos metade do plano, uma a cada 4 semanas; Curativo. Semana protegida não soma nem zera. Começa com 1 Curativo, ganha outro a cada 4 semanas cumpridas e guarda até 2. Nas semanas antigas a meta é 3 dias.
- **Pausa:** em Configurações. Congela a sequência e reduz a meta do chefe em até metade.
- **Títulos:** cada um tem um identificador fixo em `TIT`; nome e descrição mudam com o modo.
- **Festa:** `festa()` decide o que comemorar. Rank, título e chefe ganham tela cheia; nível mostra o número.

## Como rodar

O app é uma página única, sem build e sem dependências para instalar. A voz é carregada por `fetch`, então abra por um servidor local:

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Atualização automática

A cada push na `main`, o workflow `publica.yml` publica o app no GitHub Pages com um `versao.json` (commit e hash de cada arquivo). Ao abrir, o app consulta esse arquivo, baixa só o que mudou, confere os hashes e recarrega na versão nova. Durante um treino, cardio ou cronômetro ele não recarrega: a versão nova entra na próxima abertura. Sem internet, abre a última versão baixada.

Como artefato no Claude, essa atualização fica desligada, porque lá a página não pode acessar o GitHub.

Um arquivo novo do app precisa entrar na lista de `.github/publica.sh`.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Aplicativo inteiro: estilos, telas e lógica |
| `sukuna.mp3` | As 24 falas em um só áudio; o início e a duração de cada uma ficam na constante `VOZ` do `index.html` |
| `deadpool.mp3`, `deadpool2.mp3`, `deadpool3.mp3` | As 719 falas do modo Deadpool, um MP3 curto depois do outro; a posição de cada uma fica em `VOZD`, e o momento em `FALASD` e `ZOA` |
| `sw.js` | Guarda o app no aparelho, para abrir sem internet, e baixa as versões novas |
| `manifest.webmanifest`, `icone-*.png` | Nome e ícone do app instalado |
| `firestore.rules` | Regras de acesso do Firestore, coladas no console do Firebase |
| `.github/` | Publicação no GitHub Pages |

## Onde ficam os dados

Treinos e histórico ficam no `localStorage` do navegador. Quando o app roda como artefato no Claude, ele também sincroniza com a conta da pessoa. Fora do Claude, limpar os dados do navegador apaga o histórico. Em Configurações, "Cópia dos treinos" salva uma cópia em arquivo e a traz de volta, também em outro aparelho.

No app público, a primeira tela é a de entrada: com Google ou com e-mail e senha (Firebase Authentication). Depois do primeiro login o app abre direto, também sem internet. Os treinos são copiados para o Firestore, em `pessoas/{uid}/itens`, e voltam em outro aparelho. As regras em `firestore.rules` só deixam cada pessoa ler e gravar os próprios dados. A configuração do projeto fica na constante `NUVEM` do `index.html`; com `null`, o app abre sem login.

O ranking global fica em `ranking/{uid}` e só recebe quem escolhe participar: nome de jogador, nível, XP, número de treinos e XP da semana. Os números são calculados no aparelho, então o servidor não garante que sejam verdadeiros. Mudanças em `firestore.rules` precisam ser coladas no console do Firebase.

Nenhum dado pessoal ou de treino faz parte deste repositório.

## Limitações

- O alarme é confiável com o app aberto e a tela ligada. Com a tela bloqueada, o Android pode silenciá-lo.
- A vibração depende do suporte do navegador.

## Créditos

- Áudio das falas fornecido pelo autor do projeto.
- As referências a personagens de anime são homenagens em texto. Os personagens pertencem aos seus autores.
- O modo Deadpool é uma homenagem de fã, sem ligação com a Marvel. A máscara foi desenhada em SVG para este app.
