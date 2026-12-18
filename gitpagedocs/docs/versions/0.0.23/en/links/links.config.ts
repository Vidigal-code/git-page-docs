const config = {
  "title": "Useful links",
  "description": "Four links. Two open in a new tab and two open here, in place of the documentation.",
  "columns": 2,
  "target": "newTab",
  "button": {
    "icon": "FiExternalLink",
    "iconVisible": true,
    "width": "full"
  },
  "items": [
    {
      "title": "Repository",
      "description": "The source code of Git Page Docs, its issues and its releases.",
      "url": "https://github.com/Vidigal-code/git-page-docs"
    },
    {
      "title": "Command line",
      "description": "The package that creates a documentation site.",
      "url": "https://www.npmjs.com/package/@gitpagedocs/cli",
      "button": {
        "label": "See the package",
        "icon": "FiPackage"
      }
    },
    {
      "title": "Published site",
      "description": "The documentation of the project, read by the viewer.",
      "url": "https://vidigal-code.github.io/git-page-docs/",
      "target": "sameTab",
      "button": {
        "label": "Go to the site",
        "icon": "FiArrowRight"
      }
    },
    {
      "title": "Introduction guide",
      "description": "A walk through the site, step by step.",
      "url": "https://vidigal-code.github.io/git-page-docs/introduction-guide/",
      "target": "sameTab",
      "button": {
        "label": "Start the guide",
        "icon": "FiBookOpen"
      }
    }
  ]
};

export default config;
