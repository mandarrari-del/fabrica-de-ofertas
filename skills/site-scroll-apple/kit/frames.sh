#!/usr/bin/env bash
# Transforma um vídeo numa sequência de quadros para a rolagem (estilo Apple).
#
# Uso:
#   kit/frames.sh entrada.mp4 nome-da-cena [opções]
# Opções:
#   --quadros N      quantos quadros no total (padrão 120; 90 a 180 fica bom)
#   --largura PX     largura da versão de computador (padrão 1280)
#   --celular PX     largura da versão de celular (padrão 720)
#   --qualidade Q    0 a 100 (padrão 72)
#   --inicio S       segundo de início (padrão 0)
#   --fim S          segundo de fim (padrão: fim do vídeo)
#   --saida PASTA    pasta "midia" do site (padrão: modelo/midia ao lado deste kit)
#
# Gera:  <saida>/<nome>/d/0001.webp…  (computador)
#        <saida>/<nome>/m/0001.webp…  (celular)
#        <saida>/<nome>/poster.jpg    (primeiro quadro, para carregar rápido)
#        <saida>/<nome>/info.json     ({ quadros, formato, largura, altura })
# Usa WebP (cwebp ou ffmpeg com libwebp). Sem nenhum dos dois, cai para JPG.
set -euo pipefail
export LC_ALL=C LC_NUMERIC=C

[ $# -ge 2 ] || { sed -n '2,20p' "$0"; exit 1; }
ENTRADA="$1"; NOME="$2"; shift 2
QUADROS=120; LARG=1280; CEL=720; QUAL=72; INI=0; FIM=""
AQUI="$(cd "$(dirname "$0")" && pwd)"; SAIDA="$AQUI/../modelo/midia"
while [ $# -gt 0 ]; do
  case "$1" in
    --quadros) QUADROS="$2"; shift 2;;  --largura) LARG="$2"; shift 2;;
    --celular) CEL="$2"; shift 2;;      --qualidade) QUAL="$2"; shift 2;;
    --inicio) INI="$2"; shift 2;;       --fim) FIM="$2"; shift 2;;
    --saida) SAIDA="$2"; shift 2;;      *) echo "opção desconhecida: $1"; exit 1;;
  esac
done
command -v ffmpeg >/dev/null || { echo "Precisa do ffmpeg (brew install ffmpeg)"; exit 1; }
[ -f "$ENTRADA" ] || { echo "Vídeo não encontrado: $ENTRADA"; exit 1; }
case "$NOME" in *[!a-z0-9-]*|"") echo "Nome da cena: só letras minúsculas, números e hífen"; exit 1;; esac

DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$ENTRADA")
[ -n "$FIM" ] || FIM="$DUR"
TRECHO=$(awk -v a="$INI" -v b="$FIM" 'BEGIN{printf "%.3f", b-a}')
FPS=$(awk -v q="$QUADROS" -v t="$TRECHO" 'BEGIN{printf "%.4f", q/t}')

DEST="$SAIDA/$NOME"
TMP="$(mktemp -d)"; trap 'rm -rf "${TMP:?}"' EXIT
mkdir -p "$DEST"
rm -rf "${DEST:?}/d" "${DEST:?}/m"; mkdir -p "$DEST/d" "$DEST/m"

if ffmpeg -hide_banner -encoders 2>/dev/null | grep -q libwebp; then MODO=ffwebp
elif command -v cwebp >/dev/null; then MODO=cwebp
else MODO=jpg; fi
EXT=webp; [ "$MODO" = jpg ] && EXT=jpg

gera () { # $1 = largura  $2 = pasta
  local L="$1" P="$2"
  local VF="fps=$FPS,scale=$L:-2:flags=lanczos"
  case "$MODO" in
    ffwebp) ffmpeg -v error -ss "$INI" -to "$FIM" -i "$ENTRADA" -vf "$VF" -frames:v "$QUADROS" -c:v libwebp -quality "$QUAL" "$P/%04d.webp";;
    jpg)    local QJ=$(( (100 - QUAL) / 10 + 2 )); ffmpeg -v error -ss "$INI" -to "$FIM" -i "$ENTRADA" -vf "$VF" -frames:v "$QUADROS" -q:v "$QJ" "$P/%04d.jpg";;
    cwebp)  rm -f "$TMP"/*.png
            ffmpeg -v error -ss "$INI" -to "$FIM" -i "$ENTRADA" -vf "$VF" -frames:v "$QUADROS" "$TMP/%04d.png"
            for f in "$TMP"/*.png; do cwebp -quiet -q "$QUAL" -m 5 "$f" -o "$P/$(basename "${f%.png}").webp"; done;;
  esac
}
echo "Gerando $QUADROS quadros de \"$NOME\" ($MODO, ${TRECHO} s)…"
gera "$LARG" "$DEST/d"
gera "$CEL" "$DEST/m"
ffmpeg -v error -y -ss "$INI" -i "$ENTRADA" -frames:v 1 -vf "scale=$LARG:-2" -q:v 4 "$DEST/poster.jpg"

N=$(ls "$DEST/d" | wc -l | tr -d ' ')
W=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$DEST/d/0001.$EXT" 2>/dev/null || echo 0)
H=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$DEST/d/0001.$EXT" 2>/dev/null || echo 0)
printf '{ "quadros": %s, "formato": "%s", "largura": %s, "altura": %s }\n' "$N" "$EXT" "$W" "$H" > "$DEST/info.json"

PD=$(du -sk "$DEST/d" | cut -f1); PM=$(du -sk "$DEST/m" | cut -f1)
echo "Pronto: $N quadros · computador $((PD/1024)),$(( (PD%1024)*10/1024 )) MB · celular $((PM/1024)),$(( (PM%1024)*10/1024 )) MB"
[ "$PD" -gt 15360 ] && echo "⚠️  Acima de 15 MB no computador: reduza --quadros, --largura ou --qualidade."
[ "$PM" -gt 6144 ]  && echo "⚠️  Acima de 6 MB no celular: reduza --quadros, --celular ou --qualidade."
echo "No config.js: midia: \"midia/$NOME\", quadros: $N"
