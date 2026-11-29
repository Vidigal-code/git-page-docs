# Chrome Ripple Light

Polished ripple bands with metallic glints (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `chrome-ripple-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/chrome-ripple-light.json`](../templates/chrome-ripple-light.json) |
| Light/dark pairing | Paired light/dark group: `chrome-ripple` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F2F6F8` |
| `primary` | `#24627A` |
| `secondary` | `#A04C7B` |
| `text` | `#17283A` |
| `textSecondary` | `#526478` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#CAD9DF` |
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
| `chrome-ripple-waves-1` | `waves` | 3 | `#24627A`, `#A04C7B` |
| `chrome-ripple-streaks-2` | `streaks` | 7 | `#24627A` |
| `chrome-ripple-orbs-3` | `orbs` | 2 | `#A04C7B` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 75% 12%, #EEEEF2 0%, #F2F6F8 78%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.5
  },
  "parallax": {
    "enabled": true,
    "pointer": 12,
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
      "id": "chrome-ripple-waves-1",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#24627A",
        "#A04C7B"
      ],
      "opacity": 0.124,
      "size": {
        "min": 300,
        "max": 540
      },
      "duration": {
        "min": 42,
        "max": 70
      },
      "travel": {
        "x": 18,
        "y": 4
      },
      "position": {
        "x": 4,
        "y": -5
      },
      "blur": 0,
      "glow": 0,
      "rotation": 9,
      "depth": 1.1,
      "seed": 202800
    },
    {
      "id": "chrome-ripple-streaks-2",
      "kind": "streaks",
      "count": 7,
      "colors": [
        "#24627A"
      ],
      "opacity": 0.186,
      "size": {
        "min": 2,
        "max": 5
      },
      "duration": {
        "min": 55,
        "max": 85
      },
      "travel": {
        "x": -8,
        "y": 15
      },
      "position": {
        "x": 2,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": -18,
      "depth": 0.55,
      "seed": 202819,
      "length": 120
    },
    {
      "id": "chrome-ripple-orbs-3",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#A04C7B"
      ],
      "opacity": 0.099,
      "size": {
        "min": 180,
        "max": 300
      },
      "duration": {
        "min": 70,
        "max": 100
      },
      "travel": {
        "x": 7,
        "y": -5
      },
      "position": {
        "x": -5,
        "y": 7
      },
      "blur": 55,
      "glow": 0,
      "rotation": 0,
      "depth": 0.35,
      "seed": 202838
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "chrome-ripple-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=chrome-ripple-light`.
