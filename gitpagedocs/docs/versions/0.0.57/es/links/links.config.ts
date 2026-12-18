const config = {
  "title": "Enlaces útiles",
  "description": "Cuatro enlaces. Dos se abren en una pestaña nueva y dos se abren aquí, en lugar de la documentación.",
  "columns": 2,
  "target": "newTab",
  "button": {
    "icon": "FiExternalLink",
    "iconVisible": true,
    "width": "full"
  },
  "items": [
    {
      "title": "Repositorio",
      "description": "El código fuente de Git Page Docs, sus issues y sus versiones.",
      "url": "https://github.com/Vidigal-code/git-page-docs"
    },
    {
      "title": "Línea de comandos",
      "description": "El paquete que crea un sitio de documentación.",
      "url": "https://www.npmjs.com/package/@gitpagedocs/cli",
      "button": {
        "label": "Ver el paquete",
        "icon": "FiPackage"
      }
    },
    {
      "title": "Sitio publicado",
      "description": "La documentación del proyecto, leída por el visor.",
      "url": "https://vidigal-code.github.io/git-page-docs/",
      "target": "sameTab",
      "button": {
        "label": "Ir al sitio",
        "icon": "FiArrowRight"
      }
    },
    {
      "title": "Guía de introducción",
      "description": "Un recorrido por el sitio, paso a paso.",
      "url": "https://vidigal-code.github.io/git-page-docs/introduction-guide/",
      "target": "sameTab",
      "button": {
        "label": "Empezar la guía",
        "icon": "FiBookOpen"
      }
    }
  ]
};

export default config;
