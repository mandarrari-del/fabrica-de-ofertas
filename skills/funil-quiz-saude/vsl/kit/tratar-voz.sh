#!/usr/bin/env bash
# Trata a voz (som de rádio/podcast, bom no celular) e mistura com a música, se houver.
# Não muda o tempo da fala (senão o texto do vídeo sai do sincronismo).
# Uso: bash kit/tratar-voz.sh [musica.mp3]     → saida/audio-final.m4a
set -e
VOZ=saida/voz-bruta.mp3
[ -f "$VOZ" ] || { echo "Falta $VOZ. Rode antes: node kit/voz.mjs gerar ..."; exit 1; }
EQ="highpass=f=90:poles=2,equalizer=f=125:t=q:w=0.9:g=3,equalizer=f=900:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1.2:g=2.5,highshelf=f=7000:g=-4,deesser=i=0.35,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=7"
MUS="${1:-musica.mp3}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VOZ")
if [ -f "$MUS" ]; then
  # música baixa, abaixa mais quando a voz fala (ducking), fade no fim
  ffmpeg -v error -y -i "$VOZ" -stream_loop -1 -i "$MUS" -filter_complex \
   "[0:a]$EQ,asplit=2[v][sc];[1:a]atrim=0:$DUR,loudnorm=I=-24,volume=-6dB,afade=t=out:st=$(echo "$DUR-2.5"|bc):d=2.5[m];[m][sc]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=300[md];[v][md]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5" \
   -c:a aac -b:a 192k saida/audio-final.m4a
  echo "Pronto: saida/audio-final.m4a (voz + música)"
else
  ffmpeg -v error -y -i "$VOZ" -af "$EQ,loudnorm=I=-14:TP=-1.5" -c:a aac -b:a 192k saida/audio-final.m4a
  echo "Pronto: saida/audio-final.m4a (só voz; ponha musica.mp3 na pasta para ter trilha)"
fi
