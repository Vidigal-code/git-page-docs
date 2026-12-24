# Opções dos containers

Tudo o que uma página mostra está em um container: um texto, uma página HTML, um vídeo, um áudio, um PDF, um diagrama, um programa, arquivos para baixar, links ou uma capa. Esta página tem o que se pode dizer a um container, mostre ele o que mostrar; cada tipo também tem o próprio guia.

## Ações acima de um container

Acima do conteúdo, um container tem o que dá para fazer com ele: copiar o texto, baixar, abrir em uma página própria e mostrar na tela inteira. Cada container tem as que consegue fazer. Uma página Markdown, um programa e um diagrama têm as quatro; os outros têm as duas últimas. `site.containerActions` em `gitpagedocs/config.json` define as ações de todos os containers:

```json
{
  "site": {
    "containerActions": {
      "alignment": "right",
      "controls": {
        "copy": true,
        "download": true,
        "openAlone": true,
        "fullscreen": true
      },
      "icons": {
        "copy": "FiCopy",
        "copied": "FiCheck",
        "download": "FiDownload",
        "openAlone": "FiExternalLink",
        "fullscreen": "MdFullscreen"
      },
      "iconSize": "1.2rem"
    }
  }
}
```

`actions` em uma rota define as ações do container daquela rota. Toda coleção de rotas aceita essa opção: `routesMd`, `routesSourceViewer`, `routesHtml`, `routesVideo`, `routesAudio`, `routesPdf`, `routesMmd`, `routesCode`, `routesDownloads`, `routesHome`, `routesLinks`, `routes`. Esta rota põe as ações à esquerda, tira o download e desenha a cópia com outro ícone:

```json
{
  "id": 2,
  "path": {
    "pt": "gitpagedocs/docs/versions/<version>/pt/md/project-overview.md"
  },
  "actions": {
    "alignment": "left",
    "controls": {
      "download": false
    },
    "icons": {
      "copy": "FiClipboard"
    }
  }
}
```

| Opção | Valores e comportamento |
| --- | --- |
| `alignment` | `left`, `center` ou `right`; padrão `right`. |
| `controls.copy`, `controls.download`, `controls.openAlone`, `controls.fullscreen` | `true` ou `false`; todas `true`. `false` tira aquela ação. Sem `download`, um diagrama também não oferece o arquivo SVG. |
| `icons.copy`, `icons.copied`, `icons.download`, `icons.openAlone`, `icons.fullscreen` | As tags do React Icons com que são desenhadas. `copied` fica no lugar de `copy` por um momento, depois que o texto foi copiado. |
| `iconSize` | Um tamanho CSS, como `20px`; padrão `1.2rem`. |

Uma opção da rota tem prioridade sobre a mesma opção do site, uma opção por vez, e um valor que não é aceito conta como ausente. O modo leitura segue as mesmas opções, além de `site.focusMode`. `fullscreenEnabled` em uma rota também liga ou desliga a tela inteira: ela vem ligada, menos em uma capa, em um container de links e em um PDF, que só a têm quando a rota diz `fullscreenEnabled: true`. Um PDF guarda o download e a nova aba em `site.pdf` e no `pdf` da rota.

## Botões seus em um container

Um container pode ter botões que o autor cria. Cada um leva a uma página da documentação, a um ponto de uma página ou a um endereço, ou mostra a página de um endereço ali mesmo. Eles são os `buttons` de uma rota, de qualquer tipo:

```json
{
  "id": 2,
  "path": {
    "pt": "gitpagedocs/docs/versions/<version>/pt/md/project-overview.md"
  },
  "buttons": {
    "alignment": "center",
    "items": [
      {
        "label": "Primeiros passos",
        "icon": "FiArrowRight",
        "iconPosition": "end",
        "route": 1
      },
      {
        "label": "Publicar",
        "icon": "FiUploadCloud",
        "style": "secondary",
        "route": 1,
        "anchor": "ler-e-publicar"
      },
      {
        "label": "Referência",
        "icon": "FiBook",
        "style": "secondary",
        "url": "https://example.com/reference",
        "open": "inPage"
      }
    ]
  }
}
```

| Opção de um botão | Valores e comportamento |
| --- | --- |
| `label` | O texto: um para todos os idiomas, ou um para cada, como `{ "en": "Open", "pt": "Abrir" }`. |
| `icon` / `iconPosition` | Uma tag do React Icons e o lado do texto em que ela fica: `start` (o padrão) ou `end`. Um botão tem um texto, um ícone ou os dois; um que só tem ícone recebe o nome do lugar para onde leva. |
| `style` | `primary` (o padrão) ou `secondary`. |
| `route` | O id de uma página da documentação. Tem prioridade sobre `url`. |
| `anchor` | O id de um título daquela página, ou da página em que o botão está quando ele não tem `route`. Um para todos os idiomas, ou um para cada. |
| `url` | Um endereço da web, `mailto:`, `tel:` ou um caminho do site. Um para todos os idiomas, ou um para cada. |
| `open` | `direct` vai até lá sem carregar o site de novo, o padrão para uma página e para um ponto. `sameTab` carrega o endereço na mesma aba. `newTab` abre outra aba, o padrão para um endereço. `inPage` mostra a página de uma `url` embaixo dos botões, e esconde quando o botão é apertado de novo. |
| `enabled` | `false` mantém o botão escrito e o deixa fora da página. |

`site.containerButtons` diz onde ficam os botões de todos os containers. Uma rota diz isso para os dela com as mesmas opções dentro de `buttons`:

```json
{
  "site": {
    "containerButtons": {
      "enabled": true,
      "alignment": "center",
      "placement": "bottom"
    }
  }
}
```

| Opção | Valores e comportamento |
| --- | --- |
| `enabled` | `true` (o padrão), ou `false` para não mostrar nenhum e mantê-los escritos. |
| `alignment` | `left`, `center` (o padrão) ou `right`. |
| `placement` | `top`, `bottom` (o padrão) ou `both`: acima do que o container mostra, embaixo, ou nos dois lugares. |

Um botão sem nada para abrir, ou com um endereço de outro tipo, como `javascript:`, fica de fora, e o console do navegador diz qual foi e por quê. O id de uma página que não existe abre a primeira página. Os botões passam para outra linha onde não há espaço para eles, e o contexto JSON lista para onde levam entre os links da página.

## O que cada container aceita

Estas opções vão na rota de um container. Uma opção que todas as rotas compartilham é escrita uma vez, em `routeDefaults` na configuração da versão.

| Opção de uma rota | Containers que aceitam | O que define |
| --- | --- | --- |
| `actions`, `buttons` | Todos | O que se faz com o container e os botões do autor, como acima |
| `backToTop` | Todos | Um botão no fim que volta ao topo de uma página longa; veja Voltar ao topo no fim de um container, em Configuração |
| `title`, `description` | Todos, menos a capa, que mostra o título quando o arquivo dela não tem um | Os dois textos do container, um para cada idioma. `titleIsVisible`, `titlePosition` e `titleCss` definem se o título aparece, o lado e o estilo; a descrição tem as mesmas três. Um `font-size` escrito ali é no máximo 14% da largura da janela, para que as palavras fiquem inteiras no celular |
| `layout` | Todos, menos a capa e o navegador de código-fonte | Onde ficam `title` e `description`: `placement` é `outside` (fora) ou `inside` (dentro) da moldura, e `position` é `before` (antes) ou `after` (depois) do conteúdo. Os de uma página Markdown ficam sempre `outside` |
| `marginTop`, `marginBottom` | Todos | O espaço acima e abaixo do container, como um tamanho CSS |
| `fullscreenEnabled` | Todos, menos o navegador de código-fonte | Se pode ocupar a tela inteira; `false` em uma capa, em links e em um PDF até a rota dizer `true` |
| `pagination` | Todos, menos o navegador de código-fonte | Vários arquivos mostrados um por vez; veja Containers paginados |
| `container` | Markdown e HTML | A altura: `"full"` para tudo, ou um número de pixels com rolagem própria |
| `browseAll` | Markdown, HTML, vídeo, áudio e PDF | Botões que percorrem todas as páginas do mesmo tipo sem sair desta |
| `blockLink` | HTML | `true`, o padrão, abre os links em outra aba; `false`, no mesmo lugar |
| `editable` | Diagramas e programas | Se o leitor pode editar o que é mostrado |
| `runner` | Programas | Como o programa roda; veja Contêiner de código |
| `audio.tracks` | Markdown, HTML e vídeo | A música de fundo da página |
| `markdownMarkers`, `routeGuideTags` | Markdown | Veja Marcadores de Markdown e Configure o guia do documento |

> Versão: 0.0.35
