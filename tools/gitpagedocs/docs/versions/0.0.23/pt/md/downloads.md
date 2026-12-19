# Contêiner de downloads

Downloads é um tipo de conteúdo próprio, ao lado de Markdown, HTML, código-fonte, vídeo, áudio, PDF, Mermaid e código. Uma rota de downloads mostra um título, uma descrição e um cartão para cada arquivo: o que é o arquivo, o nome, o tamanho e um botão que o salva. Uma rota pode listar um arquivo ou vários.

O arquivo pode ter qualquer formato: `.txt`, `.zip`, `.rar`, `.png`, `.pdf`, `.csv`, um instalador, tudo o que um navegador consegue salvar. O contêiner segue o layout ativo e o modo claro ou escuro. Em uma página larga os cartões ficam lado a lado, e os cartões de uma linha incompleta crescem para preenchê-la: três arquivos ficam dois em cima e um embaixo, da largura dos dois. Em uma tela menor ou no celular ficam um embaixo do outro, centralizados, cada um com um botão da largura do cartão, quatro por página.

## Rotas

Uma rota lista uma configuração por idioma do site em `routesDownloads`, e `menusHeaderDownloads` a coloca no menu. `downloads` tem o seu lugar em `hierarchyPage` e `hierarchyMenu`, e `?only=downloads` abre o contêiner sozinho. Os arquivos de uma versão ficam na pasta `downloads` de cada idioma: `docs/versions/<versão>/<idioma>/downloads/`.

```json
{
  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6, "code": 7, "downloads": 8 },
  "routesDownloads": [
    {
      "id": 90,
      "path": { "en": "docs/en/downloads/downloads.json", "pt": "docs/pt/downloads/downloads.json" },
      "title": { "en": "Files to download", "pt": "Arquivos para baixar" },
      "titleIsVisible": true
    }
  ],
  "menusHeaderDownloads": [
    { "id": 90, "en": { "title": "Downloads", "pathClick": "page:90" }, "pt": { "title": "Downloads", "pathClick": "page:90" } }
  ]
}
```

As chaves de título, descrição, estilo do contêiner, autorização, paginação e tela cheia das outras rotas também funcionam aqui. Quando a rota não tem título ou descrição, são usados os do arquivo de configuração.

## O arquivo de configuração

O `path` de uma rota aponta para uma configuração: `.json`, `.xml`, `.config.js`, `.config.ts`, `.txt` ou `.ini`. Todos dizem as mesmas coisas.

```json
{
  "title": "Files to download",
  "description": "Everything you need to start.",
  "columns": 2,
  "button": { "label": "Download", "icon": "FiDownload", "iconVisible": true, "width": "full" },
  "items": [
    { "title": "First steps", "description": "A short text.", "size": "1 KB", "file": "getting-started.txt" },
    { "title": "Starter kit", "file": "files/starter-kit.zip", "fileName": "my-kit.zip",
      "button": { "label": "Download the kit", "icon": "FiPackage", "lightCss": "background: #0f766e;", "darkCss": "background: #14b8a6;" } },
    { "title": "Picture", "file": "logo.png" },
    { "title": "From another site", "url": "https://example.com/files/manual.rar" }
  ]
}
```

| Chave | O que faz |
| --- | --- |
| `title`, `description` | Texto acima dos cartões, usado quando a rota não define o seu |
| `columns` | Máximo de cartões em uma linha em tela larga, de 1 a 4. Quando ausente, o número de arquivos decide: 2 para 2 a 4 arquivos, 3 para 5 a 9, 4 acima disso |
| `pageSize` | Máximo de cartões mostrados de uma vez em tela estreita (padrão 4); os outros ficam nas páginas seguintes, com botões para trocar de página |
| `button` | O botão de todos os arquivos; cada arquivo muda o que precisa |
| `items` | Os arquivos, na ordem em que aparecem (até 100) |

Cada arquivo de `items`:

| Chave | O que faz |
| --- | --- |
| `title`, `description` | O que se diz sobre o arquivo |
| `file` | Caminho do arquivo, relativo à pasta da configuração; subpastas são permitidas |
| `url` | Endereço de um arquivo guardado em outro lugar (`http` ou `https`); usado no lugar de `file` |
| `fileName` | Nome com que o arquivo é salvo; o nome do arquivo quando ausente |
| `size` | Tamanho mostrado ao lado do nome, como você escrever (`2 MB`) |
| `button` | O botão deste arquivo |

Um arquivo tem `file` ou `url`, um dos dois. Um caminho que sai da pasta da configuração (`../`), um caminho absoluto e um endereço que não é `http` nem `https` são recusados, e o contêiner diz qual arquivo teve o problema.

## O botão

| Chave | O que faz |
| --- | --- |
| `label` | Texto do botão; o texto do menu de idiomas quando ausente |
| `icon` | Tag de um ícone React (`FiDownload`, `FiPackage`) |
| `iconVisible` | `false` esconde o ícone |
| `width` | `full` (da largura do cartão, o padrão) ou `auto` (da largura do texto) |
| `css` | Declarações CSS aplicadas ao botão |
| `lightCss`, `darkCss` | Declarações CSS para o modo claro e o escuro, no lugar de `css` |

## XML

Cada chave de texto é um elemento filho ou um atributo, `<button>` guarda o botão de todos os arquivos ou de um, e cada `<item>` é um arquivo.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<downloads columns="2">
  <title>Files to download</title>
  <description>Everything you need to start.</description>
  <button label="Download" icon="FiDownload" iconVisible="true" width="full"/>
  <item file="getting-started.txt" size="1 KB">
    <title>First steps</title>
    <description>A short text.</description>
  </item>
  <item file="files/starter-kit.zip" fileName="my-kit.zip">
    <title>Starter kit</title>
    <button label="Download the kit" icon="FiPackage"/>
  </item>
</downloads>
```

## JavaScript e TypeScript

Um arquivo `.config.js` ou `.config.ts` exporta o mesmo objeto. O arquivo é lido como dado: ele não é executado.

```ts
const config = {
  title: "Files to download",
  columns: 2,
  items: [
    { title: "First steps", file: "getting-started.txt" },
    { title: "Starter kit", file: "files/starter-kit.zip" },
  ],
};

export default config;
```

## Arquivos de texto e vários arquivos

Um arquivo `.txt` tem um `chave = valor` em cada linha. Um ponto no nome coloca uma chave dentro de outra, `#` e `;` começam um comentário, e uma lista ou um objeto é um valor JSON escrito em uma linha:

`downloads.txt`

```txt
# The columns and the label of every button.
title = Files
columns = 2
button.label = Download
items = [{"title":"Guide","file":"guide.pdf"},{"title":"Source","url":"https://example.com/project.zip"}]
```

Um arquivo `.ini` é igual, com seções: as chaves depois de uma linha `[nome]` ficam dentro de `nome`.

`downloads.ini`

```ini
title = Files
columns = 2
items = [{"title":"Guide","file":"guide.pdf"},{"title":"Source","url":"https://example.com/project.zip"}]

[button]
label = Download
```

Qualquer um desses arquivos pode indicar outros em `extends`, para manter em um só lugar o que várias configurações repetem. Os arquivos são unidos na ordem em que são indicados, as listas uma depois da outra, e as chaves da própria configuração são aplicadas por último. Um caminho escrito dentro de um arquivo unido começa na pasta da configuração que a rota indica. Os arquivos abaixo dão o mesmo resultado que os de cima:

`downloads.json`

```json
{
  "extends": [
    "shared/button.ini",
    "shared/guide.json"
  ],
  "title": "Files",
  "items": [
    {
      "title": "Source",
      "url": "https://example.com/project.zip"
    }
  ]
}
```

`shared/button.ini`

```ini
columns = 2

[button]
label = Download
```

`shared/guide.json`

```json
{
  "items": [
    {
      "title": "Guide",
      "file": "guide.pdf"
    }
  ]
}
```

Os formatos que um arquivo indicado pode ter, os limites e o que acontece quando um arquivo não pode ser usado estão em [Uma configuração em vários arquivos](configuration.md).

## Como um arquivo é salvo

O botão busca o arquivo e o entrega ao navegador com o seu nome, de modo que um texto ou uma imagem é salvo em vez de ser aberto. Quando o arquivo está em outro site que não permite isso, ele é aberto em uma nova aba e o contêiner avisa.

Os textos do contêiner (`downloadsDownload`, `downloadsDownloading`, `downloadsFailed`, `downloadsEmpty`, `downloadsIssues`, `downloadsPages`, `downloadsPage`, `downloadsPreviousPage`, `downloadsNextPage`) ficam no menu de idiomas, como todos os outros textos do site.

> Versão: 0.0.23
