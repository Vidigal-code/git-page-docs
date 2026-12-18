# Opal Ember Dark

Opal haze warmed by distant embers (dark)

| Field | Value |
| --- | --- |
| Id | `opal-ember-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/opal-ember-dark.json`](../templates/opal-ember-dark.json) |
| Light/dark pairing | Paired light/dark group: `opal-ember` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0F1A1D` |
| `primary` | `#67E8F9` |
| `secondary` | `#FDBA74` |
| `text` | `#F1F8F9` |
| `textSecondary` | `#BECDD0` |
| `cardBackground` | `#1E2C2F` |
| `cardBorder` | `#465559` |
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
| `opal-ember-orbs-1` | `orbs` | 4 | `#67E8F9`, `#FDBA74` |
| `opal-ember-stars-2` | `stars` | 27 | `#67E8F9`, `#FDBA74` |
| `opal-ember-waves-3` | `waves` | 5 | `#67E8F9`, `#FDBA74` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 68% 10%, #1E2C2F 0%, #0F1A1D 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.56
  },
  "parallax": {
    "enabled": true,
    "pointer": 20,
    "scroll": 0.042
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
      "id": "opal-ember-orbs-1",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#67E8F9",
        "#FDBA74"
      ],
      "opacity": 0.11,
      "size": {
        "min": 246,
        "max": 480
      },
      "duration": {
        "min": 46,
        "max": 76
      },
      "travel": {
        "x": 15,
        "y": 0
      },
      "position": {
        "x": 30,
        "y": 17
      },
      "blur": 44,
      "glow": 0,
      "rotation": 0,
      "depth": 0.64,
      "seed": 205900
    },
    {
      "id": "opal-ember-stars-2",
      "kind": "stars",
      "count": 27,
      "colors": [
        "#67E8F9",
        "#FDBA74"
      ],
      "opacity": 0.46,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 60,
        "max": 96
      },
      "travel": {
        "x": 24,
        "y": -10
      },
      "position": {
        "x": 32,
        "y": -4
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.78,
      "seed": 205919
    },
    {
      "id": "opal-ember-waves-3",
      "kind": "waves",
      "count": 5,
      "colors": [
        "#67E8F9",
        "#FDBA74"
      ],
      "opacity": 0.21,
      "size": {
        "min": 380,
        "max": 639
      },
      "duration": {
        "min": 54,
        "max": 76
      },
      "travel": {
        "x": 20,
        "y": 6
      },
      "position": {
        "x": 3,
        "y": 21
      },
      "blur": 0,
      "glow": 0,
      "rotation": 13,
      "depth": 0.71,
      "seed": 205938
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "opal-ember-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=opal-ember-dark`.
