# Arquitectura

El proyecto está organizado por fronteras de feature y responsabilidades de runtime.

## Paquetes

- **frontend/** — visor Next.js (Feature-Sliced: app / widgets / features / entities / shared); export estatico.
- **cli/** — el bin publicado `gitpagedocs`. `cli/src/` guarda los comandos (`commands/`), las conversaciones que comparten (`flows/`) y lo que usan (`ai/`, `config/`, `site/`, `publish/`, `ui/`); el generador del sitio inicial sigue en `builders/`, `content/` y `data/`.
- **tools/** — `@gitpagedocs/tools`: ai/ security/ crypto/ cache/ config/ logger/ errors/ filesystem/ documentation/ i18n/ ports/.
- **mcp/** — `@gitpagedocs/mcp`: herramientas + recursos MCP que delegan a tools/.

## Modulos principales (frontend)

- `frontend/src/app/[[...repo]]/page.tsx` — parser de rutas, generateStaticParams, selección de shell.
- `frontend/src/entities/docs/api/load-docs-data.ts` — config local/remota, versión, parse markdown, layouts + temas.
- `frontend/src/widgets/docs-shell/docs-shell.tsx` — UI, estado idioma/versión/tema, sync de URL, montaje del chat de IA.

## Seguridad: credenciales de IA solo de sesión

La consola `/ai` y el panel de chat exigen una contraseña local que deriva (PBKDF2) una clave AES-256-GCM; las claves quedan cifradas en la memoria de la página y solo se descifran en cada solicitud. Tras `site.aiChatAutoLockSeconds` segundos sin uso (por defecto 10; `0` lo desactiva), se borran las conversaciones, las claves y la contraseña. El candado del chat solo bloquea: claves y conversaciones quedan cifradas hasta que se escribe la contraseña. Con `site.aiChatEraseOnLock: false`, la bóveda cifrada queda en `sessionStorage` hasta que se cierra la pestaña y solo se pide la contraseña de nuevo. Con `site.aiChatServer`, la clave del proveedor se queda en tu servidor y nunca llega al navegador. En la CLI, la clave nunca se escribe en disco: viene de la variable de entorno del proveedor o de un prompt enmascarado, queda sellada en memoria en esa ejecución y se destruye cuando el comando termina; las claves guardadas por versiones anteriores se borran en la siguiente ejecución. Todo proveedor recibe la clave en un encabezado de la solicitud, nunca en la URL.

## Flujo de datos

1. Llega la ruta (`/owner/repo/v/x.y.z` o equivalente local)
2. Se resuelve config (local o remoto)
3. Config de versión sobreescribe rutas/menús base
4. Markdown se carga y convierte a HTML
5. Template de layout se resuelve y aplica en CSS vars
6. Shell renderiza contenido y controles

## Puntos de resiliencia

- fallback de carga para layouts/templates
- carga de markdown por idioma con fallback de error
- sincronización de idioma/versión/tema vía localStorage

> Versión: 0.0.32
