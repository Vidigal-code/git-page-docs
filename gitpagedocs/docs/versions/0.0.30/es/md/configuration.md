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
- `headerControls`: quita cualquier control del encabezado, cada uno por su nombre, conservando lo que hace
- `defaultTheme`: id del tema inicial
- `defaultThemeMode`: modo inicial (`light` o `dark`)
- `projectLink`: URL de repositorio para acciones de cabecera
- `docsVersion`: versión seleccionada por defecto
- `activeNavigation`: habilita la navegación rápida y el atajo Ctrl+K
- `focusMode.enabled`: habilita modo foco/lectura
- `icons`: iconos de la cabecera. `icons.defaults` guarda lo que todos comparten (`reactIcon`, `colorDark`, `colorLight`, `size`, `imgDark`, `imgLight`, `imgWidth`, `imgHeight`) y cada icono define su `tag` y lo que cambia (`null` quita un campo). Las claves planas de versiones anteriores (`IconNavMenuOpenReactIconesTag`, …) ya no se leen.
- `layoutsConfigPath`: fallback remoto de layouts
- `rendering`: URL canónica publicada

## Posición de la navegación de documentos

Configura el grupo de botones al pie del documento en `gitpagedocs/config.json`:

```json
{ "site": { "documentNavigation": { "enabled": true, "position": "center", "display": "icon" } } }
```

`position` admite `left`, `center` o `right`; el valor por defecto es `center` (centro). Los valores ausentes o no válidos usan ese valor. Anterior, Siguiente y Volver arriba permanecen juntos en este orden, con la misma alineación en escritorio y móvil. Esta opción posiciona el grupo; `site.backToTop` sigue determinando cuándo aparece la flecha. No cambia la posición de la flecha de la guía de introducción.

`enabled: false` quita Anterior y Siguiente, y Volver arriba conserva su lugar. `display` dibuja los dos como icono (`icon`, el predeterminado) o como texto (`text`); los iconos son `site.icons.documentPrevious` y `site.icons.documentNext`, y el texto es el del idioma. `mode` elige por qué documentos pasan; consulta Contenedores paginados.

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
- links opcionales (`projectLink`, `branch`, `release`, `commit`)
- metadatos opcionales del source viewer (`sourceViewer`, `sourceViewerPath`)

### Enlaces con nombre del repositorio

Cada entrada de versión puede definir `branch`, `release` y `commit` como listas de `{ "name": "Nombre visible", "url": "https://..." }`. Añade tantos enlaces como necesites en cada categoría. `name` es el texto visible, incluidos los caracteres Unicode y los acentos, y se conserva el orden configurado. `projectLink` sigue siendo una única URL del repositorio.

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
- **`container`** – `"full"` = altura automática; numero (ej: `500`) = altura fija en px con overflow auto. Se aplica a los contenedores Markdown y HTML.
- **`url`** – Solo en `routesHtml`: `Record<LanguageCode, string>` con URLs externas. Al definirse, el iframe usa `src={url}` en vez de HTML local vía `srcDoc`. Las rutas con `url` no generan archivos HTML locales.
- **`browseAll`** (defecto: false) – Si true, el contenedor muestra botones Anterior/Siguiente para navegar entre todos los items de ese tipo.

Opciones de los contenedores enumera cada opción de una ruta con los contenedores que la aceptan, y los botones y las acciones que tiene un contenedor.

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
| `containerMode` | `allowedModes` lista los estilos que el sitio permite: `classic`, las tarjetas del tema, y `modern`, una página plana cuyo aspecto completo se configura en `modern`; consulta Estilo Modern de los contenedores abajo. Un sitio que permite los dos empieza en `defaultMode` (`classic` de forma predeterminada) y, con `enabled: true`, el lector elige con el control de estilo o con `?containerMode=modern` y `?containerMode=classic`; usa `enabled: false` para fijar el modo. Un sitio que permite un solo estilo, `["classic"]` o `["modern"]`, se dibuja siempre en él: no se muestra ningún control de estilo y la dirección no cambia nada. Personaliza `site.icons.containerModeSelector` y las claves de idioma `containerModeSelector`, `containerModeClassic` y `containerModeModern`. |
| `jsonContext` | Toda la documentación de cada idioma en un archivo JSON, escrito junto con el sitio y mostrado cuando la dirección lo pide con `?jsoncontext=<nombre del archivo>` o cuando el botón del encabezado lo abre; consulta Contexto JSON abajo. `enabled`, `fileName`, `siteAddress`, `versions`, `indent`, `maxFileCharacters`, `view`, `include` y `contentTypes` definen lo que lleva |
| `containerBackToTop` | Desactivado; un botón al final de un contenedor que vuelve al inicio de una página larga; consulta Volver arriba al final de un contenedor |
| `containerActions` | A la derecha, las cuatro; lo que se hace con un contenedor: copiar, descargar, abrir solo y pantalla completa, con sus iconos; consulta Opciones de los contenedores |
| `containerButtons` | En el centro, debajo del contenido; dónde están los botones que un autor pone en un contenedor; consulta Opciones de los contenedores |
| `documentNavigation` | Se muestra en el centro, con iconos; Anterior y Siguiente: `enabled`, `position`, `display` y `mode`; consulta Posición de la navegación de documentos |
| `markdownMarkers` | Activo; colores del tema para destinos resaltados y enlaces del índice; consulta Marcadores de Markdown |
| `nestedMenusEnabled` | true; árbol recursivo, o destinos planos con false |
| `routeGuide` | true; breadcrumbs, con prioridad para valores de versión y ruta Markdown |
| `accessibility` | Activado por defecto; opciones de narración en Accesibilidad |
| `hideThemeSelector` | false; true fija la familia de defaultTheme y oculta su selector, manteniendo los modos claro/oscuro compatibles |
| `headerControls` | Todos los controles se dibujan; `false` quita uno del encabezado, en cualquier pantalla: `projectLink`, `versionLinks`, `info`, `preview`, `jsonContext`, `audioPlayer`, `quickNavigation`, `versionSelector`, `languageSelector`, `containerModeSelector`, `themeSelector` y `themeModeToggle`. Un control quitado conserva lo que hace: Ctrl+K sigue abriendo la navegación rápida, una dirección sigue nombrando la versión, el idioma, el tema, su modo y el estilo de los contenedores, y `?jsoncontext=` sigue mostrando el contexto JSON. Solo la música de fondo, que nada más reproduce, se detiene con su botón. El modo enfoque se desactiva con `focusMode.enabled` |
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

## Estilo Modern de los contenedores

El estilo Modern dibuja la misma documentación como una página plana: una sola superficie para la página, la cabecera y el menú, líneas finas en lugar de cajas, una columna de lectura con títulos más grandes y un índice marcado por una línea lateral. Lo que se lee mantiene el ancho y el lugar que le da el estilo Classic, y el menú se abre sobre la página como en él: cambiar de estilo no mueve nada. Nada del estilo Classic cambia. Elige el estilo con el que empieza el sitio en `site.containerMode.defaultMode`, deja que el lector lo elija o permite un solo estilo con `site.containerMode.allowedModes` (consulta `containerMode` arriba).

Cada medida, color e interruptor del estilo Modern es un ajuste en `site.containerMode.modern`, en un grupo para cada parte de la página. Un ajuste omitido conserva su valor inicial; el sitio escribe solo lo que cambia:

```json
{
  "site": {
    "containerMode": {
      "defaultMode": "modern",
      "modern": {
        "header": {
          "shadow": "none",
          "borderWidth": "1px"
        },
        "menu": {
          "width": "280px",
          "itemActiveColor": "var(--secondary)"
        },
        "heading": {
          "h1Size": "2.25rem"
        }
      }
    }
  }
}
```

| Grupo | Qué dibuja |
| --- | --- |
| `page` | La página detrás de todo, la tipografía, y el ancho, el tamaño del texto y el interlineado de lo que se lee. `contentPadding` es el espacio alrededor del contenido en pantallas de más de 1024 píxeles CSS. `contentMaxWidth` y `contentPadding` empiezan como los tiene el estilo Classic |
| `header` | La barra superior: superficie, línea inferior, sombra, espaciado y `blur`, que desenfoca lo que se desplaza detrás de ella (`0px` no dibuja desenfoque). Tiene el ancho de `page.contentMaxWidth`, y al menos 960 píxeles CSS cuando la ventana los tiene, para que los controles queden en una sola línea |
| `control` | Los botones de la cabecera, del menú y de un contenido (copiar, descargar, pantalla completa). `radius` redondea todos los botones y campos del sitio |
| `menu` | El menú y sus entradas, con `itemGap` entre ellas. El menú se abre sobre la página, como en el estilo Classic; `docked: true` lo mantiene al lado de la página en pantallas de más de 1024 píxeles CSS, lo que desplaza lo que se lee hacia un lado, y `openOnLoad` muestra el menú fijo cuando la página carga |
| `container` | Donde se lee un contenido: superficie, borde, redondeo, sombra y espaciado |
| `surface` | Las tarjetas de descargas, enlaces y portadas, las imágenes y los reproductores |
| `guide` | El índice de títulos: la línea lateral, el texto y la entrada que se está leyendo. `alignment` coloca las entradas a la izquierda (`left`), en el centro (`center`) o a la derecha (`right`) cuando ni la ruta ni el sitio lo indican (`routeGuideBrandAlignment`), la línea queda del lado al que las entradas están alineadas (no se dibuja ninguna cuando están en el centro), y `markerWidth` dibuja una barra junto a la entrada que se está leyendo |
| `breadcrumb` | El camino desde la página de inicio hasta la página que se está leyendo |
| `navigation` | Los botones de documento anterior y siguiente, de un contenedor paginado y de volver arriba |
| `heading`, `link`, `code`, `table`, `quote`, `alert` | Cómo se dibuja un documento Markdown: títulos, enlaces, código, tablas, citas y las notas que empiezan con `[!NOTE]` |
| `footer` | La barra inferior |

Los valores se escriben como en una hoja de estilos:

- **Una medida** lleva unidad (`12px`, `0.4rem`, `50%`) o es `0`, y puede calcularse con `calc()`, `min()`, `max()` o `clamp()`. Un espaciado admite de una a cuatro medidas, y el espacio que deja a cada lado es como máximo el 8% de la ventana, para que un aspecto elegido en una pantalla ancha mantenga el texto legible en el teléfono.
- **Un color** es un código (`#1f2328`), un nombre, una función como `rgb()` o `color-mix()`, o un color del tema: `var(--primary)`, `var(--secondary)`, `var(--text)`, `var(--text-secondary)`, `var(--background)`, `var(--card-background)`, `var(--card-border)`. Un fondo también admite un degradado.
- **Una sombra** es `none` o una o más sombras.
- `fontFamily` enumera los nombres de las tipografías sin comillas; `lineHeight` es un número de 1 a 3 y un peso de fuente es un número de 100 a 900.
- `itemAlignment` y `alignment` son `left`, `center` o `right`; `decoration` y `hoverDecoration` son `none` o `underline`; `tint` es un porcentaje.

Un valor que no sea uno de estos (un texto con `;`, comillas o `url()`, una medida sin unidad) se ignora, y el ajuste conserva su valor inicial. Los colores de texto empiezan como los que el tema mantiene legibles sobre la superficie de lectura (`var(--markdown-text)`, `var(--markdown-muted)`, `var(--markdown-link)`); los enlaces empiezan subrayados, para que no se distingan del texto solo por el color.

Valor inicial de cada ajuste:

| Ajuste | Valor inicial |
| --- | --- |
| `page.background` | `var(--card-background)` |
| `page.contentMaxWidth` | `1200px` |
| `page.contentPadding` | `24px 18px 80px` |
| `page.fontFamily` | `system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif` |
| `page.fontSize` | `1rem` |
| `page.lineHeight` | `1.65` |
| `header.background` | `var(--card-background)` |
| `header.borderWidth` | `1px` |
| `header.borderColor` | `var(--card-border)` |
| `header.shadow` | `0 1px 2px 0 rgb(0 0 0 / 0.1)` |
| `header.blur` | `0px` |
| `header.padding` | `0.5rem 18px` |
| `control.background` | `transparent` |
| `control.hoverBackground` | `color-mix(in srgb, var(--text) 10%, transparent)` |
| `control.borderWidth` | `0px` |
| `control.borderColor` | `var(--card-border)` |
| `control.radius` | `0.4rem` |
| `menu.docked` | `false` |
| `menu.openOnLoad` | `true` |
| `menu.width` | `300px` |
| `menu.background` | `var(--card-background)` |
| `menu.borderWidth` | `1px` |
| `menu.borderColor` | `var(--card-border)` |
| `menu.padding` | `0.75rem 0.5rem` |
| `menu.itemPadding` | `0.375rem 0.75rem` |
| `menu.itemRadius` | `0.25rem` |
| `menu.itemGap` | `2px` |
| `menu.itemAlignment` | `left` |
| `menu.itemFontSize` | `0.95rem` |
| `menu.itemFontWeight` | `500` |
| `menu.itemColor` | `var(--markdown-text, var(--text))` |
| `menu.itemHoverBackground` | `color-mix(in srgb, var(--text) 6%, transparent)` |
| `menu.itemActiveBackground` | `color-mix(in srgb, var(--text) 6%, transparent)` |
| `menu.itemActiveColor` | `var(--markdown-link, var(--primary))` |
| `container.background` | `transparent` |
| `container.borderWidth` | `0px` |
| `container.borderColor` | `var(--card-border)` |
| `container.radius` | `0.4rem` |
| `container.shadow` | `none` |
| `container.padding` | `0px` |
| `surface.background` | `var(--card-background)` |
| `surface.borderWidth` | `1px` |
| `surface.borderColor` | `var(--card-border)` |
| `surface.hoverBorderColor` | `var(--markdown-link, var(--primary))` |
| `surface.radius` | `0.4rem` |
| `surface.shadow` | `0 1px 2px 0 rgb(0 0 0 / 0.1)` |
| `guide.alignment` | `left` |
| `guide.background` | `transparent` |
| `guide.ruleWidth` | `1px` |
| `guide.ruleColor` | `var(--card-border)` |
| `guide.padding` | `0.25rem 0 0.25rem 1rem` |
| `guide.fontSize` | `0.8rem` |
| `guide.linkColor` | `var(--markdown-muted, var(--text-secondary))` |
| `guide.activeColor` | `var(--markdown-link, var(--primary))` |
| `guide.activeFontWeight` | `600` |
| `guide.markerWidth` | `0px` |
| `breadcrumb.fontSize` | `0.8rem` |
| `breadcrumb.itemPadding` | `0.4rem 0.8rem` |
| `breadcrumb.itemRadius` | `1.5rem` |
| `breadcrumb.color` | `var(--markdown-text, var(--text))` |
| `breadcrumb.hoverBackground` | `color-mix(in srgb, var(--text) 6%, transparent)` |
| `breadcrumb.activeBackground` | `color-mix(in srgb, var(--text) 6%, transparent)` |
| `breadcrumb.activeColor` | `var(--markdown-link, var(--primary))` |
| `navigation.background` | `transparent` |
| `navigation.borderWidth` | `1px` |
| `navigation.borderColor` | `var(--card-border)` |
| `navigation.hoverBorderColor` | `var(--markdown-link, var(--primary))` |
| `navigation.radius` | `0.4rem` |
| `navigation.color` | `var(--markdown-text, var(--text))` |
| `navigation.hoverColor` | `var(--markdown-link, var(--primary))` |
| `heading.fontWeight` | `700` |
| `heading.ruleWidth` | `0px` |
| `heading.ruleColor` | `var(--card-border)` |
| `heading.h1Size` | `clamp(2rem, 1.4rem + 2.4vw, 3rem)` |
| `heading.h2Size` | `clamp(1.5rem, 1.25rem + 1vw, 2rem)` |
| `heading.h3Size` | `1.5rem` |
| `link.color` | `var(--markdown-link, var(--primary))` |
| `link.decoration` | `underline` |
| `link.hoverDecoration` | `underline` |
| `code.background` | `var(--markdown-code-background, var(--card-background))` |
| `code.borderWidth` | `1px` |
| `code.borderColor` | `var(--card-border)` |
| `code.radius` | `0.4rem` |
| `table.borderColor` | `var(--card-border)` |
| `table.stripeBackground` | `color-mix(in srgb, var(--text) 4%, transparent)` |
| `table.headerBackground` | `transparent` |
| `table.cellPadding` | `0.75rem` |
| `quote.borderWidth` | `2px` |
| `quote.borderColor` | `var(--card-border)` |
| `quote.color` | `var(--markdown-muted, var(--text-secondary))` |
| `alert.borderWidth` | `5px` |
| `alert.radius` | `0.4rem` |
| `alert.padding` | `1rem` |
| `alert.tint` | `10%` |
| `alert.shadow` | `0 1px 2px 0 rgb(0 0 0 / 0.1)` |
| `footer.background` | `var(--background)` |
| `footer.borderWidth` | `1px` |
| `footer.borderColor` | `var(--card-border)` |
| `footer.padding` | `1.5rem 18px` |
| `footer.color` | `var(--text-secondary)` |

## Contexto JSON: toda la documentación en un archivo

Para cada idioma, la línea de comandos escribe un archivo JSON que lleva toda la documentación de la versión más nueva, para entregarla a un modelo de IA o para que la lea un programa:

```text
gitpagedocs/docs/versions/<version>/<language>/jsoncontext/contextjsondocs.json
```

Lleva el sitio y sus ajustes, los layouts del proyecto, cada menú y submenú con su id, y cada página con su título, su descripción, su dirección en el sitio, lo que dicen sus archivos (Markdown, HTML, diagramas, código, portadas, descargas y enlaces) y cada dirección que nombra: enlaces, imágenes, vídeos, audios, PDF y archivos para descargar. Un vídeo o un audio que guarda un servicio se da por la dirección que lo abre, y un archivo de la documentación por la dirección en la que el sitio lo sirve, junto con su lugar en el proyecto.

**Abrirlo en el sitio.** Añade `jsoncontext=<nombre del archivo>` a la dirección de la documentación. El sitio muestra el archivo del idioma que la dirección indica (`lang` o, a falta de él, `menu`; sin ninguno de los dos, el idioma que se está leyendo) y de la versión mostrada (`version`). Aparece como un navegador muestra un archivo JSON: el texto entero del archivo y nada más; quien selecciona la página y la copia se lleva el archivo tal como está guardado:

```text
https://<owner>.github.io/<repo>/?lang=pt&jsoncontext=contextjsondocs.json
https://vidigal-code.github.io/git-page-docs/<owner>/<repo>?menu=en&id=1&jsoncontext=contextjsondocs.json
```

Añade `jsoncontextview=page` para leer el mismo archivo en una página del sitio, con su título, lo que contiene y botones para copiarlo, guardarlo, abrir el archivo guardado y volver a la documentación. Un sitio con `site.jsonContext.view` en `page` muestra esa página primero, y `jsoncontextview=file` le pide el propio archivo.

**El botón del encabezado.** El encabezado dibuja un botón con un signo de exclamación que abre el contexto JSON en un diálogo sobre la página, sin dirección que escribir: una pestaña para cada idioma en que está escrita la documentación, empezando por el idioma que se está leyendo, y debajo el archivo entero tal como está guardado, con botones para copiarlo, guardarlo y abrir el archivo guardado en el navegador. Un archivo solo se pide cuando se elige su idioma. `site.headerControls.jsonContext` en `false` quita el botón, `site.icons.jsonContext` elige su icono, y un sitio al que no se le escribe el archivo, por tener `site.jsonContext.enabled` en `false` o por pedir contraseña, no dibuja ninguno.

**Cuándo se escribe.** Cada vez que la línea de comandos escribe el sitio (`gitpagedocs`, `gitpagedocs ai`, `gitpagedocs document`), a partir de los archivos tal como están en el disco: por eso siempre lleva todas las páginas, las haya escrito quien las haya escrito. El estudio de documentación también lo escribe, dentro de lo que exporta. Después de un cambio hecho a mano, escríbelo de nuevo:

```bash
gitpagedocs context
```

**Ajustes.** Todo en él es un ajuste en `site.jsonContext`; el que se omite queda como empieza:

```json
{
  "site": {
    "jsonContext": {
      "fileName": "ai-context.json",
      "versions": "all",
      "include": {
        "layouts": false
      },
      "contentTypes": [
        "md",
        "video",
        "audio",
        "downloads"
      ]
    }
  }
}
```

| Ajuste | Empieza como | Qué hace |
| --- | --- | --- |
| `enabled` | `true` | Escribe los archivos y permite que el sitio muestre uno cuando la dirección lo pide |
| `fileName` | `"contextjsondocs.json"` | Nombre del archivo escrito en cada idioma: un nombre de archivo terminado en `.json`, sin carpeta |
| `siteAddress` | `""` | La dirección en la que se sirve el sitio, desde la que se enlazan las páginas y los archivos. Vacío usa la dirección en la que se publica el sitio (el repositorio y la ruta de publicación) y después `site.rendering` |
| `versions` | `"latest"` | `latest` escribe solo la versión más nueva; `all` escribe todas las versiones que el sitio lista |
| `indent` | `2` | Espacios de sangría de cada nivel, de 0 a 8; `0` escribe el archivo en una línea |
| `maxFileCharacters` | `200000` | Un archivo más largo que esto se lista sin su texto, marcado con `"textOmitted": "tooLong"` |
| `view` | `"file"` | Cómo muestra el sitio el archivo: `file` es su texto y nada más, como un navegador muestra un archivo JSON; `page` es una página del sitio con botones para copiarlo y guardarlo |
| `include.site` | `true` | El nombre del sitio, su dirección, sus idiomas y sus versiones |
| `include.configuration` | `true` | Los ajustes del sitio, lo que la versión define para todas sus páginas y los ajustes de cada página |
| `include.layouts` | `true` | Los layouts que el proyecto guarda en su carpeta de layouts, con sus colores |
| `include.menus` | `true` | Los menús y submenús, con sus ids, en el orden en que el sitio los muestra |
| `include.pages` | `true` | Una entrada por cada página |
| `include.text` | `true` | Lo que dicen los archivos de una página: Markdown, HTML, diagramas, código y el contenido de portadas, descargas y enlaces |
| `include.links` | `true` | Las direcciones que cada página nombra: enlaces, imágenes, vídeos, audios, PDF y archivos para descargar |
| `include.protectedPages` | `false` | También las páginas que solo algunos lectores pueden abrir, y el archivo de un sitio que pide contraseña |
| `contentTypes` | `md`, `source-viewer`, `html`, `video`, `audio`, `pdf`, `mmd`, `code`, `downloads`, `home`, `links` | Los tipos de contenido cuyas páginas y menús se describen, con los nombres que una dirección les da en `only=<tipo>` |

**Lo que queda fuera.** El archivo está abierto a todos los que alcanzan el sitio o el repositorio. Un sitio que pide contraseña no recibe ninguno, y una página con `authorization` queda fuera, salvo que `include.protectedPages` esté activado. Los ajustes se copian sin `docsAccess`, `auth`, `authorization` y sin ningún valor guardado bajo un nombre que indique clave, secreto, token, contraseña o credencial. Solo se leen archivos del proyecto, y ninguno que guarde un secreto (`.env`, claves privadas).

**La forma del archivo:**

```json
{
  "format": "gitpagedocs-json-context",
  "formatVersion": 1,
  "language": "en",
  "version": "1.0.0",
  "site": {
    "name": "Engine",
    "address": "https://ada.github.io/engine/",
    "defaultLanguage": "en",
    "languages": [
      "en",
      "pt",
      "es"
    ],
    "versions": [
      "1.0.0"
    ]
  },
  "configuration": {
    "site": {
      "defaultTheme": "aurora-dark"
    },
    "version": {
      "routeDefaults": {
        "titlePosition": "center"
      }
    }
  },
  "layouts": [
    {
      "id": "aurora-dark",
      "name": "Aurora Dark",
      "mode": "dark",
      "colors": {
        "primary": "#22c55e"
      }
    }
  ],
  "menus": [
    {
      "id": 1,
      "title": "Guides",
      "type": "md",
      "pageId": 1,
      "submenus": [
        {
          "id": 2,
          "title": "Install",
          "type": "md",
          "pageId": 2
        }
      ]
    }
  ],
  "pages": [
    {
      "id": 1,
      "type": "md",
      "title": "Overview",
      "description": "What the project does",
      "address": "https://ada.github.io/engine/?version=1.0.0&menu=en&lang=en&id=1",
      "file": "gitpagedocs/docs/versions/1.0.0/en/md/overview.md",
      "text": "# Overview\n\nRead the [guide](https://example.com/guide).",
      "links": [
        {
          "url": "https://example.com/guide",
          "text": "guide",
          "kind": "link"
        }
      ]
    },
    {
      "id": 5,
      "type": "video",
      "title": "Tour",
      "address": "https://ada.github.io/engine/?version=1.0.0&menu=en&lang=en&id=5",
      "media": {
        "kind": "youtube",
        "url": "https://www.youtube.com/watch?v=r8jQ9hVA2qs"
      },
      "links": [
        {
          "url": "https://www.youtube.com/watch?v=r8jQ9hVA2qs",
          "text": "Tour",
          "kind": "video"
        }
      ]
    }
  ]
}
```

Una página hecha de varios contenidos tiene `"type": "composed"` y lista sus `blocks` por las páginas que muestran. Una página cuyo archivo es una configuración (portada, descargas, enlaces, código, diagrama con escenario) la lleva en `data`, y los archivos que nombra en `files`.


## Añadir una versión o documento

Crea la carpeta de versión con su config y regístrala en `versionControl.versions` con `id` y `path`. Añade una entrada `routesMd` con ID único y rutas por idioma; añade destinos correspondientes en el menú. Usa `routeDefaults` para valores compartidos por las rutas; los campos explícitos de la ruta tienen prioridad. Consulta Navegación para submenús y valores de `routeGuide`.

Las opciones visuales son configuración pública. Nunca guardes credenciales de proveedor o claves privadas en el JSON del sitio. Los ejemplos de Rutas autorizadas muestran controles del cliente, no protección del servidor para archivos descargables.

La entrada `quickNavigation` controla la apariencia de icono/texto del botón Ctrl+K. El atajo de teclado y el panel de búsqueda siguen disponibles.

> Versión: 0.0.30
