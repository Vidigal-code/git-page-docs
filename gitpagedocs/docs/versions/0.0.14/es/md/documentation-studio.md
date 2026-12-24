# Estudio de la documentación

Un visor que busca repositorios, como el público, tiene un estudio en `/create-docs`. Se abre con la documentación oficial, dibujada como la dibuja el sitio, y cada cambio se dibuja al momento. Lo que se escribe queda guardado en el navegador entre visitas. **Exportar** entrega el proyecto entero, para ponerlo en la raíz de un repositorio.

| En la barra al final de la ventana | Qué hace |
| --- | --- |
| **Editar al hacer clic** | El modo en el que se abre el estudio: cada cosa se cambia donde está dibujada. Pulsado de nuevo, la página se usa como la usa su lector. |
| **Contenido** | Abre lo que muestra la página en un editor con un formulario, el JSON solo de esa parte y una hoja para el archivo de cada idioma. A partir de ahí, pulsar la página abre ese editor. |
| **Deshacer**, **Rehacer** | Un paso a la vez, para todo cambio. |
| **Añadir** | Un contenedor de cualquier tipo, una página hecha de contenedores, un idioma o una versión. |
| **Encabezado**, **Pie de página**, **Navegación**, **Menú**, **Apariencia**, **Configuración** | Todo lo que se le puede decir al sitio: lo que dibuja, con un interruptor y un icono para cada control, el árbol del menú, los textos y las opciones. |
| **Temas** | Crea, importa, edita y elige los temas del sitio, y da nombre a las carpetas del proyecto. |
| **Importar**, **Exportar** | Recibe archivos, una carpeta o un ZIP; entrega un ZIP, un RAR, un 7z o una carpeta. |
| **Restablecer**, **Borrar todo** | Vuelve a como todo estaba en la primera visita, o quita todo para empezar desde cero. Deshacer trae la documentación de vuelta. |

En una pantalla pequeña, la barra conserva los botones más usados y lista los demás en el centro de la página. La vista **Buscar** encuentra cualquier página, menú, ajuste o archivo.

## Cambia las cosas en la página

- **Un texto** se escribe encima, donde se lee. Su barra cambia el tipo de texto, la negrita, la cursiva, el código, los enlaces y la alineación, añade después un párrafo, una imagen, una tabla o un botón, lo mueve y lo quita. Enter empieza otro párrafo y Shift+Enter corta la línea. El resto del archivo queda como fue escrito.
- **Un programa, un dibujo o un fragmento de HTML** se escribe por su código, allí mismo, y se dibuja de nuevo mientras se escribe. Una línea que cruza la página se pulsa para moverla o quitarla.
- **Una parte de la página**, como el título, la guía, los botones de un contenedor, Anterior y Siguiente o el pie de página, abre sus opciones al lado: su lugar, su alineación, sus iconos, sus textos y si se muestra, en esta página o en todas.
- **Un contenedor** recibe botones propios y muestra u oculta cada una de sus partes. La barra encima de él edita su contenido y sus opciones, lo copia, lo mueve, le da otra página y lo quita.
- **Una tarjeta** de enlaces o descargas y **una fila del menú** tienen sus propios controles: el lápiz edita y la papelera quita.

## Crea un tema

**Nuevo tema** empieza con una copia del tema que está en la página, solo o como un par claro y oscuro. El sitio lo muestra desde ese momento y dibuja cada cambio en sus colores, textos, componentes y movimiento. Una pulsación añade un movimiento al fondo o una entrada a los contenedores, y **Cuadro a cuadro** escribe uno propio. Consulta Temas y diseños para todas las opciones.

## Lo que el estudio rechaza

Un cambio que rompería el diseño o sacaría un texto de los márgenes no se dibuja ni se guarda, y su campo dice los límites que acepta. Todo lo demás es libre, y lo que una documentación ya decía cuando se importó queda como está.

## Teclas

| Teclas | Qué hacen |
| --- | --- |
| Ctrl+Z / Ctrl+Y | Deshacer / rehacer |
| Ctrl+S | Guardar la parte que está abierta |
| Ctrl+O / Ctrl+E | Importar / exportar |
| / | Buscar |
| F2 / Shift+F2 | Escribir el siguiente texto de la página / el anterior |
| Tab / Shift+Tab | En una tabla, la celda siguiente / la anterior; después de la última, una fila nueva |
| Esc | Terminar lo que se está escribiendo |

> Versión: 0.0.14
