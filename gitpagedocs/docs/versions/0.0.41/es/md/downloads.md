# Contenedor de descargas

Descargas es un tipo de contenido propio, junto a Markdown, HTML, código fuente, video, audio, PDF, Mermaid y código. Una ruta de descargas muestra un título, una descripción y una tarjeta para cada archivo: qué es el archivo, su nombre, su tamaño y un botón que lo guarda. Una ruta puede listar un archivo o varios.

El archivo puede tener cualquier formato: `.txt`, `.zip`, `.rar`, `.png`, `.pdf`, `.csv`, un instalador, todo lo que un navegador puede guardar. El contenedor sigue el layout activo y el modo claro u oscuro. En una página ancha las tarjetas quedan lado a lado, y las tarjetas de una fila incompleta crecen para llenarla: tres archivos quedan dos arriba y uno abajo, del ancho de los dos. En una pantalla pequeña o en el móvil quedan una debajo de la otra, centradas, cada una con un botón del ancho de la tarjeta, cuatro por página.

## Rutas

Una ruta lista una configuración por idioma del sitio en `routesDownloads`, y `menusHeaderDownloads` la pone en el menú. `downloads` tiene su lugar en `hierarchyPage` y `hierarchyMenu`, y `?only=downloads` abre el contenedor solo. Los archivos de una versión se guardan en la carpeta `downloads` de cada idioma: `docs/versions/<versión>/<idioma>/downloads/`.

```json
{
  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6, "code": 7, "downloads": 8 },
  "routesDownloads": [
    {
      "id": 90,
      "path": { "en": "docs/en/downloads/downloads.json", "pt": "docs/pt/downloads/downloads.json" },
      "title": { "en": "Files to download", "pt": "Arquivos para baixar" },
      "titleIsVisible": true
    }
  ],
  "menusHeaderDownloads": [
    { "id": 90, "en": { "title": "Downloads", "pathClick": "page:90" }, "pt": { "title": "Downloads", "pathClick": "page:90" } }
  ]
}
```

Las claves de título, descripción, estilo del contenedor, autorización, paginación y pantalla completa de las otras rutas también funcionan aquí. Cuando la ruta no tiene título o descripción, se usan los del archivo de configuración.

## El archivo de configuración

El `path` de una ruta apunta a una configuración: `.json`, `.xml`, `.config.js`, `.config.ts`, `.txt` o `.ini`. Todos dicen lo mismo.

```json
{
  "title": "Files to download",
  "description": "Everything you need to start.",
  "columns": 2,
  "button": { "label": "Download", "icon": "FiDownload", "iconVisible": true, "width": "full" },
  "items": [
    { "title": "First steps", "description": "A short text.", "size": "1 KB", "file": "getting-started.txt" },
    { "title": "Starter kit", "file": "files/starter-kit.zip", "fileName": "my-kit.zip",
      "button": { "label": "Download the kit", "icon": "FiPackage", "lightCss": "background: #0f766e;", "darkCss": "background: #14b8a6;" } },
    { "title": "Picture", "file": "logo.png" },
    { "title": "From another site", "url": "https://example.com/files/manual.rar" }
  ]
}
```

| Clave | Qué hace |
| --- | --- |
| `title`, `description` | Texto encima de las tarjetas, usado cuando la ruta no define el suyo |
| `columns` | Máximo de tarjetas en una fila en pantalla ancha, de 1 a 4. Cuando falta, el número de archivos decide: 2 para 2 a 4 archivos, 3 para 5 a 9, 4 a partir de ahí |
| `pageSize` | Máximo de tarjetas mostradas a la vez en pantalla estrecha (por defecto 4); las demás quedan en las páginas siguientes, con botones para cambiar de página |
| `button` | El botón de todos los archivos; cada archivo cambia lo que necesita |
| `items` | Los archivos, en el orden en que aparecen (hasta 100) |

Cada archivo de `items`:

| Clave | Qué hace |
| --- | --- |
| `title`, `description` | Lo que se dice del archivo |
| `file` | Ruta del archivo, relativa a la carpeta de la configuración; se permiten subcarpetas |
| `url` | Dirección de un archivo guardado en otro lugar (`http` o `https`); se usa en lugar de `file` |
| `fileName` | Nombre con el que se guarda el archivo; el nombre del archivo cuando falta |
| `size` | Tamaño mostrado junto al nombre, como lo escribas (`2 MB`) |
| `button` | El botón de este archivo |

Un archivo tiene `file` o `url`, uno de los dos. Una ruta que sale de la carpeta de la configuración (`../`), una ruta absoluta y una dirección que no es `http` ni `https` se rechazan, y el contenedor dice qué archivo tuvo el problema.

## El botón

| Clave | Qué hace |
| --- | --- |
| `label` | Texto del botón; el texto del menú de idiomas cuando falta |
| `icon` | Etiqueta de un icono React (`FiDownload`, `FiPackage`) |
| `iconVisible` | `false` oculta el icono |
| `width` | `full` (del ancho de la tarjeta, por defecto) o `auto` (del ancho del texto) |
| `css` | Declaraciones CSS aplicadas al botón |
| `lightCss`, `darkCss` | Declaraciones CSS para el modo claro y el oscuro, en lugar de `css` |

## XML

Cada clave de texto es un elemento hijo o un atributo, `<button>` guarda el botón de todos los archivos o de uno, y cada `<item>` es un archivo.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<downloads columns="2">
  <title>Files to download</title>
  <description>Everything you need to start.</description>
  <button label="Download" icon="FiDownload" iconVisible="true" width="full"/>
  <item file="getting-started.txt" size="1 KB">
    <title>First steps</title>
    <description>A short text.</description>
  </item>
  <item file="files/starter-kit.zip" fileName="my-kit.zip">
    <title>Starter kit</title>
    <button label="Download the kit" icon="FiPackage"/>
  </item>
</downloads>
```

## JavaScript y TypeScript

Un archivo `.config.js` o `.config.ts` exporta el mismo objeto. El archivo se lee como dato: no se ejecuta.

```ts
const config = {
  title: "Files to download",
  columns: 2,
  items: [
    { title: "First steps", file: "getting-started.txt" },
    { title: "Starter kit", file: "files/starter-kit.zip" },
  ],
};

export default config;
```

## Archivos de texto y varios archivos

Un archivo `.txt` tiene un `clave = valor` en cada línea. Un punto en el nombre pone una clave dentro de otra, `#` y `;` empiezan un comentario, y una lista o un objeto es un valor JSON escrito en una línea:

`downloads.txt`

```txt
# The columns and the label of every button.
title = Files
columns = 2
button.label = Download
items = [{"title":"Guide","file":"guide.pdf"},{"title":"Source","url":"https://example.com/project.zip"}]
```

Un archivo `.ini` es igual, con secciones: las claves después de una línea `[nombre]` quedan dentro de `nombre`.

`downloads.ini`

```ini
title = Files
columns = 2
items = [{"title":"Guide","file":"guide.pdf"},{"title":"Source","url":"https://example.com/project.zip"}]

[button]
label = Download
```

Cualquiera de estos archivos puede indicar otros en `extends`, para mantener en un solo lugar lo que varias configuraciones repiten. Los archivos se unen en el orden en que se indican, las listas una después de la otra, y las claves de la propia configuración se aplican al final. Una ruta escrita dentro de un archivo unido empieza en la carpeta de la configuración que la ruta indica. Los archivos de abajo dan el mismo resultado que los de arriba:

`downloads.json`

```json
{
  "extends": [
    "shared/button.ini",
    "shared/guide.json"
  ],
  "title": "Files",
  "items": [
    {
      "title": "Source",
      "url": "https://example.com/project.zip"
    }
  ]
}
```

`shared/button.ini`

```ini
columns = 2

[button]
label = Download
```

`shared/guide.json`

```json
{
  "items": [
    {
      "title": "Guide",
      "file": "guide.pdf"
    }
  ]
}
```

Los formatos que puede tener un archivo indicado, los límites y lo que ocurre cuando un archivo no se puede usar están en [Una configuración en varios archivos](configuration.md).

## Cómo se guarda un archivo

El botón obtiene el archivo y lo entrega al navegador con su nombre, de modo que un texto o una imagen se guarda en lugar de abrirse. Cuando el archivo está en otro sitio que no lo permite, se abre en una pestaña nueva y el contenedor lo avisa.

Los textos del contenedor (`downloadsDownload`, `downloadsDownloading`, `downloadsFailed`, `downloadsEmpty`, `downloadsIssues`, `downloadsPages`, `downloadsPage`, `downloadsPreviousPage`, `downloadsNextPage`) están en el menú de idiomas, como todos los demás textos del sitio.

> Versión: 0.0.41
