# Mickey

Aplicativo de treino para celular, gamificado como um RPG e com um treinador ranzinza que cobra em voz alta. O nome é uma homenagem ao treinador do Rocky.

## O que ele faz

- **Treinos:** ficha por dia da semana, exercício por exercício, com carga, repetições por série, conjugados, aquecimento, drop e rest-pause.
- **Cargas:** últimas cargas de cada exercício, sugestão de progressão, aviso de carga fora do comum e gráfico de evolução.
- **Descanso:** cronômetro que começa ao marcar a série e avisa com vibração, gongo e a fala do Mickey.
- **Cardio:** registro ao vivo ou manual, com distância, ritmo e XP.
- **Jogo:** XP, níveis, ranks de E a S, missões da semana, atributos e títulos.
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
| `mickey3.mp3` | As 60 falas em um só áudio; o início e a duração de cada uma ficam na constante `VOZ` do `index.html` |

## Onde ficam os dados

Treinos e histórico ficam no `localStorage` do navegador. Quando o app roda como artefato no Claude, ele também sincroniza com a conta da pessoa. Fora do Claude, limpar os dados do navegador apaga o histórico.

Nenhum dado pessoal ou de treino faz parte deste repositório.

## Limitações

- O alarme é confiável com o app aberto e a tela ligada. Com a tela bloqueada, o Android pode silenciá-lo.
- A vibração depende do suporte do navegador.

## Créditos

- Voz gerada por computador com o modelo aberto [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (licença Apache 2.0). Não imita nem clona nenhum dublador.
- As referências a personagens de anime são homenagens em texto. Os personagens pertencem aos seus autores.
