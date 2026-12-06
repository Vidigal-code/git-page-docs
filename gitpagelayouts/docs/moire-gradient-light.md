# Moire Gradient Light

Restrained interference bands with layered color (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `moire-gradient-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/moire-gradient-light.json`](../templates/moire-gradient-light.json) |
| Light/dark pairing | Paired light/dark group: `moire-gradient` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F6F7FB` |
| `primary` | `#505FB2` |
| `secondary` | `#147D78` |
| `text` | `#172436` |
| `textSecondary` | `#46566A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D0D4EA` |
| `error` | `#B91C1C` |
| `success` | `#15803D` |

## Typography

- Font family: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, Helvetica, Arial, sans-serif`

| Size token | Value |
| --- | --- |
| `small` | `0.875rem` |
| `base` | `1rem` |
| `medium` | `1.125rem` |
| `large` | `1.25rem` |
| `xlarge` | `2rem` |

## Animated background

This preset uses Motion for decorative depth and continuous movement. It respects reduced-motion preferences and includes a pause/resume control. Its palette and content remain usable without animation.

| Layer | Kind | Count | Colors |
| --- | --- | --- | --- |
| `moire-gradient-grid-1` | `grid` | 5 | `#505FB2`, `#147D78` |
| `moire-gradient-waves-2` | `waves` | 7 | `#505FB2`, `#147D78` |
| `moire-gradient-orbs-3` | `orbs` | 2 | `#505FB2`, `#147D78` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 40% 15%, #FFFFFF 0%, #F6F7FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.62
  },
  "parallax": {
    "enabled": true,
    "pointer": 17,
    "scroll": 0.045
  },
  "performance": {
    "mode": "auto"
  },
  "accessibility": {
    "reducedMotion": "static",
    "showPauseButton": true
  },
  "layers": [
    {
      "id": "moire-gradient-grid-1",
      "kind": "grid",
      "count": 5,
      "colors": [
        "#505FB2",
        "#147D78"
      ],
      "opacity": 0.116,
      "size": {
        "min": 250,
        "max": 524
      },
      "duration": {
        "min": 47,
        "max": 81
      },
      "travel": {
        "x": 23,
        "y": 12
      },
      "position": {
        "x": 42,
        "y": 6
      },
      "blur": 0,
      "glow": 1,
      "rotation": 15,
      "depth": 0.55,
      "seed": 10717
    },
    {
      "id": "moire-gradient-waves-2",
      "kind": "waves",
      "count": 7,
      "colors": [
        "#505FB2",
        "#147D78"
      ],
      "opacity": 0.143,
      "size": {
        "min": 300,
        "max": 674
      },
      "duration": {
        "min": 42,
        "max": 77
      },
      "travel": {
        "x": 28,
        "y": 12
      },
      "position": {
        "x": 0,
        "y": 19
      },
      "blur": 0,
      "glow": 2,
      "rotation": -17,
      "depth": 0.97,
      "seed": 10736
    },
    {
      "id": "moire-gradient-orbs-3",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#505FB2",
        "#147D78"
      ],
      "opacity": 0.063,
      "size": {
        "min": 180,
        "max": 424
      },
      "duration": {
        "min": 40,
        "max": 71
      },
      "travel": {
        "x": 13,
        "y": 12
      },
      "position": {
        "x": 23,
        "y": -3
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 1.39,
      "seed": 10755
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "moire-gradient-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=moire-gradient-light`.
