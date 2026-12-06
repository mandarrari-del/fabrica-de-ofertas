#!/usr/bin/env bash
# Instala as skills de terceiros usadas pela fábrica de ofertas, direto das fontes oficiais.
# Uso: bash instalar-terceiros.sh            (todas)
#      bash instalar-terceiros.sh design video social   (só os grupos pedidos)
set -u
DESTINO="${HOME}/.claude/skills"
mkdir -p "$DESTINO"
GRUPOS="${*:-design video social}"
quer() { case " $GRUPOS " in *" $1 "*) return 0;; *) return 1;; esac; }

command -v npx >/dev/null || { echo "Falta o Node.js (npx). Instale em https://nodejs.org e rode de novo."; exit 1; }
command -v git >/dev/null || { echo "Falta o git. No Mac: xcode-select --install"; exit 1; }

npx_skill() {  # repo  [skills...]
  local repo="$1"; shift
  local args=(-g -a claude-code -y)
  if [ "$#" -gt 0 ]; then for s in "$@"; do args+=(-s "$s"); done; else args+=(-s '*'); fi
  echo "→ $repo ${*:-(todas)}"
  npx -y skills add "$repo" "${args[@]}" || echo "  ⚠ não instalou $repo (veja a mensagem acima)"
}

git_skill() {  # repo  pasta-dentro-do-repo:nome ...
  local repo="$1"; shift
  local tmp; tmp="$(mktemp -d)"
  echo "→ $repo"
  if ! git clone --depth 1 "https://github.com/$repo.git" "$tmp/r" -q; then echo "  ⚠ não baixou $repo"; rm -rf "$tmp"; return; fi
  for par in "$@"; do
    local origem="${par%%:*}" nome="${par##*:}"
    if [ -e "$DESTINO/$nome" ]; then echo "  = $nome já existe, mantido"; continue; fi
    cp -R "$tmp/r/$origem" "$DESTINO/$nome" && rm -rf "$DESTINO/$nome/.git" && echo "  ✓ $nome"
  done
  rm -rf "$tmp"
}

if quer design; then
  npx_skill anthropics/skills frontend-design
  npx_skill nextlevelbuilder/ui-ux-pro-max-skill ui-ux-pro-max
fi
if quer video; then
  npx_skill heygen-com/hyperframes
  npx_skill remotion-dev/skills
  git_skill matheustillimt-tech/vortex-edicao .:vortex-edicao
fi
if quer social; then
  git_skill matheustillimt-tech/recriar-carrossel recriar-carrossel:recriar-carrossel recriar-carrossel-image-gen:recriar-carrossel-image-gen
fi

echo
echo "Pronto. Abra uma conversa NOVA no Claude Code para as skills aparecerem."
echo "Algumas pedem chaves próprias (veja o README de cada uma); cole no .env da skill, nunca no chat."
