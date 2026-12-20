# FAQ

## Por que repositórios remotos não abrem localmente?

Verifique:

- `GITPAGEDOCS_REPOSITORY_SEARCH=true` no `.env`
- repositório alvo contem `gitpagedocs/config.json`
- paths markdown do repositório batem com seu config de rotas

## Por que rota de versão mostra conteúdo errado?

Verifique:

- `versionControl.versions[*].path` em `gitpagedocs/config.json`
- config da versão possui `routes` e `menusHeader` válidos
- markdown existe para cada idioma

## Por que tema não aplica corretamente?

Verifique:

- `gitpagelayouts/config.json` referência templates válidos
- ids de template são únicos
- tema selecionado existe no mapa de temas carregados

## Por que GitHub Pages pode se comportar diferente do local?

Porque o build de GitHub Pages habilita página inicial de busca e comportamento específico de exportação.

## Por que o ícone ainda mostra texto?

Defina `site.icons.<controle>.reactIcon` como booleano `true`, com o nome exato exportado por React Icons em `tag`. languageSelector, themeSelector, versionSelector, focusMode, quickNavigation, pdfDownload, pdfOpenInNewTab, documentPrevious e documentNext usam ícones por padrão; altere qualquer entrada para `false` para exibir texto. Campos planos `Icon*ReactIcones` de versões anteriores não são mais lidos. Confira se o próprio recurso está desabilitado por opções como `hideThemeSelector`, `focusMode` ou as ações PDF.

## Por que filhos de menus ou breadcrumbs aparecem diferentes?

`nestedMenusEnabled: false` achata os destinos intencionalmente. Confira `submenus`, objetos de idioma e `pathClick`; confirme que as páginas existem e são acessíveis. Breadcrumbs usam `routeGuide`, com prioridade rota > versão > site. `routeGuideBrand` controla o sumário de títulos.

## Por que a narração fica muda ou é interrompida?

Confira suporte do navegador, voz disponível, idioma, volume e saída de áudio. Vozes podem carregar depois ou exigir serviço remoto. Com `mediaExclusivePlayback: true`, outra fonte de áudio/vídeo encerra a narração por definição. Trocar de documento cancela a fala antiga. Consulte Acessibilidade.

## Por que o MCP fica aguardando ou uma tool falha?

`mcp start` aguarda um cliente MCP por stdio; não é um prompt de chat de terminal. Confira o cwd e use a entrada da CLI publicada ou `mcp/src/bin.ts`. Tools de arquivos/catálogo não precisam de provedor; geração exige credenciais no ambiente do processo MCP. `.gitpagedocsconfig` e `.env` não são carregados automaticamente; inspecione `isError` e o stderr do cliente.

## Por que a regeneração mudou minhas páginas?

Uma geração substitui as páginas e as rotas das versões que escreve; ela diz quais são e pergunta antes quando não são as que vêm com a CLI. As configurações de `config.json`, os textos em `langs/`, o ícone e os layouts ficam como estão. Com `config.backup`, as páginas substituídas ficam em `<home>/.gitpagedocs/backups/<projeto>/`. Revise o Git e mantenha conteúdo específico nas fontes escolhidas. Neste repositório, edite `cli/content/docs-{en,pt,es}.mjs` e metadados de rotas antes de regenerar; não use as cópias geradas como única fonte.

> Versão: 0.0.54
