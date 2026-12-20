# Funcionalidades

La renderización Markdown admite tablas, listas de tareas, texto tachado y enlaces automáticos de GitHub-flavored Markdown. El HTML renderizado se sanea antes de mostrarse; se eliminan scripts, esquemas de enlaces inseguros y atributos ejecutables. Las tablas y los bloques de código se desplazan dentro de contenedores estrechos, mientras que texto, enlaces, bordes y superficies siguen el tema seleccionado.

Markdown usa una superficie de lectura consistente con la tarjeta que lo rodea en la documentación, el modo foco, la pantalla completa y las vistas previas del código. El texto, los enlaces, el texto secundario y el código en línea derivan colores con un contraste mínimo de 4,5:1 en los 254 temas incluidos.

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
| Markdown | `routesMd` | Archivos .md con `path` por idioma |
| HTML | `routesHtml` | `path` local o `url` externa |
| Vídeo | `routesVideo` | `video.pathVideo`, `video.videoType` |
| Audio | `routesAudio` | `audio.pathAudio`, `audio.audioType` |
| PDF | `routesPdf` | `pdf.pathPdf` por idioma; vista previa nativa y descarga |

## Visor de código fuente

El config de versión puede renderizar un contenedor **Código fuente** vía `routesSourceViewer` y `menusHeaderSourceViewer`. El viewer lee el árbol del repositorio en GitHub en tiempo de ejecución y aplica el tema actual de la documentación.

Desde 0.0.27, el panel principal de Código fuente tiene una altura máxima del 70% de la altura dinámica de la ventana. Las listas extensas de directorios, las vistas previas del README y el contenido de los archivos se desplazan dentro de este panel; la barra lateral conserva su propia área de desplazamiento. El código mantiene el desplazamiento horizontal para líneas largas. Este comportamiento se aplica a rutas source-viewer configuradas y no añade una ruta automáticamente.

Desde 0.0.30, Código fuente reconoce archivos UTF-16LE y UTF-16BE con marca de orden de bytes (BOM) y mantiene UTF-8 como valor predeterminado para archivos sin ella. Esto conserva los acentos y los caracteres de otros alfabetos en la vista, sin modificar los archivos del repositorio.

El árbol de archivos permite desplazarse horizontal y verticalmente y muestra los nombres completos de archivos y carpetas. Al hacer clic en la fila de una carpeta se expanden o contraen sus elementos sin sustituir el archivo abierto ni cambiar la dirección actual. La lista central, las rutas de navegación y los resultados filtrados de carpetas siguen permitiendo navegar por los directorios.

- Árbol del repositorio desde `sourceViewerPath`; la branch por defecto es `main`
- Navegación por carpetas y filtro de archivos
- Listado de directorios estilo GitHub
- Renderizado de código con números de línea
- Alternancia vista previa/código para Markdown, incluido `README.md`
- Carpetas colapsables en la barra lateral

El navegador utiliza cabecera del repositorio, branch, ruta de navegación y tabla de directorios al estilo GitHub, con carpetas antes que archivos y los tamaños disponibles. Abre una carpeta o utiliza la fila de la carpeta superior para navegar; al seleccionar un archivo, su contenido ocupa el panel principal. El README inicial permanece debajo del listado raíz. La barra lateral tiene carpetas expandibles y se puede plegar en pantallas estrechas. El código conserva su propio desplazamiento horizontal y la página se adapta al móvil. El tema claro u oscuro activo se aplica al navegador y al resaltado de sintaxis. El listado reutiliza el árbol del repositorio sin solicitar metadatos por cada fila.

## Claves de config (site)

- `name`, `defaultLanguage`
- `docsVersion`, `rendering`, `defaultTheme`, `defaultThemeMode`
- `ProjectLink`, `layoutsConfigPathOfficial`, `layoutsConfigPath`
- Idiomas: `site.languages` (activa/desactiva cada uno); textos de la UI: `gitpagedocs/langs/<lang>.json`

## Reproducción de medios (un sonido a la vez)

`site.mediaExclusivePlayback` (por defecto `true`): reproducir un vídeo de ruta pausa la radio y las pistas de audio, y reproducir la radio o una pista de audio pausa el vídeo. Funciona con YouTube y Vimeo (mediante las APIs de sus reproductores), archivos nativos (`mp4`, `webm`, …) y cualquier otro embed.

Para mostrar un vídeo sin sonido mientras la radio o una pista de audio lo explica, usa `"muted": true` en el objeto `video` de la ruta: el vídeo reproduce solo la imagen y queda fuera de la regla. `"mediaExclusivePlayback": false` desactiva la regla en todo el sitio.

## Variables de entorno

- `GITPAGEDOCS_REPOSITORY_SEARCH` – qué es la página de inicio: la búsqueda de repositorios (`true`) o la documentación (`false`)
- `GITHUB_ACTIONS` – modo build GitHub Pages

## Asistente de IA

Los docs traen un asistente de IA en dos superficies: un **panel de chat** dentro de los docs (botón de chat de IA en la barra lateral, activado por `site.aiChatEnabled`) y una página **consola `/ai`** dedicada.

- **14 proveedores** en un único core compartido: OpenAI, Anthropic, Gemini, OpenRouter, Ollama, Azure OpenAI, Mistral, DeepSeek, Cohere, Groq, xAI, Together, Fireworks, Perplexity.
- **Elección de modelo** — desde el catálogo de cada proveedor (`gitpagedocs models <proveedor>`); un id de modelo guardado que el proveedor retiró se reemplaza por el predeterminado del proveedor automáticamente.
- **Cifrado en reposo** — tu clave de API se sella con AES-256-GCM detrás de una **contraseña local** y nunca queda en texto plano ni en logs.
- **Borrado por defecto** — con `site.aiChatEraseOnLock` (por defecto `true`), `site.aiChatAutoLockSeconds` segundos sin uso (por defecto 10, `0` lo desactiva) borran todas las conversaciones, las claves, la contraseña y el proveedor elegido. Una cuenta regresiva permite mantener la sesión, el tiempo no cuenta mientras la IA responde, y la clave queda solo en la memoria de la página. Con `false`, el chat solo se bloquea: la clave cifrada queda en la pestaña hasta que se cierra, y se pide la contraseña de nuevo.
- **Candado** — bloquea el chat sin borrar nada, sea cual sea la configuración: las claves y las conversaciones quedan cifradas hasta que se escribe la contraseña, sin plazo. **Restablecer contraseña**, debajo del botón de la contraseña, borra todo y empieza de nuevo.
- **Varias conversaciones** — cada una en una pestaña, con su borrador; la respuesta de una sigue llegando mientras se lee otra. El historial lista las conversaciones por día, en páginas y con búsqueda, y abre o borra cada una. Dura la sesión: queda en la memoria de la página o, con `site.aiChatEraseOnLock: false`, cifrado en la pestaña hasta que se cierra.
- **Una IA por conversación** — la configuración del chat elige el proveedor y el modelo de todas las conversaciones o solo de la actual. El engranaje de cada pestaña y de cada entrada del historial cambia la IA de esa conversación cuando quieras, o le devuelve la de todas; la IA que responde recibe la conversación entera, con lo que dijo otra IA.
- **Lo que un sitio no puede borrar** — la pestaña Red de las herramientas de desarrollador, el historial del navegador y lo que el proveedor ya recibió. Para que la clave nunca llegue al navegador, usa un servidor propio.
- **Proveedores resilientes** — los errores transitorios del proveedor se reintentan (3 intentos) y un fallo final es un mensaje simple que termina en "¡Inténtalo de nuevo!".
- **Generación de documentación con IA** — `gitpagedocs ai` lee las rutas elegidas (carpetas y archivos del proyecto, carpetas de GitHub, páginas web) y escribe un sitio multilingüe completo (pt/en/es); sus ajustes se guardan en `.gitpagedocsconfig`, que guarda solo la configuración: la clave de API se pide en un prompt enmascarado en cada ejecución, o se lee de la variable de entorno del proveedor donde nadie puede responder, vive en memoria solo en esa ejecución y nunca se guarda. `gitpagedocs chat` lleva el mismo asistente a la terminal.

### Tu propio servidor con JWT

Con `site.aiChatServer`, el chat habla con tu servidor en lugar del proveedor de IA. La clave del proveedor se queda en el servidor, nadie tiene que introducir una clave, y el lector se reconoce por el inicio de sesión de tu sitio.

```json
{
  "site": {
    "aiChatServer": {
      "url": "https://ai.example.com/v1",
      "loginUrl": "https://login.example.com"
    }
  }
}
```

| Clave | Qué hace |
| --- | --- |
| `url` | Dirección base del servidor; el chat envía a `<url>/chat/completions`. Debe ser `https`, o `http` en `localhost` |
| `model` | Nombre del modelo enviado al servidor (por defecto `default`); el servidor puede ignorarlo |
| `loginUrl` | Página donde el lector inicia sesión, mostrada cuando el servidor responde 401 |
| `tokenEndpoint` | Dirección que responde `{ "token": "<JWT>" }` para la cookie de sesión. El token se lee en cada pregunta, se envía en `Authorization: Bearer` y nunca se guarda |
| `tokenStorageKey` | Clave de `sessionStorage` o `localStorage` donde tu inicio de sesión guarda el JWT. Cualquier script de la página puede leerlo: úsalo solo cuando no sea posible usar una cookie |

Solo con `url`, el JWT viaja en una cookie que tu servidor creó como `HttpOnly; Secure; SameSite=Lax`. Ningún script puede leerla, por eso es la forma recomendada. La cookie exige el sitio y el servidor en el mismo dominio, como `docs.example.com` y `ai.example.com`. Si otra dirección crea la cookie, como `login.example.com`, también necesita `Domain=example.com`. Un sitio en `github.io` necesita un dominio propio para eso, o `tokenStorageKey`.

El servidor de un repositorio visitado se ignora: solo vale la configuración del propio sitio publicado. Las páginas HTML internas de un repositorio visitado se ejecutan aisladas de este sitio, sin acceso a su almacenamiento ni a la sesión del lector. Las páginas HTML del repositorio a partir del cual se generó el sitio son del propio sitio y no quedan aisladas, aunque el sitio lea ese repositorio por su dirección: las lee en el commit en que se generó, no como está el repositorio en ese momento. Una configuración no válida se avisa en el chat, que nunca vuelve a pedir una clave.

**Qué recibe el servidor.** `POST <url>/chat/completions` con `{ "model", "messages", "stream": true }`, en el formato chat-completions. El primer mensaje, con el rol `system`, lleva el texto de la página abierta.

**Qué responde.** Un `text/event-stream` con los fragmentos de la respuesta:

```text
data: {"choices":[{"delta":{"content":"Hello"}}]}

data: [DONE]
```

`401` y `403` piden al lector que inicie sesión. `408`, `425`, `429`, `500`, `502`, `503` y `504` se intentan hasta 3 veces. Los demás códigos muestran un error.

**Ejemplo en Node.js**, con la biblioteca `jose`:

```js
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
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: "gpt-4o-mini", messages: body.messages, stream: true, max_tokens: 1024 }),
    signal: reader.signal,
  }).catch(() => null);
  if (!answer?.ok) return answerWith(answer?.status === 429 ? 429 : 502);

  response.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
  await pipeline(Readable.fromWeb(answer.body), response).catch(() => response.destroy());
}).listen(8080);
```

**Antes de publicar el servidor:**

1. Guarda la clave del proveedor en una variable de entorno o en un gestor de secretos, nunca en el repositorio ni en `config.json`.
2. Comprueba la firma con un algoritmo fijo, y el emisor, la audiencia y la caducidad del JWT. Prefiere tokens que duren minutos.
3. Acepta solo la dirección de tu sitio en `Origin` y en CORS, nunca `*`, y solo `application/json`.
4. Elige el modelo y el tamaño de la respuesta en el servidor, y limita el tamaño de la solicitud y las preguntas de cada persona.
5. No devuelvas los errores del proveedor ni registres tokens o conversaciones.
6. Define un límite de gasto en el proveedor.

## Servidor MCP

`gitpagedocs mcp start` levanta un servidor Model Context Protocol (stdio) que expone **22 tools** (sistema de archivos, IA, generación/análisis de docs) y **7 resources** (`project://structure|docs|config|repository|readme|ai/providers|ai/models`) para editores y agentes de IA.

> Versión: 0.0.43
