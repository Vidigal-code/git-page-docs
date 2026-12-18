# Dune Sapphire Dark

Sapphire night over amber dunes (dark)

| Field | Value |
| --- | --- |
| Id | `dune-sapphire-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/dune-sapphire-dark.json`](../templates/dune-sapphire-dark.json) |
| Light/dark pairing | Paired light/dark group: `dune-sapphire` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0F151D` |
| `primary` | `#93C5FD` |
| `secondary` | `#FCD34D` |
| `text` | `#F1F4F9` |
| `textSecondary` | `#BEC6D0` |
| `cardBackground` | `#1E252F` |
| `cardBorder` | `#464E59` |
| `error` | `#FDA4AF` |
| `success` | `#86EFAC` |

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
| `dune-sapphire-waves-1` | `waves` | 5 | `#93C5FD`, `#FCD34D` |
| `dune-sapphire-orbs-2` | `orbs` | 2 | `#93C5FD`, `#FCD34D` |
| `dune-sapphire-stars-3` | `stars` | 22 | `#93C5FD`, `#FCD34D` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 74% 22%, #1E252F 0%, #0F151D 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.65
  },
  "parallax": {
    "enabled": true,
    "pointer": 15,
    "scroll": 0.04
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
      "id": "dune-sapphire-waves-1",
      "kind": "waves",
      "count": 5,
      "colors": [
        "#93C5FD",
        "#FCD34D"
      ],
      "opacity": 0.18,
      "size": {
        "min": 338,
        "max": 606
      },
      "duration": {
        "min": 47,
        "max": 80
      },
      "travel": {
        "x": 21,
        "y": 6
      },
      "position": {
        "x": 35,
        "y": -1
      },
      "blur": 0,
      "glow": 1,
      "rotation": 3,
      "depth": 0.95,
      "seed": 205700
    },
    {
      "id": "dune-sapphire-orbs-2",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#93C5FD",
        "#FCD34D"
      ],
      "opacity": 0.11,
      "size": {
        "min": 194,
        "max": 454
      },
      "duration": {
        "min": 46,
        "max": 70
      },
      "travel": {
        "x": 15,
        "y": -2
      },
      "position": {
        "x": -8,
        "y": -5
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 0.79,
      "seed": 205719
    },
    {
      "id": "dune-sapphire-stars-3",
      "kind": "stars",
      "count": 22,
      "colors": [
        "#93C5FD",
        "#FCD34D"
      ],
      "opacity": 0.46,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 49,
        "max": 86
      },
      "travel": {
        "x": 10,
        "y": -14
      },
      "position": {
        "x": 1,
        "y": 13
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.46,
      "seed": 205738
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "dune-sapphire-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=dune-sapphire-dark`.
