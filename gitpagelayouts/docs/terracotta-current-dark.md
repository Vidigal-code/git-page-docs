# Terracotta Current Dark

Earthy currents and rounded clay light (dark; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `terracotta-current-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/terracotta-current-dark.json`](../templates/terracotta-current-dark.json) |
| Light/dark pairing | Paired light/dark group: `terracotta-current` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#241B1A` |
| `primary` | `#FDBA8C` |
| `secondary` | `#A7D7B5` |
| `text` | `#F9F1EB` |
| `textSecondary` | `#D3C0B8` |
| `cardBackground` | `#38302F` |
| `cardBorder` | `#6E5141` |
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
| `terracotta-current-waves-1` | `waves` | 3 | `#FDBA8C` |
| `terracotta-current-orbs-2` | `orbs` | 4 | `#A7D7B5` |
| `terracotta-current-stars-3` | `stars` | 10 | `#FDBA8C`, `#A7D7B5` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 72% 14%, #363530 0%, #241B1A 78%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.53
  },
  "parallax": {
    "enabled": true,
    "pointer": 13,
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
      "id": "terracotta-current-waves-1",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#FDBA8C"
      ],
      "opacity": 0.19,
      "size": {
        "min": 320,
        "max": 580
      },
      "duration": {
        "min": 55,
        "max": 90
      },
      "travel": {
        "x": -12,
        "y": 9
      },
      "position": {
        "x": 0,
        "y": 7
      },
      "blur": 0,
      "glow": 0,
      "rotation": 16,
      "depth": 1.15,
      "seed": 203600
    },
    {
      "id": "terracotta-current-orbs-2",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#A7D7B5"
      ],
      "opacity": 0.21,
      "size": {
        "min": 150,
        "max": 310
      },
      "duration": {
        "min": 66,
        "max": 100
      },
      "travel": {
        "x": 9,
        "y": -6
      },
      "position": {
        "x": -6,
        "y": -5
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 0.5,
      "seed": 203619
    },
    {
      "id": "terracotta-current-stars-3",
      "kind": "stars",
      "count": 10,
      "colors": [
        "#FDBA8C",
        "#A7D7B5"
      ],
      "opacity": 0.37,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 76,
        "max": 108
      },
      "travel": {
        "x": 3,
        "y": -8
      },
      "position": {
        "x": 4,
        "y": 0
      },
      "blur": 0,
      "glow": 5,
      "rotation": 0,
      "depth": 0.85,
      "seed": 203638
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "terracotta-current-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=terracotta-current-dark`.
