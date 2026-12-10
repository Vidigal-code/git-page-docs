const config = {
  "title": "Archivos para descargar",
  "description": "Cuatro archivos de formatos diferentes. Cada botón guarda su archivo con el nombre que aparece encima.",
  "columns": 2,
  "button": {
    "icon": "FiDownload",
    "iconVisible": true,
    "width": "full"
  },
  "items": [
    {
      "title": "Primeros pasos",
      "description": "Un texto corto con los tres comandos que inician un sitio de documentación.",
      "size": "228 B",
      "file": "getting-started.txt"
    },
    {
      "title": "Primera configuración",
      "description": "Un pequeño archivo JSON para empezar una configuración.",
      "size": "80 B",
      "file": "starter-config.json"
    },
    {
      "title": "Icono de descarga",
      "description": "Una imagen de 64 por 64, para mostrar que una imagen se guarda y no se abre.",
      "size": "274 B",
      "file": "download-icon.png"
    },
    {
      "title": "Kit inicial",
      "description": "Una carpeta comprimida con un README, una configuración y una primera página.",
      "size": "484 B",
      "file": "starter-kit.zip",
      "button": {
        "label": "Descargar el kit",
        "icon": "FiPackage"
      }
    }
  ]
};

export default config;
