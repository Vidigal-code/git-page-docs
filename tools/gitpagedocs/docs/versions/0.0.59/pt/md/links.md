# Contêiner de links

Links é um tipo de conteúdo próprio, ao lado de Markdown, HTML, código-fonte, vídeo, áudio, PDF, Mermaid, código, downloads e a capa. Uma rota de links mostra um título, uma descrição e um card para cada link: o que é o link, o seu endereço e um botão que o abre. Cada link abre em uma nova aba ou no lugar da documentação, conforme a sua configuração.

O contêiner segue o layout ativo e o seu modo claro ou escuro, e se comporta em cada tela como o contêiner de downloads. Em uma página larga os cards ficam lado a lado, e os cards de uma linha incompleta crescem para preenchê-la. Em uma tela estreita cada card ocupa toda a largura, um embaixo do outro, e os links aparecem uma página por vez, com botões para trocar de página.

Para mostrar uma página de outro site dentro da documentação, em vez de um link para ela, use uma rota HTML com `url`.

## Rotas

Uma rota lista uma configuração por idioma do site em `routesLinks`, e `menusHeaderLinks` a coloca no menu. `links` tem o seu lugar em `hierarchyPage` e `hierarchyMenu`, e `?only=links` abre o contêiner sozinho. Os arquivos de uma versão ficam na pasta `links` de cada idioma.

```json
{
  "hierarchyPage": { "home": 0, "md": 1, "sourceViewer": 2, "html": 3, "video": 4, "audio": 5, "pdf": 6, "mmd": 7, "code": 8, "downloads": 9, "links": 10 },
  "routesLinks": [
    {
      "id": 110,
      "path": { "en": "docs/en/links/links.json", "pt": "docs/pt/links/links.json" },
      "title": { "en": "Useful links", "pt": "Links úteis" },
      "titleIsVisible": true
    }
  ],
  "menusHeaderLinks": [
    { "id": 110, "en": { "title": "Links", "pathClick": "page:110" }, "pt": { "title": "Links", "pathClick": "page:110" } }
  ]
}
```

As chaves de título, descrição, estilo do contêiner, autorização, paginação e tela cheia das outras rotas também valem aqui. Quando a rota não tem título ou descrição, valem os do arquivo de configuração.

## O arquivo de configuração

O `path` de uma rota indica uma configuração: `.json`, `.xml`, `.config.js`, `.config.ts`, `.txt` ou `.ini`. Todos dizem as mesmas coisas.

```json
{
  "title": "Useful links",
  "description": "Where to go from here.",
  "columns": 2,
  "target": "newTab",
  "button": { "label": "Open", "icon": "FiExternalLink", "iconVisible": true, "width": "full" },
  "items": [
    { "title": "Repository", "description": "The source code.", "url": "https://github.com/me/project" },
    { "title": "API reference", "url": "https://api.example.com/docs", "target": "sameTab",
      "button": { "label": "Go to the API", "icon": "FiArrowRight", "lightCss": "background: #0f766e;", "darkCss": "background: #14b8a6;" } }
  ]
}
```

| Chave | O que faz |
| --- | --- |
| `title`, `description` | Texto acima dos cards, usado quando a rota não define o seu |
| `columns` | Máximo de cards em uma linha em tela larga, de 1 a 4. Quando ausente, o número de links decide: 2 para 2 a 4 links, 3 para 5 a 9, 4 acima disso |
| `pageSize` | Máximo de cards mostrados de uma vez em tela estreita (padrão 4); os outros ficam nas páginas seguintes |
| `target` | Onde todos os links abrem: `newTab` (o padrão) ou `sameTab`; cada link muda quando precisa |
| `button` | O botão de todos os links; cada link muda o que precisa |
| `items` | Os links, na ordem em que aparecem (até 100) |

Cada link de `items`:

| Chave | O que faz |
| --- | --- |
| `title`, `description` | O que se diz sobre o link |
| `url` | Endereço para onde o link leva (`http` ou `https`) |
| `target` | `newTab` abre o endereço em uma nova aba e mantém a documentação aberta; `sameTab` abre no lugar da documentação |
| `button` | O botão deste link |

Um link precisa do seu `url`. Um endereço que não seja `http` ou `https` é recusado, e o contêiner diz qual link teve o problema.

## O botão

| Chave | O que faz |
| --- | --- |
| `label` | Texto do botão; o texto do menu de idiomas quando ausente |
| `icon` | Tag de um ícone React (`FiExternalLink`, `FiArrowRight`) |
| `iconVisible` | `false` esconde o ícone |
| `width` | `full` (da largura do card, o padrão) ou `auto` (da largura do texto) |
| `css` | Declarações CSS aplicadas ao botão |
| `lightCss`, `darkCss` | Declarações CSS para o modo claro e o escuro, no lugar de `css` |

## XML

Toda chave de texto é um elemento filho ou um atributo, `<button>` guarda o botão de todos os links ou de um só, e cada `<item>` é um link.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<links columns="2" target="newTab">
  <title>Useful links</title>
  <description>Where to go from here.</description>
  <button label="Open" icon="FiExternalLink" iconVisible="true" width="full"/>
  <item url="https://github.com/me/project">
    <title>Repository</title>
    <description>The source code.</description>
  </item>
  <item url="https://api.example.com/docs" target="sameTab">
    <title>API reference</title>
    <button label="Go to the API" icon="FiArrowRight"/>
  </item>
</links>
```

## JavaScript e TypeScript

Um arquivo `.config.js` ou `.config.ts` exporta o mesmo objeto. Ele é lido como dado, nunca executado.

```ts
const config = {
  title: "Useful links",
  target: "newTab",
  items: [
    { title: "Repository", url: "https://github.com/me/project" },
    { title: "API reference", url: "https://api.example.com/docs", target: "sameTab" },
  ],
};

export default config;
```

## Arquivos de texto e vários arquivos

Um arquivo `.txt` tem um `chave = valor` em cada linha. Um ponto no nome coloca uma chave dentro de outra, `#` e `;` começam um comentário, e uma lista ou um objeto é um valor JSON escrito em uma linha:

`links.txt`

```txt
# Where the links open, and the label of their button.
title = Useful links
target = newTab
button.label = Open
items = [{"title":"Repository","url":"https://github.com/me/project"},{"title":"Site","url":"https://example.com"}]
```

Um arquivo `.ini` é igual, com seções: as chaves depois de uma linha `[nome]` ficam dentro de `nome`.

`links.ini`

```ini
title = Useful links
target = newTab
items = [{"title":"Repository","url":"https://github.com/me/project"},{"title":"Site","url":"https://example.com"}]

[button]
label = Open
```

Qualquer um desses arquivos pode indicar outros em `extends`, para manter em um só lugar o que várias configurações repetem. Os arquivos são unidos na ordem em que são indicados, as listas uma depois da outra, e as chaves da própria configuração são aplicadas por último. Um caminho escrito dentro de um arquivo unido começa na pasta da configuração que a rota indica. Os arquivos abaixo dão o mesmo resultado que os de cima:

`links.json`

```json
{
  "extends": [
    "shared/button.ini",
    "shared/project.json"
  ],
  "title": "Useful links",
  "items": [
    {
      "title": "Site",
      "url": "https://example.com"
    }
  ]
}
```

`shared/button.ini`

```ini
target = newTab

[button]
label = Open
```

`shared/project.json`

```json
{
  "items": [
    {
      "title": "Repository",
      "url": "https://github.com/me/project"
    }
  ]
}
```

Os formatos que um arquivo indicado pode ter, os limites e o que acontece quando um arquivo não pode ser usado estão em [Uma configuração em vários arquivos](configuration.md).

> Versão: 0.0.59
