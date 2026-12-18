# Rust Mesa Dark

Rust mesas with a cool desert wind (dark)

| Field | Value |
| --- | --- |
| Id | `rust-mesa-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/rust-mesa-dark.json`](../templates/rust-mesa-dark.json) |
| Light/dark pairing | Paired light/dark group: `rust-mesa` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#1D140F` |
| `primary` | `#FDBA74` |
| `secondary` | `#5EEAD4` |
| `text` | `#F9F4F1` |
| `textSecondary` | `#D0C5BE` |
| `cardBackground` | `#2F241E` |
| `cardBorder` | `#594D46` |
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
| `rust-mesa-waves-1` | `waves` | 5 | `#FDBA74`, `#5EEAD4` |
| `rust-mesa-streaks-2` | `streaks` | 7 | `#FDBA74`, `#5EEAD4` |
| `rust-mesa-orbs-3` | `orbs` | 4 | `#FDBA74`, `#5EEAD4` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 40% 22%, #2F241E 0%, #1D140F 82%)",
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
        "#FDBA74",
        "#5EEAD4"
      ],
      "opacity": 0.18,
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
        "#FDBA74",
        "#5EEAD4"
      ],
      "opacity": 0.3,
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
        "#FDBA74",
        "#5EEAD4"
      ],
      "opacity": 0.15,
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
{ "site": { "defaultTheme": "rust-mesa-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=rust-mesa-dark`.
