# Temas y layouts

La búsqueda de repositorios lleva el tema y el modo claro/oscuro seleccionados a la documentación de destino. Si el tema existe en el catálogo de destino, permanece seleccionado. En caso contrario, el visor usa el tema y el modo predeterminados configurados en esa documentación.

Los temas son templates JSON mapeados por `gitpagelayouts/config.json`.

## Archivos

- `gitpagelayouts/config.json`
- `gitpagelayouts/templates/*.json`

## Modelo de template

Cada template normalmente incluye:

- `id`, `name`, `author`, `version`
- `mode` y metadatos de par dark/light
- `colors`
- `typography`
- tokens de `components`
- `animations`

## Comportamiento en runtime

- tema activo viene de config/selección de usuario
- toggle light/dark resuelve tema pareado por referencia
- variables CSS se generan desde tokens del template

## Buenas prácticas

- mantener contraste accesible
- mantener escala consistente de espacios y bordes
- ofrecer variantes dark y light cuando sea posible

## Elegir y personalizar

Elige un tema mediante el selector o configura `site.defaultTheme` con su ID exacto. `defaultThemeMode` define el modo inicial claro/oscuro. Con más de un tema instalado, el selector tiene un campo que los busca por su nombre.

Con `hideThemeSelector: true`, `defaultTheme` fija la familia del tema y el selector permanece oculto. Otro tema de la URL, del almacenamiento o de otra pestaña no puede sustituir esa familia. El botón claro/oscuro sigue disponible cuando el catálogo contiene un par compatible. `defaultThemeMode` es el valor inicial; un modo válido de la URL, del almacenamiento o elegido mediante el botón puede seleccionar una variante compatible. La elección del modo persiste al navegar y recargar. Con `false` o la opción omitida, el lector también puede elegir otra familia de tema.

Usa un ID de tema instalado y un par claro/oscuro compatible. Un valor predeterminado ausente o inválido sigue usando el primer tema disponible; un tema sin par compatible conserva su modo disponible.

En tu repositorio, ejecuta la CLI con `--layoutconfig`, edita la plantilla generada y conserva el ID coherente con `gitpagelayouts/config.json`. El contenido de ruta y `site.icons` son independientes del catálogo de temas. Usa `currentColor` para iconos que heredan el color de texto o configura colores claros/oscuros con contraste suficiente.

Al contribuir en Git Page Docs, la fuente es la carpeta `gitpagelayouts/source/`, una configuración en varios archivos unidos por `extends`: `base.json` define valores compartidos, cada `layouts/<familia>.json` guarda los layouts de una familia de temas, y `config.json` indica esos archivos y guarda `fallbackLayoutIds`. Un layout no repite otro: lo indica por su id en `extends` y escribe solo lo que cambia, y los textos de `overrides` indican los colores de la paleta (`{primary}`), de modo que el layout oscuro y el claro de una familia comparten una sola descripción del fondo. Ejecuta `pnpm layouts:sync` para generar `gitpagelayouts/config.json`, las plantillas y la documentación. La sincronización puede sobrescribir las ediciones directas de plantillas generadas.

## Un tema propio

Un tema es un archivo JSON con sus colores, sus textos, sus componentes y su movimiento. Créalo en el estudio de la documentación, que dibuja cada cambio al momento, o a mano, a partir de la copia de un template:

```json
{
  "id": "harbor-dark",
  "name": "Harbor Dark",
  "mode": "dark",
  "supportsLightAndDarkModes": true,
  "supportsLightAndDarkModesReference": "harbor",
  "colors": {
    "background": "#0B1220",
    "cardBackground": "#121C2F",
    "cardBorder": "#2B3A55",
    "text": "#E6EDF7",
    "textSecondary": "#A9B8D0",
    "primary": "#3B82F6",
    "secondary": "#2DD4BF",
    "success": "#34D399",
    "error": "#FB7185"
  },
  "typography": {
    "fontFamily": "Georgia, serif",
    "fontSize": {
      "base": "1.05rem"
    }
  },
  "components": {
    "card": {
      "borderRadius": "10px",
      "padding": "32px"
    },
    "footer": {
      "backgroundColor": "#0E1A30"
    }
  },
  "animations": {
    "transitionDuration": "0.3s",
    "containers": {
      "enabled": true,
      "effect": "rise",
      "duration": 0.6,
      "delay": 0,
      "distance": 24,
      "ease": "soft"
    }
  }
}
```

| Grupo | Qué dibuja |
| --- | --- |
| `colors` | `background`, `cardBackground` y `cardBorder` son las superficies; `text` y `textSecondary`, lo que se lee; `primary` y `secondary`, los botones, los enlaces y lo que está elegido; `success` y `error`, lo que salió bien y lo que falló, como un texto copiado o un mensaje del chat, más claros o más oscuros donde no se leerían en la página |
| `typography` | `fontFamily`, y `fontSize` con `small`, `base`, `medium`, `large` y `xlarge`: del texto más pequeño al título de una página |
| `components.header`, `components.footer` | `height`, `backgroundColor` y una línea: `borderBottom` en el encabezado y `borderTop` en el pie. Los textos de un pie con fondo propio siguen siendo legibles sobre él |
| `components.card` | `borderRadius`, `padding` y `boxShadow` de donde se lee un contenido |
| `components.button`, `components.select` | `borderRadius`, `padding`, `border` y `hoverGlow` de un botón; una selección también tiene `backgroundColor`, `textAlign`, `iconColor`, `hoverBorderColor`, `focusBorderColor` y `focusGlow` |
| `components.checkbox` | `width`, `height`, `borderRadius`, `accentColor`, `checkMarkColor`, `borderColor` y `hoverBorderColor` de la casilla de una tarea en una lista |
| `animations` | `transitionDuration` de los controles; `enableGlow`, la luz alrededor de un control señalado; `enableTypingEffect`, que escribe el título de una página letra a letra; `containers`, cómo entran los contenedores |
| `backgroundEffects` | El fondo animado, descrito más abajo |

La página tiene un aspecto propio para los textos, las medidas y los controles, y los templates oficiales lo describen. Una opción que dice lo mismo que esos templates conserva ese aspecto, y una que dice otra cosa se dibuja con lo que dice. Un valor que una hoja de estilos no aceptaría, como un texto con `;` o `url()`, queda fuera. El estilo Modern conserva sus propios ajustes para el encabezado, el pie, las tarjetas y los controles.

### Cómo entran los contenedores

`animations.containers` mueve los contenedores cuando se abre una página. Está desactivado hasta que un tema lo activa:

| Opción | Valores y comportamiento |
| --- | --- |
| `enabled` | `true` o `false`; predeterminado `false`. |
| `effect` | `rise` (el predeterminado) viene de abajo, `slide` de la izquierda, `zoom` de un tamaño menor y `fade` solo aparece. |
| `duration` / `delay` | Segundos: de `0.05` a `5`, predeterminado `0.6`; y de `0` a `5`, predeterminado `0`. |
| `distance` | Cuánto recorre, de `0` a `400`, predeterminado `24`: píxeles en `rise` y `slide`, porcentaje del tamaño en `zoom`. |
| `ease` | `soft` (el predeterminado), `linear`, `easeIn`, `easeOut` o `easeInOut`. |
| `frames` | Un movimiento escrito cuadro a cuadro, en lugar de `effect` y `distance`. |

### Un movimiento escrito cuadro a cuadro

`frames` escribe un movimiento como una lista de 2 a 24 momentos. Lo aceptan `animations.containers` y cada capa de `backgroundEffects`, donde ocupa el lugar de `travel`:

```json
{
  "animations": {
    "containers": {
      "enabled": true,
      "duration": 0.8,
      "frames": [
        {
          "y": 60,
          "scale": 0.94,
          "opacity": 0
        },
        {
          "at": 0.7,
          "y": -8
        },
        {
          "at": 1
        }
      ]
    }
  },
  "backgroundEffects": {
    "enabled": true,
    "layers": [
      {
        "id": "bubbles",
        "kind": "orbs",
        "count": 12,
        "opacity": 0.4,
        "size": {
          "min": 12,
          "max": 48
        },
        "duration": {
          "min": 8,
          "max": 16
        },
        "frames": [
          {
            "y": 20,
            "scale": 0.6,
            "opacity": 0
          },
          {
            "at": 0.5,
            "rotate": 45
          },
          {
            "y": -20,
            "rotate": 90,
            "scale": 0.6,
            "opacity": 0
          }
        ]
      }
    ]
  }
}
```

| Campo de un cuadro | Valores y comportamiento |
| --- | --- |
| `at` | El momento, de `0`, el comienzo, a `1`, el final. Los cuadros que no lo dicen se reparten por igual. |
| `x`, `y` | La distancia a su lugar: píxeles en un contenedor, y porcentaje del ancho y del alto de la pantalla en una capa (−200 a 200). Predeterminado `0`. |
| `rotate` | Grados, de −1080 a 1080. Predeterminado `0`. |
| `scale` | De `0` a `8`; predeterminado `1`, su propio tamaño. |
| `opacity` | De `0` a `1`; predeterminado `1`. En una capa es una parte de la opacidad de la capa. |

Una lista con menos de dos cuadros queda fuera, y lo que movería sigue como sin ella. Un contenedor termina en su propio lugar, diga lo que diga el último cuadro. Nada de esto se mueve para quien pidió movimiento reducido.

## Fondos animados y 85 familias con paralaje en dos modos

El catálogo contiene 254 temas: 64 originales, 20 presets animados independientes y 85 familias emparejadas con versiones oscura y clara (170 entradas). Los temas anteriores conservan sus paletas y componentes. Matrix Dark y Matrix Light no cambian; elige **Matrix Rain** para caracteres que caen. Los 190 presets animados usan Web Animations nativo para las partículas y Motion para el paralaje de las capas, sin otra dependencia en tiempo de ejecución.

| ID | Nombre | Modo | Capas |
| --- | --- | --- | --- |
| `alpine-meadow-dark` | Alpine Meadow Dark | `dark` | `stars` + `waves` + `orbs` |
| `alpine-meadow-light` | Alpine Meadow Light | `light` | `stars` + `waves` + `orbs` |
| `amethyst-rain-dark` | Amethyst Rain Dark | `dark` | `streaks` + `orbs` + `stars` |
| `amethyst-rain-light` | Amethyst Rain Light | `light` | `streaks` + `orbs` + `stars` |
| `arctic-aurora-dark` | Arctic Aurora Dark | `dark` | `waves` + `orbs` + `stars` |
| `arctic-aurora-light` | Arctic Aurora Light | `light` | `waves` + `orbs` + `stars` |
| `astral-drift-dark` | Astral Drift | `dark` | `stars` + `streaks` + `orbs` |
| `aurora-borealis-dark` | Aurora Borealis Dark | `dark` | `orbs` + `waves` + `stars` |
| `aurora-borealis-light` | Aurora Borealis Light | `light` | `orbs` + `waves` + `stars` |
| `autumn-embers-dark` | Autumn Embers Dark | `dark` | `streaks` + `stars` + `orbs` |
| `autumn-embers-light` | Autumn Embers Light | `light` | `streaks` + `stars` + `orbs` |
| `bamboo-dawn-dark` | Bamboo Dawn Dark | `dark` | `streaks` + `orbs` + `stars` |
| `bamboo-dawn-light` | Bamboo Dawn Light | `light` | `streaks` + `orbs` + `stars` |
| `basalt-spark-dark` | Basalt Spark Dark | `dark` | `stars` + `streaks` + `grid` |
| `basalt-spark-light` | Basalt Spark Light | `light` | `stars` + `streaks` + `grid` |
| `brass-orbit-dark` | Brass Orbit Dark | `dark` | `orbs` + `stars` + `grid` |
| `brass-orbit-light` | Brass Orbit Light | `light` | `orbs` + `stars` + `grid` |
| `canyon-strata-dark` | Canyon Strata Dark | `dark` | `waves` + `streaks` + `orbs` |
| `canyon-strata-light` | Canyon Strata Light | `light` | `waves` + `streaks` + `orbs` |
| `celestial-ice-light` | Celestial Ice | `light` | `stars` + `waves` |
| `ceramic-wave-dark` | Ceramic Wave Dark | `dark` | `waves` + `orbs` + `stars` |
| `ceramic-wave-light` | Ceramic Wave Light | `light` | `waves` + `orbs` + `stars` |
| `chrome-ripple-dark` | Chrome Ripple Dark | `dark` | `waves` + `streaks` + `orbs` |
| `chrome-ripple-light` | Chrome Ripple Light | `light` | `waves` + `streaks` + `orbs` |
| `citrus-grove-dark` | Citrus Grove Dark | `dark` | `stars` + `orbs` + `waves` |
| `citrus-grove-light` | Citrus Grove Light | `light` | `stars` + `orbs` + `waves` |
| `cloud-harbor-dark` | Cloud Harbor Dark | `dark` | `orbs` + `waves` |
| `cloud-harbor-light` | Cloud Harbor Light | `light` | `orbs` + `waves` |
| `clover-field-dark` | Clover Field Dark | `dark` | `stars` + `orbs` + `waves` |
| `clover-field-light` | Clover Field Light | `light` | `stars` + `orbs` + `waves` |
| `cobalt-circuit-dark` | Cobalt Circuit Dark | `dark` | `grid` + `streaks` + `orbs` |
| `cobalt-circuit-light` | Cobalt Circuit Light | `light` | `grid` + `streaks` + `orbs` |
| `comet-trail-dark` | Comet Trail | `dark` | `streaks` + `stars` + `grid` |
| `contour-mesh-dark` | Contour Mesh Dark | `dark` | `grid` + `waves` + `orbs` |
| `contour-mesh-light` | Contour Mesh Light | `light` | `grid` + `waves` + `orbs` |
| `copper-rain-dark` | Copper Rain Dark | `dark` | `streaks` + `stars` + `orbs` |
| `copper-rain-light` | Copper Rain Light | `light` | `streaks` + `stars` + `orbs` |
| `coral-lagoon-dark` | Coral Lagoon Dark | `dark` | `orbs` + `waves` + `streaks` |
| `coral-lagoon-light` | Coral Lagoon Light | `light` | `orbs` + `waves` + `streaks` |
| `cosmic-tide-dark` | Cosmic Tide Dark | `dark` | `waves` + `stars` + `orbs` |
| `cosmic-tide-light` | Cosmic Tide Light | `light` | `waves` + `stars` + `orbs` |
| `crimson-tide-dark` | Crimson Tide Dark | `dark` | `waves` + `streaks` + `stars` |
| `crimson-tide-light` | Crimson Tide Light | `light` | `waves` + `streaks` + `stars` |
| `crystal-cavern-dark` | Crystal Cavern Dark | `dark` | `grid` + `streaks` + `stars` |
| `crystal-cavern-light` | Crystal Cavern Light | `light` | `grid` + `streaks` + `stars` |
| `desert-mirage-dark` | Desert Mirage Dark | `dark` | `waves` + `orbs` + `stars` |
| `desert-mirage-light` | Desert Mirage Light | `light` | `waves` + `orbs` + `stars` |
| `dune-parallax-light` | Dune Parallax | `light` | `waves` + `grid` + `orbs` |
| `dune-sapphire-dark` | Dune Sapphire Dark | `dark` | `waves` + `orbs` + `stars` |
| `dune-sapphire-light` | Dune Sapphire Light | `light` | `waves` + `orbs` + `stars` |
| `ember-orchard-dark` | Ember Orchard Dark | `dark` | `orbs` + `stars` + `streaks` |
| `ember-orchard-light` | Ember Orchard Light | `light` | `orbs` + `stars` + `streaks` |
| `firefly-grove-dark` | Firefly Grove Dark | `dark` | `stars` + `orbs` + `waves` |
| `firefly-grove-light` | Firefly Grove Light | `light` | `stars` + `orbs` + `waves` |
| `folded-light-dark` | Folded Light Dark | `dark` | `waves` + `streaks` + `orbs` |
| `folded-light-light` | Folded Light Light | `light` | `waves` + `streaks` + `orbs` |
| `forest-canopy-dark` | Forest Canopy Dark | `dark` | `orbs` + `stars` + `waves` |
| `forest-canopy-light` | Forest Canopy Light | `light` | `orbs` + `stars` + `waves` |
| `frost-fern-dark` | Frost Fern Dark | `dark` | `stars` + `waves` + `orbs` |
| `frost-fern-light` | Frost Fern Light | `light` | `stars` + `waves` + `orbs` |
| `glacier-fjord-dark` | Glacier Fjord Dark | `dark` | `waves` + `grid` + `stars` |
| `glacier-fjord-light` | Glacier Fjord Light | `light` | `waves` + `grid` + `stars` |
| `glass-canopy-dark` | Glass Canopy Dark | `dark` | `waves` + `grid` + `orbs` |
| `glass-canopy-light` | Glass Canopy Light | `light` | `waves` + `grid` + `orbs` |
| `golden-savanna-dark` | Golden Savanna Dark | `dark` | `streaks` + `stars` + `orbs` |
| `golden-savanna-light` | Golden Savanna Light | `light` | `streaks` + `stars` + `orbs` |
| `graphite-bloom-dark` | Graphite Bloom Dark | `dark` | `grid` + `orbs` + `stars` |
| `graphite-bloom-light` | Graphite Bloom Light | `light` | `grid` + `orbs` + `stars` |
| `harbor-fog-dark` | Harbor Fog Dark | `dark` | `orbs` + `waves` + `streaks` |
| `harbor-fog-light` | Harbor Fog Light | `light` | `orbs` + `waves` + `streaks` |
| `hologram-bloom-dark` | Hologram Bloom Dark | `dark` | `orbs` + `grid` + `stars` |
| `hologram-bloom-light` | Hologram Bloom Light | `light` | `orbs` + `grid` + `stars` |
| `honey-dusk-dark` | Honey Dusk Dark | `dark` | `orbs` + `waves` + `stars` |
| `honey-dusk-light` | Honey Dusk Light | `light` | `orbs` + `waves` + `stars` |
| `honeycomb-glow-dark` | Honeycomb Glow Dark | `dark` | `grid` + `orbs` + `stars` |
| `honeycomb-glow-light` | Honeycomb Glow Light | `light` | `grid` + `orbs` + `stars` |
| `ink-lagoon-dark` | Ink Lagoon Dark | `dark` | `waves` + `orbs` + `streaks` |
| `ink-lagoon-light` | Ink Lagoon Light | `light` | `waves` + `orbs` + `streaks` |
| `iridescent-drift-dark` | Iridescent Drift Dark | `dark` | `orbs` + `waves` + `stars` |
| `iridescent-drift-light` | Iridescent Drift Light | `light` | `orbs` + `waves` + `stars` |
| `jade-terrace-dark` | Jade Terrace Dark | `dark` | `waves` + `grid` + `orbs` |
| `jade-terrace-light` | Jade Terrace Light | `light` | `waves` + `grid` + `orbs` |
| `kelp-drift-dark` | Kelp Drift Dark | `dark` | `waves` + `orbs` + `streaks` |
| `kelp-drift-light` | Kelp Drift Light | `light` | `waves` + `orbs` + `streaks` |
| `kinetic-ink-dark` | Kinetic Ink Dark | `dark` | `streaks` + `waves` + `orbs` |
| `kinetic-ink-light` | Kinetic Ink Light | `light` | `streaks` + `waves` + `orbs` |
| `lapis-thread-dark` | Lapis Thread Dark | `dark` | `grid` + `streaks` + `stars` |
| `lapis-thread-light` | Lapis Thread Light | `light` | `grid` + `streaks` + `stars` |
| `lavender-mist-dark` | Lavender Mist Dark | `dark` | `orbs` + `waves` + `stars` |
| `lavender-mist-light` | Lavender Mist Light | `light` | `orbs` + `waves` + `stars` |
| `lilac-harbor-dark` | Lilac Harbor Dark | `dark` | `waves` + `stars` + `orbs` |
| `lilac-harbor-light` | Lilac Harbor Light | `light` | `waves` + `stars` + `orbs` |
| `lotus-pond-dark` | Lotus Pond Dark | `dark` | `waves` + `orbs` + `stars` |
| `lotus-pond-light` | Lotus Pond Light | `light` | `waves` + `orbs` + `stars` |
| `lunar-dust-light` | Lunar Dust | `light` | `stars` + `orbs` |
| `magenta-pulse-dark` | Magenta Pulse Dark | `dark` | `streaks` + `grid` + `orbs` |
| `magenta-pulse-light` | Magenta Pulse Light | `light` | `streaks` + `grid` + `orbs` |
| `matrix-amber-dark` | Matrix Amber | `dark` | `matrix` + `orbs` |
| `matrix-cyan-dark` | Matrix Cyan | `dark` | `matrix` + `grid` + `stars` |
| `matrix-mint-light` | Matrix Mint | `light` | `matrix` + `waves` |
| `matrix-paper-light` | Matrix Paper | `light` | `matrix` + `grid` |
| `matrix-rain-dark` | Matrix Rain | `dark` | `matrix` + `grid` |
| `matrix-violet-dark` | Matrix Violet | `dark` | `matrix` + `orbs` |
| `meteor-copper-dark` | Meteor Copper | `dark` | `streaks` + `stars` |
| `midnight-orchid-dark` | Midnight Orchid Dark | `dark` | `orbs` + `stars` + `waves` |
| `midnight-orchid-light` | Midnight Orchid Light | `light` | `orbs` + `stars` + `waves` |
| `moire-gradient-dark` | Moire Gradient Dark | `dark` | `grid` + `waves` + `orbs` |
| `moire-gradient-light` | Moire Gradient Light | `light` | `grid` + `waves` + `orbs` |
| `mossy-stone-dark` | Mossy Stone Dark | `dark` | `orbs` + `waves` + `stars` |
| `mossy-stone-light` | Mossy Stone Light | `light` | `orbs` + `waves` + `stars` |
| `mulberry-silk-dark` | Mulberry Silk Dark | `dark` | `waves` + `streaks` + `orbs` |
| `mulberry-silk-light` | Mulberry Silk Light | `light` | `waves` + `streaks` + `orbs` |
| `mycelium-threads-dark` | Mycelium Threads Dark | `dark` | `grid` + `streaks` + `orbs` |
| `mycelium-threads-light` | Mycelium Threads Light | `light` | `grid` + `streaks` + `orbs` |
| `nebula-reef-dark` | Nebula Reef Dark | `dark` | `orbs` + `waves` + `stars` |
| `nebula-reef-light` | Nebula Reef Light | `light` | `orbs` + `waves` + `stars` |
| `nebula-violet-dark` | Nebula Violet | `dark` | `orbs` + `stars` + `waves` |
| `nordic-dusk-dark` | Nordic Dusk Dark | `dark` | `orbs` + `waves` + `stars` |
| `nordic-dusk-light` | Nordic Dusk Light | `light` | `orbs` + `waves` + `stars` |
| `ocean-depths-dark` | Ocean Depths Dark | `dark` | `waves` + `orbs` + `streaks` |
| `ocean-depths-light` | Ocean Depths Light | `light` | `waves` + `orbs` + `streaks` |
| `opal-ember-dark` | Opal Ember Dark | `dark` | `orbs` + `stars` + `waves` |
| `opal-ember-light` | Opal Ember Light | `light` | `orbs` + `stars` + `waves` |
| `opaline-fog-dark` | Opaline Fog Dark | `dark` | `orbs` + `waves` + `stars` |
| `opaline-fog-light` | Opaline Fog Light | `light` | `orbs` + `waves` + `stars` |
| `orbit-mist-dark` | Orbit Mist Dark | `dark` | `orbs` + `stars` + `waves` |
| `orbit-mist-light` | Orbit Mist Light | `light` | `orbs` + `stars` + `waves` |
| `papaya-breeze-dark` | Papaya Breeze Dark | `dark` | `orbs` + `stars` + `waves` |
| `papaya-breeze-light` | Papaya Breeze Light | `light` | `orbs` + `stars` + `waves` |
| `paper-lanterns-dark` | Paper Lanterns Dark | `dark` | `orbs` + `streaks` + `waves` |
| `paper-lanterns-light` | Paper Lanterns Light | `light` | `orbs` + `streaks` + `waves` |
| `peach-nebula-dark` | Peach Nebula Dark | `dark` | `orbs` + `stars` + `waves` |
| `peach-nebula-light` | Peach Nebula Light | `light` | `orbs` + `stars` + `waves` |
| `petal-parallax-light` | Petal Parallax | `light` | `orbs` + `waves` + `stars` |
| `pine-smoke-dark` | Pine Smoke Dark | `dark` | `streaks` + `orbs` + `waves` |
| `pine-smoke-light` | Pine Smoke Light | `light` | `streaks` + `orbs` + `waves` |
| `plasma-veil-dark` | Plasma Veil Dark | `dark` | `orbs` + `grid` + `stars` |
| `plasma-veil-light` | Plasma Veil Light | `light` | `orbs` + `grid` + `stars` |
| `polar-neon-dark` | Polar Neon Dark | `dark` | `streaks` + `grid` + `stars` |
| `polar-neon-light` | Polar Neon Light | `light` | `streaks` + `grid` + `stars` |
| `polaris-parallax-dark` | Polaris Parallax | `dark` | `waves` + `stars` + `orbs` |
| `pollen-field-dark` | Pollen Field Dark | `dark` | `stars` + `orbs` + `streaks` |
| `pollen-field-light` | Pollen Field Light | `light` | `stars` + `orbs` + `streaks` |
| `prism-depth-dark` | Prism Depth | `dark` | `orbs` + `grid` + `waves` |
| `quantum-filament-dark` | Quantum Filament Dark | `dark` | `streaks` + `grid` + `stars` |
| `quantum-filament-light` | Quantum Filament Light | `light` | `streaks` + `grid` + `stars` |
| `quartz-dawn-dark` | Quartz Dawn Dark | `dark` | `waves` + `orbs` + `stars` |
| `quartz-dawn-light` | Quartz Dawn Light | `light` | `waves` + `orbs` + `stars` |
| `reef-parallax-dark` | Reef Parallax | `dark` | `waves` + `orbs` |
| `rosewood-drift-dark` | Rosewood Drift Dark | `dark` | `waves` + `orbs` + `stars` |
| `rosewood-drift-light` | Rosewood Drift Light | `light` | `waves` + `orbs` + `stars` |
| `rust-mesa-dark` | Rust Mesa Dark | `dark` | `waves` + `streaks` + `orbs` |
| `rust-mesa-light` | Rust Mesa Light | `light` | `waves` + `streaks` + `orbs` |
| `saffron-hour-dark` | Saffron Hour Dark | `dark` | `orbs` + `waves` + `stars` |
| `saffron-hour-light` | Saffron Hour Light | `light` | `orbs` + `waves` + `stars` |
| `sakura-breeze-dark` | Sakura Breeze Dark | `dark` | `orbs` + `stars` + `waves` |
| `sakura-breeze-light` | Sakura Breeze Light | `light` | `orbs` + `stars` + `waves` |
| `satellite-echo-dark` | Satellite Echo Dark | `dark` | `orbs` + `stars` + `stars` |
| `satellite-echo-light` | Satellite Echo Light | `light` | `orbs` + `stars` + `stars` |
| `sea-glass-dark` | Sea Glass Dark | `dark` | `orbs` + `waves` + `stars` |
| `sea-glass-light` | Sea Glass Light | `light` | `orbs` + `waves` + `stars` |
| `silver-rain-dark` | Silver Rain Dark | `dark` | `streaks` + `waves` + `orbs` |
| `silver-rain-light` | Silver Rain Light | `light` | `streaks` + `waves` + `orbs` |
| `solar-sparks-dark` | Solar Sparks | `dark` | `streaks` + `orbs` + `stars` |
| `starfall-cobalt-dark` | Starfall Cobalt | `dark` | `stars` + `streaks` |
| `storm-lantern-dark` | Storm Lantern Dark | `dark` | `streaks` + `orbs` + `stars` |
| `storm-lantern-light` | Storm Lantern Light | `light` | `streaks` + `orbs` + `stars` |
| `sunlit-linen-dark` | Sunlit Linen Dark | `dark` | `waves` + `stars` + `orbs` |
| `sunlit-linen-light` | Sunlit Linen Light | `light` | `waves` + `stars` + `orbs` |
| `sunrise-parallax-light` | Sunrise Parallax | `light` | `waves` + `orbs` |
| `synaptic-pulse-dark` | Synaptic Pulse Dark | `dark` | `orbs` + `grid` + `stars` |
| `synaptic-pulse-light` | Synaptic Pulse Light | `light` | `orbs` + `grid` + `stars` |
| `terracotta-current-dark` | Terracotta Current Dark | `dark` | `waves` + `orbs` + `stars` |
| `terracotta-current-light` | Terracotta Current Light | `light` | `waves` + `orbs` + `stars` |
| `thunder-horizon-dark` | Thunder Horizon Dark | `dark` | `orbs` + `streaks` + `waves` |
| `thunder-horizon-light` | Thunder Horizon Light | `light` | `orbs` + `streaks` + `waves` |
| `tidal-glass-dark` | Tidal Glass Dark | `dark` | `waves` + `orbs` + `stars` |
| `tidal-glass-light` | Tidal Glass Light | `light` | `waves` + `orbs` + `stars` |
| `tundra-light-dark` | Tundra Light Dark | `dark` | `grid` + `waves` + `stars` |
| `tundra-light-light` | Tundra Light Light | `light` | `grid` + `waves` + `stars` |
| `ultraviolet-silk-dark` | Ultraviolet Silk Dark | `dark` | `waves` + `streaks` + `orbs` |
| `ultraviolet-silk-light` | Ultraviolet Silk Light | `light` | `waves` + `streaks` + `orbs` |
| `velour-night-dark` | Velour Night Dark | `dark` | `orbs` + `waves` + `stars` |
| `velour-night-light` | Velour Night Light | `light` | `orbs` + `waves` + `stars` |
| `velvet-spectrum-dark` | Velvet Spectrum Dark | `dark` | `waves` + `stars` + `orbs` |
| `velvet-spectrum-light` | Velvet Spectrum Light | `light` | `waves` + `stars` + `orbs` |
| `warm-clay-dark` | Warm Clay Dark | `dark` | `orbs` + `waves` + `stars` |
| `warm-clay-light` | Warm Clay Light | `light` | `orbs` + `waves` + `stars` |
| `willow-stream-dark` | Willow Stream Dark | `dark` | `waves` + `streaks` + `orbs` |
| `willow-stream-light` | Willow Stream Light | `light` | `waves` + `streaks` + `orbs` |

### Alternar una familia entre oscuro y claro

Elige un tema emparejado, como `aurora-borealis-dark`, y utiliza el control existente de modo claro/oscuro para cambiar a `aurora-borealis-light`. Las 20 familias anteriores incluyen auroras, luciérnagas, corrientes marinas, bosques, lluvia, nubes, cerezos, brasas, glaciares, dunas, niebla, lagunas, bambú, tormentas en el horizonte, cristales, estanques, sabanas, praderas, mareas cósmicas y faroles. Cada pareja comparte composición y semilla determinista, con paletas legibles propias y efectos más suaves en modo claro. Ambos modos habilitan el paralaje del puntero y del desplazamiento por defecto.

Las 25 familias nuevas inspiradas en 2027 exploran niebla opalina, reflejos cromados, flores holográficas, filamentos de micelio, mallas de contorno, arcilla cálida y espectros de terciopelo. La tabla anterior enumera los IDs y las capas de todos los temas animados.

El emparejamiento se declara en el catálogo: ambas entradas utilizan `supportsLightAndDarkModes: true` y la misma `supportsLightAndDarkModesReference` (por ejemplo, `aurora-borealis`), con valores de `mode` diferentes. Los IDs terminan en `-dark` o `-light`; los presets independientes anteriores no se emparejan ni se reemplazan automáticamente. Un ajuste por tema apunta a un ID exacto: configura ambos IDs si la familia necesita el mismo ajuste personalizado.

### Personalizar todo mediante JSON

No necesitas editar JavaScript. Selecciona un preset mediante `site.defaultTheme` o el selector. El campo opcional `backgroundEffects`, en la raíz de la plantilla, define su fondo. En `gitpagedocs/config.json`, `site.backgroundEffects` controla todos los fondos y permite ajustes individuales:

```json
{
  "site": {
    "defaultTheme": "matrix-rain-dark",
    "backgroundEffects": {
      "enabled": true,
      "overrides": {
        "animation": {
          "speed": 0.6
        },
        "parallax": {
          "enabled": false
        },
        "accessibility": {
          "showPauseButton": true
        }
      },
      "themes": {
        "matrix-rain-dark": {
          "layers": [
            {
              "id": "code",
              "kind": "matrix",
              "count": 12,
              "colors": [
                "#4ADE80",
                "#BEF264"
              ],
              "opacity": 0.22,
              "size": {
                "min": 13,
                "max": 17
              },
              "duration": {
                "min": 20,
                "max": 36
              },
              "travel": {
                "x": 0,
                "y": 115
              },
              "characters": "0123456789ABCDEF",
              "rows": 16,
              "seed": 1049
            }
          ]
        }
      }
    },
    "icons": {
      "backgroundAnimationPause": {
        "reactIcon": true,
        "tag": "FiPause",
        "size": "22px",
        "colorDark": "currentColor",
        "colorLight": "currentColor"
      },
      "backgroundAnimationResume": {
        "reactIcon": true,
        "tag": "FiPlay",
        "size": "22px",
        "colorDark": "currentColor",
        "colorLight": "currentColor"
      }
    }
  }
}
```

La precedencia es plantilla → `site.backgroundEffects.overrides` → `site.backgroundEffects.themes[themeId]`. Los objetos internos se combinan; `layers` sustituye el array completo, por lo que debes incluir todas las capas que quieras conservar. El ejemplo sustituye la cuadrícula y las letras originales de Matrix Rain por una capa de caracteres personalizada. Los demás temas conservan sus capas y solo reciben los ajustes globales de velocidad y paralaje.

- Usa `site.backgroundEffects.enabled: false` para desactivar todos los fondos. Un `enabled: true` individual no anula este interruptor principal.
- Usa `themes[themeId].enabled: false` para desactivar el fondo de un tema.
- Usa `animation.enabled: false` y `parallax.enabled: false` para un fondo estático. `animation.speed` multiplica la velocidad; los valores menores producen movimientos más lentos.
- Cambia `count`, `colors`, `size`, `duration` y `opacity` por capa para ajustar densidad, paleta, tamaño, tiempo y visibilidad. Una cantidad de cero elimina la capa.
- Los temas sin `backgroundEffects` permanecen estáticos, salvo que añadas explícitamente un fondo habilitado con capas válidas mediante estas opciones.

### Controla la densidad en pantallas estrechas

`backgroundEffects.performance.mode` acepta `auto` o `full`, con la misma precedencia plantilla → ajustes globales → ajustes por tema. Los presets usan `auto` por defecto: todo el fondo comparte un límite de 8 partículas a partir de 768 píxeles CSS de ancho, o 4 por debajo de 768. Cada capa no vacía conserva al menos una partícula; un fondo personalizado con más capas que el límite mantiene ese mínimo. El resto se distribuye de forma determinista según la cantidad de cada capa. `full` muestra todas las partículas configuradas. Los colores, formas, trayectorias, desenfoque/brillo, velocidad y semillas deterministas no cambian.

Por ejemplo, añade `"performance": { "mode": "full" }` dentro de `site.backgroundEffects.overrides` para conservar toda la densidad en todos los temas, o dentro de `site.backgroundEffects.themes[themeId]` para un tema. Un ajuste explícito de `layers` sin modo de rendimiento conserva sus cantidades con `full`; elige `auto` explícitamente para reducir también capas personalizadas. La capa Matrix de 12 caracteres del ejemplo conserva así su cantidad completa.

Las partículas omitidas por `auto` permanecen montadas, pero ocultas. Su animación nativa se crea solo cuando aparecen por primera vez; las animaciones ya inicializadas se pausan y conservan su fase al redimensionar. Esto reduce el trabajo inicial y la densidad visible sin cambiar la velocidad del movimiento. Los eventos de puntero, desplazamiento y redimensionamiento comparten como máximo una actualización pendiente por cuadro de animación para el paralaje; sin eventos no hay un ciclo continuo de consulta. Pausa, movimiento reducido y pestaña oculta siguen funcionando en ambos modos. Prueba animación y desplazamiento con el viewport previsto; la opción no promete una tasa de fotogramas específica en todos los dispositivos.

### Pausar desde el menú de navegación

El control de pausa/reanudación aparece junto al candado de navegación en el menú de documentación, incluida la barra lateral contraída y el menú móvil. Las páginas de búsqueda lo muestran en su cabecera. La pausa manual se conserva al abrir o cerrar menús y al cambiar de tema; utiliza Reanudar para continuar. Las protecciones de movimiento reducido y pestaña oculta siguen teniendo prioridad.

`site.backgroundEffects.overrides.accessibility.showPauseButton` tiene el valor explícito `true` por defecto. Define `false` para ocultar solo el control; esto no detiene la animación. Desactiva todos los fondos con el interruptor general `site.backgroundEffects.enabled: false`. Personaliza `site.icons.backgroundAnimationPause` (`FiPause`) y `backgroundAnimationResume` (`FiPlay`) de forma independiente mediante `reactIcon`, `tag`, `size`, `colorDark` y `colorLight`. Los valores predeterminados son iconos, 22px y `currentColor`; `reactIcon: false` muestra el texto localizado de la acción y conserva su nombre accesible.

### Campos del fondo y las capas

| Campo | Significado e intervalo aceptado |
| --- | --- |
| `enabled`, `surface`, `opacity` | Habilita el fondo, define su color/degradado CSS y la opacidad total de 0 a 1 |
| `animation.enabled`, `animation.speed` | Movimiento automático; multiplicador de velocidad entre 0,05 y 4 |
| `performance.mode` | `auto` adapta la densidad visible al viewport; `full` conserva todas las partículas configuradas |
| `parallax.enabled` | Profundidad con el puntero/desplazamiento, independiente del movimiento automático |
| `parallax.pointer`, `parallax.scroll` | Desplazamiento del puntero de 0 a 80 px; proporción de desplazamiento de 0 a 0,3 |
| `accessibility.reducedMotion` | `static` mantiene una composición inmóvil; `hide` la oculta cuando se solicita movimiento reducido |
| `accessibility.showPauseButton` | Muestra el control de pausa/reanudación; habilitado en los 190 presets animados |
| `layers[].id`, `kind` | ID único y tipo `stars`, `streaks`, `matrix`, `orbs`, `grid` o `waves` |
| `count`, `colors`, `opacity` | 0–80 elementos, hasta 8 colores CSS y opacidad de capa de 0 a 1 |
| `size.min/max`, `duration.min/max` | Tamaño en px (0,5–800) y duración en segundos (2–120) |
| `travel.x/y`, `position.x/y` | Recorrido en vw/vh (−200–200); posición inicial porcentual (−100–100) |
| `blur`, `glow`, `rotation`, `depth` | Desenfoque/brillo de 0–80 px, rotación de −360–360 grados y profundidad de 0–2 |
| `length` | Longitud de los rastros entre 1 y 500 px |
| `characters`, `rows` | Alfabeto Matrix y 1–48 caracteres por columna |
| `seed` | Entero entre 0 y 2147483647 para una distribución repetible de partículas |

Se utilizan hasta 8 capas y 200 elementos configurados. Se omiten tipos/IDs inválidos e IDs duplicados; los números finitos fuera del intervalo se limitan y los valores numéricos inválidos usan los predeterminados. Para dispositivos modestos, reduce cantidades y desenfoque y utiliza movimientos lentos. Conserva la legibilidad de textos y controles y mantén el botón de pausa en fondos continuos. La preferencia de movimiento reducido se aplica aunque la animación esté habilitada en JSON.

Los colores aceptan valores CSS como hexadecimal, `rgb(...)` o `var(--primary)`. Una lista ausente/vacía utiliza `var(--primary)` y `var(--secondary)`, siguiendo la paleta activa. Los textos pierden espacios en los extremos y se limitan a 2048 caracteres; los intervalos min/max invertidos se ordenan automáticamente. Cantidades, filas y semillas se convierten en enteros. Un fondo habilitado necesita al menos una capa válida; la animación automática y el paralaje se habilitan cuando se omiten sus opciones en ese fondo.

### Creación de temas y compatibilidad

En este repositorio, añade el preset al archivo de su familia en `gitpagelayouts/source/layouts/`, con sus metadatos, colores y `overrides.backgroundEffects`. Un fondo se describe una vez para la familia: un texto de `overrides` indica un color de la paleta como `{primary}`, o como `{primary|0.5}` para una transparencia, y el segundo layout de la familia indica el primero por su id en `extends` y escribe solo lo que cambia, como la opacidad de una capa. `pnpm run layouts:sync` une los archivos en `gitpagelayouts/config.json`, expande la plantilla, documenta el tema y compila el mismo fondo/paleta en los datos incluidos en la CLI. No edites `cli/data/animated-layouts.mjs` directamente. La plantilla generada usa `backgroundEffects` en su raíz, separado de `animations`.

El catálogo oficial y `npx @gitpagedocs/cli --layoutconfig` ofrecen los mismos 254 temas, incluidos los 190 presets animados. Las configuraciones antiguas y los 174 temas ya publicados siguen funcionando. Los visores antiguos sin soporte para fondos siguen utilizando los colores y componentes normales de la plantilla.

El servidor de desarrollo y el build muestran el `gitpagelayouts/` del checkout antes que los layouts oficiales, así que un cambio se puede ver antes de publicarlo. Cuando falta uno de esos archivos o está dañado, se muestran los layouts oficiales y un mensaje indica el archivo.

> Versión: 0.0.50
