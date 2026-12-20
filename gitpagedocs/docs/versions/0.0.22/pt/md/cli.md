# Referência da CLI

Instale globalmente com `npm install -g @gitpagedocs/cli` ou rode sem instalar com `npx @gitpagedocs/cli`. É necessário Node.js 22.12 ou mais recente. Em um terminal, os comandos perguntam, em inglês, o que a linha de comando não informa; `--no-interactive`, `--yes` ou `-y` não pergunta nada.

## Comandos da CLI

| Comando | Descrição |
|---------|------------|
| `gitpagedocs` | Grava o site em `gitpagedocs/`; em um terminal pergunta os layouts, o repositório, o provedor de IA e onde publicar |
| `gitpagedocs --layoutconfig` | Também gera layouts/templates locais em `gitpagelayouts/` |
| `gitpagedocs --home` | Distribuição standalone (`gitpagedocshome/`) |
| `gitpagedocs --push --owner X --repo Y` | Grava o site e o workflow, faz commit e push |
| `gitpagedocs --interactive` / `-i` | Pergunta em um terminal mesmo com `config.interactive` desligado |
| `gitpagedocs --no-interactive` / `--yes` / `-y` | Nunca pergunta; usa as opções, a configuração e os padrões |
| `gitpagedocs help [comando]` / `--help` / `-h` | Lista todos os comandos e opções; nada é gerado. Um comando ou uma opção desconhecidos param com uma mensagem em vez de gerar |
| `gitpagedocs setup` | Refaz as perguntas da primeira execução: onde a configuração fica e os padrões |
| `gitpagedocs ai` | Configura a documentação com IA do projeto pergunta a pergunta, escreve e oferece a publicação |
| `gitpagedocs document [repo\|file\|folder] [caminho]` | Escreve a documentação com IA usando a configuração salva (também `document:repo`, `document:file`, `document:folder`) |
| `gitpagedocs chat [pergunta]` | Chat de IA com streaming no terminal (conversa em um terminal; resposta única com pergunta ou stdin) |
| `gitpagedocs provider [id]` / `models [provider]` | Lista provedores de IA / modelos do catálogo |
| `gitpagedocs deploy` / `pages [actions\|deploy]` | Publica com GitHub Pages / apenas define que o Pages é construído pelo GitHub Actions |
| `gitpagedocs docs` | Atualiza as regiões gerenciadas de README/CONTRIBUTING/SECURITY |
| `gitpagedocs password` | Define a senha de acesso à documentação (chave pública em `site.docsAccess`) |
| `gitpagedocs config` | Altera cada configuração passo a passo; imprime a configuração onde ninguém pode responder |
| `gitpagedocs config show` / `path [pasta]` / `keys` / `get <chave>` / `set <chave> <valor>` / `clear` | Lê, move, altera ou remove o arquivo de configuração |
| `gitpagedocs config languages` / `config language [nome] <on\|off\|path\|add\|remove> [arquivo]` | Lista ou altera os idiomas do site |
| `gitpagedocs info [tópico] [--json]` | O que a CLI faz e como este projeto está configurado |
| `gitpagedocs doctor` / `version` / `update` | Diagnóstico / versão / verificação de atualização no registro |
| `gitpagedocs mcp start` | Inicia o servidor MCP via stdio |

## Opções da CLI

| Opção | Descrição |
|-------|-----------|
| `--owner <owner>` | Owner do GitHub |
| `--repo <repo>` | Repositório GitHub |
| `--path <pasta>` | Pasta do endereço em que os docs são publicados (ex: `docs`); sem ela, o site fica na raiz do project site |
| `--output <pasta>` | Pasta da documentação (padrão: `gitpagedocs`) |
| `--search <true-or-false>` | Com `--home`: a página inicial é a busca de repositórios (`true`) ou a documentação (`false`) |
| `--layoutconfig` | Gera layouts locais em `gitpagelayouts/` |
| `--layouts-dir <pasta>` | Pasta dos layouts locais (padrão: `gitpagelayouts`) |
| `--push` | Cria o workflow, faz commit da documentação e push |
| `--provider <nome>` / `--model <nome>` | Provedor de IA e modelo desta execução |
| `--project-name <nome>` | Entrada da configuração a usar (padrão: o nome da pasta) |
| `--home` | Gera `gitpagedocshome/` (estático + .env + Dockerfile) |

## Saída gerada

- `gitpagedocs/config.json` – config raiz
- `gitpagedocs/icon.svg` – ícone padrão
- `gitpagedocs/langs/<idioma>.json` – textos da interface de cada idioma
- `gitpagedocs/docs/versions/<ver>/config.json` – rotas por versão
- `gitpagedocs/docs/versions/<ver>/{en,pt,es}/md/*.md` – docs em markdown
- `gitpagelayouts/` – apenas com `--layoutconfig` (pasta configurável com `--layouts-dir`)

## Exemplos e limites dos comandos

```bash
npx @gitpagedocs/cli --no-interactive --owner octocat --repo handbook
npx @gitpagedocs/cli --layoutconfig --layouts-dir assets/layouts --no-interactive
npx @gitpagedocs/cli chat "Explique este projeto" --provider ollama --model llama3
npx @gitpagedocs/cli document folder src/api --push
npx @gitpagedocs/cli pages deploy --owner octocat --repo handbook --path docs
npx @gitpagedocs/cli mcp start
```

- `--version` e `-v` imprimem a versão, como `version`. As opções são aceitas antes ou depois de um comando.
- `ai` pergunta o provedor, o modelo, os idiomas, o que ler (pastas e arquivos do projeto, pastas do GitHub, páginas da web), a pasta do site e o que a IA deve saber; salva as respostas como a configuração do projeto e escreve a documentação. `document` escreve com a configuração salva; `document repo`, `document file <caminho>` e `document folder <caminho>` documentam um escopo em vez dos caminhos salvos.
- A chave do provedor é pedida em um prompt mascarado a cada execução, ou lida da variável de ambiente do provedor onde ninguém pode responder. Ela fica em memória só naquela execução e nunca é salva.
- `ai` termina oferecendo a publicação; `document` publica somente com `--push`. Publicar grava o workflow do Pages, faz o commit da pasta da documentação e envia. O repositório é o `origin` do clone, que precisa estar no GitHub; `--owner` e `--repo` o indicam para um clone que ainda não tem origin. Antes de gravar qualquer coisa, a publicação para quando eles indicam um repositório diferente do origin, em uma pasta dentro de outro repositório git e em um clone que não está em nenhuma branch.
- Quando a pasta já tem documentação do projeto, a execução diz o que substitui ou remove e pergunta antes; onde ninguém pode responder ela para, a menos que `config.overwrite` seja `true`. `config.backup` guarda uma cópia do que é substituído.
- Quando o provedor para de responder antes de a documentação ficar completa, a execução diz o que falta e pergunta se deve gravá-la assim mesmo; onde ninguém pode responder, nada é gravado. Antes disso, um pedido que falha por um motivo passageiro é enviado de novo até `config.ai.maxRetries` vezes.
- Escrever um site de novo deixa o que é seu: todas as configurações de `gitpagedocs/config.json` (inclusive a senha), os textos em `langs/`, o `icon.svg` e a pasta de layouts. Sem uma IA, a documentação que o site consegue mostrar também fica. Apague um desses arquivos para que ele seja escrito do zero. Um `config.json` que não pode ser lido interrompe o comando, que diz qual é o arquivo.
- Arquivos instalados, compilados ou gerados, a documentação e os layouts do projeto, arquivos com mais de 200 KB e arquivos que guardam credenciais (`.env`, `.npmrc`, `*.pem`, `credentials.json`, `secrets.yml`) nunca são enviados a um modelo.
- Fontes maiores que o tamanho do contexto são reduzidas aos trechos mais relevantes para a documentação. `config.ai.contextChars` (padrão 120.000) altera o tamanho.
- `chat --project` responde com base nos arquivos de texto do diretório atual, os mesmos que `document` lê: os trechos mais relevantes para cada pergunta são enviados com ela e as fontes são exibidas.
- `chat` aceita `--provider <nome>`, `--model <nome>` e `--system <prompt>`. Com pergunta ou stdin recebe resposta única; um terminal sem pergunta inicia uma conversa.
- `--home` compila `frontend/` a partir de um checkout do runtime e grava o export estático com arquivos auxiliares em uma pasta dentro do projeto (`gitpagedocshome/`, ou `--output`). Uma pasta com arquivos que não são de um home anterior só é substituída após confirmação, ou com `config.overwrite`. Instalar apenas a CLI não fornece `frontend/`.
- `pages actions` apenas configura a fonte do Pages; `deploy`, `pages deploy` e `--push` fazem commit e push. Uma URL impressa não significa que o build remoto terminou: acompanhe o GitHub Actions.
- `update` consulta o npm e imprime um comando de instalação; não atualiza a CLI silenciosamente. Com `config.autoUpdate`, um terminal é avisado uma vez por dia quando existe versão mais nova.

## Configuração e credenciais

As opções visuais ficam em `gitpagedocs/config.json`. As configurações da CLI ficam em um único arquivo, `.gitpagedocsconfig` (só configurações, nunca uma chave de API), guardado em `<home>/.gitpagedocs/` no Windows, no macOS e no Linux até que `gitpagedocs config path <pasta>` o mova. `global` guarda o ponto de partida de todos os projetos; uma entrada de `projects` guarda o que um projeto altera (`provider`, `model`, `languages`, `paths`, `outputDir`, `contextPrompt`, `publishPath`); `config` diz como a CLI se comporta (`interactive`, `autoUpdate`, `versionControl`, `backup`, `overwrite`, `logging`, `documentation`, `ai`). `gitpagedocs config keys` lista todas as chaves e `config clear` remove o arquivo. MCP usa `.gitpagedocs-mcp.json` na raiz do projeto e o ambiente do processo; consulte a página MCP.

`gitpagedocs docs` atualiza somente regiões delimitadas por marcadores em README.md, CONTRIBUTING.md e SECURITY.md, preservando o texto ao redor. `password` configura o par de chaves de acesso à documentação; controles de apresentação no cliente não tornam confidenciais arquivos de um repositório público.

> Versão: 0.0.22
