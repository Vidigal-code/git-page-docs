# Quantum Filament Dark

Fine luminous filaments over a technical mesh (dark; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `quantum-filament-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/quantum-filament-dark.json`](../templates/quantum-filament-dark.json) |
| Light/dark pairing | Paired light/dark group: `quantum-filament` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0D1220` |
| `primary` | `#67E8F9` |
| `secondary` | `#A5B4FC` |
| `text` | `#EAF2FA` |
| `textSecondary` | `#B8C8D5` |
| `cardBackground` | `#232734` |
| `cardBorder` | `#2C5B6A` |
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
| `quantum-filament-streaks-1` | `streaks` | 8 | `#67E8F9` |
| `quantum-filament-grid-2` | `grid` | 1 | `#A5B4FC` |
| `quantum-filament-stars-3` | `stars` | 12 | `#67E8F9`, `#A5B4FC` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 68% 12%, #22293F 0%, #0D1220 78%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.6
  },
  "parallax": {
    "enabled": true,
    "pointer": 16,
    "scroll": 0.05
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
      "id": "quantum-filament-streaks-1",
      "kind": "streaks",
      "count": 8,
      "colors": [
        "#67E8F9"
      ],
      "opacity": 0.29,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 45,
        "max": 74
      },
      "travel": {
        "x": 15,
        "y": -10
      },
      "position": {
        "x": -5,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": -32,
      "depth": 1.3,
      "seed": 203800,
      "length": 120
    },
    {
      "id": "quantum-filament-grid-2",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#A5B4FC"
      ],
      "opacity": 0.08,
      "size": {
        "min": 58,
        "max": 78
      },
      "duration": {
        "min": 78,
        "max": 110
      },
      "travel": {
        "x": 6,
        "y": 5
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": 12,
      "depth": 0.4,
      "seed": 203819
    },
    {
      "id": "quantum-filament-stars-3",
      "kind": "stars",
      "count": 12,
      "colors": [
        "#67E8F9",
        "#A5B4FC"
      ],
      "opacity": 0.41,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 62,
        "max": 92
      },
      "travel": {
        "x": -4,
        "y": -9
      },
      "position": {
        "x": 3,
        "y": -2
      },
      "blur": 0,
      "glow": 5,
      "rotation": 0,
      "depth": 0.8,
      "seed": 203838
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "quantum-filament-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=quantum-filament-dark`.
