# Tidal Glass Light

Clear tidal swells under drifting glass light (light)

| Field | Value |
| --- | --- |
| Id | `tidal-glass-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/tidal-glass-light.json`](../templates/tidal-glass-light.json) |
| Light/dark pairing | Paired light/dark group: `tidal-glass` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5F9FB` |
| `primary` | `#25759B` |
| `secondary` | `#2940AE` |
| `text` | `#1A272E` |
| `textSecondary` | `#4A585E` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4E1E8` |
| `error` | `#B91C1C` |
| `success` | `#157E3C` |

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
| `tidal-glass-waves-1` | `waves` | 3 | `#25759B`, `#2940AE` |
| `tidal-glass-orbs-2` | `orbs` | 3 | `#25759B`, `#2940AE` |
| `tidal-glass-stars-3` | `stars` | 23 | `#25759B`, `#2940AE` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 55% 22%, #FFFFFF 0%, #F5F9FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.49
  },
  "parallax": {
    "enabled": true,
    "pointer": 19,
    "scroll": 0.047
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
      "id": "tidal-glass-waves-1",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#25759B",
        "#2940AE"
      ],
      "opacity": 0.109,
      "size": {
        "min": 380,
        "max": 640
      },
      "duration": {
        "min": 52,
        "max": 85
      },
      "travel": {
        "x": 22,
        "y": 7
      },
      "position": {
        "x": 24,
        "y": 0
      },
      "blur": 0,
      "glow": 1,
      "rotation": -10,
      "depth": 0.68,
      "seed": 203000
    },
    {
      "id": "tidal-glass-orbs-2",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#25759B",
        "#2940AE"
      ],
      "opacity": 0.07,
      "size": {
        "min": 240,
        "max": 442
      },
      "duration": {
        "min": 49,
        "max": 73
      },
      "travel": {
        "x": 10,
        "y": -8
      },
      "position": {
        "x": 33,
        "y": 15
      },
      "blur": 55,
      "glow": 0,
      "rotation": 0,
      "depth": 1.1,
      "seed": 203019
    },
    {
      "id": "tidal-glass-stars-3",
      "kind": "stars",
      "count": 23,
      "colors": [
        "#25759B",
        "#2940AE"
      ],
      "opacity": 0.262,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 59,
        "max": 82
      },
      "travel": {
        "x": 3,
        "y": -11
      },
      "position": {
        "x": 36,
        "y": 5
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.55,
      "seed": 203038
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "tidal-glass-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=tidal-glass-light`.
