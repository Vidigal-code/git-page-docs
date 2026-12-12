# Contêiner de capa

Home é um tipo de conteúdo próprio, ao lado de Markdown, HTML, código-fonte, vídeo, áudio, PDF, Mermaid, código e downloads. Uma rota de capa é a página de entrada de uma documentação: uma linha curta, um título, um subtítulo, uma introdução, um comando pronto para copiar, chamadas para ação que abrem uma página ou um endereço, um vídeo e uma fileira de destaques. Tudo o que ela mostra vem de um arquivo de configuração, então a capa é sua da primeira palavra à última cor.

A capa tem a altura da tela e segue o layout ativo e o modo claro ou escuro. As partes aparecem uma depois da outra, com um efeito leve de entrada que respeita a preferência de movimento reduzido do leitor. Em uma página larga a introdução e o vídeo ficam lado a lado; em uma estreita ficam um embaixo do outro, e o vídeo abre em tela cheia assim que começa a tocar.

## Rotas

Uma rota lista uma configuração por idioma do site em `routesHome`, e `menusHeaderHome` a coloca no menu. `home` tem o seu lugar em `hierarchyPage` e `hierarchyMenu`, e `?only=home` abre a capa sozinha, sem nada da documentação em volta. Os arquivos de uma capa ficam na pasta `home` de cada idioma.

```json
{
  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6, "code": 7, "downloads": 8, "home": 9 },
  "routesHome": [
    {
      "id": 100,
      "path": { "en": "docs/en/home/home.json", "pt": "docs/pt/home/home.json" },
      "title": { "en": "Cover", "pt": "Capa" }
    }
  ],
  "menusHeaderHome": [
    { "id": 100, "en": { "title": "Cover", "pathClick": "page:100" }, "pt": { "title": "Capa", "pathClick": "page:100" } }
  ]
}
```

As chaves de estilo do contêiner, autorização e paginação das outras rotas também funcionam aqui. O título da rota é usado quando o arquivo de configuração não tem um.

## O arquivo de configuração

O `path` de uma rota aponta para uma configuração: `.json`, `.xml`, `.config.js` ou `.config.ts`. Os quatro dizem as mesmas coisas, e toda chave é opcional.

```json
{
  "eyebrow": "Documentation",
  "title": "My project",
  "subtitle": "What the project does, in one line.",
  "introduction": "A paragraph that says what the reader finds in these pages.",
  "command": "npm install my-project",
  "motion": true,
  "lightCss": "background: #f8fafc;",
  "darkCss": "background: #0b1020;",
  "actions": [
    { "label": "Open the documentation", "route": 1, "style": "primary", "icon": "FiBookOpen" },
    { "label": "See it on GitHub", "url": "https://github.com/me/my-project", "style": "secondary", "icon": "FiGithub" }
  ],
  "video": { "file": "introduction.mp4", "title": "Introduction", "poster": "introduction.jpg", "captions": "introduction.vtt" },
  "features": [
    { "title": "Fast", "description": "Ready in one command.", "icon": "FiZap" },
    { "title": "Open", "description": "Everything is in your repository.", "icon": "FiUnlock" }
  ]
}
```

| Chave | O que faz |
| --- | --- |
| `eyebrow` | Linha curta acima do título |
| `title`, `subtitle` | O nome da documentação e o que ela é, em uma linha |
| `introduction` | Parágrafo que apresenta a documentação |
| `command` | Um comando mostrado pronto para copiar, com botão de copiar |
| `motion` | `false` mostra a capa sem animação de entrada (padrão `true`) |
| `css` | Declarações CSS aplicadas à capa |
| `lightCss`, `darkCss` | Declarações CSS para o modo claro e o escuro, no lugar de `css` |
| `actions` | As chamadas para ação, na ordem em que aparecem (até 6) |
| `video` | O vídeo da capa |
| `features` | Os destaques abaixo da introdução (até 12) |

## Chamadas para ação

| Chave | O que faz |
| --- | --- |
| `label` | Texto da ação (obrigatório) |
| `route` | Id da página da documentação que a ação abre |
| `url` | Endereço que a ação abre (`http` ou `https`); usado no lugar de `route` |
| `style` | `primary` (o padrão) ou `secondary` |
| `icon` | Tag de um ícone React (`FiBookOpen`) |
| `newTab` | Abre em uma nova aba; é o padrão para um `url` |
| `css`, `lightCss`, `darkCss` | Declarações CSS aplicadas à ação |

Uma ação tem `route` ou `url`, um dos dois. Um `route` mantém o idioma, a versão e o tema que o leitor está usando.

## O vídeo

| Chave | O que faz |
| --- | --- |
| `file` | Caminho do vídeo, relativo à pasta da configuração |
| `url` | Endereço de um vídeo guardado em outro lugar (`http` ou `https`); usado no lugar de `file` |
| `title` | Nome do vídeo para tecnologia assistiva |
| `poster` | Imagem mostrada antes de o vídeo tocar: um arquivo da pasta ou um endereço |
| `captions` | Arquivo WebVTT com as legendas: um arquivo da pasta ou um endereço |

O vídeo usa o player do navegador, e enquanto ele toca a rádio e as faixas de áudio do site ficam em pausa. No celular e em qualquer tela estreita, tocar o vídeo o abre em tela cheia. Um caminho que sai da pasta da configuração (`../`), um caminho absoluto e um endereço que não é `http` nem `https` são recusados, e a capa diz o que teve o problema.

## Destaques

Cada entrada de `features` tem um `title` (obrigatório), uma `description` e um `icon`. Eles são dispostos em quantas colunas a largura permitir.

## XML

Cada chave de texto é um elemento filho ou um atributo, cada `<action>` é uma chamada para ação, `<video>` é o vídeo e cada `<feature>` é um destaque.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<home motion="true">
  <eyebrow>Documentation</eyebrow>
  <title>My project</title>
  <subtitle>What the project does, in one line.</subtitle>
  <introduction>A paragraph that says what the reader finds in these pages.</introduction>
  <command>npm install my-project</command>
  <action label="Open the documentation" route="1" style="primary" icon="FiBookOpen"/>
  <action label="See it on GitHub" url="https://github.com/me/my-project" style="secondary"/>
  <video file="introduction.mp4" title="Introduction" poster="introduction.jpg" captions="introduction.vtt"/>
  <feature icon="FiZap">
    <title>Fast</title>
    <description>Ready in one command.</description>
  </feature>
</home>
```

## JavaScript e TypeScript

Um arquivo `.config.js` ou `.config.ts` exporta o mesmo objeto. O arquivo é lido como dado: ele não é executado.

```ts
const config = {
  title: "My project",
  introduction: "A paragraph that says what the reader finds in these pages.",
  actions: [{ label: "Open the documentation", route: 1 }],
  video: { url: "https://example.com/videos/introduction.mp4" },
};

export default config;
```

Os textos do contêiner (`homeIssues`, `homeCopyCommand`, `homeCommandCopied`, `homeVideo`, `homeFeatures`) ficam no menu de idiomas, como todo outro texto do visualizador.

> Versão: 0.0.30
