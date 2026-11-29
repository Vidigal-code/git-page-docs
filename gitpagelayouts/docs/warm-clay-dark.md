# Warm Clay Dark

Tactile earth layers in gentle parallax (dark; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `warm-clay-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/warm-clay-dark.json`](../templates/warm-clay-dark.json) |
| Light/dark pairing | Paired light/dark group: `warm-clay` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#211B1B` |
| `primary` | `#FCA5A5` |
| `secondary` | `#FCD8A8` |
| `text` | `#FFF8F1` |
| `textSecondary` | `#DECEC6` |
| `cardBackground` | `#332D2D` |
| `cardBorder` | `#565252` |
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
| `warm-clay-orbs-1` | `orbs` | 6 | `#FCA5A5`, `#FCD8A8` |
| `warm-clay-waves-2` | `waves` | 7 | `#FCA5A5`, `#FCD8A8` |
| `warm-clay-stars-3` | `stars` | 13 | `#FCA5A5`, `#FCD8A8` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 70% 15%, #332D2D 0%, #211B1B 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.76
  },
  "parallax": {
    "enabled": true,
    "pointer": 23,
    "scroll": 0.065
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
      "id": "warm-clay-orbs-1",
      "kind": "orbs",
      "count": 6,
      "colors": [
        "#FCA5A5",
        "#FCD8A8"
      ],
      "opacity": 0.16,
      "size": {
        "min": 180,
        "max": 472
      },
      "duration": {
        "min": 41,
        "max": 70
      },
      "travel": {
        "x": 21,
        "y": 12
      },
      "position": {
        "x": 43,
        "y": 13
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 0.55,
      "seed": 11323
    },
    {
      "id": "warm-clay-waves-2",
      "kind": "waves",
      "count": 7,
      "colors": [
        "#FCA5A5",
        "#FCD8A8"
      ],
      "opacity": 0.21,
      "size": {
        "min": 300,
        "max": 722
      },
      "duration": {
        "min": 43,
        "max": 76
      },
      "travel": {
        "x": 26,
        "y": 12
      },
      "position": {
        "x": 1,
        "y": 26
      },
      "blur": 0,
      "glow": 2,
      "rotation": -18,
      "depth": 0.97,
      "seed": 11342
    },
    {
      "id": "warm-clay-stars-3",
      "kind": "stars",
      "count": 13,
      "colors": [
        "#FCA5A5",
        "#FCD8A8"
      ],
      "opacity": 0.278,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 45,
        "max": 80
      },
      "travel": {
        "x": 31,
        "y": -14
      },
      "position": {
        "x": 24,
        "y": 4
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 1.39,
      "seed": 11361
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "warm-clay-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=warm-clay-dark`.
