# Skills de terceiros que a fábrica usa

Elas **não vêm copiadas** neste repositório: cada uma é baixada da fonte oficial pelo `scripts/instalar-terceiros.sh`, com a licença e as atualizações do autor. Leia o README de cada uma antes de usar.

| Grupo | Skill | Para quê | Fonte | Como instala |
|---|---|---|---|---|
| design | `frontend-design` | direção visual que não parece template | [anthropics/skills](https://github.com/anthropics/skills) | `npx skills add` |
| design | `ui-ux-pro-max` | paletas, fontes, padrões de UX por tipo de produto | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `npx skills add` |
| video | `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use` e outras | vídeo feito em HTML (VSL, anúncio, legenda, trilha) | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | `npx skills add` |
| video | `remotion-*` | vídeo em React (alternativa ao HyperFrames) | [remotion-dev/skills](https://github.com/remotion-dev/skills) | `npx skills add` (Remotion tem licença própria para empresas: veja `remotion-license`) |
| video | `vortex-edicao` | edição de vídeo gravado (cortes, motions, trilha) | [matheustillimt-tech/vortex-edicao](https://github.com/matheustillimt-tech/vortex-edicao) | `git clone` |
| social | `recriar-carrossel`, `recriar-carrossel-image-gen` | recriar um carrossel que já engajou, com conteúdo novo | [matheustillimt-tech/recriar-carrossel](https://github.com/matheustillimt-tech/recriar-carrossel) | `git clone` |

Algumas pedem chaves próprias (ElevenLabs, Google AI Studio, OpenRouter, Pexels). Elas ficam no `.env` de cada skill, preenchido pela pessoa; nunca no chat.

Fora do pacote: o **Muse** (gerador de vídeo da Meta) é usado direto no app, não é skill.
