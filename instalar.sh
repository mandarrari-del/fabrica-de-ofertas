#!/usr/bin/env bash
# Instala as skills da Fábrica de Ofertas no Claude Code.
# Uso: bash instalar.sh            (skills do pacote + todas as de terceiros)
#      bash instalar.sh --so-pacote  (só as skills deste repositório)
set -eu
AQUI="$(cd "$(dirname "$0")" && pwd)"
DESTINO="${HOME}/.claude/skills"
mkdir -p "$DESTINO"

echo "Skills do pacote:"
for s in "$AQUI"/skills/*/; do
  nome="$(basename "$s")"
  if [ -e "$DESTINO/$nome" ]; then
    echo "  = $nome já existe em $DESTINO (mantido; apague a pasta se quiser reinstalar)"
  else
    cp -R "$s" "$DESTINO/$nome" && echo "  ✓ $nome"
  fi
done

if [ "${1:-}" != "--so-pacote" ]; then
  echo
  echo "Skills de terceiros (das fontes oficiais):"
  bash "$AQUI/skills/fabrica-de-ofertas/scripts/instalar-terceiros.sh"
fi

echo
bash "$AQUI/skills/fabrica-de-ofertas/scripts/conferir.sh"
echo
echo "Abra uma conversa NOVA no Claude Code e digite /fabrica-de-ofertas"
