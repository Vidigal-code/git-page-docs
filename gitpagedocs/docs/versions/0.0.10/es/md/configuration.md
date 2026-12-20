# Configuración

La configuración de runtime está en `gitpagedocs/config.json`. Los textos de la UI viven al lado, un archivo por idioma.

## Una configuración en varios archivos (`extends`)

Cualquier archivo de configuración puede indicar otros archivos en `extends`, para que un archivo grande se convierta en varios pequeños: `gitpagedocs/config.json`, el `config.json` de una versión, un archivo de idioma en `langs/`, `gitpagelayouts/config.json` y el archivo de configuración de un contenedor, el que indica el `path` de un elemento de `routesHome`, `routesLinks`, `routesDownloads`, `routesCode` o `routesMmd`.

```json
{
  "extends": ["config/site.json", "config/links.xml", "config/names.txt", "config/versions.ts"],
  "site": { "docsVersion": "1.0.0" }
}
```

```txt
# config/names.txt
site.name = Mi proyecto
site.headerName = Documentación de mi proyecto
```

```xml
<!-- config/links.xml -->
<config>
  <site>
    <projectLink>https://github.com/me/project</projectLink>
  </site>
</config>
```

- `extends` recibe una ruta o una lista de rutas, relativas al archivo que las indica. Un archivo indicado puede indicar otros, hasta 4 niveles y 128 archivos.
- Formatos: `.json`, `.xml`, `.js`, `.mjs`, `.ts`, `.txt` y `.ini`. Un `.ini` es un `.txt` con secciones: las claves después de `[site.footer]` quedan dentro de `site.footer`, y `[]` vuelve al inicio. Los archivos de script se leen como datos (`export default { ... }`) y nunca se ejecutan. Un `.txt` tiene una `ruta.de.la.clave = valor` por línea; `#` y `;` empiezan un comentario. En XML el elemento raíz puede tener cualquier nombre, un elemento solo con texto es un valor, y una lista es una secuencia de `<item>`.
- Todo archivo de configuración acepta estos formatos, no solo las partes: el archivo principal (`gitpagedocs/config.json`, `.js`, `.ts`, `.xml`, `.txt` o `.ini`, buscado en ese orden), la configuración de una versión, el paquete de un idioma, el índice de layouts y sus plantillas. Para un archivo que la configuración nombra por su ruta, la extensión de esa ruta indica el formato. Las claves son las mismas, en camelCase, en todos los formatos.
- Un archivo de idioma también puede indicar otro idioma por su código, para partir de sus textos y escribir solo los que cambian: `{ "extends": "en", "langmenu": { "backToTop": "Top" } }`. Ese idioma se lee del archivo que `site.languages` le da, o de `langs/<idioma>.json`, en cualquier formato, aunque esté desactivado o no esté registrado. Un código y una ruta pueden estar en la misma lista, y un idioma puede extender uno que extiende otro.
- El archivo de configuración de un contenedor se une de la misma manera, y su guía lo muestra en varios archivos. Un archivo `.xml` de un contenedor, la configuración o uno que ella indica, se escribe con los elementos de ese contenedor e indica cada archivo en un elemento `<extends>`; un diagrama no tiene XML propio, así que un `.xml` que él indica sigue la regla de arriba. Una ruta escrita dentro de un archivo unido, como el `file` de una descarga, empieza en la carpeta de la configuración que la ruta indica.
- Los archivos se unen en el orden en que se indican: los objetos se unen clave por clave, las listas se ponen una después de la otra, y para cualquier otro valor gana el archivo que viene después. Las claves del archivo que tiene `extends` se aplican al final.
- El archivo debe estar dentro de la carpeta de la configuración que lo indica: sin `..`, sin ruta absoluta y sin dirección web.
- Cuando un archivo falta, no se puede leer o lleva de vuelta a sí mismo, el sitio muestra una página que dice cuál es el archivo, en lugar de renderizar la mitad de la documentación; el build de tu propio sitio se detiene con el mismo mensaje. Un archivo de idioma con ese problema se omite, los layouts con problema dan lugar a los oficiales, y un contenedor muestra el mensaje en el lugar de su contenido.
- Un archivo sin `extends` se lee exactamente como antes.

## Idiomas (`site.languages` + `langs/`)

- `site.languages` en `gitpagedocs/config.json` activa (`true`) o desactiva (`false`) cada idioma, en el orden del menú: `{ "languages": { "en": true, "pt": true, "es": false } }`. Un idioma en `false` desaparece del selector de idiomas y sus textos no se cargan, aunque existan sus docs.
- `gitpagedocs/langs/<lang>.json` guarda los textos de ese idioma: `langmenu` (cabecera, búsqueda, visor de código, reproductor de audio, chat de IA y acceso a los docs) y `translations` (`notFound`, `navigation`, `footer`).
- Para agregar un idioma, crea `langs/<lang>.json` y agrega `"<lang>": true` en `site.languages`.
- Un idioma puede partir de otro en lugar de repetir todos los textos: `langs/pt-BR.json` con `{ "extends": "pt", "langmenu": { "backToTop": "Topo" } }` tiene todos los textos de `pt` y reemplaza los que escribe. Las reglas están en la sección de arriba.
- Los `config.json` antiguos que aún traen `site.langmenu` / `translations` inline siguen funcionando; cuando existen ambos, los archivos de `langs/` prevalecen y cualquier clave ausente se completa desde la versión actual.

## Sección `site`

Claves principales:

- `name`: título del proyecto en UI
- `defaultLanguage`: idioma por defecto
- `hideThemeSelector`: oculta el selector y fija la familia del tema; el cambio claro/oscuro sigue disponible cuando es compatible
- `defaultTheme`: id del tema inicial
- `defaultThemeMode`: modo inicial (`light` o `dark`)
- `ProjectLink`: URL de repositorio para acciones de cabecera
- `docsVersion`: versión seleccionada por defecto
- `activeNavigation`: habilita la navegación rápida y el atajo Ctrl+K
- `focusMode.enabled`: habilita modo foco/lectura
- `icons`: iconos de la cabecera. `icons.defaults` guarda lo que todos comparten (`reactIcon`, `colorDark`, `colorLight`, `size`, `imgDark`, `imgLight`, `imgWidth`, `imgHeight`) y cada icono define su `tag` y lo que cambia (`null` quita un campo). Las claves planas de abajo siguen valiendo y ganan cuando existen ambas formas.
- `IconImageMenuHeaderImgWidth`, `IconImageMenuHeaderImgHeight`: tamaño del icono principal
- `IconImageMenuHeaderLightImg`, `IconImageMenuHeaderDarkImg`: icono principal (light/dark)
- `IconProjectLinkImgWidth`, `IconProjectLinkImgHeight`: tamaño del icono enlace del proyecto
- `IconProjectLinkLightImg`, `IconProjectLinkDarkImg`: icono enlace del proyecto
- `IconVersionLinksImgWidth`, `IconVersionLinksImgHeight`: tamaño del icono enlaces de versión
- `IconVersionLinksLightImg`, `IconVersionLinksDarkImg`: icono enlaces de versión
- `IconInfoHeaderMenuImgWidth`, `IconInfoHeaderMenuImgHeight`: tamaño del icono info
- `IconInfoHeaderMenuLightImg`, `IconInfoHeaderMenuDarkImg`: icono info
- `IconPreviewProjectLinkImgWidth`, `IconPreviewProjectLinkImgHeight`: tamaño del icono preview
- `IconPreviewProjectLinkLightImg`, `IconPreviewProjectLinkDarkImg`: icono preview
- `layoutsConfigPath`: fallback remoto de layouts
- `rendering`: URL canónica publicada

## Posición de la navegación de documentos

Configura el grupo de botones al pie del documento en `gitpagedocs/config.json`:

```json
{ "site": { "documentNavigation": { "position": "center" } } }
```

`position` admite `left`, `center` o `right`; el valor por defecto es `center` (centro). Los valores ausentes o no válidos usan ese valor. Anterior, Siguiente y Volver arriba permanecen juntos en este orden, con la misma alineación en escritorio y móvil. Esta opción posiciona el grupo; `site.backToTop` sigue determinando cuándo aparece la flecha. No cambia la posición de la flecha de la guía de introducción.

Desde 0.0.29, el grupo queda dentro del contenedor Markdown, después de su contenido, con 8px de separación en el flujo normal para no cubrir texto, tablas ni código. Los botones con iconos siguen el estilo de copiar/descargar: 36 × 36 píxeles CSS en escritorio y 44 × 44 en pantallas táctiles y en pantallas de hasta 640px de ancho, con 6px entre botones; las etiquetas de texto pueden ampliar los botones. En páginas con varios bloques Markdown, el grupo queda en el último bloque Markdown visible. Sin Markdown visible, los controles permanecen después del contenido de la página, en lugar de desaparecer.

## Volver arriba en páginas largas

La flecha para volver arriba en las páginas de documentación y en `/introduction-guide` se controla mediante `site.backToTop` en `gitpagedocs/config.json`:

```json
{ "site": { "backToTop": { "enabled": true, "minPageHeightViewports": 3 } } }
```

Por defecto, la flecha está activada solo en una página desplazable cuya altura total sea al menos tres veces la altura del área visible del navegador. Usa `enabled: false` para ocultarla. `minPageHeightViewports` acepta un número finito mayor que `1`; los valores ausentes o no válidos usan `3`. Por ejemplo, `4` exige una página de al menos cuatro alturas del área visible. El umbral mide la altura total de la página, no la distancia ya recorrida. La misma configuración controla las páginas de documentación y la guía de introducción.

## Volver arriba al final de un contenedor

Una página larga también puede ofrecer la vuelta a su inicio al final de un contenedor: junto a la paginación de ese contenedor, cuando tiene una, o solo en el mismo lugar. Este botón es independiente de la flecha de la página de `site.backToTop` y viene desactivado por defecto. `site.containerBackToTop` en `gitpagedocs/config.json` guarda sus opciones para todos los contenedores:

```json
{
  "site": {
    "containerBackToTop": {
      "enabled": false,
      "minPageHeightViewports": 3,
      "alignment": "right",
      "display": "icon",
      "icon": "FiArrowUp",
      "iconSize": "20px"
    }
  }
}
```

Usa `enabled: true` allí para ofrecer el botón en todos los contenedores, o déjalo desactivado y actívalo solo donde la página lo necesita, con `backToTop` en la ruta de ese contenedor. Toda colección de rutas acepta esta opción: `routesMd`, `routesSourceViewer`, `routesHtml`, `routesVideo`, `routesAudio`, `routesPdf`, `routesMmd`, `routesCode`, `routesDownloads`, `routesHome`, `routesLinks`, `routes`. Esta ruta de PDF activa el botón y lo muestra como texto:

```json
{
  "id": 55,
  "pdf": {
    "pathPdf": {
      "en": "gitpagedocs/docs/versions/<version>/en/pdfs/reference.pdf"
    }
  },
  "backToTop": {
    "enabled": true,
    "display": "text"
  }
}
```

| Opción | Valores y comportamiento |
| --- | --- |
| `enabled` | `true` o `false`; predeterminado `false`. |
| `minPageHeightViewports` | Cuántas pantallas de alto debe tener la página para que el botón aparezca: un número finito mayor que `1`; predeterminado `3`. Mide la página entera, no la distancia ya desplazada. |
| `alignment` | `left`, `center` o `right`; predeterminado `right`. Se usa cuando el botón está solo; junto a una paginación, ambos siguen la alineación de esta. |
| `display` | `icon` o `text`; predeterminado `icon`. El texto y el nombre accesible son la entrada `backToTop` de `langmenu` en el archivo del idioma. |
| `icon` / `iconSize` | Una tag de React Icons y un tamaño CSS; predeterminados `FiArrowUp` y `20px`. El color sigue el tema activo. |

Una opción de la ruta tiene prioridad sobre la misma opción del sitio, una opción a la vez. Una opción ausente, o escrita con un valor que no se acepta, usa la siguiente, hasta los valores predeterminados de arriba. Para activar el botón en todas las rutas de una versión a la vez, escribe `backToTop` dentro de `routeDefaults` en la configuración de esa versión. Una ruta que escribe su propio `backToTop` usa ese en lugar de todo el de `routeDefaults`, así que repite en él lo que quiere conservar.

El botón vuelve al inicio de la página y lleva allí el foco del teclado, sin animación para quien pidió movimiento reducido. En un contenedor paginado cierra la línea de los controles de la paginación, en pantallas anchas y estrechas, y solo ocupa una línea propia cuando un control mostrado como texto es demasiado ancho para dejarle espacio. Las opciones de la ruta dueña del contenedor valen para todos los archivos que muestra. Cuando la paginación está solo encima del contenido (`placement: "top"`), el botón mantiene su lugar al final. Un contenedor en pantalla completa no lo muestra, pues allí no es la página lo que se desplaza.

Las claves son las mismas en todos los formatos de configuración (`.json`, `.js`, `.ts`, `.xml`, `.txt` e `.ini`). En un archivo `.ini`:

```ini
[site.containerBackToTop]
enabled = true
minPageHeightViewports = 4
alignment = center
display = text
```

El ejemplo de contenedores paginados (página 50) activa el botón en su contenedor de PDF.

## Controles de idioma, tema, foco, navegación rápida, PDF y documentos

En `gitpagedocs/config.json`, estas entradas de `site.icons` configuran idioma, tema, versión, foco, navegación Ctrl+K, acciones PDF y navegación al pie de los documentos. Los nueve controles utilizan React Icons por defecto:

```json
{
  "site": {
    "icons": {
      "languageSelector": {
        "reactIcon": true, "tag": "SiGoogletranslate", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "themeSelector": {
        "reactIcon": true, "tag": "LuPencil", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "focusMode": {
        "reactIcon": true, "tag": "LuScanEye", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "versionSelector": {
        "reactIcon": true, "tag": "LuGitBranch", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "quickNavigation": {
        "reactIcon": true, "tag": "LuSearch", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "pdfDownload": {
        "reactIcon": true, "tag": "LuDownload", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "pdfOpenInNewTab": {
        "reactIcon": true, "tag": "LuExternalLink", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "documentPrevious": {
        "reactIcon": true, "tag": "LuChevronLeft", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "documentNext": {
        "reactIcon": true, "tag": "LuChevronRight", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      }
    }
  }
}
```

Cada control es independiente: `reactIcon: true` muestra el icono (por defecto); `false` muestra texto. Personaliza `tag`, `size`, `colorDark` y `colorLight` por control; `currentColor` sigue el tema activo. Los controles con iconos conservan sus nombres accesibles, y los selectores conservan sus menús. El atajo Ctrl+K sigue disponible. `site.focusMode.enabled` habilita el modo foco; `site.icons.focusMode` solo cambia la apariencia del botón. `site.icons.pdfDownload` y `site.icons.pdfOpenInNewTab` seleccionan texto o iconos independientemente; las opciones correspondientes de `site.pdf` y del `pdf` de la ruta controlan la disponibilidad de cada acción.

Las configuraciones compactas pueden mover valores comunes a `site.icons.defaults`; los campos omitidos heredan esos valores. Define `reactIcon: false` en una entrada concreta para sustituir el icono predeterminado por texto.

## Sección `versionControl`

`site.icons.versionSelector` utiliza `LuGitBranch` por defecto. Define `reactIcon: false` para mostrar el texto de la versión seleccionada; `true` muestra el icono. Personaliza los mismos campos `tag`, `size`, `colorDark` y `colorLight`. El selector aparece solo cuando hay más de una versión de documentación; conserva el nombre accesible localizado del selector y muestra la versión seleccionada en el tooltip.

`versionControl.versions` define:

- `id`: identificador de versión
- `path`: ruta de config de versión
- links opcionales (`ProjectLink`, `branch`, `release`, `commit`)
- metadatos opcionales del source viewer (`source-viewer`, `sourceViewerPath`)

### Enlaces con nombre del repositorio

Cada entrada de versión puede definir `branch`, `release` y `commit` como listas de `{ "name": "Nombre visible", "url": "https://..." }`. Añade tantos enlaces como necesites en cada categoría. `name` es el texto visible, incluidos los caracteres Unicode y los acentos, y se conserva el orden configurado. `ProjectLink` sigue siendo una única URL del repositorio.

Combina la siguiente entrada histórica `0.0.16` con `versionControl.versions` en `gitpagedocs/config.json`; conserva las demás versiones y campos. Las URLs de releases y commits corresponden al historial publicado del proyecto. `develop` es solo un ejemplo: sustituye `YOUR_OWNER`/`YOUR_REPOSITORY` y crea o elige esa rama en tu repositorio antes de utilizar su URL.

```json
{
  "id": "0.0.16",
  "path": "gitpagedocs/docs/versions/0.0.16/config.json",
  "branch": [
    {
      "name": "main",
      "url": "https://github.com/Vidigal-code/git-page-docs/tree/main"
    },
    {
      "name": "develop (example)",
      "url": "https://github.com/YOUR_OWNER/YOUR_REPOSITORY/tree/develop"
    }
  ],
  "release": [
    {
      "name": "v0.0.16",
      "url": "https://github.com/Vidigal-code/git-page-docs/releases/tag/v0.0.16"
    },
    {
      "name": "v0.0.15",
      "url": "https://github.com/Vidigal-code/git-page-docs/releases/tag/v0.0.15"
    }
  ],
  "commit": [
    {
      "name": "Guide • cd34292",
      "url": "https://github.com/Vidigal-code/git-page-docs/commit/cd342928a6650a664d27d68a0c7184557a9291fd"
    },
    {
      "name": "Filesystem • db0d756",
      "url": "https://github.com/Vidigal-code/git-page-docs/commit/db0d75677b81e965c03f8c6d9b4881fb1b7d96fa"
    }
  ]
}
```

Una lista vacía oculta la categoría. Las cadenas antiguas con una única URL siguen funcionando, como `"branch": "https://github.com/Vidigal-code/git-page-docs/tree/main"`; utilizan la etiqueta traducida de la categoría. Las entradas con nombre conservan la etiqueta del autor cuando cambia el idioma de la interfaz. Se eliminan los espacios de los extremos; se ignoran los nombres/URLs vacíos y las entradas malformadas. Los enlaces exactamente duplicados de una categoría aparecen una sola vez, conservando la primera aparición.

Utiliza URLs HTTP(S), preferiblemente absolutas para repositorios externos. Los enlaces relativos seguros siguen siendo compatibles y se resuelven desde la URL actual de la página del visor, no desde la raíz del repositorio Git. Se omiten esquemas no admitidos como `javascript:` y `data:`. La validación del enlace no comprueba si la rama, release o commit existe; mantén los destinos actualizados.

El botón de enlaces de versión abre un diálogo adaptable para la versión activa de la documentación, agrupado en Branch, Release y Commit. Se omiten los grupos vacíos; cuando los tres están vacíos, el botón de enlaces no aparece. Las listas largas se desplazan dentro del diálogo, y los colores, bordes y superficies siguen el tema seleccionado. Usa Tab/Shift+Tab y Enter para recorrer los enlaces, o Escape/el botón de cierre para salir. Los enlaces son anclas nativas que abren otra pestaña con `noopener noreferrer`; no cambian la versión seleccionada de la documentación. Configura el icono o imagen del botón (reactIcon: false utiliza una imagen configurada; sin ella, se mantiene el icono) en `site.icons.versionLinks`, con los mismos campos de apariencia que los demás controles de la cabecera.

## Navegación y rutas

- `routes`: rutas markdown por idioma (legado)
- `menusHeader`: menú jerarquico
- `translations`: etiquetas UI para not-found y navegación

## Autorización (config de versión)

- `auth`: configuraciones globales de autorización para esa versión
- `auth.accessKeys`: mapa de claves usado por `authorization.accessKeyId`
- `auth.rolesStorageKey`: clave de localStorage para bootstrap de roles
- `auth.providers`: adaptadores de proveedor (`authjs`, `clerk`, `firebase`, `jwt`)

## Tipos de contenido (config de versión)

Los configs de versión soportan múltiples tipos:

- `routesMd`: Rutas markdown con `title`, `description` (centrados vía `titlePosition`, `descriptionPosition`)
- `routesSourceViewer`: Contenedores de código fuente con `sourceViewer: true` y `sourceViewerPath`
- `routesHtml`: Rutas de páginas HTML por idioma
- `routesVideo`: Config de vídeo con `video.videoType` (youtube, vimeo, mp4, etc.) y `video.pathVideo`
- `routesAudio`: Config de audio con `audio.audioType` (youtube, mp3, etc.) y `audio.pathAudio`
- `routesPdf`: PDF con `pdf.pathPdf` por idioma; consulta Documentos PDF.
- `authorization` (md/html/vídeo): guardia de acceso por clave, roles y autenticación externa
- `menusHeaderMd`, `menusHeaderSourceViewer`, `menusHeaderHtml`, `menusHeaderVideo`, `menusHeaderAudio`, `menusHeaderPdf`: menús por tipo
- `hierarchyPage`: orden de contenedores en la página `{ md: 0, sourceViewer: 1, html: 2, video: 3, audio: 4, pdf: 5, mmd: 6 }`
- `hierarchyMenu`: orden de secciones del menú `{ md: 0, sourceViewer: 1, html: 2, video: 3, audio: 4, pdf: 5, mmd: 6 }`

Cada ruta puede incluir `title`, `description` (por idioma), `titleCss`, `titlePosition: "center"`, `descriptionPosition: "center"`, `titleIsVisible`, `descriptionIsVisible`.

Los ajustes que comparten todas las rutas se escriben una sola vez en `routeDefaults`, al inicio del config de la versión; cada ruta guarda solo sus propios valores, y un valor escrito en la ruta gana sobre `routeDefaults`.

## Variables por ruta (blockLink, container, url, browseAll)

Opciones por ruta en `routesMd`, `routesHtml` y `routesVideo`:

- **`blockLink`** (defecto: true) – Para HTML: si true, los enlaces abren en nueva pestaña (`target="_blank"`); si false, en el mismo contexto.
- **`container`** – `"full"` = altura automática; numero (ej: `500`) = altura fija en px con overflow auto. Se aplica a md, html y vídeo.
- **`url`** – Solo en `routesHtml`: `Record<LanguageCode, string>` con URLs externas. Al definirse, el iframe usa `src={url}` en vez de HTML local vía `srcDoc`. Las rutas con `url` no generan archivos HTML locales.
- **`browseAll`** (defecto: false) – Si true, el contenedor muestra botones Anterior/Siguiente para navegar entre todos los items de ese tipo.

## Tipos de contenido: path vs url (HTML)

- **Markdown (`routesMd`)**: usa `path` apuntando a archivos `.md` locales.
- **HTML (`routesHtml`)**: usa `path` para archivos HTML locales (sin extensión .html en config) o `url` para URLs externas. Con `url`, el iframe carga la página externa; no se genera archivo local. La página se muestra entera y funciona como fuera de la documentación (scripts, formularios, diálogos y descargas), lo que sirve para una consola de API como Swagger en tu propio servidor. Solo se enmarcan direcciones `http` y `https`. El sitio de la página decide si puede incrustarse: uno que envía `X-Frame-Options` o una política `frame-ancestors` (GitHub lo hace) queda en blanco, por eso un enlace bajo el marco siempre abre la página en una pestaña nueva. El marco tiene la altura de la pantalla, salvo que la ruta defina `container`. Abierta sola (`only=html`), una página HTML, incrustada o de otra dirección, ocupa toda la pantalla, sea cual sea `container`, sin la tarjeta ni el enlace alrededor. El HTML de la documentación del propio sitio se ejecuta junto con el sitio; un sitio publicado que lee su propio repositorio por su dirección (`/OWNER/REPOSITORY`) lo trata igual, porque el build registra el repositorio y el commit a partir de los cuales se generó el sitio, y el sitio lee ese repositorio en ese commit. En la barra de dispositivos (device toolbar) de las versiones recientes de Chrome (la 159 lo hace, la 148 no), una página enmarcada que se ejecuta aparte de la documentación (una página de otro sitio, o el HTML de un repositorio que el sitio solo visita) se dibuja más pequeña que su marco cuando la proporción de píxeles elegida en la barra es mayor que la de la pantalla, porque la barra le da a esa página un área reducida en la misma proporción. Es un efecto de la barra, no de la página: con la proporción de píxeles de la pantalla (1 en una pantalla al 100%), el marco se llena.

```json
{
  "routesHtml": [
    { "id": 94, "url": { "en": "https://api.example.com/swagger/", "pt": "https://api.example.com/swagger/" }, "fullscreenEnabled": true }
  ]
}
```

- **Vídeo (`routesVideo`)**: usa `video.pathVideo` y `video.videoType` (youtube, vimeo, mp4, etc.).

## Variables de entorno

- `GITPAGEDOCS_REPOSITORY_SEARCH`: `true` hace de la página de inicio la búsqueda de repositorios y `false` la documentación; sin la variable, un build de GitHub Pages busca repositorios y cualquier otro abre la documentación
- `GITHUB_ACTIONS`: habilita comportamiento específico de GitHub Pages

## Comportamiento del sitio y valores predeterminados

| Clave | Valor / finalidad |
| --- | --- |
| `activeNavigation` | true; navegación rápida y atajo Ctrl+K |
| `focusMode` | Activación general (true) y controles independientes de copia, descarga, sección y documento; consulta Modo foco |
| `pdf` | Activación general, vista previa, descarga y nueva pestaña; todos true |
| `containerPagination` | Activo; abajo/a la derecha, cuatro iconos y contador; consulta Contenedores paginados |
| `containerBackToTop` | Desactivado; un botón al final de un contenedor que vuelve al inicio de una página larga; consulta Volver arriba al final de un contenedor |
| `markdownMarkers` | Activo; colores del tema para destinos resaltados y enlaces del índice; consulta Marcadores de Markdown |
| `nestedMenusEnabled` | true; árbol recursivo, o destinos planos con false |
| `RouteGuide` | true; breadcrumbs, con prioridad para valores de versión y ruta Markdown |
| `accessibility` | Activado por defecto; opciones de narración en Accesibilidad |
| `hideThemeSelector` | false; true fija la familia de defaultTheme y oculta su selector, manteniendo los modos claro/oscuro compatibles |
| `footerEnabled` | true; muestra el pie de página |
| `footerLinkName / footerLinkUrl` | Texto y destino del enlace del pie |
| `footerDateMode / footerDateCustom` | browser, year o custom; custom utiliza el texto configurado |
| `headerName / iconPath` | Marca de cabecera y ruta del icono del sitio |
| `audioPlayerEnabled` | true; controles de audio de fondo |
| `audioAutoPlayOnLoad` | false; autoplay depende de la política del navegador |
| `audioLoopEnabled / audioSequentialPlayback` | false; repetir pista / avanzar pistas nativas |
| `audioAllowUserChoice` | Permite elegir pista cuando la lista tiene varias entradas |
| `audioTracks` | Objetos con url, type y title por idioma |
| `audioPopoverHideSource / audioPopoverShowMinutes` | false / true; origen y duración de pistas nativas |
| `audioPopoverSourceCustomLabel` | Texto opcional del origen por idioma |
| `mediaExclusivePlayback` | true; un audio entre narración, radio, pistas y vídeo |
| `aiChatEnabled / aiChatAutoLockSeconds` | true / 10; muestra chat y bloquea por inactividad (0 desactiva el temporizador) |
| `aiChatEraseOnLock` | true; el tiempo sin uso borra las conversaciones, las claves y la contraseña; el candado solo bloquea |
| `aiChatServer` | Servidor del sitio que responde el chat: url, model, tokenEndpoint, tokenStorageKey y loginUrl |
| `docsAccess` | enabled y publicKey configuran el acceso a documentación; los archivos públicos siguen siendo públicos |
| `routeGuideBrandPositionDefault / routeGuideBrandContainerTopDefault` | center / false; posición del índice de títulos, separado de breadcrumbs |
| `routeGuideBrandAlignmentDefault` | Sin definir; `left`, `center` o `right` alinea las entradas de todo índice de títulos en cualquier ancho de pantalla. Sin él, quedan centradas cuando la posición es `center` y en pantallas de hasta 1024 píxeles CSS de ancho, y a la izquierda en los demás casos |
| `tocScrollMaxHeightDesktop` | min(65vh, 400px); límite configurado de desplazamiento del índice. Desde 0.0.25, las guías laterales en pantallas de más de 1024 píxeles CSS usan la altura disponible de la ventana; los demás diseños mantienen sus reglas anteriores |
| `tocScrollMaxHeightMobile` | min(45vh, 280px); límite de desplazamiento del índice móvil, sin cambios por la regla de la guía lateral de escritorio |

## Añadir una versión o documento

Crea la carpeta de versión con su config y regístrala en `versionControl.versions` con `id` y `path`. Añade una entrada `routesMd` con ID único y rutas por idioma; añade destinos correspondientes en el menú. Usa `routeDefaults` para valores compartidos por las rutas; los campos explícitos de la ruta tienen prioridad. Consulta Navegación para submenús y valores de `RouteGuide`.

Las opciones visuales son configuración pública. Nunca guardes credenciales de proveedor o claves privadas en el JSON del sitio. Los ejemplos de Rutas autorizadas muestran controles del cliente, no protección del servidor para archivos descargables.

La entrada `QuickNavigation` controla la apariencia de icono/texto del botón Ctrl+K. El atajo de teclado y el panel de búsqueda siguen disponibles.

> Versión: 0.0.10
