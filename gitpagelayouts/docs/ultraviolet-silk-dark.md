# Ultraviolet Silk Dark

Flowing violet folds with fine light trails (dark; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `ultraviolet-silk-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/ultraviolet-silk-dark.json`](../templates/ultraviolet-silk-dark.json) |
| Light/dark pairing | Paired light/dark group: `ultraviolet-silk` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#160F25` |
| `primary` | `#C4B5FD` |
| `secondary` | `#F0ABFC` |
| `text` | `#F2F7FC` |
| `textSecondary` | `#C1CCD8` |
| `cardBackground` | `#292236` |
| `cardBorder` | `#4E4959` |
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
| `ultraviolet-silk-waves-1` | `waves` | 6 | `#C4B5FD`, `#F0ABFC` |
| `ultraviolet-silk-streaks-2` | `streaks` | 15 | `#C4B5FD`, `#F0ABFC` |
| `ultraviolet-silk-orbs-3` | `orbs` | 2 | `#C4B5FD`, `#F0ABFC` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 40% 15%, #292236 0%, #160F25 82%)",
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
      "id": "ultraviolet-silk-waves-1",
      "kind": "waves",
      "count": 6,
      "colors": [
        "#C4B5FD",
        "#F0ABFC"
      ],
      "opacity": 0.21,
      "size": {
        "min": 300,
        "max": 674
      },
      "duration": {
        "min": 43,
        "max": 80
      },
      "travel": {
        "x": 31,
        "y": 12
      },
      "position": {
        "x": -2,
        "y": 13
      },
      "blur": 0,
      "glow": 2,
      "rotation": -13,
      "depth": 0.55,
      "seed": 10313
    },
    {
      "id": "ultraviolet-silk-streaks-2",
      "kind": "streaks",
      "count": 15,
      "colors": [
        "#C4B5FD",
        "#F0ABFC"
      ],
      "opacity": 0.4,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 37,
        "max": 68
      },
      "travel": {
        "x": 16,
        "y": -75
      },
      "position": {
        "x": 21,
        "y": 26
      },
      "blur": 0,
      "glow": 5,
      "rotation": -2,
      "depth": 0.97,
      "seed": 10332,
      "length": 51
    },
    {
      "id": "ultraviolet-silk-orbs-3",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#C4B5FD",
        "#F0ABFC"
      ],
      "opacity": 0.093,
      "size": {
        "min": 180,
        "max": 424
      },
      "duration": {
        "min": 41,
        "max": 74
      },
      "travel": {
        "x": 21,
        "y": 12
      },
      "position": {
        "x": 44,
        "y": 4
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 1.39,
      "seed": 10351
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "ultraviolet-silk-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=ultraviolet-silk-dark`.
