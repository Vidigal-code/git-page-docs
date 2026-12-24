# Opciones de los contenedores

Todo lo que muestra una página está en un contenedor: un texto, una página HTML, un vídeo, un audio, un PDF, un diagrama, un programa, archivos para descargar, enlaces o una portada. Esta página tiene lo que se le puede decir a un contenedor, muestre lo que muestre; cada tipo también tiene su propia guía.

## Acciones encima de un contenedor

Encima de su contenido, un contenedor tiene lo que se puede hacer con él: copiar su texto, descargarlo, abrirlo en una página propia y mostrarlo en toda la pantalla. Cada contenedor tiene las que puede hacer. Una página Markdown, un programa y un diagrama tienen las cuatro; los demás tienen las dos últimas. `site.containerActions` en `gitpagedocs/config.json` define las acciones de todos los contenedores:

```json
{
  "site": {
    "containerActions": {
      "alignment": "right",
      "controls": {
        "copy": true,
        "download": true,
        "openAlone": true,
        "fullscreen": true
      },
      "icons": {
        "copy": "FiCopy",
        "copied": "FiCheck",
        "download": "FiDownload",
        "openAlone": "FiExternalLink",
        "fullscreen": "MdFullscreen"
      },
      "iconSize": "1.2rem"
    }
  }
}
```

`actions` en una ruta define las acciones del contenedor de esa ruta. Toda colección de rutas acepta esta opción: `routesMd`, `routesSourceViewer`, `routesHtml`, `routesVideo`, `routesAudio`, `routesPdf`, `routesMmd`, `routesCode`, `routesDownloads`, `routesHome`, `routesLinks`, `routes`. Esta ruta pone sus acciones a la izquierda, quita la descarga y dibuja la copia con otro icono:

```json
{
  "id": 2,
  "path": {
    "es": "gitpagedocs/docs/versions/<version>/es/md/project-overview.md"
  },
  "actions": {
    "alignment": "left",
    "controls": {
      "download": false
    },
    "icons": {
      "copy": "FiClipboard"
    }
  }
}
```

| Opción | Valores y comportamiento |
| --- | --- |
| `alignment` | `left`, `center` o `right`; predeterminado `right`. |
| `controls.copy`, `controls.download`, `controls.openAlone`, `controls.fullscreen` | `true` o `false`; todas `true`. `false` quita esa acción. Sin `download`, un diagrama tampoco ofrece su archivo SVG. |
| `icons.copy`, `icons.copied`, `icons.download`, `icons.openAlone`, `icons.fullscreen` | Las tags de React Icons con las que se dibujan. `copied` ocupa el lugar de `copy` por un momento, después de copiar el texto. |
| `iconSize` | Un tamaño CSS, como `20px`; predeterminado `1.2rem`. |

Una opción de la ruta tiene prioridad sobre la misma opción del sitio, una opción a la vez, y un valor que no se acepta cuenta como ausente. El modo de lectura sigue las mismas opciones, además de `site.focusMode`. `fullscreenEnabled` en una ruta también activa o desactiva la pantalla completa: viene activada, salvo en una portada, en un contenedor de enlaces y en un PDF, que solo la tienen cuando su ruta dice `fullscreenEnabled: true`. Un PDF guarda su descarga y su nueva pestaña en `site.pdf` y en el `pdf` de su ruta.

## Botones propios en un contenedor

Un contenedor puede tener botones que crea su autor. Cada uno lleva a una página de la documentación, a un punto de una página o a una dirección, o muestra la página de una dirección allí mismo. Son los `buttons` de una ruta, de cualquier tipo:

```json
{
  "id": 2,
  "path": {
    "es": "gitpagedocs/docs/versions/<version>/es/md/project-overview.md"
  },
  "buttons": {
    "alignment": "center",
    "items": [
      {
        "label": "Primeros pasos",
        "icon": "FiArrowRight",
        "iconPosition": "end",
        "route": 1
      },
      {
        "label": "Publicar",
        "icon": "FiUploadCloud",
        "style": "secondary",
        "route": 1,
        "anchor": "leer-y-publicar"
      },
      {
        "label": "Referencia",
        "icon": "FiBook",
        "style": "secondary",
        "url": "https://example.com/reference",
        "open": "inPage"
      }
    ]
  }
}
```

| Opción de un botón | Valores y comportamiento |
| --- | --- |
| `label` | El texto: uno para todos los idiomas, o uno para cada uno, como `{ "en": "Open", "es": "Abrir" }`. |
| `icon` / `iconPosition` | Una tag de React Icons y el lado del texto en el que está: `start` (el predeterminado) o `end`. Un botón tiene un texto, un icono o ambos; uno que solo tiene icono recibe el nombre del lugar al que lleva. |
| `style` | `primary` (el predeterminado) o `secondary`. |
| `route` | El id de una página de la documentación. Tiene prioridad sobre `url`. |
| `anchor` | El id de un título de esa página, o de la página en la que está el botón cuando no tiene `route`. Uno para todos los idiomas, o uno para cada uno. |
| `url` | Una dirección de la web, `mailto:`, `tel:` o una ruta del sitio. Una para todos los idiomas, o una para cada uno. |
| `open` | `direct` va allí sin cargar el sitio de nuevo, el predeterminado para una página y para un punto. `sameTab` carga la dirección en la misma pestaña. `newTab` abre otra pestaña, el predeterminado para una dirección. `inPage` muestra la página de una `url` debajo de los botones, y la oculta cuando se pulsa el botón de nuevo. |
| `enabled` | `false` mantiene el botón escrito y lo deja fuera de la página. |

`site.containerButtons` dice dónde están los botones de todos los contenedores. Una ruta lo dice para los suyos con las mismas opciones dentro de `buttons`:

```json
{
  "site": {
    "containerButtons": {
      "enabled": true,
      "alignment": "center",
      "placement": "bottom"
    }
  }
}
```

| Opción | Valores y comportamiento |
| --- | --- |
| `enabled` | `true` (el predeterminado), o `false` para no mostrar ninguno y mantenerlos escritos. |
| `alignment` | `left`, `center` (el predeterminado) o `right`. |
| `placement` | `top`, `bottom` (el predeterminado) o `both`: encima de lo que muestra el contenedor, debajo, o en ambos lugares. |

Un botón sin nada que abrir, o con una dirección de otro tipo, como `javascript:`, queda fuera, y la consola del navegador dice cuál fue y por qué. El id de una página que no existe abre la primera página. Los botones pasan a otra línea donde no hay espacio para ellos, y el contexto JSON lista a dónde llevan entre los enlaces de la página.

## Qué acepta cada contenedor

Estas opciones van en la ruta de un contenedor. Una opción que comparten todas las rutas se escribe una vez, en `routeDefaults` de la configuración de la versión.

| Opción de una ruta | Contenedores que la aceptan | Qué define |
| --- | --- | --- |
| `actions`, `buttons` | Todos | Lo que se hace con el contenedor y los botones de su autor, como arriba |
| `backToTop` | Todos | Un botón al final que vuelve al inicio de una página larga; consulta Volver arriba al final de un contenedor, en Configuración |
| `title`, `description` | Todos, salvo la portada, que muestra el título cuando su archivo no tiene uno | Los dos textos del contenedor, uno para cada idioma. `titleIsVisible`, `titlePosition` y `titleCss` definen si el título se muestra, su lado y su estilo; la descripción tiene las mismas tres. Un `font-size` escrito ahí es como máximo el 14% del ancho de la ventana, para que las palabras queden enteras en el teléfono |
| `layout` | Todos, menos la portada y el navegador de código fuente | Dónde están `title` y `description`: `placement` es `outside` (fuera) o `inside` (dentro) del marco, y `position` es `before` (antes) o `after` (después) del contenido. Los de una página Markdown están siempre `outside` |
| `marginTop`, `marginBottom` | Todos | El espacio encima y debajo del contenedor, como un tamaño CSS |
| `fullscreenEnabled` | Todos, menos el navegador de código fuente | Si puede ocupar toda la pantalla; `false` en una portada, en enlaces y en un PDF hasta que la ruta dice `true` |
| `pagination` | Todos, menos el navegador de código fuente | Varios archivos mostrados de uno en uno; consulta Contenedores paginados |
| `container` | Markdown y HTML | La altura: `"full"` para todo, o un número de píxeles con su propio desplazamiento |
| `browseAll` | Markdown, HTML, vídeo, audio y PDF | Botones que recorren todas las páginas del mismo tipo sin salir de esta |
| `blockLink` | HTML | `true`, el predeterminado, abre sus enlaces en otra pestaña; `false`, en el mismo lugar |
| `editable` | Diagramas y programas | Si el lector puede editar lo que se muestra |
| `runner` | Programas | Cómo se ejecuta el programa; consulta Contenedor de código |
| `audio.tracks` | Markdown, HTML y vídeo | La música de fondo de la página |
| `markdownMarkers`, `routeGuideTags` | Markdown | Consulta Marcadores de Markdown y Configura la guía del documento |

> Versión: 0.0.47
