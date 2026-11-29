# Kinetic Ink Light

Editorial ink trails moving through soft waves (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `kinetic-ink-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/kinetic-ink-light.json`](../templates/kinetic-ink-light.json) |
| Light/dark pairing | Paired light/dark group: `kinetic-ink` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F7F8FA` |
| `primary` | `#376BA4` |
| `secondary` | `#B44B61` |
| `text` | `#172436` |
| `textSecondary` | `#46566A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#C9D7E6` |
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
| `kinetic-ink-streaks-1` | `streaks` | 14 | `#376BA4`, `#B44B61` |
| `kinetic-ink-waves-2` | `waves` | 5 | `#376BA4`, `#B44B61` |
| `kinetic-ink-orbs-3` | `orbs` | 2 | `#376BA4`, `#B44B61` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 55% 15%, #FFFFFF 0%, #F7F8FA 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.69
  },
  "parallax": {
    "enabled": true,
    "pointer": 20,
    "scroll": 0.055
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
      "id": "kinetic-ink-streaks-1",
      "kind": "streaks",
      "count": 14,
      "colors": [
        "#376BA4",
        "#B44B61"
      ],
      "opacity": 0.272,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 37,
        "max": 66
      },
      "travel": {
        "x": 26,
        "y": -75
      },
      "position": {
        "x": -12,
        "y": 13
      },
      "blur": 0,
      "glow": 5,
      "rotation": 22,
      "depth": 0.55,
      "seed": 10818,
      "length": 51
    },
    {
      "id": "kinetic-ink-waves-2",
      "kind": "waves",
      "count": 5,
      "colors": [
        "#376BA4",
        "#B44B61"
      ],
      "opacity": 0.143,
      "size": {
        "min": 300,
        "max": 698
      },
      "duration": {
        "min": 43,
        "max": 78
      },
      "travel": {
        "x": 31,
        "y": 12
      },
      "position": {
        "x": 11,
        "y": 26
      },
      "blur": 0,
      "glow": 2,
      "rotation": -10,
      "depth": 0.97,
      "seed": 10837
    },
    {
      "id": "kinetic-ink-orbs-3",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#376BA4",
        "#B44B61"
      ],
      "opacity": 0.063,
      "size": {
        "min": 180,
        "max": 448
      },
      "duration": {
        "min": 41,
        "max": 72
      },
      "travel": {
        "x": 16,
        "y": 12
      },
      "position": {
        "x": 34,
        "y": 4
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 1.39,
      "seed": 10856
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "kinetic-ink-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=kinetic-ink-light`.
