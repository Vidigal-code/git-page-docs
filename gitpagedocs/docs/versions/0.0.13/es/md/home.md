# Contenedor de portada

Home es un tipo de contenido propio, junto a Markdown, HTML, código fuente, video, audio, PDF, Mermaid, código y descargas. Una ruta de portada es la página de entrada de una documentación: una línea corta, un título, un subtítulo, una introducción, un comando listo para copiar, llamadas a la acción que abren una página o una dirección, un video y una fila de destacados. Todo lo que muestra viene de un archivo de configuración, así que la portada es tuya de la primera palabra al último color.

La portada tiene la altura de la pantalla y sigue el layout activo y el modo claro u oscuro. Sus partes aparecen una después de la otra, con un efecto ligero de entrada que respeta la preferencia de movimiento reducido del lector. En una página ancha la introducción y el video quedan lado a lado; en una estrecha quedan uno debajo del otro, y el video se abre en pantalla completa en cuanto empieza a reproducirse.

## Rutas

Una ruta lista una configuración por idioma del sitio en `routesHome`, y `menusHeaderHome` la pone en el menú. `home` tiene su lugar en `hierarchyPage` y `hierarchyMenu`, y `?only=home` abre la portada sola, sin nada de la documentación alrededor. Los archivos de una portada se guardan en la carpeta `home` de cada idioma.

```json
{
  "hierarchyPage": { "home": 0, "md": 1, "sourceViewer": 2, "html": 3, "video": 4, "audio": 5, "pdf": 6, "mmd": 7, "code": 8, "downloads": 9 },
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

El `path` de una ruta apunta a una configuración: `.json`, `.xml`, `.config.js`, `.config.ts`, `.txt` o `.ini`. Todos dicen las mismas cosas, y toda clave es opcional.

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
| `motion` | `false` muestra la portada sin animación de entrada (por defecto `true`); un objeto dice cómo se mueve |
| `css` | Declaraciones CSS aplicadas a la portada |
| `lightCss`, `darkCss` | Declaraciones CSS para el modo claro y el oscuro, en lugar de `css` |
| `actions` | Las llamadas a la acción, en el orden en que aparecen (hasta 6) |
| `video` | El video de la portada |
| `audio` | El audio de la portada, debajo de las llamadas a la acción |
| `image` | La imagen al lado de la introducción, para una portada sin video |
| `features` | Los destacados debajo de la introducción (hasta 12) |
| `align` | `start`, `center` o `end`: cómo se alinea la introducción. `auto` (el valor por defecto) centra una portada sin medios y alinea al inicio una con medios |
| `mediaPosition` | `start` pone el video o la imagen antes de la introducción; `end` (el valor por defecto), después |
| `fullHeight` | `false` deja la portada tan alta como lo que muestra, en vez de tan alta como la pantalla (por defecto `true`) |
| `sideMargin` | Espacio a la izquierda y a la derecha de la portada abierta sola (`?only=home`): `{ "min": 20, "max": 64, "fluid": 4 }`. `min` (0 a 200) y `max` (0 a 400) son píxeles, el menor en pantalla estrecha y el mayor en pantalla ancha; `fluid` (0 a 25) es la parte del ancho de la pantalla, en porcentaje, usada entre los dos. Lo que no se indica conserva su valor por defecto, los que se muestran aquí; en `.xml`, `<sideMargin min="20" max="64" fluid="4"/>`. La portada generada con esta documentación mantiene laterales más anchos: `{ "min": 24, "max": 112, "fluid": 6 }` |
| `sections` | Las partes de la portada debajo de los destacados, en el orden en que se muestran (hasta 12) |
| `navigation` | Un enlace hacia atrás y uno hacia adelante, con el aspecto de los botones anterior y siguiente de la documentación |

## Llamadas a la acción

| Clave | Qué hace |
| --- | --- |
| `label` | Texto de la acción (obligatorio) |
| `route` | Id de la página de la documentación que la acción abre |
| `url` | Dirección que la acción abre (`http` o `https`); se usa en lugar de `route` |
| `style` | `primary` (por defecto) o `secondary` |
| `icon` | Tag de un icono React (`FiBookOpen`) |
| `open` | Cómo abre: `direct` muestra la página en el lugar, sin cargar el sitio de nuevo, como los botones anterior y siguiente de la documentación (el valor por defecto para un `route`); `sameTab` carga la dirección en la misma pestaña; `newTab` abre una pestaña nueva (el valor por defecto para un `url`) |
| `newTab` | Atajo de `open`: `true` es `newTab`; `false` es `direct` para un `route` y `sameTab` para un `url`. `open` gana cuando se escriben los dos |
| `css`, `lightCss`, `darkCss` | Declaraciones CSS aplicadas a la acción |

Una acción tiene `route` o `url`, uno de los dos. Un `route` mantiene el idioma, la versión y el tema que el lector está usando. Solo un `route` abre como `direct`, porque un `url` sale de la documentación. Un enlace `direct` sigue siendo un enlace: su dirección se puede copiar, y Ctrl o el botón central lo abren en otra pestaña.

## El video

| Clave | Qué hace |
| --- | --- |
| `file` | Ruta del video, relativa a la carpeta de la configuración |
| `url` | Dirección de un video guardado en otro lugar (`http` o `https`); se usa en lugar de `file` |
| `provider` | La plataforma que reproduce la `url`, cuando la dirección no lo dice |
| `title` | Nombre del video para tecnología de asistencia |
| `poster` | Imagen mostrada antes de que el video se reproduzca: un archivo de la carpeta o una dirección |
| `captions` | Archivo WebVTT con los subtítulos: un archivo de la carpeta o una dirección |

El video usa el reproductor del navegador, y mientras se reproduce la radio y las pistas de audio del sitio quedan en pausa. En el móvil y en cualquier pantalla estrecha, reproducir el video lo abre en pantalla completa. Una ruta que sale de la carpeta de la configuración (`../`), una ruta absoluta y una dirección que no es `http` ni `https` se rechazan, y la portada dice qué tuvo el problema.

Una dirección de YouTube, Vimeo, Spotify, SoundCloud, Bandcamp, Deezer, TikTok, X, LinkedIn o Instagram se reproduce con el reproductor de esa plataforma: la portada reconoce la plataforma por el sitio de la dirección, y `provider` la nombra cuando prefieres decirlo (`youtube`, `vimeo`, `spotify`, `soundcloud`, `bandcamp`, `deezer`, `tiktok`, `x`, `linkedin`, `instagram`). Para cualquier otra plataforma, usa `provider` con `iframe` e indica en `url` la dirección `https` de su reproductor. Una plataforma muestra su propia carátula y sus propios subtítulos, y el reproductor queda aislado de la página: no puede sacar al lector de la documentación.

## Destacados

Cada entrada de `features` tiene un `title` (obligatorio), una `description` y un `icon`. Se disponen en tantas columnas como el ancho permita.

## La imagen

Una portada sin video puede mostrar una imagen al lado de su introducción. `image` tiene un `file` (una ruta en la carpeta de la configuración) o una `url` (`http` o `https`), un `alt` que dice lo que muestra la imagen (obligatorio) y una `caption`. Cuando la portada tiene video e imagen, se muestra el video.

## Secciones

`sections` es donde se arma el resto de la portada: cada entrada es una parte debajo de los destacados, y la portada las muestra en el orden en que están escritas. Toda sección tiene un `type` y puede tener un `title`, un `text` (un párrafo por línea) y su propio `css`, `lightCss` y `darkCss`. Cada una entra cuando llega a la pantalla.

```json
{
  "title": "My project",
  "align": "start",
  "mediaPosition": "start",
  "fullHeight": true,
  "image": { "file": "cover.png", "alt": "The site open on a phone", "caption": "The site on a phone" },
  "sections": [
    { "type": "text", "title": "Why", "text": "The first paragraph.\nThe second paragraph." },
    { "type": "images", "title": "Screens", "images": [
      { "file": "screens/search.png", "alt": "The search screen", "caption": "Search" },
      { "url": "https://example.com/images/themes.png", "alt": "The list of themes" }
    ] },
    { "type": "video", "title": "A tour", "video": { "file": "tour.mp4", "poster": "tour.jpg", "captions": "tour.vtt" } },
    { "type": "links", "title": "Keep reading", "links": [
      { "label": "Guides", "route": 3, "icon": "FiBook" },
      { "label": "Community", "url": "https://example.com/community", "style": "secondary" }
    ] },
    { "type": "cards", "title": "Where to start", "lightCss": "background: #f1f5f9; padding: 1.5rem; border-radius: 16px;", "cards": [
      { "title": "Install", "description": "One command.", "icon": "FiTerminal", "image": "cards/install.png", "alt": "A terminal", "route": 1 },
      { "title": "Source", "description": "The repository.", "url": "https://github.com/me/my-project" },
      { "title": "Free", "description": "A card that opens nothing." }
    ] }
  ]
}
```

| `type` | Lo que tiene la sección |
| --- | --- |
| `text` | Solo su `title` y su `text` |
| `images` | `images`: hasta 12 imágenes, cada una con `file` o `url`, `alt` (obligatorio) y `caption` |
| `video` | `video`: un video con las mismas claves que el video de la portada |
| `audio` | `audio`: un audio con las mismas claves que el audio de la portada |
| `links` | `links`: hasta 12 enlaces, cada uno con las mismas claves que una llamada a la acción |
| `cards` | `cards`: hasta 12 tarjetas, cada una con `title` (obligatorio), `description`, `icon`, `image`, `alt` y, para que la tarjeta sea un enlace, `route` o `url` con `open` |

La `image` de una tarjeta es un archivo de la carpeta de la configuración o una dirección; sin `alt` se trata como decoración. Una sección sin nada correcto queda fuera, y la portada dice qué tuvo el problema. Los otros contenedores de la documentación (Markdown, diagramas, código y los demás) se suman a una portada en la misma página con `pages` de la versión, que lista los bloques de una página en orden.

## Navegación

`navigation` da a la portada un enlace hacia atrás y uno hacia adelante, con el aspecto de los botones anterior y siguiente de la documentación. Cada uno abre una página (`route`) o envía al lector a una dirección (`url`), así que una portada puede llevar dentro de la documentación, a otra portada o a otro sitio. `previous` y `next` tienen las mismas claves que una llamada a la acción (`label`, `route` o `url`, `open`, `icon`, `css`, `lightCss`, `darkCss`); una navegación tiene uno de ellos o los dos.

```json
{
  "navigation": {
    "alignment": "between",
    "placement": "bottom",
    "display": "both",
    "iconSize": "1.2rem",
    "lightCss": "border-top: 1px solid #e2e8f0; padding-top: 1rem;",
    "previous": { "label": "Overview", "route": 2 },
    "next": { "label": "Community", "url": "https://example.com/community", "icon": "FiUsers", "open": "sameTab" }
  }
}
```

| Clave | Qué hace |
| --- | --- |
| `previous`, `next` | El enlace hacia atrás y el enlace hacia adelante |
| `alignment` | `left`, `center`, `right` (el valor por defecto) o `between`, que envía un enlace a cada extremo |
| `placement` | `top` (encima de la introducción), `bottom` (debajo de las secciones, el valor por defecto) o `both` |
| `display` | `icon` (el valor por defecto), `text` o `both` |
| `iconSize` | Tamaño CSS de los iconos, como `1.2rem` |
| `css`, `lightCss`, `darkCss` | Declaraciones CSS aplicadas a la navegación |

Un enlace sin `icon` muestra la flecha de su lado. Un enlace mostrado como icono se nombra por su `label` para la tecnología de asistencia, y la navegación se nombra con `homeNavigation` del menú de idiomas.

## Audio

`audio` reproduce un sonido debajo de las llamadas a la acción, y una sección de tipo `audio` reproduce uno más abajo. Tiene un `file` (una ruta en la carpeta de la configuración) o una `url`, un `title` para la tecnología de asistencia y, como el video, un `provider`: una dirección de Spotify, SoundCloud, Bandcamp, Deezer o de cualquier otra plataforma de arriba se reproduce con su reproductor, y un archivo con el reproductor del navegador.

## Animación

`motion` es `true`, `false` o un objeto que dice cómo se mueve la portada. Una sección puede tener su propio `motion`: parte de la animación de la portada y cambia solo lo que nombra, y `false` deja esa sección quieta. La preferencia del lector por menos movimiento siempre gana.

```json
{
  "video": { "url": "https://www.youtube.com/watch?v=VIDEO_ID", "title": "A tour of the project" },
  "audio": { "file": "welcome.mp3", "title": "Welcome" },
  "motion": { "effect": "slide", "duration": 0.6, "stagger": 0.12, "distance": 24, "ease": "easeOut", "hoverLift": 4 },
  "sections": [
    { "type": "audio", "title": "Listen", "audio": { "url": "https://open.spotify.com/episode/EPISODE_ID" } },
    { "type": "video", "title": "Another platform", "video": { "url": "https://player.example.com/embed/42", "provider": "iframe" }, "motion": { "effect": "zoom", "once": false } },
    { "type": "text", "title": "Stays still", "motion": false }
  ]
}
```

| Clave | Qué hace |
| --- | --- |
| `enabled` | `false` apaga la animación (por defecto `true`) |
| `effect` | `rise` (el valor por defecto), `fade`, `slide` o `zoom` |
| `duration` | Segundos que dura una entrada, de 0 a 5 (por defecto 0.45) |
| `delay` | Segundos antes de la primera entrada, de 0 a 5 (por defecto 0) |
| `stagger` | Segundos entre una parte y la siguiente, de 0 a 1 (por defecto 0.08) |
| `distance` | Cuánto recorre una parte, de 0 a 200: píxeles para `rise` y `slide`, porcentaje de su tamaño para `zoom` (por defecto 12) |
| `ease` | `soft` (el valor por defecto), `linear`, `easeIn`, `easeOut` o `easeInOut` |
| `once` | `false` hace que una sección entre cada vez que llega a la pantalla (por defecto `true`) |
| `amount` | Cuánto de una sección está en la pantalla cuando entra, de 0 a 1 (por defecto 0.15) |
| `hoverLift` | Píxeles que sube una llamada a la acción bajo el puntero, de 0 a 20 (por defecto 2) |
| `pressScale` | Tamaño de una llamada a la acción mientras se pulsa, de 0.5 a 1 (por defecto 0.97) |

## XML

Cada clave de texto es un elemento hijo o un atributo, cada `<action>` es una llamada a la acción, `<video>` es el video, `<image>` la imagen y cada `<feature>` es un destacado. Cada `<section>` es una sección, y tiene sus elementos `<image>`, `<video>`, `<link>` o `<card>`.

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

```xml
<home align="start" mediaPosition="start" fullHeight="true">
  <title>My project</title>
  <image file="cover.png" alt="The site open on a phone" caption="The site on a phone"/>
  <section type="text" title="Why">
    <text>The first paragraph.</text>
  </section>
  <section type="images" title="Screens">
    <image file="screens/search.png" alt="The search screen" caption="Search"/>
  </section>
  <section type="video" title="A tour">
    <video file="tour.mp4" poster="tour.jpg" captions="tour.vtt"/>
  </section>
  <section type="links" title="Keep reading">
    <link label="Guides" route="3" icon="FiBook"/>
  </section>
  <section type="cards" title="Where to start">
    <card title="Install" description="One command." icon="FiTerminal" image="cards/install.png" alt="A terminal" route="1"/>
  </section>
</home>
```

```xml
<home>
  <navigation alignment="between" placement="bottom" display="both" iconSize="1.2rem">
    <previous label="Overview" route="2"/>
    <next label="Community" url="https://example.com/community" icon="FiUsers" open="sameTab"/>
  </navigation>
</home>
```

En XML, `<audio>` es el audio, `provider` es un atributo de `<video>` y de `<audio>`, y un elemento `<motion>` con atributos dice cómo se mueve la portada o una `<section>`; `motion="false"` sigue apagándola.

```xml
<home>
  <video url="https://www.youtube.com/watch?v=VIDEO_ID" title="A tour of the project"/>
  <audio file="welcome.mp3" title="Welcome"/>
  <motion effect="slide" duration="0.6" stagger="0.12" distance="24" ease="easeOut" hoverLift="4"/>
  <section type="video" title="Another platform">
    <video url="https://player.example.com/embed/42" provider="iframe"/>
    <motion effect="zoom" once="false"/>
  </section>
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

## Archivos de texto y varios archivos

Un archivo `.txt` tiene un `clave = valor` en cada línea. Un punto en el nombre pone una clave dentro de otra, `#` y `;` empiezan un comentario, y una lista o un objeto es un valor JSON escrito en una línea:

`home.txt`

```txt
# The texts of the cover and the room at its sides.
title = My project
subtitle = What it does
command = npm install my-project
sideMargin.min = 24
sideMargin.max = 112
sideMargin.fluid = 6
actions = [{"label":"Open the guide","route":1}]
```

Un archivo `.ini` es igual, con secciones: las claves después de una línea `[nombre]` quedan dentro de `nombre`.

`home.ini`

```ini
title = My project
subtitle = What it does
command = npm install my-project
actions = [{"label":"Open the guide","route":1}]

[sideMargin]
min = 24
max = 112
fluid = 6
```

Cualquiera de estos archivos puede indicar otros en `extends`, para mantener en un solo lugar lo que varias configuraciones repiten. Los archivos se unen en el orden en que se indican, las listas una después de la otra, y las claves de la propia configuración se aplican al final. Una ruta escrita dentro de un archivo unido empieza en la carpeta de la configuración que la ruta indica. Los archivos de abajo dan el mismo resultado que los de arriba:

`home.json`

```json
{
  "extends": "shared/look.ini",
  "title": "My project",
  "subtitle": "What it does",
  "command": "npm install my-project",
  "actions": [
    {
      "label": "Open the guide",
      "route": 1
    }
  ]
}
```

`shared/look.ini`

```ini
[sideMargin]
min = 24
max = 112
fluid = 6
```

Los formatos que puede tener un archivo indicado, los límites y lo que ocurre cuando un archivo no se puede usar están en [Una configuración en varios archivos](configuration.md).

Los textos del contenedor (`homeIssues`, `homeCopyCommand`, `homeCommandCopied`, `homeVideo`, `homeFeatures`, `homeAudio`, `homeNavigation`) están en el menú de idiomas, como todo otro texto del visor.

> Versión: 0.0.13
