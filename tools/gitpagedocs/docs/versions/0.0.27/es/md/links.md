# Contenedor de enlaces

Enlaces es un tipo de contenido propio, junto a Markdown, HTML, código fuente, video, audio, PDF, Mermaid, código, descargas y la portada. Una ruta de enlaces muestra un título, una descripción y una tarjeta por cada enlace: qué es el enlace, su dirección y un botón que lo abre. Cada enlace se abre en una pestaña nueva o en lugar de la documentación, según su configuración.

El contenedor sigue el layout activo y su modo claro u oscuro, y se comporta en cada pantalla como el contenedor de descargas. En una página ancha las tarjetas quedan lado a lado, y las tarjetas de una fila incompleta crecen para llenarla. En una pantalla estrecha cada tarjeta ocupa todo el ancho, una debajo de la otra, y los enlaces se muestran una página a la vez, con botones para cambiar de página.

Para mostrar una página de otro sitio dentro de la documentación, en vez de un enlace a ella, usa una ruta HTML con `url`.

## Rutas

Una ruta lista una configuración por idioma del sitio en `routesLinks`, y `menusHeaderLinks` la pone en el menú. `links` tiene su lugar en `hierarchyPage` y `hierarchyMenu`, y `?only=links` abre el contenedor solo. Los archivos de una versión se guardan en la carpeta `links` de cada idioma.

```json
{
  "hierarchyPage": { "home": 0, "md": 1, "sourceViewer": 2, "html": 3, "video": 4, "audio": 5, "pdf": 6, "mmd": 7, "code": 8, "downloads": 9, "links": 10 },
  "routesLinks": [
    {
      "id": 110,
      "path": { "en": "docs/en/links/links.json", "pt": "docs/pt/links/links.json" },
      "title": { "en": "Useful links", "pt": "Links úteis" },
      "titleIsVisible": true
    }
  ],
  "menusHeaderLinks": [
    { "id": 110, "en": { "title": "Links", "pathClick": "page:110" }, "pt": { "title": "Links", "pathClick": "page:110" } }
  ]
}
```

Las claves de título, descripción, estilo del contenedor, autorización, paginación y pantalla completa de las otras rutas también valen aquí. Cuando la ruta no tiene título o descripción, valen los del archivo de configuración.

## El archivo de configuración

El `path` de una ruta indica una configuración: `.json`, `.xml`, `.config.js`, `.config.ts`, `.txt` o `.ini`. Todos dicen lo mismo.

```json
{
  "title": "Useful links",
  "description": "Where to go from here.",
  "columns": 2,
  "target": "newTab",
  "button": { "label": "Open", "icon": "FiExternalLink", "iconVisible": true, "width": "full" },
  "items": [
    { "title": "Repository", "description": "The source code.", "url": "https://github.com/me/project" },
    { "title": "API reference", "url": "https://api.example.com/docs", "target": "sameTab",
      "button": { "label": "Go to the API", "icon": "FiArrowRight", "lightCss": "background: #0f766e;", "darkCss": "background: #14b8a6;" } }
  ]
}
```

| Clave | Qué hace |
| --- | --- |
| `title`, `description` | Texto encima de las tarjetas, usado cuando la ruta no define el suyo |
| `columns` | Máximo de tarjetas en una fila en pantalla ancha, de 1 a 4. Cuando falta, el número de enlaces decide: 2 para 2 a 4 enlaces, 3 para 5 a 9, 4 por encima |
| `pageSize` | Máximo de tarjetas mostradas a la vez en pantalla estrecha (por defecto 4); las otras quedan en las páginas siguientes |
| `target` | Dónde se abren todos los enlaces: `newTab` (el valor por defecto) o `sameTab`; cada enlace lo cambia cuando lo necesita |
| `button` | El botón de todos los enlaces; cada enlace cambia lo que necesita |
| `items` | Los enlaces, en el orden en que se muestran (hasta 100) |

Cada enlace de `items`:

| Clave | Qué hace |
| --- | --- |
| `title`, `description` | Lo que se dice del enlace |
| `url` | Dirección a la que lleva el enlace (`http` o `https`) |
| `target` | `newTab` abre la dirección en una pestaña nueva y mantiene la documentación abierta; `sameTab` la abre en lugar de la documentación |
| `button` | El botón de este enlace |

Un enlace necesita su `url`. Una dirección que no sea `http` o `https` se rechaza, y el contenedor dice qué enlace tuvo el problema.

## El botón

| Clave | Qué hace |
| --- | --- |
| `label` | Texto del botón; el texto del menú de idiomas cuando falta |
| `icon` | Tag de un icono React (`FiExternalLink`, `FiArrowRight`) |
| `iconVisible` | `false` oculta el icono |
| `width` | `full` (del ancho de la tarjeta, el valor por defecto) o `auto` (del ancho de su texto) |
| `css` | Declaraciones CSS aplicadas al botón |
| `lightCss`, `darkCss` | Declaraciones CSS para el modo claro y el oscuro, en lugar de `css` |

## XML

Toda clave de texto es un elemento hijo o un atributo, `<button>` guarda el botón de todos los enlaces o de uno solo, y cada `<item>` es un enlace.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<links columns="2" target="newTab">
  <title>Useful links</title>
  <description>Where to go from here.</description>
  <button label="Open" icon="FiExternalLink" iconVisible="true" width="full"/>
  <item url="https://github.com/me/project">
    <title>Repository</title>
    <description>The source code.</description>
  </item>
  <item url="https://api.example.com/docs" target="sameTab">
    <title>API reference</title>
    <button label="Go to the API" icon="FiArrowRight"/>
  </item>
</links>
```

## JavaScript y TypeScript

Un archivo `.config.js` o `.config.ts` exporta el mismo objeto. Se lee como dato, nunca se ejecuta.

```ts
const config = {
  title: "Useful links",
  target: "newTab",
  items: [
    { title: "Repository", url: "https://github.com/me/project" },
    { title: "API reference", url: "https://api.example.com/docs", target: "sameTab" },
  ],
};

export default config;
```

## Archivos de texto y varios archivos

Un archivo `.txt` tiene un `clave = valor` en cada línea. Un punto en el nombre pone una clave dentro de otra, `#` y `;` empiezan un comentario, y una lista o un objeto es un valor JSON escrito en una línea:

`links.txt`

```txt
# Where the links open, and the label of their button.
title = Useful links
target = newTab
button.label = Open
items = [{"title":"Repository","url":"https://github.com/me/project"},{"title":"Site","url":"https://example.com"}]
```

Un archivo `.ini` es igual, con secciones: las claves después de una línea `[nombre]` quedan dentro de `nombre`.

`links.ini`

```ini
title = Useful links
target = newTab
items = [{"title":"Repository","url":"https://github.com/me/project"},{"title":"Site","url":"https://example.com"}]

[button]
label = Open
```

Cualquiera de estos archivos puede indicar otros en `extends`, para mantener en un solo lugar lo que varias configuraciones repiten. Los archivos se unen en el orden en que se indican, las listas una después de la otra, y las claves de la propia configuración se aplican al final. Una ruta escrita dentro de un archivo unido empieza en la carpeta de la configuración que la ruta indica. Los archivos de abajo dan el mismo resultado que los de arriba:

`links.json`

```json
{
  "extends": [
    "shared/button.ini",
    "shared/project.json"
  ],
  "title": "Useful links",
  "items": [
    {
      "title": "Site",
      "url": "https://example.com"
    }
  ]
}
```

`shared/button.ini`

```ini
target = newTab

[button]
label = Open
```

`shared/project.json`

```json
{
  "items": [
    {
      "title": "Repository",
      "url": "https://github.com/me/project"
    }
  ]
}
```

Los formatos que puede tener un archivo indicado, los límites y lo que ocurre cuando un archivo no se puede usar están en [Una configuración en varios archivos](configuration.md).

> Versión: 0.0.27
