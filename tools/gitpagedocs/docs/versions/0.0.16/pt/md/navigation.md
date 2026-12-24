# Navegação e submenus

Em telas pequenas, os botões com ícones de tema e idioma ocupam a largura da linha do menu mobile e mantêm os ícones centralizados. Os mesmos controles continuam compactos no cabeçalho desktop.

Com o cadeado de navegação destravado, Anterior e Próximo centralizam o destino atual na barra lateral desktop ou na gaveta móvel. Abrir, destravar ou redimensionar o menu também o centraliza, dentro do limite de rolagem disponível. A rolagem manual permanece entre mudanças de página; o menu travado mantém sua posição. Essa rolagem é independente do documento.

Os ícones oficiais padrão são usados desde a primeira renderização, inclusive no carregamento, na abertura do repositório e quando a configuração está indisponível. A opção explícita `reactIcon: false` continua selecionando texto localizado após o carregamento das configurações. Veja [Telas estreitas e dobráveis](responsive-layout.md) para larguras de 280 a 768 pixels CSS e verificações de dobra e orientação.

O índice do documento é configurado separadamente em `routesMd[].routeGuideTags`. As páginas oficiais selecionam `["h1", "h2", "h3"]`; listas omitidas preservam os seis níveis de títulos, e `[]` deixa somente marcadores Markdown explícitos. Veja [Configure o guia do documento](route-guide.md) para tags seguras, filtros por ID e rótulos.

Rotas definem o conteúdo; menus definem como o leitor o encontra. Configure-os em `gitpagedocs/docs/versions/<version>/config.json`. Opções visuais globais ficam em `gitpagedocs/config.json`.

```json
{
  "site": {
    "nestedMenusEnabled": true,
    "routeGuide": true
  }
}
```

## Guia de introdução

A rota `/introduction-guide` está disponível nos builds com busca de repositórios. Seu tour de capítulos acompanha a rolagem nativa da página. A partir da versão 0.0.16 do visualizador, parar em uma transição mantém o texto legível, sem sobreposição entre capítulos adjacentes. Os efeitos de parallax, a preferência por movimento reduzido e o layout em lista para telas baixas em orientação paisagem continuam disponíveis.

Na versão 0.0.18 do visualizador, cada gesto da roda do mouse/trackpad, passo pelo teclado ou deslize vertical avança ou retorna um capítulo. A troca de capítulo e a seleção na lista lateral são imediatas, sem deixar o texto parado entre cenas. Voltar ao topo também salta imediatamente e coloca o foco na apresentação inicial. Telas baixas em orientação paisagem mantêm o layout de leitura em lista.

Um único botão de reproduzir/pausar no cabeçalho controla os efeitos do guia e o fundo animado do tema selecionado, incluindo o fundo alternativo dos temas antigos. Os efeitos começam ativos; pausar preserva o capítulo e o conteúdo atuais. A preferência do sistema operacional por movimento reduzido sempre prevalece; o controle desabilitado explica quando o sistema reduziu as animações. O título fica visível desde a primeira renderização, sem blur animado ou entrada escalonada por caractere; o parallax opcional usa deslocamentos pequenos e as aparições das seções são breves. Os controles não alteram as paletas dos temas existentes.

Expandir vídeo, áudio ou HTML preserva o arquivo selecionado e a mesma instância do player ou iframe ao abrir e fechar. O visualizador solicita tela cheia nativa quando disponível; Escape ou os controles do navegador fecham a expansão e sincronizam a URL. Se a tela cheia não estiver disponível ou for negada, o mesmo conteúdo se expande dentro da página, sem modal, com botão de fechar e Escape dentro da região expandida. Markdown e PDF mantêm o comportamento de visualização existente. Enquanto um contêiner ocupa a tela, a página sob ele não rola: o contêiner é a única coisa que rola, e seus botões ficam no fim da sua barra.

## Montar a árvore de menus

Cada entrada de `menusHeaderMd` tem `id` e objetos `pt`, `en`, `es` com `title` e `pathClick` opcional. Adicione `submenus` com novas entradas para aninhar a árvore. O objeto de um idioma também aceita `submenus` localizados com título/caminho. Use uma forma de maneira consistente para não listar o mesmo filho duas vezes.

Grupos sem `pathClick` organizam os filhos. Para o destino de uma rota Markdown, use seu caminho localizado real de `routesMd[].path`. Rotas source-viewer, vídeo, áudio, PDF e composições explícitas em `pages` registram `page:<id>`; uma rota Markdown simples usa o caminho do arquivo. O exemplo usa a versão `0.0.8`: troque esse trecho pela versão editada e crie os três arquivos chapter.

```json
{
  "routeDefaults": {
    "routeGuide": false
  },
  "routesMd": [
    {
      "id": 101,
      "routeGuide": true,
      "path": {
        "pt": "gitpagedocs/docs/versions/0.0.8/pt/md/chapter.md",
        "en": "gitpagedocs/docs/versions/0.0.8/en/md/chapter.md",
        "es": "gitpagedocs/docs/versions/0.0.8/es/md/chapter.md"
      }
    }
  ],
  "menusHeaderMd": [
    {
      "id": 900,
      "pt": {
        "title": "Guia"
      },
      "en": {
        "title": "Guide"
      },
      "es": {
        "title": "Guía"
      },
      "submenus": [
        {
          "id": 901,
          "pt": {
            "title": "Capítulos"
          },
          "en": {
            "title": "Chapters"
          },
          "es": {
            "title": "Capítulos"
          },
          "submenus": [
            {
              "id": 101,
              "pt": {
                "title": "Primeiro capítulo",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/pt/md/chapter.md"
              },
              "en": {
                "title": "First chapter",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/en/md/chapter.md"
              },
              "es": {
                "title": "Primer capítulo",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/es/md/chapter.md"
              }
            }
          ]
        }
      ]
    }
  ]
}
```

## Comportamento do aninhamento

Um pai pode ser documento e grupo ao mesmo tempo. Mantenha seu `pathClick` localizado junto com `submenus`: o título abre a página Markdown e a seta separada expande ou recolhe os filhos. O scaffold inclui visões gerais úteis para os oito grupos pais. Os ancestrais dos breadcrumbs apontam para esses documentos; o destino atual continua marcado como atual. Um grupo sem caminho ainda organiza filhos, mas não possui destino para abrir.

O trecho abaixo usa as rotas Markdown 31, 32 e 13 já presentes no scaffold. Combine-o com `menusHeaderMd` e preserve as definições correspondentes em `routesMd` e seus arquivos:

```json
{
  "id": 1000,
  "en": {
    "title": "Guides",
    "pathClick": "gitpagedocs/docs/versions/0.0.16/en/md/guides.md"
  },
  "pt": {
    "title": "Guias",
    "pathClick": "gitpagedocs/docs/versions/0.0.16/pt/md/guides.md"
  },
  "es": {
    "title": "Guías",
    "pathClick": "gitpagedocs/docs/versions/0.0.16/es/md/guides.md"
  },
  "submenus": [
    {
      "id": 1001,
      "en": {
        "title": "Configure your site",
        "pathClick": "gitpagedocs/docs/versions/0.0.16/en/md/configure-your-site.md"
      },
      "pt": {
        "title": "Configure seu site",
        "pathClick": "gitpagedocs/docs/versions/0.0.16/pt/md/configure-your-site.md"
      },
      "es": {
        "title": "Configura tu sitio",
        "pathClick": "gitpagedocs/docs/versions/0.0.16/es/md/configure-your-site.md"
      },
      "submenus": [
        {
          "id": 13,
          "en": {
            "title": "Configuration",
            "pathClick": "gitpagedocs/docs/versions/0.0.16/en/md/configuration.md"
          },
          "pt": {
            "title": "Configuração",
            "pathClick": "gitpagedocs/docs/versions/0.0.16/pt/md/configuration.md"
          },
          "es": {
            "title": "Configuración",
            "pathClick": "gitpagedocs/docs/versions/0.0.16/es/md/configuration.md"
          }
        }
      ]
    }
  ]
}
```

`site.nestedMenusEnabled: true` exibe menus recursivos expansíveis. Você pode acrescentar `submenus` em qualquer nó: não há limite fixo de profundidade na aplicação. A configuração deve ser finita e adequada à memória do navegador e à usabilidade. Com `false`, os destinos aparecem em uma lista plana; as páginas aninhadas não são removidas.

A árvore atende à navegação lateral, aos rótulos de busca, à expansão dos pais e à trilha de navegação. Mantenha IDs estáveis e sem ambiguidade; destinos protegidos seguem as regras de autorização da página. A mesma estrutura vale para `menusHeaderSourceViewer`, `menusHeaderHtml`, `menusHeaderVideo`, `menusHeaderAudio` e `menusHeaderPdf`. `hierarchyMenu` ordena as seções por tipo; `hierarchyPage` ordena os containers que compartilham o ID da página.

## Trilha de navegação: routeGuide

A trilha de navegação tem 1rem de espaçamento acima e abaixo (16 pixels CSS no tamanho padrão da fonte raiz), separando o caminho do conteúdo ao redor.

`routeGuide` controla os breadcrumbs. A prioridade é `routesMd[].routeGuide` da página, depois `routeDefaults.routeGuide` da versão, depois `site.routeGuide`, usando `true` como padrão final. O exemplo desliga a trilha na versão e a liga no capítulo 101. Arquivos existentes da versão `0.0.8` aceitam os mesmos campos.

`routeGuideBrand` e `routeGuideBrandPosition` são configurações separadas do sumário de títulos do documento; não controlam os breadcrumbs.

## Links de uma página para outra

Um link de uma página Markdown pode indicar outro documento pelo arquivo, a partir do lugar daquele em que está, então o mesmo link funciona no repositório e no site:

```markdown
Veja [Temas e layouts](themes.md), ou vá até [como se publica um site](getting-started.md#ler-e-publicar).
```

O site o leva à página que mostra aquele documento, no idioma que está sendo lido, e a abre no título depois de `#`. Um link para o arquivo de um PDF, de um vídeo ou de um áudio também abre a página que o mostra. Um arquivo que nenhuma página mostra mantém o endereço com que foi escrito.

Um link para uma página, um botão de um container e um link da capa abrem a página no lugar: o site não é carregado de novo, o menu não abre sobre o texto, o modo leitura continua aberto, e o botão Voltar do navegador retorna à página que estava sendo lida. Em outra aba, um link abre a mesma página, com a versão e a aparência que estavam sendo lidas. O menu, Anterior e Próximo, a trilha de navegação e a navegação rápida continuam escrevendo o endereço da página no lugar do anterior.

## URLs e anterior/próximo

URLs versionadas usam `/v/<version>/`; `?lang=pt` escolhe o idioma e `?id=101` escolhe a página. `?name=chapter` seleciona o slug do documento. Mantenha `versionControl.versions[].path` apontando para o config da versão correspondente. `site.activeNavigation` ativa a navegação rápida e seu atalho Ctrl+K. Os controles anterior/próximo do rodapé seguem os destinos disponíveis no menu; a navegação entre documentos no modo foco possui opção própria. Consulte Modo foco para os controles de seção e documento.

Os botões Voltar/Próximo do rodapé usam `site.icons.documentPrevious` (`LuChevronLeft`) e `site.icons.documentNext` (`LuChevronRight`) por padrão. Defina `reactIcon: false` em qualquer entrada para exibir seu texto traduzido; cada entrada também aceita `tag`, `size`, `colorDark` e `colorLight`. A aparência não muda a navegação: o rodapé aparece quando há mais de um destino disponível no menu, e a direção indisponível continua desabilitada nas extremidades.

O grupo de navegação fica dentro do contêiner Markdown, abaixo do documento com 8px de separação. Ele segue `site.documentNavigation.position` (`left`, `center` ou `right`) e inclui Voltar ao topo quando `site.backToTop` permite. Com vários blocos Markdown, o último bloco visível contém o grupo; páginas sem Markdown visível mantêm os controles após seu conteúdo. Os controles de seção e documento do modo foco continuam separados.

Teste um menu novo pela lateral, por URL direta e em cada idioma habilitado; confirme que o destino existe e é permitido para o leitor atual.

> Versão: 0.0.16
