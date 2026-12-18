# Ember Orchard Light

Warm orchard dusk with slow embers (light)

| Field | Value |
| --- | --- |
| Id | `ember-orchard-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/ember-orchard-light.json`](../templates/ember-orchard-light.json) |
| Light/dark pairing | Paired light/dark group: `ember-orchard` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FBF7F5` |
| `primary` | `#996024` |
| `secondary` | `#AE2929` |
| `text` | `#2E201A` |
| `textSecondary` | `#5E504A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E8DAD4` |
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
| `ember-orchard-orbs-1` | `orbs` | 2 | `#996024`, `#AE2929` |
| `ember-orchard-stars-2` | `stars` | 23 | `#996024`, `#AE2929` |
| `ember-orchard-streaks-3` | `streaks` | 7 | `#996024`, `#AE2929` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 30% 10%, #FFFFFF 0%, #FBF7F5 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.54
  },
  "parallax": {
    "enabled": true,
    "pointer": 18,
    "scroll": 0.054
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
      "id": "ember-orchard-orbs-1",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#996024",
        "#AE2929"
      ],
      "opacity": 0.109,
      "size": {
        "min": 226,
        "max": 440
      },
      "duration": {
        "min": 47,
        "max": 69
      },
      "travel": {
        "x": 10,
        "y": -1
      },
      "position": {
        "x": 33,
        "y": 1
      },
      "blur": 54,
      "glow": 0,
      "rotation": 0,
      "depth": 1.09,
      "seed": 203100
    },
    {
      "id": "ember-orchard-stars-2",
      "kind": "stars",
      "count": 23,
      "colors": [
        "#996024",
        "#AE2929"
      ],
      "opacity": 0.237,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 46,
        "max": 81
      },
      "travel": {
        "x": 8,
        "y": -9
      },
      "position": {
        "x": 0,
        "y": -4
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.77,
      "seed": 203119
    },
    {
      "id": "ember-orchard-streaks-3",
      "kind": "streaks",
      "count": 7,
      "colors": [
        "#996024",
        "#AE2929"
      ],
      "opacity": 0.179,
      "size": {
        "min": 2,
        "max": 5
      },
      "duration": {
        "min": 50,
        "max": 88
      },
      "travel": {
        "x": -10,
        "y": 13
      },
      "position": {
        "x": 15,
        "y": 19
      },
      "blur": 0,
      "glow": 0,
      "rotation": -20,
      "depth": 0.66,
      "seed": 203138,
      "length": 120
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "ember-orchard-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=ember-orchard-light`.
