# Rust Mesa Light

Rust mesas with a cool desert wind (light)

| Field | Value |
| --- | --- |
| Id | `rust-mesa-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/rust-mesa-light.json`](../templates/rust-mesa-light.json) |
| Light/dark pairing | Paired light/dark group: `rust-mesa` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FBF7F5` |
| `primary` | `#996024` |
| `secondary` | `#1D7A6C` |
| `text` | `#2E211A` |
| `textSecondary` | `#5E514A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E8DBD4` |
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
| `rust-mesa-waves-1` | `waves` | 5 | `#996024`, `#1D7A6C` |
| `rust-mesa-streaks-2` | `streaks` | 7 | `#996024`, `#1D7A6C` |
| `rust-mesa-orbs-3` | `orbs` | 4 | `#996024`, `#1D7A6C` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 40% 22%, #FFFFFF 0%, #FBF7F5 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.6
  },
  "parallax": {
    "enabled": true,
    "pointer": 17,
    "scroll": 0.041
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
      "id": "rust-mesa-waves-1",
      "kind": "waves",
      "count": 5,
      "colors": [
        "#996024",
        "#1D7A6C"
      ],
      "opacity": 0.115,
      "size": {
        "min": 323,
        "max": 628
      },
      "duration": {
        "min": 48,
        "max": 77
      },
      "travel": {
        "x": 11,
        "y": 11
      },
      "position": {
        "x": 28,
        "y": 3
      },
      "blur": 0,
      "glow": 2,
      "rotation": 11,
      "depth": 0.92,
      "seed": 204600
    },
    {
      "id": "rust-mesa-streaks-2",
      "kind": "streaks",
      "count": 7,
      "colors": [
        "#996024",
        "#1D7A6C"
      ],
      "opacity": 0.192,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 53,
        "max": 88
      },
      "travel": {
        "x": -7,
        "y": 16
      },
      "position": {
        "x": 2,
        "y": -3
      },
      "blur": 0,
      "glow": 0,
      "rotation": -19,
      "depth": 0.75,
      "seed": 204619,
      "length": 103
    },
    {
      "id": "rust-mesa-orbs-3",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#996024",
        "#1D7A6C"
      ],
      "opacity": 0.096,
      "size": {
        "min": 188,
        "max": 462
      },
      "duration": {
        "min": 47,
        "max": 74
      },
      "travel": {
        "x": 16,
        "y": -3
      },
      "position": {
        "x": -1,
        "y": -2
      },
      "blur": 56,
      "glow": 0,
      "rotation": 0,
      "depth": 0.95,
      "seed": 204638
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "rust-mesa-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=rust-mesa-light`.
