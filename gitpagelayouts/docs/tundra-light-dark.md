# Tundra Light Dark

Low tundra light over a frozen grid (dark)

| Field | Value |
| --- | --- |
| Id | `tundra-light-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/tundra-light-dark.json`](../templates/tundra-light-dark.json) |
| Light/dark pairing | Paired light/dark group: `tundra-light` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0F181D` |
| `primary` | `#BAE6FD` |
| `secondary` | `#CBD5E1` |
| `text` | `#F1F6F9` |
| `textSecondary` | `#BEC9D0` |
| `cardBackground` | `#1E282F` |
| `cardBorder` | `#465259` |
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
| `tundra-light-grid-1` | `grid` | 1 | `#BAE6FD`, `#CBD5E1` |
| `tundra-light-waves-2` | `waves` | 3 | `#BAE6FD`, `#CBD5E1` |
| `tundra-light-stars-3` | `stars` | 12 | `#BAE6FD`, `#CBD5E1` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 74% 10%, #1E282F 0%, #0F181D 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.7
  },
  "parallax": {
    "enabled": true,
    "pointer": 21,
    "scroll": 0.056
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
      "id": "tundra-light-grid-1",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#BAE6FD",
        "#CBD5E1"
      ],
      "opacity": 0.08,
      "size": {
        "min": 52,
        "max": 65
      },
      "duration": {
        "min": 72,
        "max": 102
      },
      "travel": {
        "x": 8,
        "y": 6
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": -5,
      "depth": 0.51,
      "seed": 206700
    },
    {
      "id": "tundra-light-waves-2",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#BAE6FD",
        "#CBD5E1"
      ],
      "opacity": 0.19,
      "size": {
        "min": 330,
        "max": 600
      },
      "duration": {
        "min": 57,
        "max": 89
      },
      "travel": {
        "x": 22,
        "y": 7
      },
      "position": {
        "x": -12,
        "y": 4
      },
      "blur": 0,
      "glow": 2,
      "rotation": -8,
      "depth": 0.6,
      "seed": 206719
    },
    {
      "id": "tundra-light-stars-3",
      "kind": "stars",
      "count": 12,
      "colors": [
        "#BAE6FD",
        "#CBD5E1"
      ],
      "opacity": 0.37,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 45,
        "max": 84
      },
      "travel": {
        "x": 21,
        "y": -11
      },
      "position": {
        "x": 24,
        "y": 11
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.4,
      "seed": 206738
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "tundra-light-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=tundra-light-dark`.
