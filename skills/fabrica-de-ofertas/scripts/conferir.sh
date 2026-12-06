#!/usr/bin/env bash
# Mostra quais skills da fábrica de ofertas estão instaladas.
D="${HOME}/.claude/skills"
ok() { [ -f "$D/$1/SKILL.md" ] && echo "  ✓ $1" || echo "  ✗ $1   ($2)"; }
echo "Do pacote:"
for s in fabrica-de-ofertas modelar-oferta funil-quiz-saude site-scroll-apple dash-traqueamento; do ok "$s" "rode o instalar.sh do repositório"; done
echo "Terceiros — design:";  ok frontend-design "instalar-terceiros.sh design"; ok ui-ux-pro-max "instalar-terceiros.sh design"
echo "Terceiros — vídeo:";   ok hyperframes "instalar-terceiros.sh video"; ok media-use "instalar-terceiros.sh video"; ok remotion-best-practices "instalar-terceiros.sh video"; ok vortex-edicao "instalar-terceiros.sh video"
echo "Terceiros — social:";  ok recriar-carrossel "instalar-terceiros.sh social"; ok recriar-carrossel-image-gen "instalar-terceiros.sh social"
echo "Programas:"
for p in node git ffmpeg cwebp; do command -v $p >/dev/null && echo "  ✓ $p" || echo "  ✗ $p"; done
