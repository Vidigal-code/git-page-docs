# Papaya Breeze Dark

Papaya glow with a fresh green breeze (dark)

| Field | Value |
| --- | --- |
| Id | `papaya-breeze-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/papaya-breeze-dark.json`](../templates/papaya-breeze-dark.json) |
| Light/dark pairing | Paired light/dark group: `papaya-breeze` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#1D150F` |
| `primary` | `#FDBA74` |
| `secondary` | `#BEF264` |
| `text` | `#F9F4F1` |
| `textSecondary` | `#D0C6BE` |
| `cardBackground` | `#2F251E` |
| `cardBorder` | `#594E46` |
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
| `papaya-breeze-orbs-1` | `orbs` | 4 | `#FDBA74`, `#BEF264` |
| `papaya-breeze-stars-2` | `stars` | 26 | `#FDBA74`, `#BEF264` |
| `papaya-breeze-waves-3` | `waves` | 3 | `#FDBA74`, `#BEF264` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 74% 22%, #2F251E 0%, #1D150F 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.58
  },
  "parallax": {
    "enabled": true,
    "pointer": 22,
    "scroll": 0.038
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
      "id": "papaya-breeze-orbs-1",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#FDBA74",
        "#BEF264"
      ],
      "opacity": 0.15,
      "size": {
        "min": 234,
        "max": 404
      },
      "duration": {
        "min": 42,
        "max": 72
      },
      "travel": {
        "x": 14,
        "y": 7
      },
      "position": {
        "x": 22,
        "y": -3
      },
      "blur": 51,
      "glow": 0,
      "rotation": 0,
      "depth": 0.7,
      "seed": 206800
    },
    {
      "id": "papaya-breeze-stars-2",
      "kind": "stars",
      "count": 26,
      "colors": [
        "#FDBA74",
        "#BEF264"
      ],
      "opacity": 0.43,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 65,
        "max": 89
      },
      "travel": {
        "x": 15,
        "y": -8
      },
      "position": {
        "x": 24,
        "y": 15
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.46,
      "seed": 206819
    },
    {
      "id": "papaya-breeze-waves-3",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#FDBA74",
        "#BEF264"
      ],
      "opacity": 0.18,
      "size": {
        "min": 334,
        "max": 646
      },
      "duration": {
        "min": 55,
        "max": 76
      },
      "travel": {
        "x": 17,
        "y": 8
      },
      "position": {
        "x": 36,
        "y": 4
      },
      "blur": 0,
      "glow": 0,
      "rotation": -2,
      "depth": 0.69,
      "seed": 206838
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "papaya-breeze-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=papaya-breeze-dark`.
