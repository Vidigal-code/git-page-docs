# Diagramas Mermaid

Mermaid es un tipo de contenido propio, junto a Markdown, HTML, código fuente, vídeo, audio y PDF. Una ruta de diagrama se abre en un contenedor donde el lector mueve y amplía el diagrama, lee su código fuente, lo copia y lo descarga como `.mmd` o SVG. Una ruta también puede tener **escenarios**: recorridos con nombre por el diagrama, reproducidos paso a paso con controles de reproducir, pausar, avanzar, reiniciar y velocidad.

Los diagramas siguen el diseño activo: los colores de superficie, texto, borde y acento del tema se aplican al diagrama, que se dibuja de nuevo cuando el lector cambia el tema o el modo claro u oscuro.

## Rutas

Añade `routesMmd`, `menusHeaderMmd` y la posición `mmd` a la configuración de una versión:

```json
{
  "routesMmd": [
    {
      "id": 70,
      "title": { "en": "Publishing flow" },
      "path": { "en": "gitpagedocs/docs/versions/<version>/en/mmd/mermaid.mmd" }
    },
    {
      "id": 71,
      "title": { "en": "Checkout scenarios" },
      "path": { "en": "gitpagedocs/docs/versions/<version>/en/mmd/mermaid-config.json" }
    }
  ],
  "menusHeaderMmd": [
    { "id": 70, "en": { "title": "Publishing flow", "pathClick": "page:70" } },
    { "id": 71, "en": { "title": "Checkout scenarios", "pathClick": "page:71" } }
  ],
  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6 },
  "hierarchyMenu": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6 }
}
```

`path` tiene un archivo por idioma y define lo que muestra la ruta:

| Archivo | Resultado |
| --- | --- |
| `.mmd` o `.mermaid` | Solo el diagrama, con cualquier tipo de diagrama Mermaid. |
| `.json` | Una configuración de escenarios. |
| `.js`, `.mjs` o `.ts` | La misma configuración como el literal de `export default`. |
| `.txt` o `.ini` | La misma configuración como líneas de `clave = valor`. |

El menú abre una ruta de diagrama con `page:<id>`. Título, descripción, márgenes, pantalla completa, autorización y paginación funcionan como en los demás contenedores.

## Configuración de escenarios

```json
{
  "title": "Checkout flow",
  "diagram": "mermaid-checkout.mmd",
  "playback": { "stepDurationMs": 1600, "speeds": [0.5, 1, 1.5, 2], "defaultSpeed": 1, "autoPlay": false, "loop": false },
  "scenarios": [
    {
      "id": "declined",
      "title": "Payment declined",
      "outcome": "failure",
      "steps": [
        { "title": "Cart", "nodes": ["cart"], "status": "active" },
        { "title": "Payment", "nodes": ["payment"], "edges": ["stock->payment"], "status": "active" },
        { "title": "Declined", "nodes": ["declined"], "edges": ["approved->declined"], "status": "failure", "durationMs": 2400 }
      ]
    }
  ],
  "details": {
    "payment": "The card goes to the payment provider.",
    "stock": { "title": "Stock check", "text": "Every item is reserved for ten minutes." }
  }
}
```

| Clave | Significado |
| --- | --- |
| `diagram` | Un archivo `.mmd` en la carpeta de la configuración o en una subcarpeta de ella. |
| `source` | El texto del diagrama escrito en la configuración. Úsalo en lugar de `diagram`. |
| `title`, `description` | Se muestran cuando la ruta no tiene título o descripción propios. |
| `playback.stepDurationMs` | Tiempo de cada paso a velocidad 1 (100 a 60000). Valor por defecto 1600. |
| `playback.speeds`, `playback.defaultSpeed` | Velocidades ofrecidas al lector (0,1 a 8) y la seleccionada al inicio. |
| `playback.autoPlay`, `playback.loop` | Iniciar la reproducción al abrir el diagrama; volver a empezar tras el último paso. |
| `scenarios[].outcome` | `success`, `failure` o `neutral`. Éxito y fallo muestran una insignia. |
| `steps[].nodes` | Ids de los nodos tal como están escritos en el código del diagrama. |
| `steps[].edges` | Conexiones escritas como `origen->destino` con esos ids. |
| `steps[].selectors` | Selectores CSS dentro del diagrama dibujado, para tipos de diagrama sin ids de nodo. |
| `steps[].status` | `active`, `success`, `failure` o `warning`: el color de la marca. Valor por defecto `active`. |
| `steps[].title`, `steps[].description`, `steps[].durationMs` | El texto del paso y su propia duración. |
| `details.<id del nodo>` | Información de un nodo: un texto, o `title` y `text`. El nodo recibe un signo de interrogación que la abre. |

Los pasos ya mostrados conservan su marca, de modo que el camino recorrido sigue visible. La correspondencia de nodos y conexiones está hecha para diagramas de flujo; en un diagrama de secuencia, `nodes` recibe los nombres de los participantes, y cualquier tipo de diagrama acepta `selectors`.

## Información de un nodo

Un nodo nombrado en `details` recibe un signo de interrogación en su esquina. Un clic, un toque o Enter sobre la marca abre un cuadro de diálogo
en el centro de la ventana con el título y el texto de ese nodo; la X, Escape o un clic fuera lo cierran. Sin `title`, el cuadro usa
el texto dibujado en el nodo. Un salto de línea en `text` se conserva, hasta 5000 caracteres por nodo. Las marcas se ocultan mientras
se edita el diagrama y no entran en el SVG descargado.

## Archivos JavaScript y TypeScript

```ts
const config = {
  source: `flowchart LR
    commit --> build --> test`,
  scenarios: [
    { id: "green", title: "Everything passes", outcome: "success", steps: [{ nodes: ["build"], edges: ["commit->build"], status: "success" }] },
  ],
};

export default config;
```

Un archivo de script se lee como dato y nunca se ejecuta. El visor acepta el literal de objeto de `export default`, directamente, mediante una constante o dentro de una llamada auxiliar, con textos, números, booleanos, `null`, listas y objetos. Los tipos, las importaciones y los comentarios se ignoran. Las llamadas a funciones, las variables y las expresiones de plantilla (`${...}`) se informan como problema.

## Archivos de texto y varios archivos

Un archivo `.txt` tiene un `clave = valor` en cada línea. Un punto en el nombre pone una clave dentro de otra, `#` y `;` empiezan un comentario, y una lista o un objeto es un valor JSON escrito en una línea:

`mermaid-config.txt`

```txt
# The diagram and the scenarios that walk through it.
title = Publishing flow
diagram = flow.mmd
playback.stepDurationMs = 900
scenarios = [{"id":"publish","title":"Publish","outcome":"success","steps":[{"nodes":["build"],"edges":["write->build"]},{"nodes":["publish"],"edges":["build->publish"],"status":"success"}]}]
```

Un archivo `.ini` es igual, con secciones: las claves después de una línea `[nombre]` quedan dentro de `nombre`.

`mermaid-config.ini`

```ini
title = Publishing flow
diagram = flow.mmd
scenarios = [{"id":"publish","title":"Publish","outcome":"success","steps":[{"nodes":["build"],"edges":["write->build"]},{"nodes":["publish"],"edges":["build->publish"],"status":"success"}]}]

[playback]
stepDurationMs = 900
```

Cualquiera de estos archivos puede indicar otros en `extends`, para mantener en un solo lugar lo que varias configuraciones repiten. Los archivos se unen en el orden en que se indican, las listas una después de la otra, y las claves de la propia configuración se aplican al final. Una ruta escrita dentro de un archivo unido empieza en la carpeta de la configuración que la ruta indica. Los archivos de abajo dan el mismo resultado que los de arriba:

`mermaid-config.json`

```json
{
  "extends": [
    "shared/playback.ini",
    "scenarios/publish.json"
  ],
  "title": "Publishing flow",
  "diagram": "flow.mmd"
}
```

`shared/playback.ini`

```ini
[playback]
stepDurationMs = 900
```

`scenarios/publish.json`

```json
{
  "scenarios": [
    {
      "id": "publish",
      "title": "Publish",
      "outcome": "success",
      "steps": [
        {
          "nodes": [
            "build"
          ],
          "edges": [
            "write->build"
          ]
        },
        {
          "nodes": [
            "publish"
          ],
          "edges": [
            "build->publish"
          ],
          "status": "success"
        }
      ]
    }
  ]
}
```

Los formatos que puede tener un archivo indicado, los límites y lo que ocurre cuando un archivo no se puede usar están en [Una configuración en varios archivos](configuration.md).

## Diagramas dentro de una página Markdown

Un bloque de código marcado como `mermaid` o `mmd` en cualquier página Markdown se dibuja como diagrama, con los colores del diseño activo y sin superar el ancho de la página. El código fuente sigue disponible debajo del diagrama. Use una ruta `routesMmd` cuando el lector necesite zoom, desplazamiento, descargas o escenarios.

```mermaid
flowchart LR
  A[Escribir la página] --> B{¿Necesita un diagrama?}
  B -- sí --> C[Agregar un bloque mermaid]
  B -- no --> D[Publicar]
  C --> D
```

## Problemas en un archivo

Un archivo que no se puede leer, una configuración no válida y cada valor no válido se enumeran sobre el diagrama, con el nombre del archivo y el motivo. Las partes válidas se siguen mostrando. Cuando Mermaid no puede dibujar el diagrama, el contenedor muestra el código fuente.

## Ejemplos en esta documentación

Abre **Diagramas** en el menú:

- `mermaid.mmd`: un diagrama de flujo simple.
- `mermaid-config.json`: un flujo de compra con un escenario de éxito y dos de fallo, que usa `mermaid-checkout.mmd`.
- `mermaid-config.js`: un pipeline de entrega escrito en la propia configuración, reproducido en bucle.
- `mermaid-config.ts`: un flujo de acceso tipado con subgrafos, que usa `mermaid-login.mmd`.

## Editar un diagrama en la página

Define `editable` como `true` en una ruta de `routesMmd` para permitir que el lector edite el diagrama. El contenedor muestra entonces un botón de edición, que abre el editor encima del diagrama:

```json
{ "id": 70, "path": { "es": "docs/flujo.mmd" }, "editable": true }
```

- **Dirección**: de arriba abajo, de izquierda a derecha, de abajo arriba o de derecha a izquierda.
- **Bloques**: añade, renombra y quita bloques y elige su forma: rectángulo, rectángulo redondeado, inicio o fin, decisión, círculo, círculo doble, base de datos, subproceso, preparación, entrada o salida, trapecio y operación manual. Un bloque mantiene los colores del tema o toma uno de seis colores, y **Duplicar** añade una copia.
- **Conexiones**: une dos bloques con una flecha, una línea sin flecha, una flecha punteada, una flecha gruesa o una flecha en ambos extremos, con un texto opcional; **Invertir la dirección** intercambia sus extremos.
- **Grupos**: crea grupos con nombre y coloca bloques en ellos.
- **Código fuente**: el texto Mermaid siempre es editable, en cualquier tipo de diagrama. El editor visual cubre diagramas de flujo hechos de bloques, conexiones y grupos; para lo demás, edita el código fuente.
- **Nuevo diagrama** empieza un diagrama de flujo con un bloque, y **Restaurar el original** vuelve al diagrama publicado.
- **Deshacer** y **Rehacer** retroceden y avanzan por los cambios; un texto escrito sin pausa es un solo paso.

Un diagrama de flujo se edita en dos modos, que se eligen en la parte superior del editor. **Formulario** lista los bloques, las conexiones y los grupos en campos. **Arrastrar y crear** edita el propio diagrama: arrastra una forma al diagrama para añadir un bloque, arrastra un bloque sobre otro para conectarlos, o a un área vacía para crear un bloque conectado. Un clic selecciona un bloque, un grupo o una conexión, cuyos campos aparecen en el editor, y un doble clic va a su texto. Con el diagrama enfocado, Supr quita la selección, Ctrl + D duplica el bloque seleccionado, Ctrl + Z deshace, Ctrl + Y rehace (⌘ en macOS) y Esc limpia la selección. Los bloques los coloca el diseño del diagrama, por eso no se mueven a mano.

El diagrama se dibuja de nuevo con cada cambio, y los botones de copiar y descargar usan la versión editada: un diagrama creado en la página se guarda como un archivo `.mmd` listo para una ruta. Nada se escribe en el sitio: la edición vive en la página hasta que se recarga. Sin `editable`, el diagrama es de solo lectura.

## Teclado y puntero

El diagrama se abre entero y centrado, con un margen alrededor, y sigue así cuando la ventana cambia, hasta que amplías o reduces. Arrastra para moverlo, o usa los botones de flecha sobre el diagrama. Amplía con los botones, con Ctrl + desplazamiento (⌘ en macOS) o escribiendo un porcentaje del 25% al 800% en el campo de zoom. Con el diagrama enfocado, las flechas lo mueven, `+` y `-` amplían y reducen, y `0` muestra de nuevo el diagrama entero.

> Versión: 0.0.28
