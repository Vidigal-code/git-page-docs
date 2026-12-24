import { practicalEs } from "./practical-es.mjs";
import { operationsEs } from "./operations-es.mjs";
import { overviewsEs } from "./overviews-es.mjs";
import { CONTENT_BLOCKS_DOCS } from "./content-blocks.mjs";
import { MERMAID_DOCS } from "./mermaid-docs.mjs";
import { CODE_DOCS } from "./code-docs.mjs";
import { DOWNLOADS_DOCS } from "./downloads-docs.mjs";
import { LINKS_DOCS } from "./links-docs.mjs";
import { HOME_DOCS } from "./home-docs.mjs";
import { PARENT_MENU_JSON } from "./configuration-examples.mjs";
import { THEME_BACKGROUND_DOCS } from "./theme-backgrounds.mjs";
import { THEME_LOOK_DOCS } from "./theme-look.mjs";
import { PAGINATION_DOCS, PAGINATION_FIRST_DOCS } from "./container-pagination.mjs";
import { CONTAINER_BACK_TO_TOP_DOCS } from "./container-back-to-top.mjs";
import { CONTAINER_OPTIONS_DOCS } from "./container-options.mjs";
import { DOCUMENT_LINKS_DOCS } from "./document-links.mjs";
import { DOCUMENTATION_STUDIO_DOCS } from "./documentation-studio.mjs";
import { MARKDOWN_MARKER_DOCS } from "./markdown-markers.mjs";
import { MARKDOWN_GUIDE_DOCS, RESPONSIVE_LAYOUT_DOCS } from "./markdown-guide.mjs";
import { JSON_CONTEXT_DOCS } from "./json-context.mjs";
import { MODERN_STYLE_DOCS } from "./modern-style.mjs";

export const docsEs = {
    containerPagination: PAGINATION_DOCS.es,
    paginationFirst: PAGINATION_FIRST_DOCS.es,
    markdownMarkers: MARKDOWN_MARKER_DOCS.es,
    routeGuide: MARKDOWN_GUIDE_DOCS.es,
    responsiveLayout: RESPONSIVE_LAYOUT_DOCS.es,
    ...practicalEs,
    ...operationsEs,
    ...overviewsEs,
    contentBlocks: CONTENT_BLOCKS_DOCS.es,
    containerOptions: CONTAINER_OPTIONS_DOCS.es,
    documentationStudio: DOCUMENTATION_STUDIO_DOCS.es,
    mermaid: MERMAID_DOCS.es,
    code: CODE_DOCS.es,
    downloads: DOWNLOADS_DOCS.es,
    home: HOME_DOCS.es,
    links: LINKS_DOCS.es,
    pdf: `# Documentos PDF

PDF es un tipo de contenido propio junto con Markdown, HTML, código fuente, vídeo y audio. La vista previa utiliza el visor nativo de PDF del navegador; en pantallas estrechas o táctiles, el propio sitio dibuja las páginas, al ancho del contenedor. Las acciones de descarga y apertura en una pestaña nueva se configuran de forma independiente.

## Guía del proyecto en inglés

El scaffold incluye la [Guía del proyecto GitPageDocs (PDF, inglés)](https://github.com/Vidigal-code/git-page-docs/blob/main/cli/content/assets/gitpagedocs-project-guide.pdf). Explica el proyecto, paquetes, configuración, iconos, modo foco, narración, CLI, MCP y publicación. El PDF está en inglés; esta referencia está disponible en español, inglés y portugués.

La CLI copia los bytes del anexo a \`gitpagedocs/docs/versions/<versión>/en/pdfs/gitpagedocs-project-guide.pdf\`. Los tres idiomas del ejemplo apuntan a ese archivo en inglés. Para ofrecer traducciones, añade los PDFs traducidos y cambia la ruta de cada idioma.

## Valores predeterminados del sitio

Añade este bloque dentro de \`site\` en \`gitpagedocs/config.json\`:

\`\`\`json
{
  "pdf": {
    "enabled": true,
    "previewEnabled": true,
    "downloadEnabled": true,
    "openInNewTabEnabled": true
  }
}
\`\`\`

\`enabled\` es el interruptor general del contenido PDF. Los demás campos controlan la vista previa, el botón de descarga y el botón de nueva pestaña. Cada campo omitido toma el valor \`true\`, también en configuraciones antiguas.

La precedencia de las acciones es \`ruta.pdf.<flag>\` > \`site.pdf.<flag>\` > \`true\`. Un \`true\` explícito en la ruta activa esa acción aunque el valor del sitio sea \`false\`; \`site.pdf.enabled: false\` sigue desactivando todos los PDFs. Si falta la ruta del idioma seleccionado, el PDF no está disponible; no hay cambio automático de idioma.

Las acciones PDF usan iconos por defecto. Configura \`site.icons.pdfDownload\` (\`LuDownload\`) y \`site.icons.pdfOpenInNewTab\` (\`LuExternalLink\`) por separado con \`reactIcon\`, \`tag\`, \`size\`, \`colorDark\` y \`colorLight\`. Por ejemplo, \`"pdfDownload": { "reactIcon": false }\` muestra texto en descarga mientras la nueva pestaña conserva su icono. La apariencia no cambia las opciones de activación anteriores.

## Ejemplo de ruta y menú

En \`gitpagedocs/docs/versions/0.0.60/config.json\`, conserva las listas de rutas y menús en el nivel principal:

\`\`\`json
{
  "routesPdf": [{
    "id": 23,
    "title": { "en": "Project guide (English)", "pt": "Guia do projeto (inglês)", "es": "Guía del proyecto (inglés)" },
    "pdf": {
      "pathPdf": {
        "en": "gitpagedocs/docs/versions/0.0.60/en/pdfs/gitpagedocs-project-guide.pdf",
        "pt": "gitpagedocs/docs/versions/0.0.60/en/pdfs/gitpagedocs-project-guide.pdf",
        "es": "gitpagedocs/docs/versions/0.0.60/en/pdfs/gitpagedocs-project-guide.pdf"
      },
      "previewEnabled": true,
      "downloadEnabled": true,
      "openInNewTabEnabled": true
    }
  }],
  "menusHeaderPdf": [{
    "id": 23,
    "en": { "title": "Project guide (English)", "pathClick": "page:23" },
    "pt": { "title": "Guia do projeto (inglês)", "pathClick": "page:23" },
    "es": { "title": "Guía del proyecto (inglés)", "pathClick": "page:23" }
  }]
}
\`\`\`

El mapa \`pdf.pathPdf\` selecciona el archivo del idioma actual. Usa \`page:<id>\` en los destinos del menú PDF. Se admite la misma estructura recursiva de \`submenus\` que en otros menús. El scaffold reserva el ID 23 para el ejemplo PDF y el ID 24 para esta referencia Markdown; utiliza IDs únicos para las páginas adicionales.

Las opciones de la ruta se colocan dentro de \`pdf\`. La presentación compartida, \`container\`, \`routeGuide\` y la autorización permanecen en el nivel de la ruta. \`routeDefaults\` también se aplica a las rutas PDF. Añade \`"pdf": 5\` en \`hierarchyPage\` y \`hierarchyMenu\` para colocar los PDFs después del audio; ajusta los valores según el orden deseado.

## Archivos y publicación

Los PDF y archivos nativos de audio/vídeo compatibles dentro de \`gitpagedocs/\` se copian a los assets públicos del visor al iniciar o compilar Next.js. La URL respeta el subdirectorio de publicación de GitHub Pages. Incluye estos archivos en Git y publícalos junto con la documentación generada. Los archivos fuera de \`gitpagedocs/\` deben estar en \`frontend/public/\` del visor o ser accesibles mediante una URL HTTP(S).

Usa la URL del PDF binario, no una página HTML de vista previa del repositorio. Para repositorios remotos, la ruta se resuelve dentro de ese repositorio. La vista previa, la descarga y la apertura en una nueva pestaña obtienen los bytes del archivo, por lo que un servidor externo debe permitir CORS para las tres acciones. El visor valida la firma PDF y crea una URL Blob temporal de tipo \`application/pdf\`. La vista previa y la nueva pestaña utilizan el visor PDF nativo del navegador; la política de incorporación y las cabeceras de tipo/disposición del servidor de origen no controlan esta vista Blob.

El botón de nueva pestaña abre el Blob PDF validado en lugar de navegar a la URL raw del repositorio. También funciona con la vista previa desactivada: la carga comienza cuando el lector descarga o abre el documento. Los bytes cargados se reutilizan para el PDF actual. Los fallos de red/CORS, los PDFs inválidos y el bloqueo de nuevas pestañas muestran un error; no hay fallback automático a la URL raw. El soporte PDF nativo y las preferencias de descarga del navegador siguen determinando cómo se muestra el archivo en la nueva pestaña.

## Lectura y diagnóstico

- Los controles nativos de PDF, teclado, zoom y navegación dependen del visor del navegador. Algunos navegadores móviles abren o descargan el archivo en vez de incorporarlo.
- La vista previa no convierte PDF en Markdown. El modo foco, la navegación por secciones, la copia de Markdown y la narración actúan sobre documentos Markdown, no sobre el PDF incorporado.
- Desactivar la vista previa puede conservar la descarga y la nueva pestaña. Desactivar todas las acciones deja el PDF sin controles interactivos.
- Ocultar un botón no controla el acceso. Los PDFs alojados públicamente siguen disponibles mediante su URL. Los documentos confidenciales necesitan alojamiento protegido.
- Si la vista previa está vacía, confirma que la ruta devuelve un PDF y permite acceso mediante CORS; después prueba la nueva pestaña. Permite ventanas emergentes para el sitio si el navegador bloquea esa acción. Los fallos de descarga y apertura se muestran en la página.
`,
    index: `# Git Page Docs

Git Page Docs es un runtime de documentación multilenguaje para repositorios que incluyen la carpeta \`gitpagedocs/\`.

## Qué ofrece este proyecto

- Renderizado markdown multilenguaje (\`en\`, \`pt\`, \`es\`)
- Ruteo por versión (\`/v/:version\`)
- Sistema de temas con templates JSON
- Ejecución local y en GitHub Pages
- Búsqueda de repositorio + render remoto opcional

## Contrato de carpetas

El runtime espera esta estructura:

- \`gitpagedocs/config.json\`
- \`gitpagedocs/docs/<lang>/*.md\`
- \`gitpagedocs/docs/versions/<version>/config.json\`
- \`gitpagedocs/docs/versions/<version>/<lang>/md/*.md\`
- \`gitpagelayouts/config.json\`
- \`gitpagelayouts/templates/*.json\`

## Navegación rápida

- Abre **Primeros pasos** para setup local.
- Abre **Configuración** para detalle completo de \`config.json\`.
- Abre **Publicación** para comportamiento local/producción/GitHub Pages.
- Abre **Arquitectura** para mapa de código y flujo de datos.
- Abre **Temas y layouts** para creación de templates.
- Abre **Rutas autorizadas** para configurar clave, roles y autenticación externa.
- Abre **FAQ** para troubleshooting.

## Referencias detalladas

- **Referencia de la CLI**: instalación, todos los comandos y flags de compatibilidad.
- **Servidor MCP**: cliente, 22 tools, 7 resources y configuración de proveedores.
- **Navegación y submenús**: árboles recursivos, URLs y prioridad de breadcrumbs.
- **Bloques de contenido ordenados**: repite y ordena Markdown, HTML, vídeo, audio y PDF en una página; posiciona títulos y descripciones configurados de forma independiente.
- **Modo foco**: copiar/descargar Markdown y navegar por sección/documento.
- **Accesibilidad y narración**: voces del navegador, controles e interacción con medios.
- **Documentos PDF**: vista previa nativa, descarga/nueva pestaña y la guía incluida en inglés.
- **Recetas de configuración**: un sitio multilingüe completo y un menú con secciones dentro de secciones.
- **Migración y compatibilidad**: actualizar configuraciones desde la versión 0.0.1 conservando tu contenido.
- **Solución de problemas**: UTF-8, rutas locales y de Pages, carga de PDF, voces e inicio de MCP.
- **Contribución y validación**: archivos fuente, generación, contratos públicos y comprobaciones de publicación.
- **Contenedores HTML**: páginas locales y externas, configuración de rutas/menús y el ejemplo interactivo DOOM.

El menú generado mantiene Primeros pasos y la descripción general del proyecto al principio. Guías contiene Configura tu sitio, Lee y explora y Automatiza e integra; cada categoría contiene sus páginas relacionadas. Operación y desarrollo agrupa publicación, mantenimiento y contribución. Git y GitHub contiene los ejemplos del repositorio. Las categorías pueden contener otras categorías sin un límite fijo de niveles.
`,
    gettingStarted: `# Primeros pasos

Git Page Docs separa los archivos de documentación del visor. Instala la CLI para crear los archivos; utiliza el visor oficial, GitHub Pages o un checkout del runtime para mostrarlos.

## Requisitos e instalación

Utiliza Node.js 22.12 o posterior para la CLI y para desarrollar o compilar el runtime desde su repositorio; el servidor MCP y las herramientas compartidas, usados por separado, funcionan con Node.js 20 o posterior. Git es necesario para publicar; GitHub CLI es necesario cuando la CLI configura Pages automáticamente.

\`\`\`bash
npm install --save-dev @gitpagedocs/cli
npx gitpagedocs --no-interactive --owner TU_USUARIO --repo TU_REPOSITORIO
\`\`\`

Para una ejecución sin instalación local, utiliza \`npx --yes @gitpagedocs/cli --no-interactive --owner TU_USUARIO --repo TU_REPOSITORIO\`. Para instalar globalmente, utiliza \`npm install -g @gitpagedocs/cli\` y después \`gitpagedocs\`. Ejecuta desde la raíz del repositorio.

## Contrato generado

- \`gitpagedocs/config.json\`: opciones del sitio y referencias de versiones.
- \`gitpagedocs/langs/{en,pt,es}.json\`: textos de la interfaz.
- \`gitpagedocs/docs/versions/<version>/config.json\`: rutas y menús.
- \`gitpagedocs/docs/versions/<version>/{en,pt,es}/<kind>/\`: lo que muestra cada idioma, separado por tipo: \`md/\` (páginas Markdown), \`html/\` (páginas HTML), \`mmd/\` (diagramas y su configuración), \`code/\` (programas y su configuración), \`pdfs/\` (archivos PDF) y \`audio/\` (archivos de audio). Los nombres de archivo permanecen en inglés en los tres idiomas. El visor lee la ruta escrita en cada ruta de contenido, así que una versión guardada en una sola carpeta por idioma sigue abriéndose.
- \`gitpagedocs/icon.svg\`: icono del sitio.
- \`--layoutconfig\` también escribe \`gitpagelayouts/\`; \`--layouts-dir\` cambia esa carpeta.

El generador escribe configuración y contenido; no instala una aplicación Next.js en tu repositorio. Ejecutarlo de nuevo vuelve a escribir los archivos del scaffold: revisa el diff de Git antes de conservar cambios en documentación editada manualmente.

## Leer y publicar

Haz commit y push de la carpeta generada y abre \`https://vidigal-code.github.io/git-page-docs/TU_USUARIO/TU_REPOSITORIO/\` para un repositorio público. Para publicar tu propio sitio, autentícate con \`gh auth login\` y ejecuta \`npx gitpagedocs pages deploy --owner TU_USUARIO --repo TU_REPOSITORIO\`. Esto genera archivos, hace commit y push; revisa la ejecución de GitHub Actions. Consulta Publicación para subrutas y el contrato del workflow.

## Desarrollar el visor localmente

Los siguientes comandos pertenecen a un checkout de Git Page Docs, no a un repositorio que solo contiene archivos generados:

\`\`\`bash
git clone https://github.com/Vidigal-code/git-page-docs.git
cd git-page-docs
corepack enable
pnpm install --frozen-lockfile
pnpm dev
\`\`\`

El repositorio fija pnpm en \`packageManager\`. \`pnpm dev\` activa la búsqueda de repositorios; \`pnpm dev:e2e\` utiliza la documentación local. Para producción local, ejecuta \`pnpm start\`: el script compila el sitio y lo sirve en \`http://localhost:3000/git-page-docs/\`. Configura \`PORT=3100\` en el entorno del proceso cuando el puerto 3000 esté ocupado.

## Siguientes pasos

Usa el Estudio de la documentación para editar una documentación en el navegador; Configuración para idiomas, iconos, navegación, foco y narración; Funcionalidades para CLI y MCP; Temas y diseños para tokens visuales; Preguntas frecuentes para diagnóstico.
`,
    projectOverview: `# Visión general del proyecto

Git Page Docs es un monorepo pnpm + turborepo que convierte la carpeta \`gitpagedocs/\` de un repositorio en un sitio de documentación multilingüe y versionado — con un asistente de IA integrado y un servidor MCP (Model Context Protocol).

## Paquetes del monorepo

- **frontend/** — visor Next.js 15 (App Router, React 19), exportado estáticamente para GitHub Pages.
- **cli/** — el paquete npm publicado \`@gitpagedocs/cli\` (\`npm install -g @gitpagedocs/cli\`): genera la estructura de docs, documenta con IA, configura Pages y ejecuta el servidor MCP.
- **tools/** — \`@gitpagedocs/tools\`, el núcleo de lógica compartido: sistema de IA con 14 proveedores, secretos solo de sesión y la bóveda cifrada de sesión del navegador, cargador de config, caches y logger.
- **mcp/** — \`@gitpagedocs/mcp\`, servidor Model Context Protocol (22 herramientas + 7 recursos).
- **gitpagedocs/** — el contrato del usuario: \`config.json\`, docs versionados y layouts.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript; exportación estática para GitHub Pages
- gray-matter + marked + hast-util-sanitize para Markdown; react-icons
- pnpm workspaces + turborepo; Vitest + Playwright; ESLint

## Destacados

- Multilingüe (\`en\`, \`pt\`, \`es\`) y rutas por versión (\`/v/:version\`)
- Sistema de IA con 14 proveedores (OpenAI, Anthropic, Gemini, Ollama, Mistral, DeepSeek, Cohere, Groq, xAI y más) con streaming
- Claves de IA mantenidas **solo durante la sesión**, cifradas (AES-256-GCM) — nunca guardadas en la computadora, nunca en texto plano
- **Panel de chat de IA** en los docs + una **consola \`/ai\`** dedicada
- Sistema de 254 temas (variantes oscuras y claras); ejecución local y en GitHub Pages
`,
    functionalities: `# Funcionalidades

La renderización Markdown admite tablas, listas de tareas, texto tachado y enlaces automáticos de GitHub-flavored Markdown. El HTML renderizado se sanea antes de mostrarse; se eliminan scripts, esquemas de enlaces inseguros y atributos ejecutables. Las tablas y los bloques de código se desplazan dentro de contenedores estrechos, mientras que texto, enlaces, bordes y superficies siguen el tema seleccionado.

Markdown usa una superficie de lectura consistente con la tarjeta que lo rodea en la documentación, el modo foco, la pantalla completa y las vistas previas del código. El texto, los enlaces, el texto secundario y el código en línea derivan colores con un contraste mínimo de 4,5:1 en los 254 temas incluidos.

Los bloques de código cercados con un lenguaje compatible, como JSON, usan resaltado de sintaxis con Shiki. Los colores de los tokens siguen el tema activo y se mantienen legibles sobre la superficie del código. Los bloques sin lenguaje o con un lenguaje no compatible permanecen como texto simple legible; los bloques muy grandes también pueden conservar el texto simple para mantener la lectura fluida. Copiar y descargar conservan el Markdown original.

Referencia completa de opciones CLI, claves de configuración y funciones del runtime.

## Diagramas Mermaid

Desde la 0.0.31, los bloques delimitados identificados con \`mermaid\` renderizan diagramas en páginas Markdown, el modo foco y las vistas previas Markdown del visor de Código fuente. El renderizador solo se carga en el navegador cuando hay un diagrama. Los diagramas siguen el modo claro u oscuro activo; copiar o descargar la página conserva el código Mermaid original.

Añade \`accTitle\` y \`accDescr\` para proporcionar un título y una descripción accesibles. Este diagrama de flujo muestra un proceso sencillo de documentación:

\`\`\`mermaid
flowchart TD
    accTitle: Proceso de documentación
    accDescr: Escribir una página Markdown, revisarla y publicar la documentación.
    Escribir[Escribir Markdown] --> Revisar[Revisar la página]
    Revisar --> Publicar[Publicar documentación]
\`\`\`

Los diagramas de secuencia usan el mismo tipo de bloque:

\`\`\`mermaid
sequenceDiagram
    accTitle: Lectura de un diagrama
    accDescr: El lector abre una página Markdown y el visor muestra su diagrama.
    participant Lector
    participant Visor
    Lector->>Visor: Abrir la página Markdown
    Visor-->>Lector: Mostrar el diagrama
\`\`\`

El visor utiliza la seguridad strict de Mermaid: las acciones de clic y los callbacks de diagramas están desactivados, y las declaraciones del diagrama no pueden reducir la política de seguridad ni los límites de renderizado. Mantén cada bloque dentro de 50.000 caracteres; los diagramas de flujo también tienen un límite de 500 aristas. Si la sintaxis es inválida, se supera un límite o falla el renderizado, el bloque original sigue siendo legible como código. Corrige el contenido o divide un diagrama grande en bloques menores. El Markdown existente sin bloques Mermaid conserva su renderizado.

Consulta la [referencia de sintaxis de Mermaid](https://mermaid.js.org/intro/syntax-reference.html) para otros tipos de diagramas. Prueba el diagrama en la página de documentación, en modo foco, en ambos modos de color y en una ventana estrecha.

## Línea de comandos

Consulta **Referencia de la CLI** para comandos, flags, ejemplos y compatibilidad. Consulta **Servidor MCP** para integración con editores.

## Tipos de contenido

| Tipo | Clave config | Descripción |
|------|--------------|-------------|
| Markdown | \`routesMd\` | Archivos .md con \`path\` por idioma |
| HTML | \`routesHtml\` | \`path\` local o \`url\` externa |
| Vídeo | \`routesVideo\` | \`video.pathVideo\`, \`video.videoType\` |
| Audio | \`routesAudio\` | \`audio.pathAudio\`, \`audio.audioType\` |
| PDF | \`routesPdf\` | \`pdf.pathPdf\` por idioma; vista previa nativa y descarga |

## Visor de código fuente

El config de versión puede renderizar un contenedor **Código fuente** vía \`routesSourceViewer\` y \`menusHeaderSourceViewer\`. El viewer lee el árbol del repositorio en GitHub en tiempo de ejecución y aplica el tema actual de la documentación.

Desde 0.0.27, el panel principal de Código fuente tiene una altura máxima del 70% de la altura dinámica de la ventana. Las listas extensas de directorios, las vistas previas del README y el contenido de los archivos se desplazan dentro de este panel; la barra lateral conserva su propia área de desplazamiento. El código mantiene el desplazamiento horizontal para líneas largas. Este comportamiento se aplica a rutas source-viewer configuradas y no añade una ruta automáticamente.

Desde 0.0.30, Código fuente reconoce archivos UTF-16LE y UTF-16BE con marca de orden de bytes (BOM) y mantiene UTF-8 como valor predeterminado para archivos sin ella. Esto conserva los acentos y los caracteres de otros alfabetos en la vista, sin modificar los archivos del repositorio.

El árbol de archivos permite desplazarse horizontal y verticalmente y muestra los nombres completos de archivos y carpetas. Al hacer clic en la fila de una carpeta se expanden o contraen sus elementos sin sustituir el archivo abierto ni cambiar la dirección actual. La lista central, las rutas de navegación y los resultados filtrados de carpetas siguen permitiendo navegar por los directorios.

- Árbol del repositorio desde \`sourceViewerPath\`; la branch por defecto es \`main\`
- Navegación por carpetas y filtro de archivos
- Listado de directorios estilo GitHub
- Renderizado de código con números de línea
- Alternancia vista previa/código para Markdown, incluido \`README.md\`
- Carpetas colapsables en la barra lateral

El navegador utiliza cabecera del repositorio, branch, ruta de navegación y tabla de directorios al estilo GitHub, con carpetas antes que archivos y los tamaños disponibles. Abre una carpeta o utiliza la fila de la carpeta superior para navegar; al seleccionar un archivo, su contenido ocupa el panel principal. El README inicial permanece debajo del listado raíz. La barra lateral tiene carpetas expandibles y se puede plegar en pantallas estrechas. El código conserva su propio desplazamiento horizontal y la página se adapta al móvil. El tema claro u oscuro activo se aplica al navegador y al resaltado de sintaxis. El listado reutiliza el árbol del repositorio sin solicitar metadatos por cada fila.

## Claves de config (site)

- \`name\`, \`defaultLanguage\`
- \`docsVersion\`, \`rendering\`, \`defaultTheme\`, \`defaultThemeMode\`
- \`projectLink\`, \`layoutsConfigPathOfficial\`, \`layoutsConfigPath\`
- Idiomas: \`site.languages\` (activa/desactiva cada uno); textos de la UI: \`gitpagedocs/langs/<lang>.json\`

## Reproducción de medios (un sonido a la vez)

\`site.mediaExclusivePlayback\` (por defecto \`true\`): reproducir un vídeo de ruta pausa la radio y las pistas de audio, y reproducir la radio o una pista de audio pausa el vídeo. Funciona con YouTube y Vimeo (mediante las APIs de sus reproductores), archivos nativos (\`mp4\`, \`webm\`, …) y cualquier otro embed.

Para mostrar un vídeo sin sonido mientras la radio o una pista de audio lo explica, usa \`"muted": true\` en el objeto \`video\` de la ruta: el vídeo reproduce solo la imagen y queda fuera de la regla. \`"mediaExclusivePlayback": false\` desactiva la regla en todo el sitio.

## Variables de entorno

- \`GITPAGEDOCS_REPOSITORY_SEARCH\` – qué es la página de inicio: la búsqueda de repositorios (\`true\`) o la documentación (\`false\`)
- \`GITHUB_ACTIONS\` – modo build GitHub Pages

## Asistente de IA

Los docs traen un asistente de IA en dos superficies: un **panel de chat** dentro de los docs (botón de chat de IA en la barra lateral, activado por \`site.aiChatEnabled\`) y una página **consola \`/ai\`** dedicada.

- **14 proveedores** en un único core compartido: OpenAI, Anthropic, Gemini, OpenRouter, Ollama, Azure OpenAI, Mistral, DeepSeek, Cohere, Groq, xAI, Together, Fireworks, Perplexity.
- **Elección de modelo** — desde el catálogo de cada proveedor (\`gitpagedocs models <proveedor>\`); un id de modelo guardado que el proveedor retiró se reemplaza por el predeterminado del proveedor automáticamente.
- **Cifrado en reposo** — tu clave de API se sella con AES-256-GCM detrás de una **contraseña local** y nunca queda en texto plano ni en logs.
- **Borrado por defecto** — con \`site.aiChatEraseOnLock\` (por defecto \`true\`), \`site.aiChatAutoLockSeconds\` segundos sin uso (por defecto 10, \`0\` lo desactiva) borran todas las conversaciones, las claves, la contraseña y el proveedor elegido. Una cuenta regresiva permite mantener la sesión, el tiempo no cuenta mientras la IA responde, y la clave queda solo en la memoria de la página. Con \`false\`, el chat solo se bloquea: la clave cifrada queda en la pestaña hasta que se cierra, y se pide la contraseña de nuevo.
- **Candado** — bloquea el chat sin borrar nada, sea cual sea la configuración: las claves y las conversaciones quedan cifradas hasta que se escribe la contraseña, sin plazo. **Restablecer contraseña**, debajo del botón de la contraseña, borra todo y empieza de nuevo.
- **Varias conversaciones** — cada una en una pestaña, con su borrador; la respuesta de una sigue llegando mientras se lee otra. El historial lista las conversaciones por día, en páginas y con búsqueda, y abre o borra cada una. Dura la sesión: queda en la memoria de la página o, con \`site.aiChatEraseOnLock: false\`, cifrado en la pestaña hasta que se cierra.
- **Una IA por conversación** — la configuración del chat elige el proveedor y el modelo de todas las conversaciones o solo de la actual. El engranaje de cada pestaña y de cada entrada del historial cambia la IA de esa conversación cuando quieras, o le devuelve la de todas; la IA que responde recibe la conversación entera, con lo que dijo otra IA.
- **Lo que un sitio no puede borrar** — la pestaña Red de las herramientas de desarrollador, el historial del navegador y lo que el proveedor ya recibió. Para que la clave nunca llegue al navegador, usa un servidor propio.
- **Proveedores resilientes** — los errores transitorios del proveedor se reintentan (3 intentos) y un fallo final es un mensaje simple que termina en "¡Inténtalo de nuevo!".
- **Generación de documentación con IA** — \`gitpagedocs ai\` lee las rutas elegidas (carpetas y archivos del proyecto, carpetas de GitHub, páginas web) y escribe un sitio multilingüe completo (pt/en/es); sus ajustes se guardan en \`.gitpagedocsconfig\`, que guarda solo la configuración: la clave de API se pide en un prompt enmascarado en cada ejecución, o se lee de la variable de entorno del proveedor donde nadie puede responder, vive en memoria solo en esa ejecución y nunca se guarda. \`gitpagedocs chat\` lleva el mismo asistente a la terminal.

### Tu propio servidor con JWT

Con \`site.aiChatServer\`, el chat habla con tu servidor en lugar del proveedor de IA. La clave del proveedor se queda en el servidor, nadie tiene que introducir una clave, y el lector se reconoce por el inicio de sesión de tu sitio.

\`\`\`json
{
  "site": {
    "aiChatServer": {
      "url": "https://ai.example.com/v1",
      "loginUrl": "https://login.example.com"
    }
  }
}
\`\`\`

| Clave | Qué hace |
| --- | --- |
| \`url\` | Dirección base del servidor; el chat envía a \`<url>/chat/completions\`. Debe ser \`https\`, o \`http\` en \`localhost\` |
| \`model\` | Nombre del modelo enviado al servidor (por defecto \`default\`); el servidor puede ignorarlo |
| \`loginUrl\` | Página donde el lector inicia sesión, mostrada cuando el servidor responde 401 |
| \`tokenEndpoint\` | Dirección que responde \`{ "token": "<JWT>" }\` para la cookie de sesión. El token se lee en cada pregunta, se envía en \`Authorization: Bearer\` y nunca se guarda |
| \`tokenStorageKey\` | Clave de \`sessionStorage\` o \`localStorage\` donde tu inicio de sesión guarda el JWT. Cualquier script de la página puede leerlo: úsalo solo cuando no sea posible usar una cookie |

Solo con \`url\`, el JWT viaja en una cookie que tu servidor creó como \`HttpOnly; Secure; SameSite=Lax\`. Ningún script puede leerla, por eso es la forma recomendada. La cookie exige el sitio y el servidor en el mismo dominio, como \`docs.example.com\` y \`ai.example.com\`. Si otra dirección crea la cookie, como \`login.example.com\`, también necesita \`Domain=example.com\`. Un sitio en \`github.io\` necesita un dominio propio para eso, o \`tokenStorageKey\`.

El servidor de un repositorio visitado se ignora: solo vale la configuración del propio sitio publicado. Las páginas HTML internas de un repositorio visitado se ejecutan aisladas de este sitio, sin acceso a su almacenamiento ni a la sesión del lector. Las páginas HTML del repositorio a partir del cual se generó el sitio son del propio sitio y no quedan aisladas, aunque el sitio lea ese repositorio por su dirección: las lee en el commit en que se generó, no como está el repositorio en ese momento. Una configuración no válida se avisa en el chat, que nunca vuelve a pedir una clave.

**Qué recibe el servidor.** \`POST <url>/chat/completions\` con \`{ "model", "messages", "stream": true }\`, en el formato chat-completions. El primer mensaje, con el rol \`system\`, lleva el texto de la página abierta.

**Qué responde.** Un \`text/event-stream\` con los fragmentos de la respuesta:

\`\`\`text
data: {"choices":[{"delta":{"content":"Hello"}}]}

data: [DONE]
\`\`\`

\`401\` y \`403\` piden al lector que inicie sesión. \`408\`, \`425\`, \`429\`, \`500\`, \`502\`, \`503\` y \`504\` se intentan hasta 3 veces. Los demás códigos muestran un error.

**Ejemplo en Node.js**, con la biblioteca \`jose\`:

\`\`\`js
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { json } from "node:stream/consumers";
import { pipeline } from "node:stream/promises";
import { jwtVerify } from "jose";

const SITE = "https://docs.example.com";
const MAX_BODY_BYTES = 10_000_000;
const secret = new TextEncoder().encode(process.env.JWT_SECRET);
const tokenRules = { algorithms: ["HS256"], issuer: "https://login.example.com", audience: "docs-ai", requiredClaims: ["sub", "exp"] };

function readToken({ authorization = "", cookie = "" }) {
  return /^Bearer (.+)$/.exec(authorization)?.[1] ?? /(?:^|; )session=([^;]+)/.exec(cookie)?.[1] ?? "";
}

createServer(async (request, response) => {
  const answerWith = (status) => response.writeHead(status).end();
  if (request.headers.origin !== SITE) return answerWith(403);
  response.setHeader("Access-Control-Allow-Origin", SITE);
  response.setHeader("Access-Control-Allow-Credentials", "true");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  response.setHeader("Vary", "Origin");
  if (request.method === "OPTIONS") return answerWith(204);
  if (request.method !== "POST" || request.url !== "/v1/chat/completions") return answerWith(404);
  if (request.headers["content-type"] !== "application/json") return answerWith(415);
  if (!(Number(request.headers["content-length"]) <= MAX_BODY_BYTES)) return answerWith(413);

  const session = await jwtVerify(readToken(request.headers), secret, tokenRules).catch(() => null);
  if (!session) return answerWith(401);

  const body = await json(request).catch(() => null);
  if (!Array.isArray(body?.messages)) return answerWith(400);

  const reader = new AbortController();
  response.on("close", () => reader.abort());
  const answer = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: \`Bearer \${process.env.OPENAI_API_KEY}\` },
    body: JSON.stringify({ model: "gpt-4o-mini", messages: body.messages, stream: true, max_tokens: 1024 }),
    signal: reader.signal,
  }).catch(() => null);
  if (!answer?.ok) return answerWith(answer?.status === 429 ? 429 : 502);

  response.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
  await pipeline(Readable.fromWeb(answer.body), response).catch(() => response.destroy());
}).listen(8080);
\`\`\`

**Antes de publicar el servidor:**

1. Guarda la clave del proveedor en una variable de entorno o en un gestor de secretos, nunca en el repositorio ni en \`config.json\`.
2. Comprueba la firma con un algoritmo fijo, y el emisor, la audiencia y la caducidad del JWT. Prefiere tokens que duren minutos.
3. Acepta solo la dirección de tu sitio en \`Origin\` y en CORS, nunca \`*\`, y solo \`application/json\`.
4. Elige el modelo y el tamaño de la respuesta en el servidor, y limita el tamaño de la solicitud y las preguntas de cada persona.
5. No devuelvas los errores del proveedor ni registres tokens o conversaciones.
6. Define un límite de gasto en el proveedor.

## Servidor MCP

\`gitpagedocs mcp start\` levanta un servidor Model Context Protocol (stdio) que expone **22 tools** (sistema de archivos, IA, generación/análisis de docs) y **7 resources** (\`project://structure|docs|config|repository|readme|ai/providers|ai/models\`) para editores y agentes de IA.
`,
    configuration: `# Configuración

La configuración de runtime está en \`gitpagedocs/config.json\`. Los textos de la UI viven al lado, un archivo por idioma.

## Una configuración en varios archivos (\`extends\`)

Cualquier archivo de configuración puede indicar otros archivos en \`extends\`, para que un archivo grande se convierta en varios pequeños: \`gitpagedocs/config.json\`, el \`config.json\` de una versión, un archivo de idioma en \`langs/\`, \`gitpagelayouts/config.json\` y el archivo de configuración de un contenedor, el que indica el \`path\` de un elemento de \`routesHome\`, \`routesLinks\`, \`routesDownloads\`, \`routesCode\` o \`routesMmd\`.

\`\`\`json
{
  "extends": ["config/site.json", "config/links.xml", "config/names.txt", "config/versions.ts"],
  "site": { "docsVersion": "1.0.0" }
}
\`\`\`

\`\`\`txt
# config/names.txt
site.name = Mi proyecto
site.headerName = Documentación de mi proyecto
\`\`\`

\`\`\`xml
<!-- config/links.xml -->
<config>
  <site>
    <projectLink>https://github.com/me/project</projectLink>
  </site>
</config>
\`\`\`

- \`extends\` recibe una ruta o una lista de rutas, relativas al archivo que las indica. Un archivo indicado puede indicar otros, hasta 4 niveles y 128 archivos.
- Formatos: \`.json\`, \`.xml\`, \`.js\`, \`.mjs\`, \`.ts\`, \`.txt\` y \`.ini\`. Un \`.ini\` es un \`.txt\` con secciones: las claves después de \`[site.footer]\` quedan dentro de \`site.footer\`, y \`[]\` vuelve al inicio. Los archivos de script se leen como datos (\`export default { ... }\`) y nunca se ejecutan. Un \`.txt\` tiene una \`ruta.de.la.clave = valor\` por línea; \`#\` y \`;\` empiezan un comentario. En XML el elemento raíz puede tener cualquier nombre, un elemento solo con texto es un valor, y una lista es una secuencia de \`<item>\`.
- Todo archivo de configuración acepta estos formatos, no solo las partes: el archivo principal (\`gitpagedocs/config.json\`, \`.js\`, \`.ts\`, \`.xml\`, \`.txt\` o \`.ini\`, buscado en ese orden), la configuración de una versión, el paquete de un idioma, el índice de layouts y sus plantillas. Para un archivo que la configuración nombra por su ruta, la extensión de esa ruta indica el formato. Las claves son las mismas, en camelCase, en todos los formatos.
- Un archivo de idioma también puede indicar otro idioma por su código, para partir de sus textos y escribir solo los que cambian: \`{ "extends": "en", "langmenu": { "backToTop": "Top" } }\`. Ese idioma se lee del archivo que \`site.languages\` le da, o de \`langs/<idioma>.json\`, en cualquier formato, aunque esté desactivado o no esté registrado. Un código y una ruta pueden estar en la misma lista, y un idioma puede extender uno que extiende otro.
- El archivo de configuración de un contenedor se une de la misma manera, y su guía lo muestra en varios archivos. Un archivo \`.xml\` de un contenedor, la configuración o uno que ella indica, se escribe con los elementos de ese contenedor e indica cada archivo en un elemento \`<extends>\`; un diagrama no tiene XML propio, así que un \`.xml\` que él indica sigue la regla de arriba. Una ruta escrita dentro de un archivo unido, como el \`file\` de una descarga, empieza en la carpeta de la configuración que la ruta indica.
- Los archivos se unen en el orden en que se indican: los objetos se unen clave por clave, las listas se ponen una después de la otra, y para cualquier otro valor gana el archivo que viene después. Las claves del archivo que tiene \`extends\` se aplican al final.
- El archivo debe estar dentro de la carpeta de la configuración que lo indica: sin \`..\`, sin ruta absoluta y sin dirección web.
- Cuando un archivo falta, no se puede leer o lleva de vuelta a sí mismo, el sitio muestra una página que dice cuál es el archivo, en lugar de renderizar la mitad de la documentación; el build de tu propio sitio se detiene con el mismo mensaje. Un archivo de idioma con ese problema se omite, los layouts con problema dan lugar a los oficiales, y un contenedor muestra el mensaje en el lugar de su contenido.
- Un archivo sin \`extends\` se lee exactamente como antes.

## Idiomas (\`site.languages\` + \`langs/\`)

- \`site.languages\` en \`gitpagedocs/config.json\` activa (\`true\`) o desactiva (\`false\`) cada idioma, en el orden del menú: \`{ "languages": { "en": true, "pt": true, "es": false } }\`. Un idioma en \`false\` desaparece del selector de idiomas y sus textos no se cargan, aunque existan sus docs.
- \`gitpagedocs/langs/<lang>.json\` guarda los textos de ese idioma: \`langmenu\` (cabecera, búsqueda, visor de código, reproductor de audio, chat de IA y acceso a los docs) y \`translations\` (\`notFound\`, \`navigation\`, \`footer\`).
- Para agregar un idioma, crea \`langs/<lang>.json\` y agrega \`"<lang>": true\` en \`site.languages\`.
- Un idioma puede partir de otro en lugar de repetir todos los textos: \`langs/pt-BR.json\` con \`{ "extends": "pt", "langmenu": { "backToTop": "Topo" } }\` tiene todos los textos de \`pt\` y reemplaza los que escribe. Las reglas están en la sección de arriba.
- Los \`config.json\` antiguos que aún traen \`site.langmenu\` / \`translations\` inline siguen funcionando; cuando existen ambos, los archivos de \`langs/\` prevalecen y cualquier clave ausente se completa desde la versión actual.

## Sección \`site\`

Claves principales:

- \`name\`: título del proyecto en UI
- \`defaultLanguage\`: idioma por defecto
- \`hideThemeSelector\`: oculta el selector y fija la familia del tema; el cambio claro/oscuro sigue disponible cuando es compatible
- \`headerControls\`: quita cualquier control del encabezado, cada uno por su nombre, conservando lo que hace
- \`defaultTheme\`: id del tema inicial
- \`defaultThemeMode\`: modo inicial (\`light\` o \`dark\`)
- \`projectLink\`: URL de repositorio para acciones de cabecera
- \`docsVersion\`: versión seleccionada por defecto
- \`activeNavigation\`: habilita la navegación rápida y el atajo Ctrl+K
- \`focusMode.enabled\`: habilita modo foco/lectura
- \`icons\`: iconos de la cabecera. \`icons.defaults\` guarda lo que todos comparten (\`reactIcon\`, \`colorDark\`, \`colorLight\`, \`size\`, \`imgDark\`, \`imgLight\`, \`imgWidth\`, \`imgHeight\`) y cada icono define su \`tag\` y lo que cambia (\`null\` quita un campo). Las claves planas de versiones anteriores (\`IconNavMenuOpenReactIconesTag\`, …) ya no se leen.
- \`layoutsConfigPath\`: fallback remoto de layouts
- \`rendering\`: URL canónica publicada

## Posición de la navegación de documentos

Configura el grupo de botones al pie del documento en \`gitpagedocs/config.json\`:

\`\`\`json
{ "site": { "documentNavigation": { "enabled": true, "position": "center", "display": "icon" } } }
\`\`\`

\`position\` admite \`left\`, \`center\` o \`right\`; el valor por defecto es \`center\` (centro). Los valores ausentes o no válidos usan ese valor. Anterior, Siguiente y Volver arriba permanecen juntos en este orden, con la misma alineación en escritorio y móvil. Esta opción posiciona el grupo; \`site.backToTop\` sigue determinando cuándo aparece la flecha. No cambia la posición de la flecha de la guía de introducción.

\`enabled: false\` quita Anterior y Siguiente, y Volver arriba conserva su lugar. \`display\` dibuja los dos como icono (\`icon\`, el predeterminado) o como texto (\`text\`); los iconos son \`site.icons.documentPrevious\` y \`site.icons.documentNext\`, y el texto es el del idioma. \`mode\` elige por qué documentos pasan; consulta Contenedores paginados.

Desde 0.0.29, el grupo queda dentro del contenedor Markdown, después de su contenido, con 8px de separación en el flujo normal para no cubrir texto, tablas ni código. Los botones con iconos siguen el estilo de copiar/descargar: 36 × 36 píxeles CSS en escritorio y 44 × 44 en pantallas táctiles y en pantallas de hasta 640px de ancho, con 6px entre botones; las etiquetas de texto pueden ampliar los botones. En páginas con varios bloques Markdown, el grupo queda en el último bloque Markdown visible. Sin Markdown visible, los controles permanecen después del contenido de la página, en lugar de desaparecer.

## Volver arriba en páginas largas

La flecha para volver arriba en las páginas de documentación y en \`/introduction-guide\` se controla mediante \`site.backToTop\` en \`gitpagedocs/config.json\`:

\`\`\`json
{ "site": { "backToTop": { "enabled": true, "minPageHeightViewports": 3 } } }
\`\`\`

Por defecto, la flecha está activada solo en una página desplazable cuya altura total sea al menos tres veces la altura del área visible del navegador. Usa \`enabled: false\` para ocultarla. \`minPageHeightViewports\` acepta un número finito mayor que \`1\`; los valores ausentes o no válidos usan \`3\`. Por ejemplo, \`4\` exige una página de al menos cuatro alturas del área visible. El umbral mide la altura total de la página, no la distancia ya recorrida. La misma configuración controla las páginas de documentación y la guía de introducción.

${CONTAINER_BACK_TO_TOP_DOCS.es}

## Controles de idioma, tema, foco, navegación rápida, PDF y documentos

En \`gitpagedocs/config.json\`, estas entradas de \`site.icons\` configuran idioma, tema, versión, foco, navegación Ctrl+K, acciones PDF y navegación al pie de los documentos. Los nueve controles utilizan React Icons por defecto:

\`\`\`json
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
\`\`\`

Cada control es independiente: \`reactIcon: true\` muestra el icono (por defecto); \`false\` muestra texto. Personaliza \`tag\`, \`size\`, \`colorDark\` y \`colorLight\` por control; \`currentColor\` sigue el tema activo. Los controles con iconos conservan sus nombres accesibles, y los selectores conservan sus menús. El atajo Ctrl+K sigue disponible. \`site.focusMode.enabled\` habilita el modo foco; \`site.icons.focusMode\` solo cambia la apariencia del botón. \`site.icons.pdfDownload\` y \`site.icons.pdfOpenInNewTab\` seleccionan texto o iconos independientemente; las opciones correspondientes de \`site.pdf\` y del \`pdf\` de la ruta controlan la disponibilidad de cada acción.

Las configuraciones compactas pueden mover valores comunes a \`site.icons.defaults\`; los campos omitidos heredan esos valores. Define \`reactIcon: false\` en una entrada concreta para sustituir el icono predeterminado por texto.

## Sección \`versionControl\`

\`site.icons.versionSelector\` utiliza \`LuGitBranch\` por defecto. Define \`reactIcon: false\` para mostrar el texto de la versión seleccionada; \`true\` muestra el icono. Personaliza los mismos campos \`tag\`, \`size\`, \`colorDark\` y \`colorLight\`. El selector aparece solo cuando hay más de una versión de documentación; conserva el nombre accesible localizado del selector y muestra la versión seleccionada en el tooltip.

\`versionControl.versions\` define:

- \`id\`: identificador de versión
- \`path\`: ruta de config de versión
- links opcionales (\`projectLink\`, \`branch\`, \`release\`, \`commit\`)
- metadatos opcionales del source viewer (\`sourceViewer\`, \`sourceViewerPath\`)

### Enlaces con nombre del repositorio

Cada entrada de versión puede definir \`branch\`, \`release\` y \`commit\` como listas de \`{ "name": "Nombre visible", "url": "https://..." }\`. Añade tantos enlaces como necesites en cada categoría. \`name\` es el texto visible, incluidos los caracteres Unicode y los acentos, y se conserva el orden configurado. \`projectLink\` sigue siendo una única URL del repositorio.

Combina la siguiente entrada histórica \`0.0.16\` con \`versionControl.versions\` en \`gitpagedocs/config.json\`; conserva las demás versiones y campos. Las URLs de releases y commits corresponden al historial publicado del proyecto. \`develop\` es solo un ejemplo: sustituye \`YOUR_OWNER\`/\`YOUR_REPOSITORY\` y crea o elige esa rama en tu repositorio antes de utilizar su URL.

\`\`\`json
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
\`\`\`

Una lista vacía oculta la categoría. Las cadenas antiguas con una única URL siguen funcionando, como \`"branch": "https://github.com/Vidigal-code/git-page-docs/tree/main"\`; utilizan la etiqueta traducida de la categoría. Las entradas con nombre conservan la etiqueta del autor cuando cambia el idioma de la interfaz. Se eliminan los espacios de los extremos; se ignoran los nombres/URLs vacíos y las entradas malformadas. Los enlaces exactamente duplicados de una categoría aparecen una sola vez, conservando la primera aparición.

Utiliza URLs HTTP(S), preferiblemente absolutas para repositorios externos. Los enlaces relativos seguros siguen siendo compatibles y se resuelven desde la URL actual de la página del visor, no desde la raíz del repositorio Git. Se omiten esquemas no admitidos como \`javascript:\` y \`data:\`. La validación del enlace no comprueba si la rama, release o commit existe; mantén los destinos actualizados.

El botón de enlaces de versión abre un diálogo adaptable para la versión activa de la documentación, agrupado en Branch, Release y Commit. Se omiten los grupos vacíos; cuando los tres están vacíos, el botón de enlaces no aparece. Las listas largas se desplazan dentro del diálogo, y los colores, bordes y superficies siguen el tema seleccionado. Usa Tab/Shift+Tab y Enter para recorrer los enlaces, o Escape/el botón de cierre para salir. Los enlaces son anclas nativas que abren otra pestaña con \`noopener noreferrer\`; no cambian la versión seleccionada de la documentación. Configura el icono o imagen del botón (reactIcon: false utiliza una imagen configurada; sin ella, se mantiene el icono) en \`site.icons.versionLinks\`, con los mismos campos de apariencia que los demás controles de la cabecera.

## Navegación y rutas

- \`routes\`: rutas markdown por idioma (legado)
- \`menusHeader\`: menú jerarquico
- \`translations\`: etiquetas UI para not-found y navegación

## Autorización (config de versión)

- \`auth\`: configuraciones globales de autorización para esa versión
- \`auth.accessKeys\`: mapa de claves usado por \`authorization.accessKeyId\`
- \`auth.rolesStorageKey\`: clave de localStorage para bootstrap de roles
- \`auth.providers\`: adaptadores de proveedor (\`authjs\`, \`clerk\`, \`firebase\`, \`jwt\`)

## Tipos de contenido (config de versión)

Los configs de versión soportan múltiples tipos:

- \`routesMd\`: Rutas markdown con \`title\`, \`description\` (centrados vía \`titlePosition\`, \`descriptionPosition\`)
- \`routesSourceViewer\`: Contenedores de código fuente con \`sourceViewer: true\` y \`sourceViewerPath\`
- \`routesHtml\`: Rutas de páginas HTML por idioma
- \`routesVideo\`: Config de vídeo con \`video.videoType\` (youtube, vimeo, mp4, etc.) y \`video.pathVideo\`
- \`routesAudio\`: Config de audio con \`audio.audioType\` (youtube, mp3, etc.) y \`audio.pathAudio\`
- \`routesPdf\`: PDF con \`pdf.pathPdf\` por idioma; consulta Documentos PDF.
- \`authorization\` (md/html/vídeo): guardia de acceso por clave, roles y autenticación externa
- \`menusHeaderMd\`, \`menusHeaderSourceViewer\`, \`menusHeaderHtml\`, \`menusHeaderVideo\`, \`menusHeaderAudio\`, \`menusHeaderPdf\`: menús por tipo
- \`hierarchyPage\`: orden de contenedores en la página \`{ md: 0, sourceViewer: 1, html: 2, video: 3, audio: 4, pdf: 5, mmd: 6 }\`
- \`hierarchyMenu\`: orden de secciones del menú \`{ md: 0, sourceViewer: 1, html: 2, video: 3, audio: 4, pdf: 5, mmd: 6 }\`

Cada ruta puede incluir \`title\`, \`description\` (por idioma), \`titleCss\`, \`titlePosition: "center"\`, \`descriptionPosition: "center"\`, \`titleIsVisible\`, \`descriptionIsVisible\`.

Los ajustes que comparten todas las rutas se escriben una sola vez en \`routeDefaults\`, al inicio del config de la versión; cada ruta guarda solo sus propios valores, y un valor escrito en la ruta gana sobre \`routeDefaults\`.

## Variables por ruta (blockLink, container, url, browseAll)

Opciones por ruta en \`routesMd\`, \`routesHtml\` y \`routesVideo\`:

- **\`blockLink\`** (defecto: true) – Para HTML: si true, los enlaces abren en nueva pestaña (\`target="_blank"\`); si false, en el mismo contexto.
- **\`container\`** – \`"full"\` = altura automática; numero (ej: \`500\`) = altura fija en px con overflow auto. Se aplica a los contenedores Markdown y HTML.
- **\`url\`** – Solo en \`routesHtml\`: \`Record<LanguageCode, string>\` con URLs externas. Al definirse, el iframe usa \`src={url}\` en vez de HTML local vía \`srcDoc\`. Las rutas con \`url\` no generan archivos HTML locales.
- **\`browseAll\`** (defecto: false) – Si true, el contenedor muestra botones Anterior/Siguiente para navegar entre todos los items de ese tipo.

Opciones de los contenedores enumera cada opción de una ruta con los contenedores que la aceptan, y los botones y las acciones que tiene un contenedor.

## Tipos de contenido: path vs url (HTML)

- **Markdown (\`routesMd\`)**: usa \`path\` apuntando a archivos \`.md\` locales.
- **HTML (\`routesHtml\`)**: usa \`path\` para archivos HTML locales (sin extensión .html en config) o \`url\` para URLs externas. Con \`url\`, el iframe carga la página externa; no se genera archivo local. La página se muestra entera y funciona como fuera de la documentación (scripts, formularios, diálogos y descargas), lo que sirve para una consola de API como Swagger en tu propio servidor. Solo se enmarcan direcciones \`http\` y \`https\`. El sitio de la página decide si puede incrustarse: uno que envía \`X-Frame-Options\` o una política \`frame-ancestors\` (GitHub lo hace) queda en blanco, por eso un enlace bajo el marco siempre abre la página en una pestaña nueva. El marco tiene la altura de la pantalla, salvo que la ruta defina \`container\`. Abierta sola (\`only=html\`), una página HTML, incrustada o de otra dirección, ocupa toda la pantalla, sea cual sea \`container\`, sin la tarjeta ni el enlace alrededor. El HTML de la documentación del propio sitio se ejecuta junto con el sitio; un sitio publicado que lee su propio repositorio por su dirección (\`/OWNER/REPOSITORY\`) lo trata igual, porque el build registra el repositorio y el commit a partir de los cuales se generó el sitio, y el sitio lee ese repositorio en ese commit. En la barra de dispositivos (device toolbar) de las versiones recientes de Chrome (la 159 lo hace, la 148 no), una página enmarcada que se ejecuta aparte de la documentación (una página de otro sitio, o el HTML de un repositorio que el sitio solo visita) se dibuja más pequeña que su marco cuando la proporción de píxeles elegida en la barra es mayor que la de la pantalla, porque la barra le da a esa página un área reducida en la misma proporción. Es un efecto de la barra, no de la página: con la proporción de píxeles de la pantalla (1 en una pantalla al 100%), el marco se llena.

\`\`\`json
{
  "routesHtml": [
    { "id": 94, "url": { "en": "https://api.example.com/swagger/", "pt": "https://api.example.com/swagger/" }, "fullscreenEnabled": true }
  ]
}
\`\`\`

- **Vídeo (\`routesVideo\`)**: usa \`video.pathVideo\` y \`video.videoType\` (youtube, vimeo, mp4, etc.).

## Variables de entorno

- \`GITPAGEDOCS_REPOSITORY_SEARCH\`: \`true\` hace de la página de inicio la búsqueda de repositorios y \`false\` la documentación; sin la variable, un build de GitHub Pages busca repositorios y cualquier otro abre la documentación
- \`GITHUB_ACTIONS\`: habilita comportamiento específico de GitHub Pages

## Comportamiento del sitio y valores predeterminados

| Clave | Valor / finalidad |
| --- | --- |
| \`activeNavigation\` | true; navegación rápida y atajo Ctrl+K |
| \`focusMode\` | Activación general (true) y controles independientes de copia, descarga, sección y documento; consulta Modo foco |
| \`pdf\` | Activación general, vista previa, descarga y nueva pestaña; todos true |
| \`containerPagination\` | Activo; abajo/a la derecha, cuatro iconos y contador; consulta Contenedores paginados |
| \`containerMode\` | \`allowedModes\` lista los estilos que el sitio permite: \`classic\`, las tarjetas del tema, y \`modern\`, una página plana cuyo aspecto completo se configura en \`modern\`; consulta Estilo Modern de los contenedores abajo. Un sitio que permite los dos empieza en \`defaultMode\` (\`classic\` de forma predeterminada) y, con \`enabled: true\`, el lector elige con el control de estilo o con \`?containerMode=modern\` y \`?containerMode=classic\`; usa \`enabled: false\` para fijar el modo. Un sitio que permite un solo estilo, \`["classic"]\` o \`["modern"]\`, se dibuja siempre en él: no se muestra ningún control de estilo y la dirección no cambia nada. Personaliza \`site.icons.containerModeSelector\` y las claves de idioma \`containerModeSelector\`, \`containerModeClassic\` y \`containerModeModern\`. |
| \`jsonContext\` | Toda la documentación de cada idioma en un archivo JSON, escrito junto con el sitio y mostrado cuando la dirección lo pide con \`?jsoncontext=<nombre del archivo>\` o cuando el botón del encabezado lo abre; consulta Contexto JSON abajo. \`enabled\`, \`fileName\`, \`siteAddress\`, \`versions\`, \`indent\`, \`maxFileCharacters\`, \`view\`, \`include\` y \`contentTypes\` definen lo que lleva |
| \`containerBackToTop\` | Desactivado; un botón al final de un contenedor que vuelve al inicio de una página larga; consulta Volver arriba al final de un contenedor |
| \`containerActions\` | A la derecha, las cuatro; lo que se hace con un contenedor: copiar, descargar, abrir solo y pantalla completa, con sus iconos; consulta Opciones de los contenedores |
| \`containerButtons\` | En el centro, debajo del contenido; dónde están los botones que un autor pone en un contenedor; consulta Opciones de los contenedores |
| \`documentNavigation\` | Se muestra en el centro, con iconos; Anterior y Siguiente: \`enabled\`, \`position\`, \`display\` y \`mode\`; consulta Posición de la navegación de documentos |
| \`markdownMarkers\` | Activo; colores del tema para destinos resaltados y enlaces del índice; consulta Marcadores de Markdown |
| \`nestedMenusEnabled\` | true; árbol recursivo, o destinos planos con false |
| \`routeGuide\` | true; breadcrumbs, con prioridad para valores de versión y ruta Markdown |
| \`accessibility\` | Activado por defecto; opciones de narración en Accesibilidad |
| \`hideThemeSelector\` | false; true fija la familia de defaultTheme y oculta su selector, manteniendo los modos claro/oscuro compatibles |
| \`headerControls\` | Todos los controles se dibujan; \`false\` quita uno del encabezado, en cualquier pantalla: \`projectLink\`, \`versionLinks\`, \`info\`, \`preview\`, \`jsonContext\`, \`audioPlayer\`, \`quickNavigation\`, \`versionSelector\`, \`languageSelector\`, \`containerModeSelector\`, \`themeSelector\` y \`themeModeToggle\`. Un control quitado conserva lo que hace: Ctrl+K sigue abriendo la navegación rápida, una dirección sigue nombrando la versión, el idioma, el tema, su modo y el estilo de los contenedores, y \`?jsoncontext=\` sigue mostrando el contexto JSON. Solo la música de fondo, que nada más reproduce, se detiene con su botón. El modo enfoque se desactiva con \`focusMode.enabled\` |
| \`footerEnabled\` | true; muestra el pie de página |
| \`footerLinkName / footerLinkUrl\` | Texto y destino del enlace del pie |
| \`footerDateMode / footerDateCustom\` | browser, year o custom; custom utiliza el texto configurado |
| \`headerName / iconPath\` | Marca de cabecera y ruta del icono del sitio |
| \`audioPlayerEnabled\` | true; controles de audio de fondo |
| \`audioAutoPlayOnLoad\` | false; autoplay depende de la política del navegador |
| \`audioLoopEnabled / audioSequentialPlayback\` | false; repetir pista / avanzar pistas nativas |
| \`audioAllowUserChoice\` | Permite elegir pista cuando la lista tiene varias entradas |
| \`audioTracks\` | Objetos con url, type y title por idioma |
| \`audioPopoverHideSource / audioPopoverShowMinutes\` | false / true; origen y duración de pistas nativas |
| \`audioPopoverSourceCustomLabel\` | Texto opcional del origen por idioma |
| \`mediaExclusivePlayback\` | true; un audio entre narración, radio, pistas y vídeo |
| \`aiChatEnabled / aiChatAutoLockSeconds\` | true / 10; muestra chat y bloquea por inactividad (0 desactiva el temporizador) |
| \`aiChatEraseOnLock\` | true; el tiempo sin uso borra las conversaciones, las claves y la contraseña; el candado solo bloquea |
| \`aiChatServer\` | Servidor del sitio que responde el chat: url, model, tokenEndpoint, tokenStorageKey y loginUrl |
| \`docsAccess\` | enabled y publicKey configuran el acceso a documentación; los archivos públicos siguen siendo públicos |
| \`routeGuideBrandPositionDefault / routeGuideBrandContainerTopDefault\` | center / false; posición del índice de títulos, separado de breadcrumbs |
| \`routeGuideBrandAlignmentDefault\` | Sin definir; \`left\`, \`center\` o \`right\` alinea las entradas de todo índice de títulos en cualquier ancho de pantalla. Sin él, quedan centradas cuando la posición es \`center\` y en pantallas de hasta 1024 píxeles CSS de ancho, y a la izquierda en los demás casos |
| \`tocScrollMaxHeightDesktop\` | min(65vh, 400px); límite configurado de desplazamiento del índice. Desde 0.0.25, las guías laterales en pantallas de más de 1024 píxeles CSS usan la altura disponible de la ventana; los demás diseños mantienen sus reglas anteriores |
| \`tocScrollMaxHeightMobile\` | min(45vh, 280px); límite de desplazamiento del índice móvil, sin cambios por la regla de la guía lateral de escritorio |

${MODERN_STYLE_DOCS.es}
${JSON_CONTEXT_DOCS.es}
## Añadir una versión o documento

Crea la carpeta de versión con su config y regístrala en \`versionControl.versions\` con \`id\` y \`path\`. Añade una entrada \`routesMd\` con ID único y rutas por idioma; añade destinos correspondientes en el menú. Usa \`routeDefaults\` para valores compartidos por las rutas; los campos explícitos de la ruta tienen prioridad. Consulta Navegación para submenús y valores de \`routeGuide\`.

Las opciones visuales son configuración pública. Nunca guardes credenciales de proveedor o claves privadas en el JSON del sitio. Los ejemplos de Rutas autorizadas muestran controles del cliente, no protección del servidor para archivos descargables.

La entrada \`quickNavigation\` controla la apariencia de icono/texto del botón Ctrl+K. El atajo de teclado y el panel de búsqueda siguen disponibles.
`,
    deployment: `# Publicación

Elige el visor oficial para un repositorio público, publica tu propio GitHub Pages o aloja un export estático compilado desde el runtime.

## Visor oficial

Haz commit de la carpeta \`gitpagedocs/\` generada en tu repositorio público. Abre \`https://vidigal-code.github.io/git-page-docs/OWNER/REPOSITORY/\` y elige versión e idioma. El visor obtiene configuración y contenido del repositorio. Esta URL no convierte un repositorio privado en público.

## Tu sitio en GitHub Pages

Requisitos: repositorio Git, origin GitHub, permiso de push y GitHub CLI autenticado (\`gh auth login\`) cuando la CLI configura Pages.

\`\`\`bash
npx gitpagedocs pages deploy --owner OWNER --repo REPOSITORY
\`\`\`

El flujo confirma el destino, escribe el sitio inicial cuando el proyecto no tiene documentación y \`.github/workflows/gitpagedocs-pages.yml\`, hace commit y push y solicita GitHub Actions como fuente de Pages. Para cambiar solo la fuente, utiliza \`npx gitpagedocs pages actions\`. Para publicar en una subruta, pasa \`--path docs\`.

La página de inicio del sitio publicado es la documentación del proyecto, cada versión tiene además una dirección propia (\`/v/VERSION/\`) y una dirección desconocida muestra la página 404 del sitio. Un workflow con ese nombre que decía otra cosa se sustituye, y la CLI dice cómo leer lo que decía.

Revisa GitHub Actions hasta que termine el despliegue; la URL impresa por la CLI puede aparecer antes de finalizar el build remoto. Los sitios de proyecto normalmente utilizan \`https://OWNER.github.io/REPOSITORY/\`; los sitios de usuario/organización utilizan la raíz del repositorio \`OWNER.github.io\`.

## Contrato del build

El workflow instala las dependencias del workspace con pnpm fijado, compila el visor y sube el artefacto estático mediante las actions oficiales de Pages. El job de despliegue necesita \`pages: write\`, \`id-token: write\` y el entorno \`github-pages\`.

- \`GITHUB_ACTIONS=true\` activa el export estático de Next.js.
- \`GITHUB_REPOSITORY=OWNER/REPOSITORY\` determina la base del repositorio. Con \`GITHUB_SHA\`, que GitHub Actions define con el commit del build, también indica al sitio de qué repositorio y de qué commit se generó: leído por su dirección (\`/OWNER/REPOSITORY\`), ese repositorio es la documentación del propio sitio, leída en ese commit, sea cual sea el contenido posterior del repositorio, y sus páginas HTML se ejecutan junto con el sitio, no aisladas como las de un repositorio visitado. Un build sin \`GITHUB_SHA\` lee ese repositorio como cualquier repositorio visitado. Un build que conoce su commit también guarda, en \`site-files.json\`, cada archivo que la documentación de ese repositorio pide, tal como ese commit lo tiene, cuando la carpeta en la que se ejecuta, o la que indica \`GITHUB_WORKSPACE\`, es un clon que tiene el commit: la página de ese repositorio se carga entonces con una sola solicitud al sitio, y solo pide a GitHub lo que el build no guardó, como otra versión.
- \`GITPAGEDOCS_REPOSITORY_SEARCH\` dice qué es la página de inicio: la búsqueda de repositorios (\`true\`) o la documentación, con una página para cada versión (\`false\`, la elección del workflow que escribe la CLI). Sin la variable, un build con \`GITHUB_ACTIONS=true\` busca repositorios.
- \`GITPAGEDOCS_BASE_PATH\` sobrescribe explícitamente la base; \`GITPAGEDOCS_PATH\` define la subruta de docs.
- \`GITPAGEDOCS_DIST_DIR\` separa las salidas de build/dev para dos servidores locales.

\`pnpm build\` sin el entorno de Pages produce un build de producción Next.js; por sí solo no verifica un export estático. Conserva \`.nojekyll\` al alojar el export en Pages.

## Export independiente

En un checkout del runtime con dependencias instaladas, \`node cli/index.mjs --home --output gitpagedocshome --no-interactive\` compila \`frontend/\` y empaqueta una distribución estática. \`--search true\` activa la búsqueda inicial de repositorios. La salida incluye archivos estáticos, README, Dockerfile y ejemplo de entorno; la carpeta de destino se recrea. Un servidor estático sirve los archivos; cambiar una opción de entorno utilizada en el build requiere compilar de nuevo.

## Releases npm para mantenedores

El monorepo publica \`@gitpagedocs/tools\`, \`@gitpagedocs/mcp\` y \`@gitpagedocs/cli\`; raíz y frontend son privados. El \`npm-publish.yml\` actual se ejecuta en pushes a \`main\` y omite una versión de CLI ya publicada. Utiliza el secret \`NPM_TOKEN\` del repositorio y deja los paquetes en espera en npm: se publican cuando un mantenedor los aprueba en npmjs.com, en la pestaña Staged Packages de la configuración de la cuenta. Crear solo una release de GitHub no es su disparador.

Sincroniza versiones y dependencias internas, regenera docs/baselines, ejecuta typecheck, lint, pruebas, smoke, build y Playwright y revisa antes del push. Confirma las tres versiones en npm y el resultado de Pages.
`,
    architecture: `# Arquitectura

El proyecto está organizado por fronteras de feature y responsabilidades de runtime.

## Paquetes

- **frontend/** — visor Next.js (Feature-Sliced: app / widgets / features / entities / shared); export estatico.
- **cli/** — el bin publicado \`gitpagedocs\`. \`cli/src/\` guarda los comandos (\`commands/\`), las conversaciones que comparten (\`flows/\`) y lo que usan (\`ai/\`, \`config/\`, \`site/\`, \`publish/\`, \`ui/\`); el generador del sitio inicial sigue en \`builders/\`, \`content/\` y \`data/\`.
- **tools/** — \`@gitpagedocs/tools\`: ai/ security/ crypto/ cache/ config/ logger/ errors/ filesystem/ documentation/ i18n/ ports/.
- **mcp/** — \`@gitpagedocs/mcp\`: herramientas + recursos MCP que delegan a tools/.

## Modulos principales (frontend)

- \`frontend/src/app/[[...repo]]/page.tsx\` — parser de rutas, generateStaticParams, selección de shell.
- \`frontend/src/entities/docs/api/load-docs-data.ts\` — config local/remota, versión, parse markdown, layouts + temas.
- \`frontend/src/widgets/docs-shell/docs-shell.tsx\` — UI, estado idioma/versión/tema, sync de URL, montaje del chat de IA.

## Seguridad: credenciales de IA solo de sesión

La consola \`/ai\` y el panel de chat exigen una contraseña local que deriva (PBKDF2) una clave AES-256-GCM; las claves quedan cifradas en la memoria de la página y solo se descifran en cada solicitud. Tras \`site.aiChatAutoLockSeconds\` segundos sin uso (por defecto 10; \`0\` lo desactiva), se borran las conversaciones, las claves y la contraseña. El candado del chat solo bloquea: claves y conversaciones quedan cifradas hasta que se escribe la contraseña. Con \`site.aiChatEraseOnLock: false\`, la bóveda cifrada queda en \`sessionStorage\` hasta que se cierra la pestaña y solo se pide la contraseña de nuevo. Con \`site.aiChatServer\`, la clave del proveedor se queda en tu servidor y nunca llega al navegador. En la CLI, la clave nunca se escribe en disco: viene de la variable de entorno del proveedor o de un prompt enmascarado, queda sellada en memoria en esa ejecución y se destruye cuando el comando termina; las claves guardadas por versiones anteriores se borran en la siguiente ejecución. Todo proveedor recibe la clave en un encabezado de la solicitud, nunca en la URL.

## Flujo de datos

1. Llega la ruta (\`/owner/repo/v/x.y.z\` o equivalente local)
2. Se resuelve config (local o remoto)
3. Config de versión sobreescribe rutas/menús base
4. Markdown se carga y convierte a HTML
5. Template de layout se resuelve y aplica en CSS vars
6. Shell renderiza contenido y controles

## Puntos de resiliencia

- fallback de carga para layouts/templates
- carga de markdown por idioma con fallback de error
- sincronización de idioma/versión/tema vía localStorage
`,
    githubIssuesProjects: `# GitHub Issues y Projects

Aprende a usar GitHub Issues y Projects para gestionar tu trabajo.

## Conceptos

- Issues para rastrear tareas y bugs
- Projects para visualizar y organizar el trabajo
- Flujos recomendados para equipos
`,
    gitIntroduction: `# Introduccion a Git

Conceptos basicos de Git para principiantes.

## Comandos esenciales

- \`git init\` - iniciar repositorio
- \`git add\` - preparar cambios
- \`git commit\` - registrar commit
- \`git push\` - enviar a remoto
`,
    authorizedRoutes: `# Rutas autorizadas

Protege rutas por clave de acceso, roles requeridos y proveedores externos.

## Ubicacion del config de versión

Configura en:

- \`gitpagedocs/docs/versions/<version>/config.json\`

## Sección global auth

Usa \`auth\` en la raiz del config de versión:

- \`accessKeys\`: mapa de ids de clave al secreto esperado
- \`rolesStorageKey\`: clave de localStorage para bootstrap de roles
- \`providers\`: lista de proveedores externos (\`authjs\`, \`clerk\`, \`firebase\`, \`jwt\`)

## Autorización por ruta

Dentro de cada ruta (\`routesMd\`, \`routesHtml\`, \`routesVideo\`):

- \`authorization.accessKeyId\`
- \`authorization.requiredRoles\`
- \`authorization.requireExternalAuth\`
- \`authorization.allowedProviders\`

## Fases

### Fase A - Clave de acceso

Define \`authorization.accessKeyId\` y la clave correspondiente en \`auth.accessKeys\`.

### Fase B - Roles

Define \`authorization.requiredRoles\` con uno o más roles.

Los roles pueden venir de:

- query param \`?authRoles=admin,maintainer\`
- localStorage (\`rolesStorageKey\`)
- claims de proveedores externos

### Fase C - Proveedores externos

Define \`authorization.requireExternalAuth=true\` y opcionalmente \`allowedProviders\`.

Adaptadores soportados:

- Auth.js (\`type: "authjs"\`)
- Clerk (\`type: "clerk"\`)
- Firebase Auth (\`type: "firebase"\`)
- JWT custom (\`type: "jwt"\`)
`,
    themes: `# Temas y layouts

La búsqueda de repositorios lleva el tema y el modo claro/oscuro seleccionados a la documentación de destino. Si el tema existe en el catálogo de destino, permanece seleccionado. En caso contrario, el visor usa el tema y el modo predeterminados configurados en esa documentación.

Los temas son templates JSON mapeados por \`gitpagelayouts/config.json\`.

## Archivos

- \`gitpagelayouts/config.json\`
- \`gitpagelayouts/templates/*.json\`

## Modelo de template

Cada template normalmente incluye:

- \`id\`, \`name\`, \`author\`, \`version\`
- \`mode\` y metadatos de par dark/light
- \`colors\`
- \`typography\`
- tokens de \`components\`
- \`animations\`

## Comportamiento en runtime

- tema activo viene de config/selección de usuario
- toggle light/dark resuelve tema pareado por referencia
- variables CSS se generan desde tokens del template

## Buenas prácticas

- mantener contraste accesible
- mantener escala consistente de espacios y bordes
- ofrecer variantes dark y light cuando sea posible

## Elegir y personalizar

Elige un tema mediante el selector o configura \`site.defaultTheme\` con su ID exacto. \`defaultThemeMode\` define el modo inicial claro/oscuro. Con más de un tema instalado, el selector tiene un campo que los busca por su nombre.

Con \`hideThemeSelector: true\`, \`defaultTheme\` fija la familia del tema y el selector permanece oculto. Otro tema de la URL, del almacenamiento o de otra pestaña no puede sustituir esa familia. El botón claro/oscuro sigue disponible cuando el catálogo contiene un par compatible. \`defaultThemeMode\` es el valor inicial; un modo válido de la URL, del almacenamiento o elegido mediante el botón puede seleccionar una variante compatible. La elección del modo persiste al navegar y recargar. Con \`false\` o la opción omitida, el lector también puede elegir otra familia de tema.

Usa un ID de tema instalado y un par claro/oscuro compatible. Un valor predeterminado ausente o inválido sigue usando el primer tema disponible; un tema sin par compatible conserva su modo disponible.

En tu repositorio, ejecuta la CLI con \`--layoutconfig\`, edita la plantilla generada y conserva el ID coherente con \`gitpagelayouts/config.json\`. El contenido de ruta y \`site.icons\` son independientes del catálogo de temas. Usa \`currentColor\` para iconos que heredan el color de texto o configura colores claros/oscuros con contraste suficiente.

Al contribuir en Git Page Docs, la fuente es la carpeta \`gitpagelayouts/source/\`, una configuración en varios archivos unidos por \`extends\`: \`base.json\` define valores compartidos, cada \`layouts/<familia>.json\` guarda los layouts de una familia de temas, y \`config.json\` indica esos archivos y guarda \`fallbackLayoutIds\`. Un layout no repite otro: lo indica por su id en \`extends\` y escribe solo lo que cambia, y los textos de \`overrides\` indican los colores de la paleta (\`{primary}\`), de modo que el layout oscuro y el claro de una familia comparten una sola descripción del fondo. Ejecuta \`pnpm layouts:sync\` para generar \`gitpagelayouts/config.json\`, las plantillas y la documentación. La sincronización puede sobrescribir las ediciones directas de plantillas generadas.

${THEME_LOOK_DOCS.es}
${THEME_BACKGROUND_DOCS.es}
`,
    mcp: `# Servidor MCP

El servidor Model Context Protocol expone 22 tools y 7 resources mediante **stdio**. Se inicia como proceso hijo del cliente MCP. No abre un puerto HTTP ni ejecuta un daemon en segundo plano.

## Instalar y conectar

Utiliza Node.js 22.12+ para iniciar el servidor desde la CLI (el servidor por sí solo funciona con Node.js 20+). Instala la CLI en el proyecto con \`npm install --save-dev @gitpagedocs/cli\`; incluye el servidor y el runtime TypeScript. Una instalación global también permite \`gitpagedocs mcp start\`. Para una ejecución puntual, utiliza \`npx --yes @gitpagedocs/cli mcp start\`.

En VS Code, crea \`.vscode/mcp.json\` con la siguiente configuración. El directorio de trabajo del proceso es la raíz del proyecto; el comando MCP no tiene flags \`--root\` o \`--cwd\`.

\`\`\`json
{
  "servers": {
    "gitpagedocs": {
      "type": "stdio",
      "command": "node",
      "args": [
        "\${workspaceFolder}/node_modules/@gitpagedocs/cli/index.mjs",
        "mcp",
        "start"
      ],
      "cwd": "\${workspaceFolder}"
    }
  }
}
\`\`\`

Abre los controles del servidor MCP del cliente, inicia GitPageDocs y lista sus tools/resources. Prueba \`list_files\` con \`{"path":".","recursive":false}\` y lee \`project://readme\`. Estas operaciones no necesitan una clave de proveedor. Un terminal iniciado con \`mcp start\` espera JSON-RPC; el texto común en stdin no es un comando de chat. En un checkout del código, la entrada directa es \`node --import tsx mcp/src/bin.ts\`, no \`index.ts\`.

## Configurar un proveedor

Las llamadas al proveedor leen credenciales del entorno del proceso MCP. El servidor nunca guarda la clave, y una clave devuelta por el proveedor se reemplaza por \`[redacted]\` en el error enviado al cliente. MCP no carga \`.env\` automáticamente. Utiliza la función de entrada protegida/secretos del cliente para inyectar variables; nunca guardes claves reales en configuración versionada. Reinicia el proceso MCP después de cambiar su entorno.

Selecciona el proveedor con \`configure_ai_provider\` o con \`.gitpagedocs-mcp.json\` en la raíz del proyecto:

\`\`\`json
{
  "provider": "ollama",
  "model": "llama3"
}
\`\`\`

| Provider | Environment |
| --- | --- |
| \`openai\` | \`OPENAI_API_KEY\` |
| \`anthropic\` | \`ANTHROPIC_API_KEY / CLAUDE_API_KEY\` |
| \`gemini\` | \`GEMINI_API_KEY / GOOGLE_API_KEY\` |
| \`openrouter\` | \`OPENROUTER_API_KEY\` |
| \`ollama\` | \`OLLAMA_BASE_URL\` |
| \`azure-openai\` | \`AZURE_OPENAI_API_KEY + AZURE_OPENAI_BASE_URL\` |
| \`mistral\` | \`MISTRAL_API_KEY\` |
| \`deepseek\` | \`DEEPSEEK_API_KEY\` |
| \`cohere\` | \`COHERE_API_KEY\` |
| \`groq\` | \`GROQ_API_KEY\` |
| \`xai\` | \`XAI_API_KEY\` |
| \`together\` | \`TOGETHER_API_KEY\` |
| \`fireworks\` | \`FIREWORKS_API_KEY\` |
| \`perplexity\` | \`PERPLEXITY_API_KEY\` |

Cuando la selección guardada está ausente, no se puede leer o contiene JSON inválido, el proveedor predeterminado es OpenAI. Un ID de proveedor desconocido en JSON legible produce un error explícito sin seleccionar otro proveedor. Ollama no requiere clave de API; el servicio local y el modelo elegido deben estar disponibles. \`OLLAMA_BASE_URL\` es opcional. La URL base de Azure es la URL completa de la operación de chat, incluido deployment y versión de API cuando sean necesarios. La lista de modelos es un catálogo distribuido, no una comprobación en tiempo real.

## Referencia de tools

\`?\` indica un argumento opcional. Rutas y contenido son strings; \`recursive\` es booleano. Los identificadores de proveedor proceden del catálogo. Ejecuta las tools mediante la interfaz de herramientas del cliente MCP.

| Tool | Argumentos | Comportamiento |
| --- | --- | --- |
| \`list_files\` | \`path?, recursive?\` | Lista archivos (por defecto: directorio actual, sin recursión) |
| \`read_file\` | \`path\` | Lee texto UTF-8 |
| \`write_file\` | \`path, content\` | Escribe todo el archivo; crea carpetas necesarias |
| \`search_project\` | \`query, extension?\` | Busca por fragmento sin distinguir mayúsculas |
| \`list_ai_providers\` | \`—\` | Consulta el catálogo de proveedores |
| \`list_ai_models\` | \`provider?\` | Consulta el catálogo local de modelos |
| \`configure_ai_provider\` | \`provider, model?\` | Guarda .gitpagedocs-mcp.json |
| \`ask_ai\` | \`prompt, provider?, model?, system?\` | Devuelve una respuesta, sin historial de conversación |
| \`retrieve_context\` | \`query, maxChars?\` | Devuelve los fragmentos del proyecto más relevantes para la consulta, con rutas y líneas; no llama a un proveedor |
| \`ask_project\` | \`question, provider?, model?\` | Responde a una pregunta a partir de los fragmentos recuperados del proyecto y enumera las fuentes |
| \`generate_documentation\` | \`path, provider?\` | Documenta un archivo fuente |
| \`generate_api_docs\` | \`path, provider?\` | Describe la API de un archivo |
| \`generate_database_docs\` | \`path, provider?\` | Describe modelos de datos de un archivo |
| \`analyze_source_code\` | \`path, provider?\` | Analiza un archivo fuente |
| \`generate_readme\` | \`provider?\` | Utiliza el árbol y package.json |
| \`generate_architecture_docs\` | \`provider?\` | Utiliza el árbol del repositorio |
| \`analyze_repository\` | \`provider?\` | Analiza el árbol del repositorio |
| \`analyze_project\` | \`provider?\` | Analiza el árbol y package.json |
| \`generate_changelog\` | \`provider?\` | Utiliza hasta 80 commits; utiliza el árbol si no están disponibles |
| \`generate_release_notes\` | \`provider?\` | Utiliza el mismo contexto del changelog |
| \`validate_docs\` | \`provider?\` | Solicita al proveedor una revisión del Markdown recopilado |
| \`update_documentation\` | \`path, instructions?, provider?\` | Genera y escribe una región administrada |

\`generate_*\`, \`analyze_*\`, \`ask_ai\` y \`validate_docs\` devuelven texto; no lo guardan automáticamente. \`validate_docs\` es una revisión del proveedor, no un verificador determinista de enlaces. Solo \`write_file\`, \`configure_ai_provider\` y \`update_documentation\` escriben archivos. \`update_documentation\` conserva texto fuera de \`<!-- gitpagedocs:start -->\` / \`<!-- gitpagedocs:end -->\`; agrega una región si no existe el par válido. El servidor no muestra confirmación propia; configura los permisos en el cliente MCP.

## Referencia de resources

| URI | Contenido |
| --- | --- |
| \`project://structure\` | Árbol del repositorio |
| \`project://docs\` | Documentos Markdown recopilados |
| \`project://config\` | Configuración resuelta y sourcePath |
| \`project://repository\` | Contenido de package.json |
| \`project://readme\` | README.md |
| \`project://ai/providers\` | Catálogo de proveedores |
| \`project://ai/models\` | Catálogo de modelos por proveedor |

## Ejemplo de uso

1. Lee \`project://structure\` y \`project://readme\`.
2. Ejecuta \`list_ai_providers\` y \`list_ai_models\` para elegir proveedor/modelo.
3. Ejecuta \`generate_api_docs\` con \`{"path":"src/index.ts"}\` y revisa el texto devuelto.
4. Guarda el texto aprobado con \`write_file\`, o utiliza \`update_documentation\` con \`{"path":"docs/api.md","instructions":"Documenta la API pública en español."}\` para una región administrada.

La generación envía el contenido seleccionado del proyecto al proveedor configurado.

## Límites y diagnóstico

- Lectura de archivos: hasta 512.000 bytes. Listado: hasta 2.000 entradas; árboles recopilados del proyecto: 400 entradas.
- Búsqueda: hasta 5.000 entradas, 200 resultados y 240 caracteres por línea encontrada.
- Recopilación de documentación: primeros 40 archivos Markdown entre hasta 2.000 entradas; se omiten archivos superiores a 40.000 bytes. El contexto recopilado de archivos y Markdown se limita a 24.000 caracteres. No es un límite global del prompt: árbol/paquete, documento existente y pregunta proporcionada pueden añadir contenido según la tool seleccionada.
- El listado omite carpetas de dependencias/build como \`node_modules\`, \`.git\`, \`.next\`, \`out\`, \`dist\`, \`prebuilt\`, \`.turbo\` y \`coverage\`. No interpreta \`.gitignore\`; los demás archivos ignorados siguen visibles. Ejecuta solo en proyectos de confianza y selecciona el contenido que se expondrá.
- Rutas protegidas: \`read_file\`, \`search_project\` y toda herramienta que lee contenido de archivos rechazan \`.git/\`, \`.env\` y \`.env.*\` (excepto \`.env.example\`, \`.env.sample\` y \`.env.template\`), \`.npmrc\`, \`.netrc\`, \`.pypirc\`, claves privadas SSH (\`id_rsa\`, \`id_dsa\`, \`id_ecdsa\`, \`id_ed25519\`), archivos de datos con nombre de credencial (como \`credentials.json\`, \`secrets.yml\` y \`service-account.json\`) y archivos terminados en \`.pem\`, \`.key\`, \`.p12\`, \`.pfx\`, \`.jks\` o \`.keystore\`; su contenido nunca se devuelve ni se envía a un proveedor. \`write_file\` y \`update_documentation\` rechazan las mismas rutas y \`.github/workflows/\`. Los nombres aún pueden aparecer en un listado.
- Las entradas se validan antes de cualquier trabajo: los ID de proveedor deben existir en el catálogo; los nombres de modelo admiten hasta 200 caracteres entre letras, dígitos y \`. : / @ _ -\`; las rutas admiten hasta 1.024 caracteres, las búsquedas 500, los prompts 200.000 y el contenido escrito 2.000.000.
- Una llamada al proveedor termina con error tras 300 segundos sin respuesta. Define \`GITPAGEDOCS_AI_TIMEOUT_MS\` (milisegundos, hasta 3.600.000) en el entorno del servidor para modelos locales lentos.
- Recuperación: \`retrieve_context\` y \`ask_project\` leen hasta 1.000 archivos de texto de 128.000 bytes como máximo, los dividen en fragmentos de unos 1.600 caracteres y los ordenan en memoria por relevancia de términos (BM25) respecto a la pregunta. No se indexa nada en disco ni se llama a un servicio de embeddings. Las rutas protegidas nunca se leen. El contexto predeterminado es de 24.000 caracteres; \`maxChars\` admite de 200 a 200.000.
- A partir de la versión 0.0.15 de los paquetes, las herramientas de archivos comprueban tanto las rutas léxicas como las rutas canónicas del sistema de archivos. Las lecturas y las listas de directorios rechazan enlaces simbólicos/junctions que apuntan fuera de la raíz del proyecto. Las escrituras también validan el ancestro existente más cercano antes de crear directorios y rechazan enlaces simbólicos en el destino, incluidos los enlaces a archivos internos. La búsqueda omite archivos enlazados cuyo contenido no se puede leer de forma segura.
- Estas comprobaciones protegen contra enlaces presentes cuando se procesa una solicitud; no constituyen un sandbox del sistema operativo contra la sustitución concurrente de rutas por otro proceso. Ejecuta el servidor en un proyecto de confianza con los permisos adecuados del sistema de archivos. La carga de configuración y la persistencia de la selección del proveedor usan rutas separadas; leer \`project://config\` puede importar configuración JavaScript/TypeScript.
- Los fallos de tools incluyen \`isError: true\`. Los resources ausentes devuelven \`Unavailable: ...\`. Revisa stderr en el cliente para errores de inicio; stdout está reservado para JSON-RPC.
- Si las tools funcionan pero la generación falla, comprueba selección del proveedor, credenciales del entorno, modelo y conectividad.
`,
    cli: `# Referencia de la CLI

Instala globalmente con \`npm install -g @gitpagedocs/cli\` o ejecuta sin instalar con \`npx @gitpagedocs/cli\`. Se necesita Node.js 22.12 o más reciente. En una terminal, los comandos preguntan, en inglés, lo que la línea de comandos no indica; \`--no-interactive\`, \`--yes\` o \`-y\` no pregunta nada.

## Comandos de la CLI

| Comando | Descripción |
|---------|-------------|
| \`gitpagedocs\` | Escribe el sitio en \`gitpagedocs/\`; en una terminal pregunta los layouts, el repositorio, el proveedor de IA y dónde publicar |
| \`gitpagedocs --layoutconfig\` | También genera layouts/templates locales en \`gitpagelayouts/\` |
| \`gitpagedocs --home\` | Distribución standalone (\`gitpagedocshome/\`) |
| \`gitpagedocs --push --owner X --repo Y\` | Escribe el sitio y el workflow, hace commit y push |
| \`gitpagedocs --interactive\` / \`-i\` | Pregunta en una terminal aunque \`config.interactive\` esté desactivado |
| \`gitpagedocs --no-interactive\` / \`--yes\` / \`-y\` | Nunca pregunta; usa las opciones, la configuración y los valores predeterminados |
| \`gitpagedocs help [comando]\` / \`--help\` / \`-h\` | Lista todos los comandos y opciones; no se genera nada. Un comando o una opción desconocidos se detienen con un mensaje en lugar de generar |
| \`gitpagedocs setup\` | Repite las preguntas de la primera ejecución: dónde se guarda la configuración y los valores predeterminados |
| \`gitpagedocs ai\` | Configura la documentación con IA del proyecto pregunta a pregunta, la escribe y ofrece publicarla |
| \`gitpagedocs document [repo\\|file\\|folder] [ruta]\` | Escribe la documentación con IA usando la configuración guardada (también \`document:repo\`, \`document:file\`, \`document:folder\`) |
| \`gitpagedocs chat [pregunta]\` | Chat de IA con streaming en la terminal (conversación en una terminal; respuesta única con pregunta o stdin) |
| \`gitpagedocs provider [id]\` / \`models [provider]\` | Lista proveedores de IA / modelos del catálogo |
| \`gitpagedocs deploy\` / \`pages [actions\\|deploy]\` | Publica con GitHub Pages / solo define que Pages se construye con GitHub Actions |
| \`gitpagedocs docs\` | Actualiza las regiones gestionadas de README/CONTRIBUTING/SECURITY |
| \`gitpagedocs password\` | Define la contraseña de acceso a la documentación (clave pública en \`site.docsAccess\`) |
| \`gitpagedocs config\` | Cambia cada ajuste paso a paso; imprime la configuración donde nadie puede responder |
| \`gitpagedocs config show\` / \`path [carpeta]\` / \`keys\` / \`get <clave>\` / \`set <clave> <valor>\` / \`clear\` | Lee, mueve, cambia o elimina el archivo de configuración |
| \`gitpagedocs config languages\` / \`config language [nombre] <on\\|off\\|path\\|add\\|remove> [archivo]\` | Lista o cambia los idiomas del sitio |
| \`gitpagedocs info [tema] [--json]\` | Qué hace la CLI y cómo está configurado este proyecto |
| \`gitpagedocs doctor\` / \`version\` / \`update\` | Diagnóstico / versión / verificación de actualización en el registro |
| \`gitpagedocs mcp start\` | Inicia el servidor MCP por stdio |

## Opciones de la CLI

| Opción | Descripción |
|--------|-------------|
| \`--owner <owner>\` | Owner de GitHub |
| \`--repo <repo>\` | Repositorio de GitHub |
| \`--path <carpeta>\` | Carpeta de la dirección en la que se publican los docs (p. ej. \`docs\`); sin ella, el sitio queda en la raíz del project site |
| \`--output <carpeta>\` | Carpeta de la documentación (predeterminado: \`gitpagedocs\`) |
| \`--search <true-or-false>\` | Con \`--home\`: la página de inicio es la búsqueda de repositorios (\`true\`) o la documentación (\`false\`) |
| \`--layoutconfig\` | Genera layouts locales en \`gitpagelayouts/\` |
| \`--layouts-dir <carpeta>\` | Carpeta de los layouts locales (predeterminado: \`gitpagelayouts\`) |
| \`--push\` | Crea el workflow, hace commit de la documentación y push |
| \`--provider <nombre>\` / \`--model <nombre>\` | Proveedor de IA y modelo de esta ejecución |
| \`--project-name <nombre>\` | Entrada de la configuración a usar (predeterminado: el nombre de la carpeta) |
| \`--home\` | Genera \`gitpagedocshome/\` (estático + .env + Dockerfile) |

## Salida generada

- \`gitpagedocs/config.json\` – config raíz
- \`gitpagedocs/icon.svg\` – icono predeterminado
- \`gitpagedocs/langs/<idioma>.json\` – textos de la interfaz de cada idioma
- \`gitpagedocs/docs/versions/<ver>/config.json\` – rutas por versión
- \`gitpagedocs/docs/versions/<ver>/{en,pt,es}/md/*.md\` – docs en markdown
- \`gitpagelayouts/\` – solo con \`--layoutconfig\` (carpeta configurable con \`--layouts-dir\`)

## Ejemplos y límites de los comandos

\`\`\`bash
npx @gitpagedocs/cli --no-interactive --owner octocat --repo handbook
npx @gitpagedocs/cli --layoutconfig --layouts-dir assets/layouts --no-interactive
npx @gitpagedocs/cli chat "Explica este proyecto" --provider ollama --model llama3
npx @gitpagedocs/cli document folder src/api --push
npx @gitpagedocs/cli pages deploy --owner octocat --repo handbook --path docs
npx @gitpagedocs/cli mcp start
\`\`\`

- \`--version\` y \`-v\` imprimen la versión, como \`version\`. Las opciones se aceptan antes o después de un comando.
- \`ai\` pregunta el proveedor, el modelo, los idiomas, qué leer (carpetas y archivos del proyecto, carpetas de GitHub, páginas web), la carpeta del sitio y lo que la IA debe saber; guarda las respuestas como la configuración del proyecto y escribe la documentación. \`document\` escribe con la configuración guardada; \`document repo\`, \`document file <ruta>\` y \`document folder <ruta>\` documentan un alcance en lugar de las rutas guardadas.
- La clave del proveedor se pide en un prompt enmascarado en cada ejecución, o se lee de la variable de entorno del proveedor donde nadie puede responder. Permanece en memoria solo en esa ejecución y nunca se guarda.
- \`ai\` termina ofreciendo la publicación; \`document\` publica solo con \`--push\`. Publicar escribe el workflow de Pages, hace el commit de la carpeta de la documentación y envía. El repositorio es el \`origin\` del clon, que tiene que estar en GitHub; \`--owner\` y \`--repo\` lo indican para un clon que todavía no tiene origin. Antes de escribir nada, la publicación se detiene cuando indican un repositorio distinto del origin, en una carpeta dentro de otro repositorio git y en un clon que no está en ninguna rama.
- Cuando la carpeta ya tiene documentación del proyecto, la ejecución dice qué sustituye o elimina y pregunta antes; donde nadie puede responder se detiene, salvo que \`config.overwrite\` sea \`true\`. \`config.backup\` guarda una copia de lo que se sustituye.
- Cuando el proveedor deja de responder antes de que la documentación esté completa, la ejecución dice qué falta y pregunta si debe escribirla de todos modos; donde nadie puede responder, no se escribe nada. Antes de eso, una petición que falla por un motivo pasajero se envía de nuevo hasta \`config.ai.maxRetries\` veces.
- Escribir un sitio de nuevo deja lo que es tuyo: todos los ajustes de \`gitpagedocs/config.json\` (incluida la contraseña), los textos de \`langs/\`, el \`icon.svg\` y la carpeta de layouts. Sin una IA, la documentación que el sitio puede mostrar también se queda. Borra uno de esos archivos para que se escriba desde cero. Un \`config.json\` que no se puede leer detiene el comando, que dice cuál es el archivo.
- Los archivos instalados, compilados o generados, la documentación y los layouts del proyecto, los archivos de más de 200 KB y los que guardan credenciales (\`.env\`, \`.npmrc\`, \`*.pem\`, \`credentials.json\`, \`secrets.yml\`) nunca se envían a un modelo.
- Las fuentes mayores que el tamaño del contexto se reducen a los fragmentos más relevantes para la documentación. \`config.ai.contextChars\` (predeterminado 120.000) cambia el tamaño.
- \`chat --project\` responde a partir de los archivos de texto del directorio actual, los mismos que lee \`document\`: los fragmentos más relevantes para cada pregunta se envían con ella y se muestran sus fuentes.
- \`chat\` acepta \`--provider <nombre>\`, \`--model <nombre>\` y \`--system <prompt>\`. Con pregunta o stdin responde una vez; una terminal sin pregunta inicia una conversación.
- \`--home\` compila \`frontend/\` desde un checkout del runtime y escribe el export estático con archivos auxiliares en una carpeta dentro del proyecto (\`gitpagedocshome/\`, o \`--output\`). Una carpeta con archivos que no son de un home anterior solo se sustituye tras confirmación, o con \`config.overwrite\`. Instalar solo la CLI no proporciona \`frontend/\`.
- \`pages actions\` solo configura la fuente de Pages; \`deploy\`, \`pages deploy\` y \`--push\` hacen commit y push. Una URL impresa no significa que el build remoto haya terminado: revisa GitHub Actions.
- \`update\` consulta npm e imprime un comando de instalación; no actualiza la CLI silenciosamente. Con \`config.autoUpdate\`, una terminal recibe un aviso una vez al día cuando existe una versión más nueva.

## Configuración y credenciales

Las opciones visuales están en \`gitpagedocs/config.json\`. Los ajustes de la CLI viven en un único archivo, \`.gitpagedocsconfig\` (solo configuración, nunca una clave de API), guardado en \`<home>/.gitpagedocs/\` en Windows, macOS y Linux hasta que \`gitpagedocs config path <carpeta>\` lo mueva. \`global\` guarda el punto de partida de todos los proyectos; una entrada de \`projects\` guarda lo que un proyecto cambia (\`provider\`, \`model\`, \`languages\`, \`paths\`, \`outputDir\`, \`contextPrompt\`, \`publishPath\`); \`config\` dice cómo se comporta la CLI (\`interactive\`, \`autoUpdate\`, \`versionControl\`, \`backup\`, \`overwrite\`, \`logging\`, \`documentation\`, \`ai\`). \`gitpagedocs config keys\` lista todas las claves y \`config clear\` elimina el archivo. MCP utiliza \`.gitpagedocs-mcp.json\` en la raíz del proyecto y el entorno del proceso; consulta la página MCP.

\`gitpagedocs docs\` actualiza solo las regiones delimitadas por marcadores en README.md, CONTRIBUTING.md y SECURITY.md, conservando el texto que las rodea. \`password\` configura el par de claves de acceso a la documentación; los controles de presentación en el cliente no vuelven confidenciales los archivos de un repositorio público.
`,
    navigation: `# Navegación y submenús

En pantallas pequeñas, los botones con iconos de tema e idioma ocupan todo el ancho de la fila del menú móvil y mantienen los iconos centrados. Los mismos controles siguen siendo compactos en la cabecera de escritorio.

Con el candado de navegación desbloqueado, Anterior y Siguiente centran el destino actual en la barra lateral de escritorio o el panel móvil. Abrir, desbloquear o redimensionar el menú también lo centra, dentro del rango disponible. El desplazamiento manual se conserva entre cambios de página; un menú bloqueado mantiene su posición. Este desplazamiento es independiente del documento.

Los iconos oficiales predeterminados se aplican desde el primer renderizado, incluso durante la carga, la apertura del repositorio o cuando la configuración no está disponible. La opción explícita \`reactIcon: false\` sigue seleccionando texto localizado al cargar la configuración. Consulta [Pantallas estrechas y plegables](responsive-layout.md) para anchos de 280 a 768 píxeles CSS y comprobaciones de plegado y orientación.

El índice del documento se configura por separado con \`routesMd[].routeGuideTags\`. Las páginas oficiales seleccionan \`["h1", "h2", "h3"]\`; omitir la lista conserva los seis niveles de títulos, y \`[]\` deja solo marcadores Markdown explícitos. Consulta [Configura la guía del documento](route-guide.md) para etiquetas seguras, filtros de ID y rótulos.

Las rutas definen el contenido; los menús definen cómo encontrarlo. Configúralos en \`gitpagedocs/docs/versions/<version>/config.json\`. Las opciones visuales globales están en \`gitpagedocs/config.json\`.

\`\`\`json
{
  "site": {
    "nestedMenusEnabled": true,
    "routeGuide": true
  }
}
\`\`\`

## Guía de introducción

La ruta \`/introduction-guide\` está disponible en los builds con búsqueda de repositorios. Su recorrido por capítulos sigue el desplazamiento nativo de la página. A partir de la versión 0.0.16 del visor, detenerse en una transición mantiene el texto legible, sin superposición entre capítulos adyacentes. Se conservan los efectos de parallax, la preferencia de movimiento reducido y el diseño en lista para ventanas de poca altura en orientación horizontal.

En la versión 0.0.18 del visor, cada gesto de rueda/trackpad, paso con el teclado o deslizamiento vertical avanza o retrocede un capítulo. Los cambios de capítulo y las selecciones en la lista lateral son inmediatos, sin dejar el texto detenido entre escenas. Volver arriba también salta inmediatamente y enfoca la presentación inicial. Las ventanas de poca altura en orientación horizontal conservan el diseño de lectura en lista.

Un único botón de reproducir/pausar en la cabecera controla los efectos de la guía y el fondo animado del tema seleccionado, incluido el fondo alternativo de los temas antiguos. Los efectos empiezan activos; pausarlos conserva el capítulo y el contenido actuales. La preferencia de movimiento reducido del sistema operativo siempre prevalece; el control deshabilitado explica cuándo el sistema ha reducido las animaciones. El título es visible desde el primer renderizado, sin desenfoque animado ni entrada escalonada por carácter; el parallax opcional utiliza desplazamientos pequeños y las apariciones de las secciones son breves. Los controles no modifican las paletas de los temas existentes.

Expandir vídeo, audio o HTML conserva el archivo seleccionado y la misma instancia del reproductor o iframe al abrir y cerrar. El visor solicita pantalla completa nativa cuando está disponible; Escape o los controles del navegador cierran la expansión y sincronizan la URL. Si la pantalla completa no está disponible o se rechaza, el mismo contenido se expande dentro de la página, sin un modal, con un botón de cierre y Escape dentro de la región expandida. Markdown y PDF mantienen su comportamiento de visualización existente. Mientras un contenedor ocupa la pantalla, la página bajo él no se desplaza: el contenedor es lo único que se desplaza, y sus botones quedan al final de su barra.

## Crear el árbol de menús

Cada entrada de \`menusHeaderMd\` tiene \`id\` y objetos \`pt\`, \`en\`, \`es\` con \`title\` y \`pathClick\` opcional. Añade \`submenus\` con nuevas entradas para anidar el árbol. El objeto de un idioma también acepta \`submenus\` localizados con título/ruta. Utiliza una forma de manera consistente para no listar el mismo hijo dos veces.

Los grupos sin \`pathClick\` organizan sus hijos. Para el destino de una ruta Markdown, utiliza su ruta localizada real de \`routesMd[].path\`. Las rutas source-viewer, vídeo, audio, PDF y las composiciones explícitas de \`pages\` registran \`page:<id>\`; una ruta Markdown simple utiliza la ruta del archivo. El ejemplo utiliza la versión \`0.0.8\`: sustituye ese segmento por la versión editada y crea los tres archivos chapter.

\`\`\`json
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
\`\`\`

## Comportamiento del anidamiento

Un padre puede ser documento y grupo a la vez. Conserva su \`pathClick\` localizado junto con \`submenus\`: el título abre su página Markdown y la flecha separada expande o contrae los hijos. El scaffold incluye resúmenes útiles para los ocho grupos padres. Los antecesores de los breadcrumbs enlazan a esos documentos; el destino actual sigue marcado como actual. Un grupo sin ruta puede organizar hijos, pero no tiene un destino para abrir.

El siguiente fragmento utiliza las rutas Markdown 31, 32 y 13 incluidas en el scaffold. Combínalo con \`menusHeaderMd\` y conserva las definiciones correspondientes en \`routesMd\` y sus archivos:

\`\`\`json
${PARENT_MENU_JSON}
\`\`\`

\`site.nestedMenusEnabled: true\` muestra menús recursivos expandibles. Puedes añadir \`submenus\` en cualquier nodo: no existe un límite fijo de profundidad en la aplicación. La configuración debe ser finita y adecuada para la memoria del navegador y la usabilidad. Con \`false\`, los destinos aparecen en una lista plana; las páginas anidadas no se eliminan.

El árbol sirve para navegación lateral, etiquetas de búsqueda, expansión de padres y rutas de navegación. Mantén IDs estables y sin ambigüedad; los destinos protegidos siguen las reglas de autorización de su página. La misma estructura se aplica a \`menusHeaderSourceViewer\`, \`menusHeaderHtml\`, \`menusHeaderVideo\`, \`menusHeaderAudio\` y \`menusHeaderPdf\`. \`hierarchyMenu\` ordena las secciones por tipo; \`hierarchyPage\` ordena los contenedores que comparten el ID de página.

## Ruta de navegación: routeGuide

La ruta de navegación tiene 1rem de espacio arriba y abajo (16 píxeles CSS con el tamaño raíz predeterminado), separando el camino del contenido que la rodea.

\`routeGuide\` controla los breadcrumbs. La prioridad es \`routesMd[].routeGuide\` de la página, después \`routeDefaults.routeGuide\` de la versión, después \`site.routeGuide\`, con \`true\` como valor final por defecto. El ejemplo desactiva la ruta de navegación para la versión y la activa en el capítulo 101. Los archivos existentes de la versión \`0.0.8\` aceptan los mismos campos.

\`routeGuideBrand\` y \`routeGuideBrandPosition\` son opciones separadas del índice de títulos del documento; no controlan los breadcrumbs.

${DOCUMENT_LINKS_DOCS.es}## URLs y anterior/siguiente

Las URLs versionadas utilizan \`/v/<version>/\`; \`?lang=pt\` elige el idioma y \`?id=101\` elige la página. \`?name=chapter\` selecciona el slug del documento. Mantén \`versionControl.versions[].path\` apuntando al config de la versión correspondiente. \`site.activeNavigation\` activa la navegación rápida y su atajo Ctrl+K. Los controles anterior/siguiente del pie siguen los destinos disponibles en el menú; la navegación entre documentos en modo foco tiene su propia opción. Consulta Modo foco para controles de sección y documento.

Los botones anterior/siguiente del pie usan \`site.icons.documentPrevious\` (\`LuChevronLeft\`) y \`site.icons.documentNext\` (\`LuChevronRight\`) por defecto. Define \`reactIcon: false\` en cualquier entrada para mostrar su texto traducido; cada entrada también acepta \`tag\`, \`size\`, \`colorDark\` y \`colorLight\`. La apariencia no cambia la navegación: el pie aparece cuando hay más de un destino disponible en el menú, y la dirección no disponible permanece desactivada en los extremos.

El grupo de navegación queda dentro del contenedor Markdown, debajo del documento con 8px de separación. Sigue \`site.documentNavigation.position\` (\`left\`, \`center\` o \`right\`) e incluye Volver arriba cuando \`site.backToTop\` lo permite. Con varios bloques Markdown, el último bloque visible contiene el grupo; las páginas sin Markdown visible conservan los controles después de su contenido. Los controles de sección y documento del modo foco siguen separados.

Prueba un menú nuevo desde la barra lateral, por URL directa y en cada idioma habilitado; confirma que el destino existe y está permitido para el lector actual.
`,
    focusMode: `# Modo foco

El modo foco abre el documento Markdown actual en un diálogo de lectura. Actívalo con \`site.focusMode.enabled\`; el control solo está disponible para una página Markdown real. \`site.icons.focusMode\` cambia la apariencia de icono/texto y no activa ni desactiva la función.

El icono predeterminado del modo foco es \`LuScanEye\`, un ojo dentro de un marco que identifica la lectura enfocada y se distingue del icono de expansión de pantalla completa. El botón conserva su nombre accesible traducido. Los iconos personalizados existentes y los controles de texto con \`reactIcon: false\` siguen disponibles; el cambio del valor predeterminado no sustituye una personalización explícita de \`site.icons.focusMode.tag\`.

## Configurar los controles

Combina este fragmento con \`gitpagedocs/config.json\`:

\`\`\`json
{
  "site": {
    "focusMode": { "enabled": true },
    "focusMode": {
      "copyEnabled": true,
      "downloadEnabled": true,
      "sectionNavigationEnabled": true,
      "documentNavigationEnabled": true
    }
  }
}
\`\`\`

Cada opción tiene valor predeterminado \`true\`; \`false\` oculta la acción o el grupo de navegación correspondiente. Con \`sectionNavigationEnabled: false\`, el modo foco muestra el documento completo sin paginación por secciones. Las configuraciones existentes sin el nuevo objeto \`focusMode\` mantienen los controles activados.

## Secciones y documentos

- La navegación por secciones tiene cuatro botones: primera sección, sección anterior, sección siguiente y última sección del documento actual.
- La navegación por documentos tiene cuatro botones: primer documento, documento anterior, documento siguiente y último documento en el orden del menú, incluidos los submenús.
- \`sectionNavigationEnabled\` controla los cuatro botones de sección; \`documentNavigationEnabled\` controla los cuatro botones de documento. Las direcciones no disponibles quedan desactivadas en los extremos.
- Se omiten documentos sin traducción en el idioma activo, destinos que no son Markdown y páginas sin permiso.
- Cambiar de documento mantiene abierto el diálogo y vuelve a la primera sección. Los contadores de sección/documento muestran la posición actual.
- \`site.activeNavigation\` controla la navegación rápida; no desactiva la navegación de documentos en modo foco.

## Copiar y descargar

En una página compuesta, foco lee los bloques Markdown autorizados en orden, incluidas las repeticiones. Copiar/descargar une esas fuentes y utiliza \`page-<id>.md\`; las acciones individuales de los bloques conservan sus nombres originales. Consulta Bloques de contenido ordenados para el contrato completo.

Copiar y descargar utilizan el **Markdown original completo en el idioma seleccionado**, incluidas las secciones que no están visibles. No exportan el HTML renderizado ni solo la sección actual.

La descarga conserva el nombre base Markdown del \`path\` localizado de la ruta; si no está disponible, el nombre del archivo es \`document.md\`. El portapapeles sigue las reglas de permisos y contexto seguro del navegador. Si la copia falla, utiliza la descarga y consulta el error mostrado.

## Teclado y lectura

El diálogo tiene nombre accesible, gestión de foco del teclado y control de cierre. Usa Tab para recorrer controles y Escape para cerrar. Los controles de solo icono conservan nombres traducidos accesibles. Cerrar el diálogo vuelve a la documentación.

La narración se configura por separado en Accesibilidad. En modo foco, lee solo la sección mostrada. Cambiar de sección, documento o idioma, entrar o salir del modo foco detiene la voz anterior; la próxima lectura empieza desde el contenido visible. Se conservan las preferencias de voz, velocidad y volumen. Con \`sectionNavigationEnabled: false\`, el documento completo queda visible y disponible para narración. Copiar/descargar sigue incluyendo toda la fuente original.
`,
    accessibility: `# Accesibilidad y narración

Los controles de accesibilidad incluyen narración nativa del navegador para el documento Markdown actual. La narración utiliza Web Speech API (\`speechSynthesis\`); no necesita clave de API ni un servicio externo de voz de GitPageDocs.

El selector de voces se abre en un diálogo centrado con el fondo oscurecido. En escritorio, el diálogo más ancho deja espacio para los nombres largos de las voces; en pantallas pequeñas, se adapta al ancho disponible.

## Configuración

Combina estas opciones con \`gitpagedocs/config.json\`:

\`\`\`json
{
  "site": {
    "accessibility": {
      "enabled": true,
      "narration": {
        "enabled": true,
        "defaultRate": 1,
        "defaultVolume": 1
      }
    },
    "mediaExclusivePlayback": true
  }
}
\`\`\`

- \`site.accessibility.enabled\`: activa la interfaz de accesibilidad.
- \`site.accessibility.narration.enabled\`: activa la narración del documento.
- \`defaultRate\`: velocidad inicial de \`0.5\` a \`2\`, en pasos de \`0.25\`; el valor predeterminado es \`1\`.
- \`defaultVolume\`: volumen inicial de \`0\` (silencio) a \`1\` (máximo), en pasos de \`0.1\`; el valor predeterminado es \`1\`.
- Todos los controles de activación tienen valor predeterminado \`true\`; las opciones ausentes usan los valores distribuidos.

## Leer un documento en voz alta

1. Abre una página Markdown y los controles de accesibilidad/narración.
2. Elige voz e idioma entre los que ofrece el navegador; ajusta velocidad y volumen.
3. Inicia la lectura. Pausa temporalmente, reanuda la voz pausada o detén la sesión.
4. Para cambiar opciones de lectura de manera previsible, detén, ajusta los controles e inicia de nuevo.

La narración empieza solo después de tu acción; no hay reproducción automática. La selección automática de voz sigue el idioma del documento; elegir una voz explícitamente utiliza el idioma de esa voz. La narración no traduce el documento.

La voz utiliza texto legible extraído del Markdown renderizado. Se excluyen scripts, estilos, contenido SVG y elementos ocultos para tecnologías de asistencia. El contenido visible largo se lee completo en bloques sucesivos. Cambiar de documento o idioma, desactivar la narración o salir de la página cancela la voz anterior.

En modo foco, la narración usa solo la sección mostrada. Cambiar de sección o documento, entrar o salir del modo foco detiene la lectura anterior. Inicia de nuevo para leer el contenido que ahora está visible. Con \`site.focusMode.sectionNavigationEnabled: false\`, el documento completo permanece visible y se puede narrar. Estas transiciones conservan la voz, velocidad y volumen seleccionados.

La vista habitual y el modo foco comparten preferencias de voz, velocidad y volumen mientras la página permanece montada. Las preferencias no se guardan entre recargas. Los valores no numéricos de velocidad o volumen usan \`1\`; los valores numéricos fuera de los rangos admitidos se limitan al extremo más cercano.

## Un audio a la vez

Con \`site.mediaExclusivePlayback: true\` (por defecto), iniciar o reanudar la narración pausa radio, pistas de audio y vídeos de ruta. Iniciar esos medios detiene la narración. Los vídeos silenciados quedan fuera de la regla. Utiliza \`false\` cuando la reproducción simultánea sea intencional.

La configuración se comparte con la reproducción de medios existente; no hay una segunda flag de exclusividad para narración. La página sigue siendo legible con la narración desactivada.

## Disponibilidad del navegador y las voces

El soporte de voz y las voces dependen del navegador, sistema operativo y voces instaladas o proporcionadas remotamente. La lista puede llegar después de cargar la página. Distintos navegadores y dispositivos pueden ofrecer idiomas diferentes.

La falta de soporte y los errores de reproducción se muestran en la interfaz. Comprueba que haya una voz utilizable, que el audio del sistema esté activo y que exista una interacción del usuario con la página. Una lista vacía de voces no indica que el documento no se haya cargado.

No supongas que todas las voces funcionan sin conexión: pueden ser locales o remotas. Esta función habla texto; no graba el micrófono. La narración complementa la navegación por teclado y los lectores de pantalla, sin sustituirlos.

Consulta la [referencia de Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) para el comportamiento del navegador.
`,
    faq: `# FAQ

## ¿Por qué repositorios remotos no abren en local?

Verifica:

- \`GITPAGEDOCS_REPOSITORY_SEARCH=true\` en \`.env\`
- repositorio objetivo contiene \`gitpagedocs/config.json\`
- paths markdown del repositorio coinciden con su config de rutas

## ¿Por qué una ruta de versión muestra contenido incorrecto?

Verifica:

- \`versionControl.versions[*].path\` en \`gitpagedocs/config.json\`
- config de versión tiene \`routes\` y \`menusHeader\` válidos
- markdown existe para cada idioma

## ¿Por qué tema no se aplica correctamente?

Verifica:

- \`gitpagelayouts/config.json\` referencia templates válidos
- ids de template son únicos
- tema seleccionado existe en el mapa de temas cargados

## ¿Por qué GitHub Pages puede comportarse distinto a local?

Porque el build de GitHub Pages habilita la página inicial de búsqueda y comportamiento específico de exportación.

## ¿Por qué el icono sigue mostrando texto?

Define \`site.icons.<control>.reactIcon\` como booleano \`true\`, con el nombre exacto exportado por React Icons en \`tag\`. languageSelector, themeSelector, versionSelector, focusMode, quickNavigation, pdfDownload, pdfOpenInNewTab, documentPrevious y documentNext usan iconos por defecto; cambia cualquier entrada a \`false\` para mostrar texto. Los campos planos \`Icon*ReactIcones\` de versiones anteriores ya no se leen. Comprueba si la propia función está desactivada mediante \`hideThemeSelector\`, \`focusMode\` o las acciones PDF.

## ¿Por qué los hijos del menú o breadcrumbs son diferentes?

\`nestedMenusEnabled: false\` aplana los destinos intencionalmente. Revisa \`submenus\`, objetos de idioma y \`pathClick\`; confirma que las páginas existan y sean accesibles. Los breadcrumbs utilizan \`routeGuide\`, con prioridad ruta > versión > sitio. \`routeGuideBrand\` controla el índice de títulos.

## ¿Por qué la narración está muda o se interrumpe?

Comprueba soporte del navegador, voz disponible, idioma, volumen y salida de audio. Las voces pueden cargar después o requerir un servicio remoto. Con \`mediaExclusivePlayback: true\`, otra fuente de audio/vídeo detiene la narración por diseño. Cambiar de documento cancela la voz anterior. Consulta Accesibilidad.

## ¿Por qué MCP espera o falla una tool?

\`mcp start\` espera un cliente MCP por stdio; no es un chat de terminal. Comprueba cwd y utiliza la entrada de CLI publicada o \`mcp/src/bin.ts\`. Las tools de archivos/catálogo no necesitan proveedor; la generación requiere credenciales en el entorno del proceso MCP. \`.gitpagedocsconfig\` y \`.env\` no se cargan automáticamente; revisa \`isError\` y stderr del cliente.

## ¿Por qué regenerar cambió mis páginas?

Una generación sustituye las páginas y las rutas de las versiones que escribe; dice cuáles son y pregunta antes cuando no son las que vienen con la CLI. Los ajustes de \`config.json\`, los textos de \`langs/\`, el icono y los layouts quedan como están. Con \`config.backup\`, las páginas sustituidas están en \`<home>/.gitpagedocs/backups/<proyecto>/\`. Revisa Git y conserva el contenido específico en sus fuentes. En este repositorio, edita \`cli/content/docs-{en,pt,es}.mjs\` y los metadatos de rutas antes de regenerar; no uses las copias generadas como única fuente.
`,
  };
