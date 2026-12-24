# Navegación y submenús

En pantallas pequeñas, los botones con iconos de tema e idioma ocupan todo el ancho de la fila del menú móvil y mantienen los iconos centrados. Los mismos controles siguen siendo compactos en la cabecera de escritorio.

Con el candado de navegación desbloqueado, Anterior y Siguiente centran el destino actual en la barra lateral de escritorio o el panel móvil. Abrir, desbloquear o redimensionar el menú también lo centra, dentro del rango disponible. El desplazamiento manual se conserva entre cambios de página; un menú bloqueado mantiene su posición. Este desplazamiento es independiente del documento.

Los iconos oficiales predeterminados se aplican desde el primer renderizado, incluso durante la carga, la apertura del repositorio o cuando la configuración no está disponible. La opción explícita `reactIcon: false` sigue seleccionando texto localizado al cargar la configuración. Consulta [Pantallas estrechas y plegables](responsive-layout.md) para anchos de 280 a 768 píxeles CSS y comprobaciones de plegado y orientación.

El índice del documento se configura por separado con `routesMd[].routeGuideTags`. Las páginas oficiales seleccionan `["h1", "h2", "h3"]`; omitir la lista conserva los seis niveles de títulos, y `[]` deja solo marcadores Markdown explícitos. Consulta [Configura la guía del documento](route-guide.md) para etiquetas seguras, filtros de ID y rótulos.

Las rutas definen el contenido; los menús definen cómo encontrarlo. Configúralos en `gitpagedocs/docs/versions/<version>/config.json`. Las opciones visuales globales están en `gitpagedocs/config.json`.

```json
{
  "site": {
    "nestedMenusEnabled": true,
    "routeGuide": true
  }
}
```

## Guía de introducción

La ruta `/introduction-guide` está disponible en los builds con búsqueda de repositorios. Su recorrido por capítulos sigue el desplazamiento nativo de la página. A partir de la versión 0.0.16 del visor, detenerse en una transición mantiene el texto legible, sin superposición entre capítulos adyacentes. Se conservan los efectos de parallax, la preferencia de movimiento reducido y el diseño en lista para ventanas de poca altura en orientación horizontal.

En la versión 0.0.18 del visor, cada gesto de rueda/trackpad, paso con el teclado o deslizamiento vertical avanza o retrocede un capítulo. Los cambios de capítulo y las selecciones en la lista lateral son inmediatos, sin dejar el texto detenido entre escenas. Volver arriba también salta inmediatamente y enfoca la presentación inicial. Las ventanas de poca altura en orientación horizontal conservan el diseño de lectura en lista.

Un único botón de reproducir/pausar en la cabecera controla los efectos de la guía y el fondo animado del tema seleccionado, incluido el fondo alternativo de los temas antiguos. Los efectos empiezan activos; pausarlos conserva el capítulo y el contenido actuales. La preferencia de movimiento reducido del sistema operativo siempre prevalece; el control deshabilitado explica cuándo el sistema ha reducido las animaciones. El título es visible desde el primer renderizado, sin desenfoque animado ni entrada escalonada por carácter; el parallax opcional utiliza desplazamientos pequeños y las apariciones de las secciones son breves. Los controles no modifican las paletas de los temas existentes.

Expandir vídeo, audio o HTML conserva el archivo seleccionado y la misma instancia del reproductor o iframe al abrir y cerrar. El visor solicita pantalla completa nativa cuando está disponible; Escape o los controles del navegador cierran la expansión y sincronizan la URL. Si la pantalla completa no está disponible o se rechaza, el mismo contenido se expande dentro de la página, sin un modal, con un botón de cierre y Escape dentro de la región expandida. Markdown y PDF mantienen su comportamiento de visualización existente. Mientras un contenedor ocupa la pantalla, la página bajo él no se desplaza: el contenedor es lo único que se desplaza, y sus botones quedan al final de su barra.

## Crear el árbol de menús

Cada entrada de `menusHeaderMd` tiene `id` y objetos `pt`, `en`, `es` con `title` y `pathClick` opcional. Añade `submenus` con nuevas entradas para anidar el árbol. El objeto de un idioma también acepta `submenus` localizados con título/ruta. Utiliza una forma de manera consistente para no listar el mismo hijo dos veces.

Los grupos sin `pathClick` organizan sus hijos. Para el destino de una ruta Markdown, utiliza su ruta localizada real de `routesMd[].path`. Las rutas source-viewer, vídeo, audio, PDF y las composiciones explícitas de `pages` registran `page:<id>`; una ruta Markdown simple utiliza la ruta del archivo. El ejemplo utiliza la versión `0.0.8`: sustituye ese segmento por la versión editada y crea los tres archivos chapter.

```json
{
  "routeDefaults": {
    "routeGuide": false
  },
  "routesMd": [
    {
      "id": 101,
      "routeGuide": true,
      "path": {
        "pt": "gitpagedocs/docs/versions/0.0.8/pt/md/chapter.md",
        "en": "gitpagedocs/docs/versions/0.0.8/en/md/chapter.md",
        "es": "gitpagedocs/docs/versions/0.0.8/es/md/chapter.md"
      }
    }
  ],
  "menusHeaderMd": [
    {
      "id": 900,
      "pt": {
        "title": "Guia"
      },
      "en": {
        "title": "Guide"
      },
      "es": {
        "title": "Guía"
      },
      "submenus": [
        {
          "id": 901,
          "pt": {
            "title": "Capítulos"
          },
          "en": {
            "title": "Chapters"
          },
          "es": {
            "title": "Capítulos"
          },
          "submenus": [
            {
              "id": 101,
              "pt": {
                "title": "Primeiro capítulo",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/pt/md/chapter.md"
              },
              "en": {
                "title": "First chapter",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/en/md/chapter.md"
              },
              "es": {
                "title": "Primer capítulo",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/es/md/chapter.md"
              }
            }
          ]
        }
      ]
    }
  ]
}
```

## Comportamiento del anidamiento

Un padre puede ser documento y grupo a la vez. Conserva su `pathClick` localizado junto con `submenus`: el título abre su página Markdown y la flecha separada expande o contrae los hijos. El scaffold incluye resúmenes útiles para los ocho grupos padres. Los antecesores de los breadcrumbs enlazan a esos documentos; el destino actual sigue marcado como actual. Un grupo sin ruta puede organizar hijos, pero no tiene un destino para abrir.

El siguiente fragmento utiliza las rutas Markdown 31, 32 y 13 incluidas en el scaffold. Combínalo con `menusHeaderMd` y conserva las definiciones correspondientes en `routesMd` y sus archivos:

```json
{
  "id": 1000,
  "en": {
    "title": "Guides",
    "pathClick": "gitpagedocs/docs/versions/0.0.12/en/md/guides.md"
  },
  "pt": {
    "title": "Guias",
    "pathClick": "gitpagedocs/docs/versions/0.0.12/pt/md/guides.md"
  },
  "es": {
    "title": "Guías",
    "pathClick": "gitpagedocs/docs/versions/0.0.12/es/md/guides.md"
  },
  "submenus": [
    {
      "id": 1001,
      "en": {
        "title": "Configure your site",
        "pathClick": "gitpagedocs/docs/versions/0.0.12/en/md/configure-your-site.md"
      },
      "pt": {
        "title": "Configure seu site",
        "pathClick": "gitpagedocs/docs/versions/0.0.12/pt/md/configure-your-site.md"
      },
      "es": {
        "title": "Configura tu sitio",
        "pathClick": "gitpagedocs/docs/versions/0.0.12/es/md/configure-your-site.md"
      },
      "submenus": [
        {
          "id": 13,
          "en": {
            "title": "Configuration",
            "pathClick": "gitpagedocs/docs/versions/0.0.12/en/md/configuration.md"
          },
          "pt": {
            "title": "Configuração",
            "pathClick": "gitpagedocs/docs/versions/0.0.12/pt/md/configuration.md"
          },
          "es": {
            "title": "Configuración",
            "pathClick": "gitpagedocs/docs/versions/0.0.12/es/md/configuration.md"
          }
        }
      ]
    }
  ]
}
```

`site.nestedMenusEnabled: true` muestra menús recursivos expandibles. Puedes añadir `submenus` en cualquier nodo: no existe un límite fijo de profundidad en la aplicación. La configuración debe ser finita y adecuada para la memoria del navegador y la usabilidad. Con `false`, los destinos aparecen en una lista plana; las páginas anidadas no se eliminan.

El árbol sirve para navegación lateral, etiquetas de búsqueda, expansión de padres y rutas de navegación. Mantén IDs estables y sin ambigüedad; los destinos protegidos siguen las reglas de autorización de su página. La misma estructura se aplica a `menusHeaderSourceViewer`, `menusHeaderHtml`, `menusHeaderVideo`, `menusHeaderAudio` y `menusHeaderPdf`. `hierarchyMenu` ordena las secciones por tipo; `hierarchyPage` ordena los contenedores que comparten el ID de página.

## Ruta de navegación: routeGuide

La ruta de navegación tiene 1rem de espacio arriba y abajo (16 píxeles CSS con el tamaño raíz predeterminado), separando el camino del contenido que la rodea.

`routeGuide` controla los breadcrumbs. La prioridad es `routesMd[].routeGuide` de la página, después `routeDefaults.routeGuide` de la versión, después `site.routeGuide`, con `true` como valor final por defecto. El ejemplo desactiva la ruta de navegación para la versión y la activa en el capítulo 101. Los archivos existentes de la versión `0.0.8` aceptan los mismos campos.

`routeGuideBrand` y `routeGuideBrandPosition` son opciones separadas del índice de títulos del documento; no controlan los breadcrumbs.

## Enlaces de una página a otra

Un enlace de una página Markdown puede indicar otro documento por su archivo, a partir del lugar de aquel en el que está, así que el mismo enlace funciona en el repositorio y en el sitio:

```markdown
Consulta [Temas y diseños](themes.md), o ve a [cómo se publica un sitio](getting-started.md#leer-y-publicar).
```

El sitio lo lleva a la página que muestra ese documento, en el idioma que se está leyendo, y la abre en el título después de `#`. Un enlace al archivo de un PDF, de un video o de un audio también abre la página que lo muestra. Un archivo que ninguna página muestra conserva la dirección con la que fue escrito.

Un enlace a una página, un botón de un contenedor y un enlace de la portada abren la página en su lugar: el sitio no se carga de nuevo, el menú no se abre sobre el texto, el modo de lectura sigue abierto, y el botón Atrás del navegador vuelve a la página que se estaba leyendo. En otra pestaña, un enlace abre la misma página, con la versión y el aspecto que se estaban leyendo. El menú, Anterior y Siguiente, la ruta de navegación y la navegación rápida siguen escribiendo la dirección de la página en lugar de la anterior.

## URLs y anterior/siguiente

Las URLs versionadas utilizan `/v/<version>/`; `?lang=pt` elige el idioma y `?id=101` elige la página. `?name=chapter` selecciona el slug del documento. Mantén `versionControl.versions[].path` apuntando al config de la versión correspondiente. `site.activeNavigation` activa la navegación rápida y su atajo Ctrl+K. Los controles anterior/siguiente del pie siguen los destinos disponibles en el menú; la navegación entre documentos en modo foco tiene su propia opción. Consulta Modo foco para controles de sección y documento.

Los botones anterior/siguiente del pie usan `site.icons.documentPrevious` (`LuChevronLeft`) y `site.icons.documentNext` (`LuChevronRight`) por defecto. Define `reactIcon: false` en cualquier entrada para mostrar su texto traducido; cada entrada también acepta `tag`, `size`, `colorDark` y `colorLight`. La apariencia no cambia la navegación: el pie aparece cuando hay más de un destino disponible en el menú, y la dirección no disponible permanece desactivada en los extremos.

El grupo de navegación queda dentro del contenedor Markdown, debajo del documento con 8px de separación. Sigue `site.documentNavigation.position` (`left`, `center` o `right`) e incluye Volver arriba cuando `site.backToTop` lo permite. Con varios bloques Markdown, el último bloque visible contiene el grupo; las páginas sin Markdown visible conservan los controles después de su contenido. Los controles de sección y documento del modo foco siguen separados.

Prueba un menú nuevo desde la barra lateral, por URL directa y en cada idioma habilitado; confirma que el destino existe y está permitido para el lector actual.

> Versión: 0.0.12
