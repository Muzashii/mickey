#!/usr/bin/env bash
# Monta a pasta publicada e o versao.json que o app consulta ao abrir.
# Uso: .github/publica.sh <pasta de saída> <versão>
set -euo pipefail
saida=$1 versao=$2
arquivos=(index.html manifest.webmanifest icone-halter-192.png icone-halter-512.png icone-halter-recorte-512.png sukuna.mp3)
# baixados só quando a pessoa liga o modo Deadpool ou o cronômetro flutuante
extras=(deadpool.mp3 deadpool2.mp3 deadpool3.mp3 deadpool4.mp3 flutua-mickey.webm flutua-deadpool.webm)
arquivos+=("${extras[@]}")
mkdir -p "$saida"
cp "${arquivos[@]}" sw.js "$saida/"
(cd "$saida" && sha256sum "${arquivos[@]}") |
  jq -Rn --arg v "$versao" --arg x "${extras[*]}" '{v: $v, arquivos: ([inputs | split("  ") | {(.[1]): .[0]}] | add), extras: ($x | split(" "))}' > "$saida/versao.json"
