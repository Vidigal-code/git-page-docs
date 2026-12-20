# Migrar una documentación existente

GitPageDocs mantiene compatibilidad con configuraciones y datos desde la versión oficial 0.0.1. Los formatos experimentales anteriores, numerados 1.1.x, quedan fuera de ese contrato. Actualizar el paquete y reescribir la documentación son operaciones distintas: el generador no combina automáticamente páginas, rutas, traducciones ni temas personalizados.

## Guarda un punto de recuperación

Anota el commit publicado, la versión de la CLI y la revisión del workflow. Ejecuta `git status --short`, revisa los cambios pendientes y guarda los archivos de origen deseados en un commit específico. Conserva otra copia de los documentos y recursos personalizados todavía sin seguimiento; no añadas credenciales para completar la copia. Crea una rama con `git switch -c docs/upgrade-0.0.10`.

Para comparar de forma reproducible, indica el paquete exacto:

```sh
npx --yes @gitpagedocs/cli@0.0.11 version
npx --yes @gitpagedocs/cli@0.0.11 --no-interactive --owner TU_USUARIO --repo TU_REPOSITORIO --output gitpagedocs-candidate
git diff --no-index -- gitpagedocs gitpagedocs-candidate
```

El último comando devuelve código 1 cuando encuentra diferencias; es normal. La carpeta candidata sirve para revisar y no se convierte automáticamente en el sitio activo. La configuración generada sigue describiendo rutas canónicas en `gitpagedocs/`. Cambiar la carpeta de salida no equivale a modificar todas las rutas utilizadas por el visor.

## Combina la configuración deliberadamente

Conserva la identidad del sitio, las opciones de despliegue y las entradas de `versionControl.versions` en `gitpagedocs/config.json`. Cada versión apunta a su propio `docs/versions/<version>/config.json`; mantén coherentes los archivos, identificadores de documentos, rutas y destinos de menús. Conserva las versiones históricas necesarias para los enlaces existentes. Los arrays de rutas son contenido, no valores predeterminados reconstruidos por el visor.

Copia solamente las opciones nuevas que necesites. El `routeDefaults` de cada versión proporciona opciones comunes; un campo explícito de una ruta prevalece sobre ese valor. Conserva Markdown, PDF y los paquetes `gitpagedocs/langs/<idioma>.json` de cada idioma. La opción `site.languages` habilita idiomas en la interfaz, pero no traduce los documentos.

Desde la versión 0.0.38, una ruta en `routesMmd` muestra un diagrama Mermaid en su propio contenedor; con un archivo de escenarios (`.json`, `.js`, `.mjs` o `.ts`, leído como datos) ofrece reproducir, pausar, avanzar, reiniciar y velocidad, con caminos de éxito y de fallo. Agregue `mmd: 6` a `hierarchyPage` y `hierarchyMenu` y liste las entradas en `menusHeaderMmd`.

Cada contenedor (Markdown, visor de código, HTML, video, audio, PDF, Mermaid, código, descargas, portada y enlaces) tiene, junto al botón de pantalla completa, un enlace que abre solo ese contenido en una pestaña nueva, sin encabezado, menú ni pie de página. La dirección es la de la página más `only=<tipo>` (`md`, `source-viewer`, `html`, `video`, `audio`, `pdf`, `mmd`, `code`, `downloads`, `home`, `links`) y se puede compartir; las reglas de acceso siguen vigentes.

`site.languages` es el registro de idiomas: cada entrada tiene un nombre libre, `enabled` y el `path` de su archivo (cualquier carpeta; `.json`, `.js`, `.mjs`, `.ts`, `.xml`, `.txt` o `.ini`). Los textos traducidos están en esos archivos, y cada uno nombra todos los idiomas registrados; `config.json` conserva solo la configuración global. Una entrada simple `true`/`false` sigue leyendo `gitpagedocs/langs/<idioma>.json`.

`versionControl.updateDateFormat` define cómo se muestra `updateDate` (una fecha ISO) en cada idioma, por ejemplo `{ "pt": "dd/MM/yyyy", "en": "MM/dd/yyyy" }`; una versión puede definir su propio formato.

`gitpagedocs config` edita los ajustes de la CLI (`.gitpagedocsconfig`: el punto de partida de todos los proyectos, lo que cada proyecto cambia y cómo se comporta la CLI; nunca una clave de API) y los idiomas del sitio; `gitpagedocs info` describe cada funcionalidad y cómo está configurado el proyecto, también en JSON.

El sitio oficial muestra un repositorio que tiene `gitpagedocs/`. Para otros nombres de carpeta, añade `gitpagedocsconfig.json` en la raíz del repositorio, con `{ "gitpagedocs": "docs", "gitpagelayouts": "layouts" }`; `gitpagedocsconfig.xml`, `gitpagedocsconfig.js` y `gitpagedocsconfig.ts` también funcionan, y los archivos de script se leen como datos. Las rutas dentro de la documentación siguen empezando por `gitpagedocs/`. Cada carpeta puede cambiar de nombre por separado. Los layouts del proyecto, en `gitpagelayouts/` o en la carpeta que indiques, se muestran antes que los oficiales; cuando falta un archivo de ellos o está dañado, se muestran los layouts oficiales y un mensaje indica el archivo. La CLI escribe el archivo cuando defines otras carpetas. Un repositorio sin la carpeta y sin el archivo aparece como no instalado.

Desde la versión 0.0.37, todas las claves de configuración usan camelCase: `versionControl`, `routesMd`, `menusHeaderMd`, `pathClick`, `site.defaultTheme`, `site.focusMode.enabled`, `routeGuideBrand` y `site.icons.<control>`. Las claves de versiones anteriores (`VersionControl`, `routes-md`, `path-click`, `ThemeDefault`) ya no se leen. Un sitio que aún las utiliza muestra una página de error que indica el archivo y cada clave desactualizada con su nombre actual. Genere de nuevo la documentación con la CLI actual, o cambie el nombre de las claves, y publíquela.

El formato compacto `site.icons.defaults` comparte valores entre iconos, y cada entrada puede sobrescribirlos. Los campos planos `Icon*ReactIcones` de versiones anteriores ya no se leen; traslada sus valores a las entradas compactas. En 0.0.10, languageSelector, themeSelector, focusMode, quickNavigation, pdfDownload, pdfOpenInNewTab, documentPrevious y documentNext usan iconos por defecto; configura `reactIcon: false` en una entrada para conservar texto.

La apertura de PDF ahora obtiene bytes validados y abre un Blob `application/pdf` en otra pestaña. Los servidores externos deben permitir CORS incluso con la vista previa desactivada. Revisa las tres acciones por separado, comprueba el permiso de ventanas emergentes y conserva los errores traducidos. Las preferencias de PDF del navegador siguen aplicándose.

## Valida y publica el resultado revisado

En este repositorio del runtime, cambia las fuentes de generación y ejecuta `pnpm run baseline:create`: vuelve a escribir la documentación a partir de ellas, algo que el build no hace. Ejecuta `pnpm run typecheck`, `pnpm run lint`, `pnpm exec vitest run`, `pnpm run smoke:all` y `pnpm run build`. Ejecuta `pnpm run test:e2e` con `PORT=3100` establecido en el shell. Un repositorio consumidor necesita sus propias comprobaciones equivalentes.

Prueba todas las versiones e idiomas conservados, enlaces directos, menús anidados, iconos/texto, acciones PDF y autorización. Comprueba la exportación bajo la subruta real de Pages. Crea el commit revisado y envíalo mediante el workflow existente. `pages deploy` crea el commit y hace push de la documentación tal como está, y solo escribe el sitio inicial donde no hay ninguno. También vuelve a escribir el workflow de Pages: revisa uno que hayas cambiado.

Registra el commit publicado cuando Actions termine correctamente. Si falla la comprobación, revierte el commit específico con `git revert COMMIT_DE_ACTUALIZACION`, restaura la versión anterior del runtime cuando corresponda, envía y ejecuta de nuevo el despliegue. Confirma el contenido restaurado en la URL pública; revertir por sí solo no publica el sitio.

> Versión: 0.0.46
