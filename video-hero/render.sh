#!/usr/bin/env bash
# Renderiza o vídeo. Rode de dentro da pasta do projeto.
#
#   bash render.sh still [frame ...]   PNGs de frames-chave em out/stills/ (padrão: um por cena)
#   bash render.sh draft               MP4 rápido, meia resolução, sem motion blur  -> out/draft.mp4
#   bash render.sh final               MP4 final, resolução total, com motion blur  -> out/final.mp4
#   bash render.sh sheet               contact sheet de out/final.mp4 (ou draft)    -> out/sheet.png
#
# Variáveis opcionais: COMP (id da composição, padrão Main), CONCURRENCY (padrão: nº de núcleos)
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

MODE="${1:-draft}"; shift || true
COMP="${COMP:-Main}"
CHROMIUM="$(cat .chromium-path 2>/dev/null || true)"
CONC="${CONCURRENCY:-$(nproc)}"
mkdir -p out

# swangle = WebGL por software; é o que funciona sem GPU.
BROWSER_FLAGS=(--gl=angle --concurrency="$CONC")
[ -n "$CHROMIUM" ] && BROWSER_FLAGS+=(--browser-executable="$CHROMIUM" --chrome-mode=chrome-for-testing)

case "$MODE" in
  still)
    mkdir -p out/stills
    FRAMES=("$@")
    if [ ${#FRAMES[@]} -eq 0 ]; then
      # um frame por cena, perto do fim (85%): é quando as animações de entrada já assentaram.
      # Para checar o meio de um movimento, passe frames específicos: bash render.sh still 40 52 64
      mapfile -t FRAMES < <(node -e "
        const tl=require('./src/timeline.json');
        for(const s of tl.SCENES){console.log(Math.round((s.start+s.dur*0.85)*tl.fps))}
      ")
    fi
    for F in "${FRAMES[@]}"; do
      npx remotion still src/index.jsx "$COMP" "out/stills/f$(printf '%04d' "$F").png" --frame="$F" \
        --props='{"quality":"draft"}' "${BROWSER_FLAGS[@]}" 2>&1 | tail -1
    done
    ls out/stills
    ;;
  draft)
    npx remotion render src/index.jsx "$COMP" out/draft.mp4 --scale=0.5 --crf=24 \
      --props='{"quality":"draft"}' "${BROWSER_FLAGS[@]}"
    ;;
  final)
    npx remotion render src/index.jsx "$COMP" out/final_raw.mp4 --crf=12 --pixel-format=yuv420p \
      --codec=h264 --x264-preset=medium --audio-codec=aac --audio-bitrate=320k \
      --props='{"quality":"final"}' "${BROWSER_FLAGS[@]}"
    # O Remotion grava yuvj420p (faixa completa) com matriz BT.601 sem etiqueta de cor. Players e redes
    # sociais interpretam isso de formas diferentes e a cor da marca (um laranja, por exemplo) muda de tom.
    # Esta conversão entrega o padrão universal: yuv420p, faixa limitada, BT.709, etiquetado.
    ffmpeg -y -loglevel error -i out/final_raw.mp4 \
      -vf "scale=in_range=full:in_color_matrix=bt601:out_range=limited:out_color_matrix=bt709,format=yuv420p" \
      -c:v libx264 -preset slow -crf 14 \
      -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
      -c:a copy -movflags +faststart out/final.mp4
    rm -f out/final_raw.mp4
    echo "out/final.mp4"
    ;;
  sheet)
    SRC="out/final.mp4"; [ -f "$SRC" ] || SRC="out/draft.mp4"
    ffmpeg -y -loglevel error -i "$SRC" -vf "fps=2,scale=270:-1,tile=8x4:padding=6:color=0x111111" -frames:v 1 out/sheet.png
    echo "out/sheet.png"
    ;;
  *) echo "Modo desconhecido: $MODE"; exit 1 ;;
esac
