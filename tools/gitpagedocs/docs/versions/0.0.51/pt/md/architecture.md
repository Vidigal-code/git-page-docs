# Arquitetura

O projeto e organizado por fronteiras de feature e responsabilidades do runtime.

## Pacotes

- **frontend/** — visualizador Next.js (Feature-Sliced: app / widgets / features / entities / shared); export estatico.
- **cli/** — o bin publicado `gitpagedocs`. `cli/src/` guarda os comandos (`commands/`), as conversas que eles compartilham (`flows/`) e o que eles usam (`ai/`, `config/`, `site/`, `publish/`, `ui/`); o gerador do site inicial continua em `builders/`, `content/` e `data/`.
- **tools/** — `@gitpagedocs/tools`: ai/ security/ crypto/ cache/ config/ logger/ errors/ filesystem/ documentation/ i18n/ ports/.
- **mcp/** — `@gitpagedocs/mcp`: ferramentas + recursos MCP que delegam ao tools/.

## Modulos principais (frontend)

- `frontend/src/app/[[...repo]]/page.tsx` — parser de rota, generateStaticParams, seleção de shell.
- `frontend/src/entities/docs/api/load-docs-data.ts` — config local/remota, versão, parse markdown, layouts + temas.
- `frontend/src/widgets/docs-shell/docs-shell.tsx` — UI, estado idioma/versão/tema, sync de URL, montagem do chat de IA.

## Segurança: credenciais de IA só de sessão

O console `/ai` e o chat drawer exigem uma senha local que deriva (PBKDF2) uma chave AES-256-GCM; as chaves ficam criptografadas na memória da página e só são descriptografadas a cada requisição. Após `site.aiChatAutoLockSeconds` segundos sem uso (padrão 10; `0` desativa), as conversas, as chaves e a senha são apagadas. O cadeado do chat só bloqueia: chaves e conversas ficam criptografadas até a senha ser digitada. Com `site.aiChatEraseOnLock: false`, o cofre criptografado fica no `sessionStorage` até a aba fechar e só a senha é pedida de novo. Com `site.aiChatServer`, a chave do provedor fica no seu servidor e nunca chega ao navegador. Na CLI, a chave nunca é gravada em disco: vem da variável de ambiente do provedor ou de um prompt mascarado, fica selada em memória naquela execução e é destruída quando o comando termina; chaves guardadas por versões anteriores são apagadas na execução seguinte. Todo provedor recebe a chave em um cabeçalho da requisição, nunca na URL.

## Fluxo de dados

1. A rota chega (`/owner/repo/v/x.y.z` ou equivalente local)
2. O config e resolvido (local ou remoto)
3. Config de versão sobrescreve rotas/menus base
4. Markdown e carregado e convertido para HTML
5. Template de layout e resolvido e aplicado em CSS vars
6. Shell renderiza conteúdo e controles

## Pontos de resiliencia

- fallback de carga para layouts/templates
- carregamento de markdown por idioma com fallback de erro
- sincronização de linguagem/versão/tema via localStorage

> Versão: 0.0.51
