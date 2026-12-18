# Honey Dusk Light

Honey light fading into violet dusk (light)

| Field | Value |
| --- | --- |
| Id | `honey-dusk-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/honey-dusk-light.json`](../templates/honey-dusk-light.json) |
| Light/dark pairing | Paired light/dark group: `honey-dusk` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FBF9F5` |
| `primary` | `#836B1F` |
| `secondary` | `#4429AE` |
| `text` | `#2E271A` |
| `textSecondary` | `#5E584A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E8E1D4` |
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
| `honey-dusk-orbs-1` | `orbs` | 2 | `#836B1F`, `#4429AE` |
| `honey-dusk-waves-2` | `waves` | 3 | `#836B1F`, `#4429AE` |
| `honey-dusk-stars-3` | `stars` | 15 | `#836B1F`, `#4429AE` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 74% 22%, #FFFFFF 0%, #FBF9F5 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.68
  },
  "parallax": {
    "enabled": true,
    "pointer": 13,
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
      "id": "honey-dusk-orbs-1",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#836B1F",
        "#4429AE"
      ],
      "opacity": 0.064,
      "size": {
        "min": 187,
        "max": 406
      },
      "duration": {
        "min": 45,
        "max": 74
      },
      "travel": {
        "x": 16,
        "y": -9
      },
      "position": {
        "x": 18,
        "y": -2
      },
      "blur": 54,
      "glow": 0,
      "rotation": 0,
      "depth": 1.03,
      "seed": 205400
    },
    {
      "id": "honey-dusk-waves-2",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#836B1F",
        "#4429AE"
      ],
      "opacity": 0.115,
      "size": {
        "min": 369,
        "max": 655
      },
      "duration": {
        "min": 51,
        "max": 79
      },
      "travel": {
        "x": 18,
        "y": 6
      },
      "position": {
        "x": 22,
        "y": 20
      },
      "blur": 0,
      "glow": 0,
      "rotation": 0,
      "depth": 1.22,
      "seed": 205419
    },
    {
      "id": "honey-dusk-stars-3",
      "kind": "stars",
      "count": 15,
      "colors": [
        "#836B1F",
        "#4429AE"
      ],
      "opacity": 0.294,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 60,
        "max": 95
      },
      "travel": {
        "x": 15,
        "y": -6
      },
      "position": {
        "x": -3,
        "y": 13
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.93,
      "seed": 205438
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "honey-dusk-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=honey-dusk-light`.
