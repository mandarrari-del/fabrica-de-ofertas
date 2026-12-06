# Conferir e publicar

## Conferir (sempre, antes de mostrar)

```bash
cd kit && npm install          # primeira vez: instala o puppeteer-core (usa o Chrome que já está no computador)
node kit/checar.mjs caminho/index.html
```

O relatório (`checagem/relatorio.md`) mostra, no computador e no celular:

| Item | Bom | Se passar |
|---|---|---|
| Peso baixado | até 15 MB / 8 MB | menos quadros, largura menor, `--qualidade 65` |
| Maior travada na rolagem | até 50 ms | menos quadros ou largura menor |
| Canvas vazio | nenhum | caminho de `midia` ou `quadros` errado no config |
| Arquivos quebrados / erros | nenhum | ver o caminho que aparece |

Depois, **olhe os prints** de `checagem/`: texto encostando no vídeo, palavra sozinha na linha, botão cortado no celular, contraste.

Teste também com o movimento reduzido ligado (Mac: Ajustes → Acessibilidade → Tela → Reduzir movimento): a página tem que continuar legível.

## Publicar (só quando o usuário pedir)

O site é estático: qualquer hospedagem de arquivos serve.

- **Cloudflare Pages** (recomendado, grátis): `npx wrangler pages deploy . --project-name=meu-site` dentro da pasta do site. Na primeira vez abre o login no navegador.
- **Netlify**: arrastar a pasta em https://app.netlify.com/drop.
- **Vercel**: `npx vercel --prod` na pasta.

Domínio próprio: no painel da hospedagem, "Custom domain", e criar no registro do domínio o CNAME que ela mostrar.

Depois de no ar: rode `node kit/checar.mjs https://seu-dominio` e abra no celular de verdade.
