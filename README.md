# Mickey

Aplicativo de treino para celular, gamificado como um RPG e com um treinador ranzinza que cobra em voz alta. O nome é uma homenagem ao treinador do Rocky.

## O que ele faz

- **Treinos:** ficha por dia da semana, exercício por exercício, com carga, repetições por série, conjugados, aquecimento, drop e rest-pause.
- **Cargas:** últimas cargas de cada exercício, sugestão de progressão, aviso de carga fora do comum e gráfico de evolução.
- **Descanso:** cronômetro que começa ao marcar a série e avisa com vibração, gongo e a fala do Mickey.
- **Cardio:** registro ao vivo ou manual, com distância, ritmo e XP.
- **Jogo:** XP, níveis, ranks de E a S, missões da semana, atributos e títulos.
- **Modo Deadpool:** em Perfil, Configurações. Troca as cores, a logo e a voz do app inteiro por 203 falas do Deadpool, uma para cada momento. As falas têm palavrão. Os dados e as regras não mudam.
- **Relatório:** resumo de 2, 4, 8 ou 12 semanas, com cópia em texto.

## Como rodar

O app é uma página única, sem build e sem dependências para instalar. A voz é carregada por `fetch`, então abra por um servidor local:

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Aplicativo inteiro: estilos, telas e lógica |
| `sukuna.mp3` | As 24 falas em um só áudio; o início e a duração de cada uma ficam na constante `VOZ` do `index.html` |
| `deadpool.mp3` | As 203 falas do modo Deadpool, um MP3 curto depois do outro; a posição de cada uma fica em `VOZD`, e o momento em `FALASD` e `ZOA` |

## Onde ficam os dados

Treinos e histórico ficam no `localStorage` do navegador. Quando o app roda como artefato no Claude, ele também sincroniza com a conta da pessoa. Fora do Claude, limpar os dados do navegador apaga o histórico.

Nenhum dado pessoal ou de treino faz parte deste repositório.

## Limitações

- O alarme é confiável com o app aberto e a tela ligada. Com a tela bloqueada, o Android pode silenciá-lo.
- A vibração depende do suporte do navegador.

## Créditos

- Áudio das falas fornecido pelo autor do projeto.
- As referências a personagens de anime são homenagens em texto. Os personagens pertencem aos seus autores.
- O modo Deadpool é uma homenagem de fã, sem ligação com a Marvel. A máscara foi desenhada em SVG para este app.
