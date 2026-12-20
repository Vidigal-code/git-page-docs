# Referencia de la CLI

Instala globalmente con `npm install -g @gitpagedocs/cli` o ejecuta sin instalar con `npx @gitpagedocs/cli`. Se necesita Node.js 22.12 o más reciente. En una terminal, los comandos preguntan, en inglés, lo que la línea de comandos no indica; `--no-interactive`, `--yes` o `-y` no pregunta nada.

## Comandos de la CLI

| Comando | Descripción |
|---------|-------------|
| `gitpagedocs` | Escribe el sitio en `gitpagedocs/`; en una terminal pregunta los layouts, el repositorio, el proveedor de IA y dónde publicar |
| `gitpagedocs --layoutconfig` | También genera layouts/templates locales en `gitpagelayouts/` |
| `gitpagedocs --home` | Distribución standalone (`gitpagedocshome/`) |
| `gitpagedocs --push --owner X --repo Y` | Escribe el sitio y el workflow, hace commit y push |
| `gitpagedocs --interactive` / `-i` | Pregunta en una terminal aunque `config.interactive` esté desactivado |
| `gitpagedocs --no-interactive` / `--yes` / `-y` | Nunca pregunta; usa las opciones, la configuración y los valores predeterminados |
| `gitpagedocs help [comando]` / `--help` / `-h` | Lista todos los comandos y opciones; no se genera nada. Un comando o una opción desconocidos se detienen con un mensaje en lugar de generar |
| `gitpagedocs setup` | Repite las preguntas de la primera ejecución: dónde se guarda la configuración y los valores predeterminados |
| `gitpagedocs ai` | Configura la documentación con IA del proyecto pregunta a pregunta, la escribe y ofrece publicarla |
| `gitpagedocs document [repo\|file\|folder] [ruta]` | Escribe la documentación con IA usando la configuración guardada (también `document:repo`, `document:file`, `document:folder`) |
| `gitpagedocs chat [pregunta]` | Chat de IA con streaming en la terminal (conversación en una terminal; respuesta única con pregunta o stdin) |
| `gitpagedocs provider [id]` / `models [provider]` | Lista proveedores de IA / modelos del catálogo |
| `gitpagedocs deploy` / `pages [actions\|deploy]` | Publica con GitHub Pages / solo define que Pages se construye con GitHub Actions |
| `gitpagedocs docs` | Actualiza las regiones gestionadas de README/CONTRIBUTING/SECURITY |
| `gitpagedocs password` | Define la contraseña de acceso a la documentación (clave pública en `site.docsAccess`) |
| `gitpagedocs config` | Cambia cada ajuste paso a paso; imprime la configuración donde nadie puede responder |
| `gitpagedocs config show` / `path [carpeta]` / `keys` / `get <clave>` / `set <clave> <valor>` / `clear` | Lee, mueve, cambia o elimina el archivo de configuración |
| `gitpagedocs config languages` / `config language [nombre] <on\|off\|path\|add\|remove> [archivo]` | Lista o cambia los idiomas del sitio |
| `gitpagedocs info [tema] [--json]` | Qué hace la CLI y cómo está configurado este proyecto |
| `gitpagedocs doctor` / `version` / `update` | Diagnóstico / versión / verificación de actualización en el registro |
| `gitpagedocs mcp start` | Inicia el servidor MCP por stdio |

## Opciones de la CLI

| Opción | Descripción |
|--------|-------------|
| `--owner <owner>` | Owner de GitHub |
| `--repo <repo>` | Repositorio de GitHub |
| `--path <carpeta>` | Carpeta de la dirección en la que se publican los docs (p. ej. `docs`); sin ella, el sitio queda en la raíz del project site |
| `--output <carpeta>` | Carpeta de la documentación (predeterminado: `gitpagedocs`) |
| `--search <true-or-false>` | Con `--home`: la página de inicio es la búsqueda de repositorios (`true`) o la documentación (`false`) |
| `--layoutconfig` | Genera layouts locales en `gitpagelayouts/` |
| `--layouts-dir <carpeta>` | Carpeta de los layouts locales (predeterminado: `gitpagelayouts`) |
| `--push` | Crea el workflow, hace commit de la documentación y push |
| `--provider <nombre>` / `--model <nombre>` | Proveedor de IA y modelo de esta ejecución |
| `--project-name <nombre>` | Entrada de la configuración a usar (predeterminado: el nombre de la carpeta) |
| `--home` | Genera `gitpagedocshome/` (estático + .env + Dockerfile) |

## Salida generada

- `gitpagedocs/config.json` – config raíz
- `gitpagedocs/icon.svg` – icono predeterminado
- `gitpagedocs/langs/<idioma>.json` – textos de la interfaz de cada idioma
- `gitpagedocs/docs/versions/<ver>/config.json` – rutas por versión
- `gitpagedocs/docs/versions/<ver>/{en,pt,es}/md/*.md` – docs en markdown
- `gitpagelayouts/` – solo con `--layoutconfig` (carpeta configurable con `--layouts-dir`)

## Ejemplos y límites de los comandos

```bash
npx @gitpagedocs/cli --no-interactive --owner octocat --repo handbook
npx @gitpagedocs/cli --layoutconfig --layouts-dir assets/layouts --no-interactive
npx @gitpagedocs/cli chat "Explica este proyecto" --provider ollama --model llama3
npx @gitpagedocs/cli document folder src/api --push
npx @gitpagedocs/cli pages deploy --owner octocat --repo handbook --path docs
npx @gitpagedocs/cli mcp start
```

- `--version` y `-v` imprimen la versión, como `version`. Las opciones se aceptan antes o después de un comando.
- `ai` pregunta el proveedor, el modelo, los idiomas, qué leer (carpetas y archivos del proyecto, carpetas de GitHub, páginas web), la carpeta del sitio y lo que la IA debe saber; guarda las respuestas como la configuración del proyecto y escribe la documentación. `document` escribe con la configuración guardada; `document repo`, `document file <ruta>` y `document folder <ruta>` documentan un alcance en lugar de las rutas guardadas.
- La clave del proveedor se pide en un prompt enmascarado en cada ejecución, o se lee de la variable de entorno del proveedor donde nadie puede responder. Permanece en memoria solo en esa ejecución y nunca se guarda.
- `ai` termina ofreciendo la publicación; `document` publica solo con `--push`. Publicar escribe el workflow de Pages, hace el commit de la carpeta de la documentación y envía. El repositorio es el `origin` del clon, que tiene que estar en GitHub; `--owner` y `--repo` lo indican para un clon que todavía no tiene origin. Antes de escribir nada, la publicación se detiene cuando indican un repositorio distinto del origin, en una carpeta dentro de otro repositorio git y en un clon que no está en ninguna rama.
- Cuando la carpeta ya tiene documentación del proyecto, la ejecución dice qué sustituye o elimina y pregunta antes; donde nadie puede responder se detiene, salvo que `config.overwrite` sea `true`. `config.backup` guarda una copia de lo que se sustituye.
- Cuando el proveedor deja de responder antes de que la documentación esté completa, la ejecución dice qué falta y pregunta si debe escribirla de todos modos; donde nadie puede responder, no se escribe nada. Antes de eso, una petición que falla por un motivo pasajero se envía de nuevo hasta `config.ai.maxRetries` veces.
- Escribir un sitio de nuevo deja lo que es tuyo: todos los ajustes de `gitpagedocs/config.json` (incluida la contraseña), los textos de `langs/`, el `icon.svg` y la carpeta de layouts. Sin una IA, la documentación que el sitio puede mostrar también se queda. Borra uno de esos archivos para que se escriba desde cero. Un `config.json` que no se puede leer detiene el comando, que dice cuál es el archivo.
- Los archivos instalados, compilados o generados, la documentación y los layouts del proyecto, los archivos de más de 200 KB y los que guardan credenciales (`.env`, `.npmrc`, `*.pem`, `credentials.json`, `secrets.yml`) nunca se envían a un modelo.
- Las fuentes mayores que el tamaño del contexto se reducen a los fragmentos más relevantes para la documentación. `config.ai.contextChars` (predeterminado 120.000) cambia el tamaño.
- `chat --project` responde a partir de los archivos de texto del directorio actual, los mismos que lee `document`: los fragmentos más relevantes para cada pregunta se envían con ella y se muestran sus fuentes.
- `chat` acepta `--provider <nombre>`, `--model <nombre>` y `--system <prompt>`. Con pregunta o stdin responde una vez; una terminal sin pregunta inicia una conversación.
- `--home` compila `frontend/` desde un checkout del runtime y escribe el export estático con archivos auxiliares en una carpeta dentro del proyecto (`gitpagedocshome/`, o `--output`). Una carpeta con archivos que no son de un home anterior solo se sustituye tras confirmación, o con `config.overwrite`. Instalar solo la CLI no proporciona `frontend/`.
- `pages actions` solo configura la fuente de Pages; `deploy`, `pages deploy` y `--push` hacen commit y push. Una URL impresa no significa que el build remoto haya terminado: revisa GitHub Actions.
- `update` consulta npm e imprime un comando de instalación; no actualiza la CLI silenciosamente. Con `config.autoUpdate`, una terminal recibe un aviso una vez al día cuando existe una versión más nueva.

## Configuración y credenciales

Las opciones visuales están en `gitpagedocs/config.json`. Los ajustes de la CLI viven en un único archivo, `.gitpagedocsconfig` (solo configuración, nunca una clave de API), guardado en `<home>/.gitpagedocs/` en Windows, macOS y Linux hasta que `gitpagedocs config path <carpeta>` lo mueva. `global` guarda el punto de partida de todos los proyectos; una entrada de `projects` guarda lo que un proyecto cambia (`provider`, `model`, `languages`, `paths`, `outputDir`, `contextPrompt`, `publishPath`); `config` dice cómo se comporta la CLI (`interactive`, `autoUpdate`, `versionControl`, `backup`, `overwrite`, `logging`, `documentation`, `ai`). `gitpagedocs config keys` lista todas las claves y `config clear` elimina el archivo. MCP utiliza `.gitpagedocs-mcp.json` en la raíz del proyecto y el entorno del proceso; consulta la página MCP.

`gitpagedocs docs` actualiza solo las regiones delimitadas por marcadores en README.md, CONTRIBUTING.md y SECURITY.md, conservando el texto que las rodea. `password` configura el par de claves de acceso a la documentación; los controles de presentación en el cliente no vuelven confidenciales los archivos de un repositorio público.

> Versión: 0.0.34
