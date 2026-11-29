# Satellite Echo Dark

Quiet radial haze and distant star signals (dark; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `satellite-echo-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/satellite-echo-dark.json`](../templates/satellite-echo-dark.json) |
| Light/dark pairing | Paired light/dark group: `satellite-echo` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0B1825` |
| `primary` | `#7DD3FC` |
| `secondary` | `#FDE68A` |
| `text` | `#F2F7FC` |
| `textSecondary` | `#C1CCD8` |
| `cardBackground` | `#1F2A36` |
| `cardBorder` | `#464F59` |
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
| `satellite-echo-orbs-1` | `orbs` | 6 | `#7DD3FC`, `#FDE68A` |
| `satellite-echo-stars-2` | `stars` | 26 | `#7DD3FC`, `#FDE68A` |
| `satellite-echo-stars-3` | `stars` | 13 | `#7DD3FC`, `#FDE68A` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 55% 15%, #1F2A36 0%, #0B1825 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.69
  },
  "parallax": {
    "enabled": true,
    "pointer": 20,
    "scroll": 0.055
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
      "id": "satellite-echo-orbs-1",
      "kind": "orbs",
      "count": 6,
      "colors": [
        "#7DD3FC",
        "#FDE68A"
      ],
      "opacity": 0.16,
      "size": {
        "min": 180,
        "max": 448
      },
      "duration": {
        "min": 42,
        "max": 68
      },
      "travel": {
        "x": 14,
        "y": 12
      },
      "position": {
        "x": 9,
        "y": 20
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 0.55,
      "seed": 10414
    },
    {
      "id": "satellite-echo-stars-2",
      "kind": "stars",
      "count": 26,
      "colors": [
        "#7DD3FC",
        "#FDE68A"
      ],
      "opacity": 0.48,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 46,
        "max": 78
      },
      "travel": {
        "x": 19,
        "y": -14
      },
      "position": {
        "x": 32,
        "y": -2
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.97,
      "seed": 10433
    },
    {
      "id": "satellite-echo-stars-3",
      "kind": "stars",
      "count": 13,
      "colors": [
        "#7DD3FC",
        "#FDE68A"
      ],
      "opacity": 0.278,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 46,
        "max": 78
      },
      "travel": {
        "x": 24,
        "y": -14
      },
      "position": {
        "x": -10,
        "y": 11
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 1.39,
      "seed": 10452
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "satellite-echo-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=satellite-echo-dark`.
