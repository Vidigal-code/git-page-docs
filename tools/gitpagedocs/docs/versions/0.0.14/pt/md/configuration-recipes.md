# Receitas de configuração

Este guia monta um site pequeno em três idiomas, com duas páginas Markdown e menu com três níveis. Comece pela configuração gerada, revise as mudanças e mantenha os arquivos originais no controle de versão. Os exemplos usam os IDs 101 e 102 para distingui-los das páginas incluídas no scaffold.

## 1. Gere e confira a estrutura

O scaffold inclui as versões 0.0.59, 0.0.58, 0.0.57, 0.0.56, 0.0.55, 0.0.54, 0.0.53, 0.0.52, 0.0.51, 0.0.50, 0.0.49, 0.0.48, 0.0.47, 0.0.46, 0.0.45, 0.0.44, 0.0.43, 0.0.42, 0.0.41, 0.0.40, 0.0.39, 0.0.38, 0.0.37, 0.0.36, 0.0.35, 0.0.34, 0.0.33, 0.0.32, 0.0.31, 0.0.30, 0.0.29, 0.0.28, 0.0.27, 0.0.26, 0.0.25, 0.0.24, 0.0.23, 0.0.22, 0.0.21, 0.0.20, 0.0.19, 0.0.18, 0.0.17, 0.0.16, 0.0.15, 0.0.14, 0.0.13, 0.0.12, 0.0.11, 0.0.10 e 0.0.9 no seletor, da mais recente para a mais antiga. Todas contêm os exemplos atuais; a versão do pacote é 0.0.59. Caminhos e rótulos de versão são gerados para a versão correspondente da documentação. Pastas existentes de versões anteriores não são apagadas.

Execute `npx --yes @gitpagedocs/cli@0.0.59 --no-interactive --owner SEU_USUARIO --repo SEU_REPOSITORIO` em um diretório de projeto novo. Neste repositório de código-fonte, `node cli/index.mjs` executa a versão do checkout. A geração grava configuração e documentação; ela não inicia o visualizador Next.js.

O JSON completo abaixo é um exemplo mínimo de `gitpagedocs/config.json`. Em um site existente, mescle os campos relevantes e preserve a identidade do repositório, opções de publicação, temas e demais versões.

```json
{
  "site": {
    "name": "Documentação • Guía • Documentation",
    "docsVersion": "0.0.14",
    "languages": {
      "en": true,
      "pt": true,
      "es": true
    },
    "nestedMenusEnabled": true,
    "activeNavigation": true,
    "routeGuide": true,
    "focusMode": {
      "enabled": true,
      "copyEnabled": true,
      "downloadEnabled": true,
      "sectionNavigationEnabled": true,
      "documentNavigationEnabled": true
    },
    "icons": {
      "defaults": {
        "reactIcon": true,
        "size": "22px",
        "colorDark": "currentColor",
        "colorLight": "currentColor"
      },
      "languageSelector": {
        "tag": "SiGoogletranslate"
      },
      "themeSelector": {
        "tag": "LuPencil"
      },
      "versionSelector": {
        "tag": "LuGitBranch"
      },
      "focusMode": {
        "tag": "LuScanEye"
      },
      "quickNavigation": {
        "tag": "LuSearch"
      },
      "pdfDownload": {
        "tag": "LuDownload"
      },
      "pdfOpenInNewTab": {
        "tag": "LuExternalLink"
      },
      "documentPrevious": {
        "tag": "LuChevronLeft"
      },
      "documentNext": {
        "tag": "LuChevronRight"
      }
    },
    "pdf": {
      "enabled": true,
      "previewEnabled": true,
      "downloadEnabled": true,
      "openInNewTabEnabled": true
    }
  },
  "versionControl": {
    "versions": [
      {
        "id": "0.0.14",
        "path": "gitpagedocs/docs/versions/0.0.14/config.json"
      }
    ]
  }
}
```

As nove entradas herdam a apresentação comum de `icons.defaults`. Para mostrar texto em uma ação, acrescente `"reactIcon": false` à entrada correspondente. Não altere um default compartilhado apenas para mudar um botão. Campos planos antigos de ícones prevalecem sobre os compactos; remova ou atualize um campo conflitante somente depois de confirmar sua intenção.

## 2. Crie a configuração da versão

Salve o próximo JSON completo no caminho do config da versão indicado acima. Uma categoria de menu tem título e `submenus`; uma folha tem `pathClick` localizado. Categorias não precisam de rota. Destinos Markdown apontam para os caminhos reais dos arquivos, sem usar o alias `page:<id>`.

```json
{
  "routeDefaults": {
    "routeGuide": true
  },
  "routesMd": [
    {
      "id": 101,
      "title": {
        "en": "Start",
        "pt": "Início",
        "es": "Inicio"
      },
      "path": {
        "en": "gitpagedocs/docs/versions/0.0.14/en/md/start.md",
        "pt": "gitpagedocs/docs/versions/0.0.14/pt/md/start.md",
        "es": "gitpagedocs/docs/versions/0.0.14/es/md/start.md"
      }
    },
    {
      "id": 102,
      "title": {
        "en": "Next steps",
        "pt": "Próximos passos",
        "es": "Próximos pasos"
      },
      "path": {
        "en": "gitpagedocs/docs/versions/0.0.14/en/md/next-steps.md",
        "pt": "gitpagedocs/docs/versions/0.0.14/pt/md/next-steps.md",
        "es": "gitpagedocs/docs/versions/0.0.14/es/md/next-steps.md"
      }
    }
  ],
  "menusHeaderMd": [
    {
      "id": 3100,
      "en": {
        "title": "Guides"
      },
      "pt": {
        "title": "Guias"
      },
      "es": {
        "title": "Guías"
      },
      "submenus": [
        {
          "id": 3101,
          "en": {
            "title": "Getting started"
          },
          "pt": {
            "title": "Primeiros passos"
          },
          "es": {
            "title": "Primeros pasos"
          },
          "submenus": [
            {
              "id": 101,
              "en": {
                "title": "Start",
                "pathClick": "gitpagedocs/docs/versions/0.0.14/en/md/start.md"
              },
              "pt": {
                "title": "Início",
                "pathClick": "gitpagedocs/docs/versions/0.0.14/pt/md/start.md"
              },
              "es": {
                "title": "Inicio",
                "pathClick": "gitpagedocs/docs/versions/0.0.14/es/md/start.md"
              }
            },
            {
              "id": 102,
              "en": {
                "title": "Next steps",
                "pathClick": "gitpagedocs/docs/versions/0.0.14/en/md/next-steps.md"
              },
              "pt": {
                "title": "Próximos passos",
                "pathClick": "gitpagedocs/docs/versions/0.0.14/pt/md/next-steps.md"
              },
              "es": {
                "title": "Próximos pasos",
                "pathClick": "gitpagedocs/docs/versions/0.0.14/es/md/next-steps.md"
              }
            }
          ]
        }
      ]
    }
  ]
}
```

Crie `start.md` e `next-steps.md` nas pastas `en`, `pt` e `es` dessa versão: seis arquivos ao todo. Escreva no idioma correspondente e salve em UTF-8. Comece cada página com um título e acrescente seções `##` para testar o modo foco. Os bundles gerados em `langs/` contêm os textos da interface, separados do conteúdo dos documentos.

## 3. Mude a apresentação sem perder destinos

Com `nestedMenusEnabled: true`, o leitor expande Guias → Primeiros passos → página. Com `false`, os mesmos destinos aparecem em uma lista plana. Acrescente `submenus` recursivamente quando a organização do conteúdo justificar; não há limite fixo de profundidade configurado. Mantenha identidades distintas entre irmãos e evite repetir destinos apenas para aumentar a árvore.

Breadcrumbs usam `site.routeGuide`, depois `routeDefaults.routeGuide` da versão e por último a rota individual. O valor explícito mais específico prevalece. O índice separado usa `routeGuideBrand` e `routeGuideTags`; defina `["h1", "h2", "h3"]` na rota Markdown para indexar seus três primeiros níveis de títulos, como na documentação oficial. Veja [Configure o guia do documento](route-guide.md) para outras tags e marcadores explícitos. As setas Anterior/Próximo seguem os destinos disponíveis e centralizam o item ativo no menu desktop ou móvel destravado; `activeNavigation` controla a navegação rápida e Ctrl+K.

## 4. Inclua mídia e valide

Consulte Documentos PDF para adicionar `routesPdf` e `menusHeaderPdf`; o exemplo `page:23` aponta para o guia em inglês incluído. Prévia, download e nova aba são independentes da aparência dos ícones. PDFs externos precisam permitir CORS nas três ações; PDFs locais dentro de `gitpagedocs/` são preparados ao executar ou compilar o Next.js.

Confira todos os idiomas, expanda cada categoria e percorra as folhas. Teste URLs diretas, alterações entre texto e ícone, primeiro/anterior/próximo/último no foco e direções desabilitadas nas extremidades. Inspecione o config da versão quando o rótulo aparece mas o destino falha. Faça commit da configuração revisada junto com os documentos e anexos referenciados.

> Versão: 0.0.14
