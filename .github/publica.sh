#!/usr/bin/env bash
# Monta a pasta publicada e o versao.json que o app consulta ao abrir.
# Uso: .github/publica.sh <pasta de saída> <versão>
set -euo pipefail
saida=$1 versao=$2
arquivos=(index.html app.css js/*.js letras/*.woff2 manifest.webmanifest icone-halter-192.png icone-halter-512.png icone-halter-recorte-512.png sukuna.mp3)
# baixados só quando a pessoa liga o modo Deadpool ou o cronômetro flutuante
extras=(deadpool.mp3 deadpool2.mp3 deadpool3.mp3 deadpool4.mp3 flutua-mickey.webm flutua-deadpool.webm)
arquivos+=("${extras[@]}")
mkdir -p "$saida"
# as imagens de telas/ só aparecem na janela de instalação do Android; o app não guarda
cp --parents "${arquivos[@]}" telas/*.png sw.js "$saida/"
# cada parte do app leva o próprio hash no endereço: na primeira visita, sem o sw.js, o navegador nunca junta partes de versões diferentes
for f in app.css js/*.js; do sed -i "s|\"$f\"|\"$f?v=$(sha256sum "$f" | cut -c1-12)\"|" "$saida/index.html"; done
(cd "$saida" && sha256sum "${arquivos[@]}") |
  jq -Rn --arg v "$versao" --arg x "${extras[*]}" '{v: $v, arquivos: ([inputs | split("  ") | {(.[1]): .[0]}] | add), extras: ($x | split(" "))}' > "$saida/versao.json"
