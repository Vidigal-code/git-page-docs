# Mossy Stone Dark

Moss light over calm stone contours (dark)

| Field | Value |
| --- | --- |
| Id | `mossy-stone-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/mossy-stone-dark.json`](../templates/mossy-stone-dark.json) |
| Light/dark pairing | Paired light/dark group: `mossy-stone` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0F1D11` |
| `primary` | `#86EFAC` |
| `secondary` | `#D6D3D1` |
| `text` | `#F1F9F2` |
| `textSecondary` | `#BED0C1` |
| `cardBackground` | `#1E2F21` |
| `cardBorder` | `#465949` |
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
| `mossy-stone-orbs-1` | `orbs` | 4 | `#86EFAC`, `#D6D3D1` |
| `mossy-stone-waves-2` | `waves` | 3 | `#86EFAC`, `#D6D3D1` |
| `mossy-stone-stars-3` | `stars` | 21 | `#86EFAC`, `#D6D3D1` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 55% 18%, #1E2F21 0%, #0F1D11 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.64
  },
  "parallax": {
    "enabled": true,
    "pointer": 21,
    "scroll": 0.044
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
      "id": "mossy-stone-orbs-1",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#86EFAC",
        "#D6D3D1"
      ],
      "opacity": 0.12,
      "size": {
        "min": 254,
        "max": 464
      },
      "duration": {
        "min": 48,
        "max": 71
      },
      "travel": {
        "x": 13,
        "y": 0
      },
      "position": {
        "x": -10,
        "y": 5
      },
      "blur": 56,
      "glow": 0,
      "rotation": 0,
      "depth": 1.34,
      "seed": 204200
    },
    {
      "id": "mossy-stone-waves-2",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#86EFAC",
        "#D6D3D1"
      ],
      "opacity": 0.17,
      "size": {
        "min": 301,
        "max": 641
      },
      "duration": {
        "min": 55,
        "max": 77
      },
      "travel": {
        "x": 13,
        "y": 6
      },
      "position": {
        "x": 31,
        "y": -5
      },
      "blur": 0,
      "glow": 1,
      "rotation": -8,
      "depth": 1.13,
      "seed": 204219
    },
    {
      "id": "mossy-stone-stars-3",
      "kind": "stars",
      "count": 21,
      "colors": [
        "#86EFAC",
        "#D6D3D1"
      ],
      "opacity": 0.39,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 56,
        "max": 89
      },
      "travel": {
        "x": 11,
        "y": -12
      },
      "position": {
        "x": -8,
        "y": 10
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.68,
      "seed": 204238
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "mossy-stone-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=mossy-stone-dark`.
