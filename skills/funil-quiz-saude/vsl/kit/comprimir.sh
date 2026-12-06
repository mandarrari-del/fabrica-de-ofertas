#!/usr/bin/env bash
# Deixa a VSL leve para a página (alvo < 25 MB, limite do Cloudflare Pages) e gera a imagem de capa.
# Uso: bash kit/comprimir.sh [saida/vsl.mp4]   → saida/vsl-web.mp4 e saida/vsl-capa.jpg
set -e
IN="${1:-saida/vsl.mp4}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
KBPS=$(python3 -c "print(max(600, min(3500, int(24*8*1024/$DUR - 160))))")
ffmpeg -v error -y -i "$IN" -c:v libx264 -preset slow -b:v ${KBPS}k -maxrate $((KBPS*2))k -bufsize $((KBPS*4))k -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart saida/vsl-web.mp4
ffmpeg -v error -y -ss 1 -i "$IN" -frames:v 1 -q:v 3 saida/vsl-capa.jpg
ls -lh saida/vsl-web.mp4 saida/vsl-capa.jpg
echo "Copie para o site: site/video/vsl.mp4 e site/video/vsl-capa.jpg, e em config.js: vsl: { src: 'video/vsl.mp4', capa: 'video/vsl-capa.jpg' }"
