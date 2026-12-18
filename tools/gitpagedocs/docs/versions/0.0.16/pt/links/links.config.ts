const config = {
  "title": "Links úteis",
  "description": "Quatro links. Dois abrem em uma nova aba e dois abrem aqui, no lugar da documentação.",
  "columns": 2,
  "target": "newTab",
  "button": {
    "icon": "FiExternalLink",
    "iconVisible": true,
    "width": "full"
  },
  "items": [
    {
      "title": "Repositório",
      "description": "O código-fonte do Git Page Docs, suas issues e suas versões.",
      "url": "https://github.com/Vidigal-code/git-page-docs"
    },
    {
      "title": "Linha de comando",
      "description": "O pacote que cria um site de documentação.",
      "url": "https://www.npmjs.com/package/@gitpagedocs/cli",
      "button": {
        "label": "Ver o pacote",
        "icon": "FiPackage"
      }
    },
    {
      "title": "Site publicado",
      "description": "A documentação do projeto, lida pelo visualizador.",
      "url": "https://vidigal-code.github.io/git-page-docs/",
      "target": "sameTab",
      "button": {
        "label": "Ir para o site",
        "icon": "FiArrowRight"
      }
    },
    {
      "title": "Guia de introdução",
      "description": "Um passeio pelo site, passo a passo.",
      "url": "https://vidigal-code.github.io/git-page-docs/introduction-guide/",
      "target": "sameTab",
      "button": {
        "label": "Começar o guia",
        "icon": "FiBookOpen"
      }
    }
  ]
};

export default config;
