# Contenedor de portada

Home es un tipo de contenido propio, junto a Markdown, HTML, código fuente, video, audio, PDF, Mermaid, código y descargas. Una ruta de portada es la página de entrada de una documentación: una línea corta, un título, un subtítulo, una introducción, un comando listo para copiar, llamadas a la acción que abren una página o una dirección, un video y una fila de destacados. Todo lo que muestra viene de un archivo de configuración, así que la portada es tuya de la primera palabra al último color.

La portada tiene la altura de la pantalla y sigue el layout activo y el modo claro u oscuro. Sus partes aparecen una después de la otra, con un efecto ligero de entrada que respeta la preferencia de movimiento reducido del lector. En una página ancha la introducción y el video quedan lado a lado; en una estrecha quedan uno debajo del otro, y el video se abre en pantalla completa en cuanto empieza a reproducirse.

## Rutas

Una ruta lista una configuración por idioma del sitio en `routesHome`, y `menusHeaderHome` la pone en el menú. `home` tiene su lugar en `hierarchyPage` y `hierarchyMenu`, y `?only=home` abre la portada sola, sin nada de la documentación alrededor. Los archivos de una portada se guardan en la carpeta `home` de cada idioma.

```json
{
  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6, "code": 7, "downloads": 8, "home": 9 },
  "routesHome": [
    {
      "id": 100,
      "path": { "en": "docs/en/home/home.json", "pt": "docs/pt/home/home.json" },
      "title": { "en": "Cover", "pt": "Capa" }
    }
  ],
  "menusHeaderHome": [
    { "id": 100, "en": { "title": "Cover", "pathClick": "page:100" }, "pt": { "title": "Capa", "pathClick": "page:100" } }
  ]
}
```

Las claves de estilo del contenedor, autorización y paginación de las otras rutas también funcionan aquí. El título de la ruta se usa cuando el archivo de configuración no tiene uno.

## El archivo de configuración

El `path` de una ruta apunta a una configuración: `.json`, `.xml`, `.config.js` o `.config.ts`. Los cuatro dicen las mismas cosas, y toda clave es opcional.

```json
{
  "eyebrow": "Documentation",
  "title": "My project",
  "subtitle": "What the project does, in one line.",
  "introduction": "A paragraph that says what the reader finds in these pages.",
  "command": "npm install my-project",
  "motion": true,
  "lightCss": "background: #f8fafc;",
  "darkCss": "background: #0b1020;",
  "actions": [
    { "label": "Open the documentation", "route": 1, "style": "primary", "icon": "FiBookOpen" },
    { "label": "See it on GitHub", "url": "https://github.com/me/my-project", "style": "secondary", "icon": "FiGithub" }
  ],
  "video": { "file": "introduction.mp4", "title": "Introduction", "poster": "introduction.jpg", "captions": "introduction.vtt" },
  "features": [
    { "title": "Fast", "description": "Ready in one command.", "icon": "FiZap" },
    { "title": "Open", "description": "Everything is in your repository.", "icon": "FiUnlock" }
  ]
}
```

| Clave | Qué hace |
| --- | --- |
| `eyebrow` | Línea corta encima del título |
| `title`, `subtitle` | El nombre de la documentación y qué es, en una línea |
| `introduction` | Párrafo que presenta la documentación |
| `command` | Un comando mostrado listo para copiar, con botón de copiar |
| `motion` | `false` muestra la portada sin animación de entrada (por defecto `true`) |
| `css` | Declaraciones CSS aplicadas a la portada |
| `lightCss`, `darkCss` | Declaraciones CSS para el modo claro y el oscuro, en lugar de `css` |
| `actions` | Las llamadas a la acción, en el orden en que aparecen (hasta 6) |
| `video` | El video de la portada |
| `features` | Los destacados debajo de la introducción (hasta 12) |

## Llamadas a la acción

| Clave | Qué hace |
| --- | --- |
| `label` | Texto de la acción (obligatorio) |
| `route` | Id de la página de la documentación que la acción abre |
| `url` | Dirección que la acción abre (`http` o `https`); se usa en lugar de `route` |
| `style` | `primary` (por defecto) o `secondary` |
| `icon` | Tag de un icono React (`FiBookOpen`) |
| `newTab` | Abre en una pestaña nueva; es el valor por defecto para un `url` |
| `css`, `lightCss`, `darkCss` | Declaraciones CSS aplicadas a la acción |

Una acción tiene `route` o `url`, uno de los dos. Un `route` mantiene el idioma, la versión y el tema que el lector está usando.

## El video

| Clave | Qué hace |
| --- | --- |
| `file` | Ruta del video, relativa a la carpeta de la configuración |
| `url` | Dirección de un video guardado en otro lugar (`http` o `https`); se usa en lugar de `file` |
| `title` | Nombre del video para tecnología de asistencia |
| `poster` | Imagen mostrada antes de que el video se reproduzca: un archivo de la carpeta o una dirección |
| `captions` | Archivo WebVTT con los subtítulos: un archivo de la carpeta o una dirección |

El video usa el reproductor del navegador, y mientras se reproduce la radio y las pistas de audio del sitio quedan en pausa. En el móvil y en cualquier pantalla estrecha, reproducir el video lo abre en pantalla completa. Una ruta que sale de la carpeta de la configuración (`../`), una ruta absoluta y una dirección que no es `http` ni `https` se rechazan, y la portada dice qué tuvo el problema.

## Destacados

Cada entrada de `features` tiene un `title` (obligatorio), una `description` y un `icon`. Se disponen en tantas columnas como el ancho permita.

## XML

Cada clave de texto es un elemento hijo o un atributo, cada `<action>` es una llamada a la acción, `<video>` es el video y cada `<feature>` es un destacado.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<home motion="true">
  <eyebrow>Documentation</eyebrow>
  <title>My project</title>
  <subtitle>What the project does, in one line.</subtitle>
  <introduction>A paragraph that says what the reader finds in these pages.</introduction>
  <command>npm install my-project</command>
  <action label="Open the documentation" route="1" style="primary" icon="FiBookOpen"/>
  <action label="See it on GitHub" url="https://github.com/me/my-project" style="secondary"/>
  <video file="introduction.mp4" title="Introduction" poster="introduction.jpg" captions="introduction.vtt"/>
  <feature icon="FiZap">
    <title>Fast</title>
    <description>Ready in one command.</description>
  </feature>
</home>
```

## JavaScript y TypeScript

Un archivo `.config.js` o `.config.ts` exporta el mismo objeto. El archivo se lee como dato: no se ejecuta.

```ts
const config = {
  title: "My project",
  introduction: "A paragraph that says what the reader finds in these pages.",
  actions: [{ label: "Open the documentation", route: 1 }],
  video: { url: "https://example.com/videos/introduction.mp4" },
};

export default config;
```

Los textos del contenedor (`homeIssues`, `homeCopyCommand`, `homeCommandCopied`, `homeVideo`, `homeFeatures`) están en el menú de idiomas, como todo otro texto del visor.

> Versión: 0.0.45
