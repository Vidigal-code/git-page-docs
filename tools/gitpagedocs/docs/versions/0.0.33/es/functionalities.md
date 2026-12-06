# Funcionalidades

La renderización Markdown admite tablas, listas de tareas, texto tachado y enlaces automáticos de GitHub-flavored Markdown. El HTML renderizado se sanea antes de mostrarse; se eliminan scripts, esquemas de enlaces inseguros y atributos ejecutables. Las tablas y los bloques de código se desplazan dentro de contenedores estrechos, mientras que texto, enlaces, bordes y superficies siguen el tema seleccionado.

Markdown usa una superficie de lectura consistente con la tarjeta que lo rodea en la documentación, el modo foco, la pantalla completa y las vistas previas del código. El texto, los enlaces, el texto secundario y el código en línea derivan colores con un contraste mínimo de 4,5:1 en los 174 temas incluidos.

Los bloques de código cercados con un lenguaje compatible, como JSON, usan resaltado de sintaxis con Shiki. Los colores de los tokens siguen el tema activo y se mantienen legibles sobre la superficie del código. Los bloques sin lenguaje o con un lenguaje no compatible permanecen como texto simple legible; los bloques muy grandes también pueden conservar el texto simple para mantener la lectura fluida. Copiar y descargar conservan el Markdown original.

Referencia completa de opciones CLI, claves de configuración y funciones del runtime.

## Diagramas Mermaid

Desde la 0.0.31, los bloques delimitados identificados con `mermaid` renderizan diagramas en páginas Markdown, el modo foco y las vistas previas Markdown del visor de Código fuente. El renderizador solo se carga en el navegador cuando hay un diagrama. Los diagramas siguen el modo claro u oscuro activo; copiar o descargar la página conserva el código Mermaid original.

Añade `accTitle` y `accDescr` para proporcionar un título y una descripción accesibles. Este diagrama de flujo muestra un proceso sencillo de documentación:

```mermaid
flowchart TD
    accTitle: Proceso de documentación
    accDescr: Escribir una página Markdown, revisarla y publicar la documentación.
    Escribir[Escribir Markdown] --> Revisar[Revisar la página]
    Revisar --> Publicar[Publicar documentación]
```

Los diagramas de secuencia usan el mismo tipo de bloque:

```mermaid
sequenceDiagram
    accTitle: Lectura de un diagrama
    accDescr: El lector abre una página Markdown y el visor muestra su diagrama.
    participant Lector
    participant Visor
    Lector->>Visor: Abrir la página Markdown
    Visor-->>Lector: Mostrar el diagrama
```

El visor utiliza la seguridad strict de Mermaid: las acciones de clic y los callbacks de diagramas están desactivados, y las declaraciones del diagrama no pueden reducir la política de seguridad ni los límites de renderizado. Mantén cada bloque dentro de 50.000 caracteres; los diagramas de flujo también tienen un límite de 500 aristas. Si la sintaxis es inválida, se supera un límite o falla el renderizado, el bloque original sigue siendo legible como código. Corrige el contenido o divide un diagrama grande en bloques menores. El Markdown existente sin bloques Mermaid conserva su renderizado.

Consulta la [referencia de sintaxis de Mermaid](https://mermaid.js.org/intro/syntax-reference.html) para otros tipos de diagramas. Prueba el diagrama en la página de documentación, en modo foco, en ambos modos de color y en una ventana estrecha.

## Línea de comandos

Consulta **Referencia de la CLI** para comandos, flags, ejemplos y compatibilidad. Consulta **Servidor MCP** para integración con editores.

## Tipos de contenido

| Tipo | Clave config | Descripción |
|------|--------------|-------------|
| Markdown | `routes-md` | Archivos .md con `path` por idioma |
| HTML | `routes-html` | `path` local o `url` externa |
| Vídeo | `routes-video` | `video.pathVideo`, `video.videoType` |
| Audio | `routes-audio` | `audio.pathAudio`, `audio.audioType` |
| PDF | `routes-pdf` | `pdf.pathPdf` por idioma; vista previa nativa y descarga |

## Visor de código fuente

El config de versión puede renderizar un contenedor **Código fuente** vía `routes-source-viewer` y `menus-header-source-viewer`. El viewer lee el árbol del repositorio en GitHub en tiempo de ejecución y aplica el tema actual de la documentación.

Desde 0.0.27, el panel principal de Código fuente tiene una altura máxima del 70% de la altura dinámica de la ventana. Las listas extensas de directorios, las vistas previas del README y el contenido de los archivos se desplazan dentro de este panel; la barra lateral conserva su propia área de desplazamiento. El código mantiene el desplazamiento horizontal para líneas largas. Este comportamiento se aplica a rutas source-viewer configuradas y no añade una ruta automáticamente.

Desde 0.0.30, Código fuente reconoce archivos UTF-16LE y UTF-16BE con marca de orden de bytes (BOM) y mantiene UTF-8 como valor predeterminado para archivos sin ella. Esto conserva los acentos y los caracteres de otros alfabetos en la vista, sin modificar los archivos del repositorio.

El árbol de archivos permite desplazarse horizontal y verticalmente y muestra los nombres completos de archivos y carpetas. Al hacer clic en la fila de una carpeta se expanden o contraen sus elementos sin sustituir el archivo abierto ni cambiar la dirección actual. La lista central, las rutas de navegación y los resultados filtrados de carpetas siguen permitiendo navegar por los directorios.

- Árbol del repositorio desde `source-viewer-path`; la branch por defecto es `main`
- Navegación por carpetas y filtro de archivos
- Listado de directorios estilo GitHub
- Renderizado de código con números de línea
- Alternancia vista previa/código para Markdown, incluido `README.md`
- Carpetas colapsables en la barra lateral

El navegador utiliza cabecera del repositorio, branch, ruta de navegación y tabla de directorios al estilo GitHub, con carpetas antes que archivos y los tamaños disponibles. Abre una carpeta o utiliza la fila de la carpeta superior para navegar; al seleccionar un archivo, su contenido ocupa el panel principal. El README inicial permanece debajo del listado raíz. La barra lateral tiene carpetas expandibles y se puede plegar en pantallas estrechas. El código conserva su propio desplazamiento horizontal y la página se adapta al móvil. El tema claro u oscuro activo se aplica al navegador y al resaltado de sintaxis. El listado reutiliza el árbol del repositorio sin solicitar metadatos por cada fila.

## Claves de config (site)

- `name`, `defaultLanguage`
- `docsVersion`, `rendering`, `ThemeDefault`, `ThemeModeDefault`
- `ProjectLink`, `layoutsConfigPathOficial`, `layoutsConfigPath`
- Idiomas: `site.languages` (activa/desactiva cada uno); textos de la UI: `gitpagedocs/langs/<lang>.json`

## Reproducción de medios (un sonido a la vez)

`site.mediaExclusivePlayback` (por defecto `true`): reproducir un vídeo de ruta pausa la radio y las pistas de audio, y reproducir la radio o una pista de audio pausa el vídeo. Funciona con YouTube y Vimeo (mediante las APIs de sus reproductores), archivos nativos (`mp4`, `webm`, …) y cualquier otro embed.

Para mostrar un vídeo sin sonido mientras la radio o una pista de audio lo explica, usa `"muted": true` en el objeto `video` de la ruta: el vídeo reproduce solo la imagen y queda fuera de la regla. `"mediaExclusivePlayback": false` desactiva la regla en todo el sitio.

## Variables de entorno

- `GITPAGEDOCS_REPOSITORY_SEARCH` – búsqueda de repositorio (local)
- `GITHUB_ACTIONS` – modo build GitHub Pages

## Asistente de IA

Los docs traen un asistente de IA en dos superficies: un **panel de chat** dentro de los docs (botón de chat de IA en la barra lateral, activado por `site.AiChatEnabled`) y una página **consola `/ai`** dedicada.

- **14 proveedores** en un único core compartido: OpenAI, Anthropic, Gemini, OpenRouter, Ollama, Azure OpenAI, Mistral, DeepSeek, Cohere, Groq, xAI, Together, Fireworks, Perplexity.
- **Elección de modelo** — desde el catálogo de cada proveedor (`gitpagedocs models <proveedor>`); un id de modelo guardado que el proveedor retiró se reemplaza por el predeterminado del proveedor automáticamente.
- **Cifrado en reposo** — tu clave de API se sella con AES-256-GCM detrás de una **contraseña local** y nunca queda en texto plano ni en logs.
- **Bloqueo por inactividad** — el panel de chat se bloquea solo tras `site.AiChatAutoLockSeconds` segundos sin uso (por defecto 30, `0` lo desactiva): un modal centrado con cuenta regresiva, en tu idioma, permite cancelar o bloquear ahora, y desbloquear pide la contraseña de nuevo.
- **Proveedores resilientes** — los errores transitorios del proveedor se reintentan (3 intentos) y un fallo final es un mensaje simple que termina en "¡Inténtalo de nuevo!".
- **Generación de documentación con IA** — `gitpagedocs ai` recorre las rutas elegidas y escribe markdown multilingüe (pt/en/es); reutilizable vía `.gitpagedocsconfig`, que guarda solo la configuración: la clave de API viene de la variable de entorno del proveedor o de un prompt enmascarado, vive en memoria solo en esa ejecución y nunca se guarda. `gitpagedocs chat` lleva el mismo asistente a la terminal.

## Servidor MCP

`gitpagedocs mcp start` levanta un servidor Model Context Protocol (stdio) que expone **20 tools** (sistema de archivos, IA, generación/análisis de docs) y **7 resources** (`project://structure|docs|config|repository|readme|ai/providers|ai/models`) para editores y agentes de IA.

> Versión: 0.0.33
