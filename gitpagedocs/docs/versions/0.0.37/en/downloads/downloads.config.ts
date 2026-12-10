const config = {
  "title": "Files to download",
  "description": "Four files of different formats. Each button saves its file with the name shown above it.",
  "columns": 2,
  "button": {
    "icon": "FiDownload",
    "iconVisible": true,
    "width": "full"
  },
  "items": [
    {
      "title": "First steps",
      "description": "A short text with the three commands that start a documentation site.",
      "size": "215 B",
      "file": "getting-started.txt"
    },
    {
      "title": "First configuration",
      "description": "A small JSON file to start a configuration from.",
      "size": "80 B",
      "file": "starter-config.json"
    },
    {
      "title": "Download icon",
      "description": "A 64 by 64 picture, to show that an image is saved and not opened.",
      "size": "274 B",
      "file": "download-icon.png"
    },
    {
      "title": "Starter kit",
      "description": "A compressed folder with a README, a configuration and a first page.",
      "size": "484 B",
      "file": "starter-kit.zip",
      "button": {
        "label": "Download the kit",
        "icon": "FiPackage"
      }
    }
  ]
};

export default config;
