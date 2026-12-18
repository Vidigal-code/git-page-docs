# Willow Stream Light

Willow greens over a running stream (light)

| Field | Value |
| --- | --- |
| Id | `willow-stream-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/willow-stream-light.json`](../templates/willow-stream-light.json) |
| Light/dark pairing | Paired light/dark group: `willow-stream` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F7FBF5` |
| `primary` | `#56781C` |
| `secondary` | `#1D7C6D` |
| `text` | `#222E1A` |
| `textSecondary` | `#525E4A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#DCE8D4` |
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
| `willow-stream-waves-1` | `waves` | 4 | `#56781C`, `#1D7C6D` |
| `willow-stream-streaks-2` | `streaks` | 8 | `#56781C`, `#1D7C6D` |
| `willow-stream-orbs-3` | `orbs` | 2 | `#56781C`, `#1D7C6D` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 22% 14%, #FFFFFF 0%, #F7FBF5 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.61
  },
  "parallax": {
    "enabled": true,
    "pointer": 22,
    "scroll": 0.039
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
      "id": "willow-stream-waves-1",
      "kind": "waves",
      "count": 4,
      "colors": [
        "#56781C",
        "#1D7C6D"
      ],
      "opacity": 0.109,
      "size": {
        "min": 330,
        "max": 612
      },
      "duration": {
        "min": 47,
        "max": 79
      },
      "travel": {
        "x": 18,
        "y": 8
      },
      "position": {
        "x": 32,
        "y": -5
      },
      "blur": 0,
      "glow": 2,
      "rotation": 2,
      "depth": 1.19,
      "seed": 205800
    },
    {
      "id": "willow-stream-streaks-2",
      "kind": "streaks",
      "count": 8,
      "colors": [
        "#56781C",
        "#1D7C6D"
      ],
      "opacity": 0.166,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 55,
        "max": 84
      },
      "travel": {
        "x": -9,
        "y": 13
      },
      "position": {
        "x": 10,
        "y": 17
      },
      "blur": 0,
      "glow": 0,
      "rotation": -16,
      "depth": 0.59,
      "seed": 205819,
      "length": 117
    },
    {
      "id": "willow-stream-orbs-3",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#56781C",
        "#1D7C6D"
      ],
      "opacity": 0.09,
      "size": {
        "min": 197,
        "max": 462
      },
      "duration": {
        "min": 47,
        "max": 71
      },
      "travel": {
        "x": 15,
        "y": 8
      },
      "position": {
        "x": 20,
        "y": 11
      },
      "blur": 45,
      "glow": 0,
      "rotation": 0,
      "depth": 0.66,
      "seed": 205838
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "willow-stream-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=willow-stream-light`.
