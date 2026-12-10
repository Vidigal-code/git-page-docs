const config = {
  "title": "Arquivos para baixar",
  "description": "Quatro arquivos de formatos diferentes. Cada botão salva o seu arquivo com o nome mostrado acima dele.",
  "columns": 2,
  "button": {
    "icon": "FiDownload",
    "iconVisible": true,
    "width": "full"
  },
  "items": [
    {
      "title": "Primeiros passos",
      "description": "Um texto curto com os três comandos que iniciam um site de documentação.",
      "size": "221 B",
      "file": "getting-started.txt"
    },
    {
      "title": "Primeira configuração",
      "description": "Um pequeno arquivo JSON para começar uma configuração.",
      "size": "80 B",
      "file": "starter-config.json"
    },
    {
      "title": "Ícone de download",
      "description": "Uma imagem de 64 por 64, para mostrar que uma imagem é salva e não aberta.",
      "size": "274 B",
      "file": "download-icon.png"
    },
    {
      "title": "Kit inicial",
      "description": "Uma pasta compactada com um README, uma configuração e uma primeira página.",
      "size": "484 B",
      "file": "starter-kit.zip",
      "button": {
        "label": "Baixar o kit",
        "icon": "FiPackage"
      }
    }
  ]
};

export default config;
