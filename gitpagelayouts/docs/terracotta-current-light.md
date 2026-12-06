# Terracotta Current Light

Earthy currents and rounded clay light (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `terracotta-current-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/terracotta-current-light.json`](../templates/terracotta-current-light.json) |
| Light/dark pairing | Paired light/dark group: `terracotta-current` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FBF6F1` |
| `primary` | `#A34C37` |
| `secondary` | `#477960` |
| `text` | `#302620` |
| `textSecondary` | `#66584F` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E9D4CF` |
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
| `terracotta-current-waves-1` | `waves` | 3 | `#A34C37` |
| `terracotta-current-orbs-2` | `orbs` | 4 | `#477960` |
| `terracotta-current-stars-3` | `stars` | 10 | `#A34C37`, `#477960` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 72% 14%, #F3F0EA 0%, #FBF6F1 78%)",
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
        "#A34C37"
      ],
      "opacity": 0.118,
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
        "#477960"
      ],
      "opacity": 0.13,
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
        "#A34C37",
        "#477960"
      ],
      "opacity": 0.229,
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
{ "site": { "defaultTheme": "terracotta-current-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=terracotta-current-light`.
