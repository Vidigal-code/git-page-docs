// Compiled from gitpagelayouts/config.json by pnpm run layouts:sync. Edit the configuration source.
const themes = [
  {
    "layout": {
      "id": "alpine-meadow-dark",
      "name": "Alpine Meadow Dark",
      "author": "Kauan Vidigal",
      "file": "templates/alpine-meadow-dark.json",
      "preview": "Fresh meadow light, small floating seeds and cool mountain contours (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "alpine-meadow",
      "mode": "dark"
    },
    "colors": {
      "background": "#12271F",
      "primary": "#86EFAC",
      "secondary": "#BAE6FD",
      "text": "#EAF9EF",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#203C30",
      "cardBorder": "#416653",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 50%, #203C30 0%, #12271F 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.75
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.06
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "alpine-meadow-stars-1",
          "kind": "stars",
          "count": 32,
          "colors": [
            "#86EFAC",
            "#BAE6FD"
          ],
          "opacity": 0.42,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 35,
            "y": -35
          },
          "position": {
            "x": 0,
            "y": -3
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 1.7,
          "seed": 4718
        },
        {
          "id": "alpine-meadow-waves-2",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#86EFAC",
            "#BAE6FD"
          ],
          "opacity": 0.16,
          "size": {
            "min": 320,
            "max": 640
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 12,
            "y": 6
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -14,
          "depth": 0.7,
          "seed": 4737
        },
        {
          "id": "alpine-meadow-orbs-3",
          "kind": "orbs",
          "count": 6,
          "colors": [
            "#86EFAC",
            "#BAE6FD"
          ],
          "opacity": 0.12,
          "size": {
            "min": 70,
            "max": 180
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": -16,
            "y": 9
          },
          "position": {
            "x": 0,
            "y": 3
          },
          "blur": 30,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "seed": 4756
        }
      ]
    }
  },
  {
    "layout": {
      "id": "alpine-meadow-light",
      "name": "Alpine Meadow Light",
      "author": "Kauan Vidigal",
      "file": "templates/alpine-meadow-light.json",
      "preview": "Fresh meadow light, small floating seeds and cool mountain contours (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "alpine-meadow",
      "mode": "light"
    },
    "colors": {
      "background": "#F2FCF2",
      "primary": "#166534",
      "secondary": "#0369A1",
      "text": "#294B35",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C4E1C6",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 50%, #FFFFFF 0%, #F2FCF2 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.75
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.06
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "alpine-meadow-stars-1",
          "kind": "stars",
          "count": 32,
          "colors": [
            "#166534",
            "#0369A1"
          ],
          "opacity": 0.302,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 35,
            "y": -35
          },
          "position": {
            "x": 0,
            "y": -3
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 1.7,
          "seed": 4718
        },
        {
          "id": "alpine-meadow-waves-2",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#166534",
            "#0369A1"
          ],
          "opacity": 0.115,
          "size": {
            "min": 320,
            "max": 640
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 12,
            "y": 6
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -14,
          "depth": 0.7,
          "seed": 4737
        },
        {
          "id": "alpine-meadow-orbs-3",
          "kind": "orbs",
          "count": 6,
          "colors": [
            "#166534",
            "#0369A1"
          ],
          "opacity": 0.086,
          "size": {
            "min": 70,
            "max": 180
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": -16,
            "y": 9
          },
          "position": {
            "x": 0,
            "y": 3
          },
          "blur": 30,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "seed": 4756
        }
      ]
    }
  },
  {
    "layout": {
      "id": "amethyst-rain-dark",
      "name": "Amethyst Rain Dark",
      "author": "Kauan Vidigal",
      "file": "templates/amethyst-rain-dark.json",
      "preview": "Violet rain through a crystal glow (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "amethyst-rain",
      "mode": "dark"
    },
    "colors": {
      "background": "#150F1D",
      "primary": "#C4B5FD",
      "secondary": "#F0ABFC",
      "text": "#F5F1F9",
      "textSecondary": "#C6BED0",
      "cardBackground": "#261E2F",
      "cardBorder": "#4E4659",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 14%, #261E2F 0%, #150F1D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.57
      },
      "parallax": {
        "enabled": true,
        "pointer": 11,
        "scroll": 0.037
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
          "id": "amethyst-rain-streaks-1",
          "kind": "streaks",
          "count": 8,
          "colors": [
            "#C4B5FD",
            "#F0ABFC"
          ],
          "opacity": 0.29,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 56,
            "max": 88
          },
          "travel": {
            "x": -10,
            "y": 15
          },
          "position": {
            "x": 9,
            "y": 20
          },
          "blur": 0,
          "glow": 0,
          "rotation": -17,
          "depth": 0.63,
          "seed": 203700,
          "length": 101
        },
        {
          "id": "amethyst-rain-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#C4B5FD",
            "#F0ABFC"
          ],
          "opacity": 0.14,
          "size": {
            "min": 185,
            "max": 470
          },
          "duration": {
            "min": 44,
            "max": 75
          },
          "travel": {
            "x": 10,
            "y": 2
          },
          "position": {
            "x": 7,
            "y": 13
          },
          "blur": 51,
          "glow": 0,
          "rotation": 0,
          "depth": 1.34,
          "seed": 203719
        },
        {
          "id": "amethyst-rain-stars-3",
          "kind": "stars",
          "count": 28,
          "colors": [
            "#C4B5FD",
            "#F0ABFC"
          ],
          "opacity": 0.42,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 60,
            "max": 90
          },
          "travel": {
            "x": 8,
            "y": -6
          },
          "position": {
            "x": -9,
            "y": 18
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.78,
          "seed": 203738
        }
      ]
    }
  },
  {
    "layout": {
      "id": "amethyst-rain-light",
      "name": "Amethyst Rain Light",
      "author": "Kauan Vidigal",
      "file": "templates/amethyst-rain-light.json",
      "preview": "Violet rain through a crystal glow (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "amethyst-rain",
      "mode": "light"
    },
    "colors": {
      "background": "#F8F5FB",
      "primary": "#4429AE",
      "secondary": "#9A29AE",
      "text": "#231A2E",
      "textSecondary": "#534A5E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#DDD4E8",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 14%, #FFFFFF 0%, #F8F5FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.57
      },
      "parallax": {
        "enabled": true,
        "pointer": 11,
        "scroll": 0.037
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
          "id": "amethyst-rain-streaks-1",
          "kind": "streaks",
          "count": 8,
          "colors": [
            "#4429AE",
            "#9A29AE"
          ],
          "opacity": 0.186,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 56,
            "max": 88
          },
          "travel": {
            "x": -10,
            "y": 15
          },
          "position": {
            "x": 9,
            "y": 20
          },
          "blur": 0,
          "glow": 0,
          "rotation": -17,
          "depth": 0.63,
          "seed": 203700,
          "length": 101
        },
        {
          "id": "amethyst-rain-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#4429AE",
            "#9A29AE"
          ],
          "opacity": 0.09,
          "size": {
            "min": 185,
            "max": 470
          },
          "duration": {
            "min": 44,
            "max": 75
          },
          "travel": {
            "x": 10,
            "y": 2
          },
          "position": {
            "x": 7,
            "y": 13
          },
          "blur": 51,
          "glow": 0,
          "rotation": 0,
          "depth": 1.34,
          "seed": 203719
        },
        {
          "id": "amethyst-rain-stars-3",
          "kind": "stars",
          "count": 28,
          "colors": [
            "#4429AE",
            "#9A29AE"
          ],
          "opacity": 0.269,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 60,
            "max": 90
          },
          "travel": {
            "x": 8,
            "y": -6
          },
          "position": {
            "x": -9,
            "y": 18
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.78,
          "seed": 203738
        }
      ]
    }
  },
  {
    "layout": {
      "id": "arctic-aurora-dark",
      "name": "Arctic Aurora Dark",
      "author": "Kauan Vidigal",
      "file": "templates/arctic-aurora-dark.json",
      "preview": "Teal and violet curtains over arctic ice (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "arctic-aurora",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F1D1C",
      "primary": "#5EEAD4",
      "secondary": "#C4B5FD",
      "text": "#F1F9F8",
      "textSecondary": "#BED0CF",
      "cardBackground": "#1E2F2E",
      "cardBorder": "#465957",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 10%, #1E2F2E 0%, #0F1D1C 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.61
      },
      "parallax": {
        "enabled": true,
        "pointer": 11,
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
          "id": "arctic-aurora-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#5EEAD4",
            "#C4B5FD"
          ],
          "opacity": 0.2,
          "size": {
            "min": 310,
            "max": 612
          },
          "duration": {
            "min": 52,
            "max": 89
          },
          "travel": {
            "x": 19,
            "y": 7
          },
          "position": {
            "x": 35,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 21,
          "depth": 0.93,
          "seed": 204500
        },
        {
          "id": "arctic-aurora-orbs-2",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#5EEAD4",
            "#C4B5FD"
          ],
          "opacity": 0.1,
          "size": {
            "min": 207,
            "max": 440
          },
          "duration": {
            "min": 46,
            "max": 73
          },
          "travel": {
            "x": 12,
            "y": -2
          },
          "position": {
            "x": 28,
            "y": 16
          },
          "blur": 50,
          "glow": 0,
          "rotation": 0,
          "depth": 1.34,
          "seed": 204519
        },
        {
          "id": "arctic-aurora-stars-3",
          "kind": "stars",
          "count": 14,
          "colors": [
            "#5EEAD4",
            "#C4B5FD"
          ],
          "opacity": 0.42,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 44,
            "max": 91
          },
          "travel": {
            "x": 27,
            "y": -5
          },
          "position": {
            "x": 26,
            "y": 3
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.91,
          "seed": 204538
        }
      ]
    }
  },
  {
    "layout": {
      "id": "arctic-aurora-light",
      "name": "Arctic Aurora Light",
      "author": "Kauan Vidigal",
      "file": "templates/arctic-aurora-light.json",
      "preview": "Teal and violet curtains over arctic ice (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "arctic-aurora",
      "mode": "light"
    },
    "colors": {
      "background": "#F5FBFB",
      "primary": "#1D7C6D",
      "secondary": "#4429AE",
      "text": "#1A2E2C",
      "textSecondary": "#4A5E5D",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4E8E6",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 10%, #FFFFFF 0%, #F5FBFB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.61
      },
      "parallax": {
        "enabled": true,
        "pointer": 11,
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
          "id": "arctic-aurora-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#1D7C6D",
            "#4429AE"
          ],
          "opacity": 0.128,
          "size": {
            "min": 310,
            "max": 612
          },
          "duration": {
            "min": 52,
            "max": 89
          },
          "travel": {
            "x": 19,
            "y": 7
          },
          "position": {
            "x": 35,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 21,
          "depth": 0.93,
          "seed": 204500
        },
        {
          "id": "arctic-aurora-orbs-2",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#1D7C6D",
            "#4429AE"
          ],
          "opacity": 0.064,
          "size": {
            "min": 207,
            "max": 440
          },
          "duration": {
            "min": 46,
            "max": 73
          },
          "travel": {
            "x": 12,
            "y": -2
          },
          "position": {
            "x": 28,
            "y": 16
          },
          "blur": 50,
          "glow": 0,
          "rotation": 0,
          "depth": 1.34,
          "seed": 204519
        },
        {
          "id": "arctic-aurora-stars-3",
          "kind": "stars",
          "count": 14,
          "colors": [
            "#1D7C6D",
            "#4429AE"
          ],
          "opacity": 0.269,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 44,
            "max": 91
          },
          "travel": {
            "x": 27,
            "y": -5
          },
          "position": {
            "x": 26,
            "y": 3
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.91,
          "seed": 204538
        }
      ]
    }
  },
  {
    "layout": {
      "id": "astral-drift-dark",
      "name": "Astral Drift",
      "author": "Kauan Vidigal",
      "file": "templates/astral-drift-dark.json",
      "preview": "Cyan stars, slow meteors and violet atmospheric depth",
      "supportsLightAndDarkModes": false,
      "mode": "dark"
    },
    "colors": {
      "background": "#050B1B",
      "primary": "#38BDF8",
      "secondary": "#A5B4FC",
      "text": "#EAF2FF",
      "textSecondary": "#A7B9CE",
      "cardBackground": "#0B162C",
      "cardBorder": "#243A58",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 15% 0%, #0B162C 0%, #050B1B 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "stars-1",
          "kind": "stars",
          "count": 28,
          "opacity": 0.56,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 24,
            "max": 48
          },
          "travel": {
            "x": 4,
            "y": 110
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 0.7,
          "colors": [
            "#38BDF8",
            "#A5B4FC"
          ],
          "seed": 1049
        },
        {
          "id": "streaks-2",
          "kind": "streaks",
          "count": 6,
          "opacity": 0.5,
          "size": {
            "min": 1,
            "max": 2
          },
          "duration": {
            "min": 12,
            "max": 25
          },
          "travel": {
            "x": -28,
            "y": 120
          },
          "blur": 0,
          "glow": 5,
          "rotation": 24,
          "depth": 1.1,
          "length": 100,
          "colors": [
            "#38BDF8",
            "#A5B4FC"
          ],
          "seed": 1066
        },
        {
          "id": "orbs-3",
          "kind": "orbs",
          "count": 4,
          "opacity": 0.18,
          "size": {
            "min": 140,
            "max": 260
          },
          "duration": {
            "min": 28,
            "max": 52
          },
          "travel": {
            "x": 12,
            "y": -8
          },
          "blur": 36,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "colors": [
            "#38BDF8",
            "#A5B4FC"
          ],
          "seed": 1083
        }
      ]
    }
  },
  {
    "layout": {
      "id": "aurora-borealis-dark",
      "name": "Aurora Borealis Dark",
      "author": "Kauan Vidigal",
      "file": "templates/aurora-borealis-dark.json",
      "preview": "Luminous ribbons and distant stars over polar skies (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "aurora-borealis",
      "mode": "dark"
    },
    "colors": {
      "background": "#06181C",
      "primary": "#6EE7B7",
      "secondary": "#A5B4FC",
      "text": "#DDFBF3",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#10272E",
      "cardBorder": "#2A4B50",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 10%, #10272E 0%, #06181C 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 16,
        "scroll": 0.045
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "aurora-borealis-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#6EE7B7",
            "#A5B4FC"
          ],
          "opacity": 0.24,
          "size": {
            "min": 280,
            "max": 520
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 34,
            "y": -12
          },
          "position": {
            "x": -8,
            "y": -3
          },
          "blur": 54,
          "glow": 0,
          "rotation": 0,
          "depth": 0.6,
          "seed": 3001
        },
        {
          "id": "aurora-borealis-waves-2",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#6EE7B7",
            "#A5B4FC"
          ],
          "opacity": 0.23,
          "size": {
            "min": 380,
            "max": 700
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 24,
            "y": 8
          },
          "position": {
            "x": -8,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -18,
          "depth": 1.4,
          "seed": 3020
        },
        {
          "id": "aurora-borealis-stars-3",
          "kind": "stars",
          "count": 22,
          "colors": [
            "#6EE7B7",
            "#A5B4FC"
          ],
          "opacity": 0.5,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 4,
            "y": -14
          },
          "position": {
            "x": -8,
            "y": 3
          },
          "blur": 0,
          "glow": 5,
          "rotation": 0,
          "depth": 0.35,
          "seed": 3039
        }
      ]
    }
  },
  {
    "layout": {
      "id": "aurora-borealis-light",
      "name": "Aurora Borealis Light",
      "author": "Kauan Vidigal",
      "file": "templates/aurora-borealis-light.json",
      "preview": "Luminous ribbons and distant stars over polar skies (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "aurora-borealis",
      "mode": "light"
    },
    "colors": {
      "background": "#EFFCF7",
      "primary": "#047857",
      "secondary": "#6D28D9",
      "text": "#15382F",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#BBDCCE",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 10%, #FFFFFF 0%, #EFFCF7 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 16,
        "scroll": 0.045
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "aurora-borealis-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#047857",
            "#6D28D9"
          ],
          "opacity": 0.173,
          "size": {
            "min": 280,
            "max": 520
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 34,
            "y": -12
          },
          "position": {
            "x": -8,
            "y": -3
          },
          "blur": 54,
          "glow": 0,
          "rotation": 0,
          "depth": 0.6,
          "seed": 3001
        },
        {
          "id": "aurora-borealis-waves-2",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#047857",
            "#6D28D9"
          ],
          "opacity": 0.166,
          "size": {
            "min": 380,
            "max": 700
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 24,
            "y": 8
          },
          "position": {
            "x": -8,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -18,
          "depth": 1.4,
          "seed": 3020
        },
        {
          "id": "aurora-borealis-stars-3",
          "kind": "stars",
          "count": 22,
          "colors": [
            "#047857",
            "#6D28D9"
          ],
          "opacity": 0.36,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 4,
            "y": -14
          },
          "position": {
            "x": -8,
            "y": 3
          },
          "blur": 0,
          "glow": 5,
          "rotation": 0,
          "depth": 0.35,
          "seed": 3039
        }
      ]
    }
  },
  {
    "layout": {
      "id": "autumn-embers-dark",
      "name": "Autumn Embers Dark",
      "author": "Kauan Vidigal",
      "file": "templates/autumn-embers-dark.json",
      "preview": "Copper embers rising through layers of warm autumn haze (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "autumn-embers",
      "mode": "dark"
    },
    "colors": {
      "background": "#28180F",
      "primary": "#FDBA74",
      "secondary": "#FCA5A5",
      "text": "#FFF0DF",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#3C271A",
      "cardBorder": "#6C4931",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 65% 30%, #3C271A 0%, #28180F 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.09
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "autumn-embers-streaks-1",
          "kind": "streaks",
          "count": 14,
          "colors": [
            "#FDBA74",
            "#FCA5A5"
          ],
          "opacity": 0.52,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 18,
            "y": -95
          },
          "position": {
            "x": 0,
            "y": -3
          },
          "blur": 0,
          "glow": 9,
          "rotation": -15,
          "depth": 1.6,
          "length": 22,
          "seed": 3708
        },
        {
          "id": "autumn-embers-stars-2",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#FDBA74",
            "#FCA5A5"
          ],
          "opacity": 0.45,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -12,
            "y": -65
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 7,
          "rotation": 0,
          "depth": 0.8,
          "seed": 3727
        },
        {
          "id": "autumn-embers-orbs-3",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#FDBA74",
            "#FCA5A5"
          ],
          "opacity": 0.15,
          "size": {
            "min": 130,
            "max": 310
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 9,
            "y": 4
          },
          "position": {
            "x": 0,
            "y": 3
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.4,
          "seed": 3746
        }
      ]
    }
  },
  {
    "layout": {
      "id": "autumn-embers-light",
      "name": "Autumn Embers Light",
      "author": "Kauan Vidigal",
      "file": "templates/autumn-embers-light.json",
      "preview": "Copper embers rising through layers of warm autumn haze (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "autumn-embers",
      "mode": "light"
    },
    "colors": {
      "background": "#FFF6E9",
      "primary": "#9A3412",
      "secondary": "#B91C1C",
      "text": "#4B3020",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E9CEAA",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 65% 30%, #FFFFFF 0%, #FFF6E9 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.09
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "autumn-embers-streaks-1",
          "kind": "streaks",
          "count": 14,
          "colors": [
            "#9A3412",
            "#B91C1C"
          ],
          "opacity": 0.374,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 18,
            "y": -95
          },
          "position": {
            "x": 0,
            "y": -3
          },
          "blur": 0,
          "glow": 9,
          "rotation": -15,
          "depth": 1.6,
          "length": 22,
          "seed": 3708
        },
        {
          "id": "autumn-embers-stars-2",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#9A3412",
            "#B91C1C"
          ],
          "opacity": 0.324,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -12,
            "y": -65
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 7,
          "rotation": 0,
          "depth": 0.8,
          "seed": 3727
        },
        {
          "id": "autumn-embers-orbs-3",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#9A3412",
            "#B91C1C"
          ],
          "opacity": 0.108,
          "size": {
            "min": 130,
            "max": 310
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 9,
            "y": 4
          },
          "position": {
            "x": 0,
            "y": 3
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.4,
          "seed": 3746
        }
      ]
    }
  },
  {
    "layout": {
      "id": "bamboo-dawn-dark",
      "name": "Bamboo Dawn Dark",
      "author": "Kauan Vidigal",
      "file": "templates/bamboo-dawn-dark.json",
      "preview": "Slender bamboo-like shafts with warm dawn light and drifting pollen (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "bamboo-dawn",
      "mode": "dark"
    },
    "colors": {
      "background": "#182216",
      "primary": "#BEF264",
      "secondary": "#FDE68A",
      "text": "#F3F8E5",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#293723",
      "cardBorder": "#4D6240",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 10%, #293723 0%, #182216 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.045
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "bamboo-dawn-streaks-1",
          "kind": "streaks",
          "count": 13,
          "colors": [
            "#BEF264",
            "#FDE68A"
          ],
          "opacity": 0.18,
          "size": {
            "min": 4,
            "max": 10
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 3,
            "y": 12
          },
          "position": {
            "x": 0,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 4,
          "depth": 1.2,
          "length": 420,
          "seed": 4213
        },
        {
          "id": "bamboo-dawn-orbs-2",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#BEF264",
            "#FDE68A"
          ],
          "opacity": 0.16,
          "size": {
            "min": 180,
            "max": 340
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 8,
            "y": -8
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 48,
          "glow": 0,
          "rotation": 0,
          "depth": 0.4,
          "seed": 4232
        },
        {
          "id": "bamboo-dawn-stars-3",
          "kind": "stars",
          "count": 24,
          "colors": [
            "#BEF264",
            "#FDE68A"
          ],
          "opacity": 0.32,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 28,
            "y": 45
          },
          "position": {
            "x": 0,
            "y": 3
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 1.7,
          "seed": 4251
        }
      ]
    }
  },
  {
    "layout": {
      "id": "bamboo-dawn-light",
      "name": "Bamboo Dawn Light",
      "author": "Kauan Vidigal",
      "file": "templates/bamboo-dawn-light.json",
      "preview": "Slender bamboo-like shafts with warm dawn light and drifting pollen (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "bamboo-dawn",
      "mode": "light"
    },
    "colors": {
      "background": "#F7FBEF",
      "primary": "#3F6212",
      "secondary": "#854D0E",
      "text": "#344626",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D1DFBD",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 10%, #FFFFFF 0%, #F7FBEF 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.045
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "bamboo-dawn-streaks-1",
          "kind": "streaks",
          "count": 13,
          "colors": [
            "#3F6212",
            "#854D0E"
          ],
          "opacity": 0.13,
          "size": {
            "min": 4,
            "max": 10
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 3,
            "y": 12
          },
          "position": {
            "x": 0,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 4,
          "depth": 1.2,
          "length": 420,
          "seed": 4213
        },
        {
          "id": "bamboo-dawn-orbs-2",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#3F6212",
            "#854D0E"
          ],
          "opacity": 0.115,
          "size": {
            "min": 180,
            "max": 340
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 8,
            "y": -8
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 48,
          "glow": 0,
          "rotation": 0,
          "depth": 0.4,
          "seed": 4232
        },
        {
          "id": "bamboo-dawn-stars-3",
          "kind": "stars",
          "count": 24,
          "colors": [
            "#3F6212",
            "#854D0E"
          ],
          "opacity": 0.23,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 28,
            "y": 45
          },
          "position": {
            "x": 0,
            "y": 3
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 1.7,
          "seed": 4251
        }
      ]
    }
  },
  {
    "layout": {
      "id": "basalt-spark-dark",
      "name": "Basalt Spark Dark",
      "author": "Kauan Vidigal",
      "file": "templates/basalt-spark-dark.json",
      "preview": "Basalt columns lit by yellow sparks (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "basalt-spark",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F151D",
      "primary": "#CBD5E1",
      "secondary": "#FDE047",
      "text": "#F1F4F9",
      "textSecondary": "#BEC5D0",
      "cardBackground": "#1E252F",
      "cardBorder": "#464D59",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 22% 22%, #1E252F 0%, #0F151D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.51
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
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
          "id": "basalt-spark-stars-1",
          "kind": "stars",
          "count": 14,
          "colors": [
            "#CBD5E1",
            "#FDE047"
          ],
          "opacity": 0.4,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 56,
            "max": 86
          },
          "travel": {
            "x": 10,
            "y": -12
          },
          "position": {
            "x": -8,
            "y": -6
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.7,
          "seed": 206100
        },
        {
          "id": "basalt-spark-streaks-2",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#CBD5E1",
            "#FDE047"
          ],
          "opacity": 0.25,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 54,
            "max": 84
          },
          "travel": {
            "x": -9,
            "y": 13
          },
          "position": {
            "x": 4,
            "y": 20
          },
          "blur": 0,
          "glow": 0,
          "rotation": -18,
          "depth": 0.73,
          "seed": 206119,
          "length": 135
        },
        {
          "id": "basalt-spark-grid-3",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#CBD5E1",
            "#FDE047"
          ],
          "opacity": 0.08,
          "size": {
            "min": 49,
            "max": 67
          },
          "duration": {
            "min": 77,
            "max": 108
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
          "rotation": -3,
          "depth": 0.59,
          "seed": 206138
        }
      ]
    }
  },
  {
    "layout": {
      "id": "basalt-spark-light",
      "name": "Basalt Spark Light",
      "author": "Kauan Vidigal",
      "file": "templates/basalt-spark-light.json",
      "preview": "Basalt columns lit by yellow sparks (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "basalt-spark",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F7FB",
      "primary": "#4E6888",
      "secondary": "#7C6D1D",
      "text": "#1A222E",
      "textSecondary": "#4A525E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4DCE8",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 22% 22%, #FFFFFF 0%, #F5F7FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.51
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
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
          "id": "basalt-spark-stars-1",
          "kind": "stars",
          "count": 14,
          "colors": [
            "#4E6888",
            "#7C6D1D"
          ],
          "opacity": 0.256,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 56,
            "max": 86
          },
          "travel": {
            "x": 10,
            "y": -12
          },
          "position": {
            "x": -8,
            "y": -6
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.7,
          "seed": 206100
        },
        {
          "id": "basalt-spark-streaks-2",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#4E6888",
            "#7C6D1D"
          ],
          "opacity": 0.16,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 54,
            "max": 84
          },
          "travel": {
            "x": -9,
            "y": 13
          },
          "position": {
            "x": 4,
            "y": 20
          },
          "blur": 0,
          "glow": 0,
          "rotation": -18,
          "depth": 0.73,
          "seed": 206119,
          "length": 135
        },
        {
          "id": "basalt-spark-grid-3",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#4E6888",
            "#7C6D1D"
          ],
          "opacity": 0.051,
          "size": {
            "min": 49,
            "max": 67
          },
          "duration": {
            "min": 77,
            "max": 108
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
          "rotation": -3,
          "depth": 0.59,
          "seed": 206138
        }
      ]
    }
  },
  {
    "layout": {
      "id": "brass-orbit-dark",
      "name": "Brass Orbit Dark",
      "author": "Kauan Vidigal",
      "file": "templates/brass-orbit-dark.json",
      "preview": "Brass rings and sparks in slow orbit (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "brass-orbit",
      "mode": "dark"
    },
    "colors": {
      "background": "#1D190F",
      "primary": "#FDE047",
      "secondary": "#FDBA74",
      "text": "#F9F7F1",
      "textSecondary": "#D0CBBE",
      "cardBackground": "#2F2A1E",
      "cardBorder": "#595446",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 74% 14%, #2F2A1E 0%, #1D190F 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.54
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
          "id": "brass-orbit-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#FDE047",
            "#FDBA74"
          ],
          "opacity": 0.12,
          "size": {
            "min": 209,
            "max": 456
          },
          "duration": {
            "min": 45,
            "max": 72
          },
          "travel": {
            "x": 15,
            "y": -5
          },
          "position": {
            "x": -6,
            "y": 0
          },
          "blur": 49,
          "glow": 0,
          "rotation": 0,
          "depth": 0.69,
          "seed": 205000
        },
        {
          "id": "brass-orbit-stars-2",
          "kind": "stars",
          "count": 23,
          "colors": [
            "#FDE047",
            "#FDBA74"
          ],
          "opacity": 0.45,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 52,
            "max": 88
          },
          "travel": {
            "x": 25,
            "y": -4
          },
          "position": {
            "x": 0,
            "y": 12
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.37,
          "seed": 205019
        },
        {
          "id": "brass-orbit-grid-3",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#FDE047",
            "#FDBA74"
          ],
          "opacity": 0.09,
          "size": {
            "min": 50,
            "max": 67
          },
          "duration": {
            "min": 74,
            "max": 100
          },
          "travel": {
            "x": 7,
            "y": 3
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 2,
          "depth": 0.44,
          "seed": 205038
        }
      ]
    }
  },
  {
    "layout": {
      "id": "brass-orbit-light",
      "name": "Brass Orbit Light",
      "author": "Kauan Vidigal",
      "file": "templates/brass-orbit-light.json",
      "preview": "Brass rings and sparks in slow orbit (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "brass-orbit",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF9F5",
      "primary": "#7C6D1D",
      "secondary": "#9B6125",
      "text": "#2E291A",
      "textSecondary": "#5E594A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8E3D4",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 74% 14%, #FFFFFF 0%, #FBF9F5 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.54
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
          "id": "brass-orbit-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#7C6D1D",
            "#9B6125"
          ],
          "opacity": 0.077,
          "size": {
            "min": 209,
            "max": 456
          },
          "duration": {
            "min": 45,
            "max": 72
          },
          "travel": {
            "x": 15,
            "y": -5
          },
          "position": {
            "x": -6,
            "y": 0
          },
          "blur": 49,
          "glow": 0,
          "rotation": 0,
          "depth": 0.69,
          "seed": 205000
        },
        {
          "id": "brass-orbit-stars-2",
          "kind": "stars",
          "count": 23,
          "colors": [
            "#7C6D1D",
            "#9B6125"
          ],
          "opacity": 0.288,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 52,
            "max": 88
          },
          "travel": {
            "x": 25,
            "y": -4
          },
          "position": {
            "x": 0,
            "y": 12
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.37,
          "seed": 205019
        },
        {
          "id": "brass-orbit-grid-3",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#7C6D1D",
            "#9B6125"
          ],
          "opacity": 0.058,
          "size": {
            "min": 50,
            "max": 67
          },
          "duration": {
            "min": 74,
            "max": 100
          },
          "travel": {
            "x": 7,
            "y": 3
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 2,
          "depth": 0.44,
          "seed": 205038
        }
      ]
    }
  },
  {
    "layout": {
      "id": "canyon-strata-dark",
      "name": "Canyon Strata Dark",
      "author": "Kauan Vidigal",
      "file": "templates/canyon-strata-dark.json",
      "preview": "Layered contours and mineral trails (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "canyon-strata",
      "mode": "dark"
    },
    "colors": {
      "background": "#241817",
      "primary": "#FDBA74",
      "secondary": "#F9A8D4",
      "text": "#F9F1EB",
      "textSecondary": "#D3C0B8",
      "cardBackground": "#382D2C",
      "cardBorder": "#6E4F37",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 26%, #422C31 0%, #241817 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.48
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.035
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
          "id": "canyon-strata-waves-1",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#FDBA74"
          ],
          "opacity": 0.16,
          "size": {
            "min": 400,
            "max": 700
          },
          "duration": {
            "min": 62,
            "max": 98
          },
          "travel": {
            "x": 10,
            "y": 2
          },
          "position": {
            "x": -5,
            "y": 14
          },
          "blur": 0,
          "glow": 0,
          "rotation": -24,
          "depth": 0.7,
          "seed": 203500
        },
        {
          "id": "canyon-strata-streaks-2",
          "kind": "streaks",
          "count": 6,
          "colors": [
            "#F9A8D4"
          ],
          "opacity": 0.28,
          "size": {
            "min": 3,
            "max": 6
          },
          "duration": {
            "min": 48,
            "max": 80
          },
          "travel": {
            "x": 16,
            "y": -6
          },
          "position": {
            "x": 6,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 40,
          "depth": 1.3,
          "seed": 203519,
          "length": 150
        },
        {
          "id": "canyon-strata-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#FDBA74",
            "#F9A8D4"
          ],
          "opacity": 0.16,
          "size": {
            "min": 230,
            "max": 380
          },
          "duration": {
            "min": 72,
            "max": 104
          },
          "travel": {
            "x": -7,
            "y": 5
          },
          "position": {
            "x": -7,
            "y": -6
          },
          "blur": 50,
          "glow": 0,
          "rotation": 0,
          "depth": 0.4,
          "seed": 203538
        }
      ]
    }
  },
  {
    "layout": {
      "id": "canyon-strata-light",
      "name": "Canyon Strata Light",
      "author": "Kauan Vidigal",
      "file": "templates/canyon-strata-light.json",
      "preview": "Layered contours and mineral trails (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "canyon-strata",
      "mode": "light"
    },
    "colors": {
      "background": "#FCF6EF",
      "primary": "#9C5521",
      "secondary": "#AD487E",
      "text": "#302620",
      "textSecondary": "#66584F",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E7D6CA",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 26%, #F8EEEA 0%, #FCF6EF 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.48
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.035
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
          "id": "canyon-strata-waves-1",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#9C5521"
          ],
          "opacity": 0.099,
          "size": {
            "min": 400,
            "max": 700
          },
          "duration": {
            "min": 62,
            "max": 98
          },
          "travel": {
            "x": 10,
            "y": 2
          },
          "position": {
            "x": -5,
            "y": 14
          },
          "blur": 0,
          "glow": 0,
          "rotation": -24,
          "depth": 0.7,
          "seed": 203500
        },
        {
          "id": "canyon-strata-streaks-2",
          "kind": "streaks",
          "count": 6,
          "colors": [
            "#AD487E"
          ],
          "opacity": 0.174,
          "size": {
            "min": 3,
            "max": 6
          },
          "duration": {
            "min": 48,
            "max": 80
          },
          "travel": {
            "x": 16,
            "y": -6
          },
          "position": {
            "x": 6,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 40,
          "depth": 1.3,
          "seed": 203519,
          "length": 150
        },
        {
          "id": "canyon-strata-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#9C5521",
            "#AD487E"
          ],
          "opacity": 0.099,
          "size": {
            "min": 230,
            "max": 380
          },
          "duration": {
            "min": 72,
            "max": 104
          },
          "travel": {
            "x": -7,
            "y": 5
          },
          "position": {
            "x": -7,
            "y": -6
          },
          "blur": 50,
          "glow": 0,
          "rotation": 0,
          "depth": 0.4,
          "seed": 203538
        }
      ]
    }
  },
  {
    "layout": {
      "id": "celestial-ice-light",
      "name": "Celestial Ice",
      "author": "Kauan Vidigal",
      "file": "templates/celestial-ice-light.json",
      "preview": "Blue ice crystals and soft celestial ripples",
      "supportsLightAndDarkModes": false,
      "mode": "light"
    },
    "colors": {
      "background": "#EFF8FC",
      "primary": "#0369A1",
      "secondary": "#0891B2",
      "text": "#17233B",
      "textSecondary": "#475569",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C5E4EF",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 0%, #FFFFFF 0%, #EFF8FC 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 1
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "stars-1",
          "kind": "stars",
          "count": 32,
          "opacity": 0.36400000000000005,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 24,
            "max": 48
          },
          "travel": {
            "x": 4,
            "y": 110
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 0.7,
          "colors": [
            "#0369A1",
            "#0891B2"
          ],
          "seed": 1554
        },
        {
          "id": "waves-2",
          "kind": "waves",
          "count": 3,
          "opacity": 0.10400000000000001,
          "size": {
            "min": 180,
            "max": 300
          },
          "duration": {
            "min": 32,
            "max": 60
          },
          "travel": {
            "x": 15,
            "y": 7
          },
          "blur": 24,
          "glow": 0,
          "rotation": -12,
          "depth": 1,
          "colors": [
            "#0369A1",
            "#0891B2"
          ],
          "seed": 1571
        }
      ]
    }
  },
  {
    "layout": {
      "id": "ceramic-wave-dark",
      "name": "Ceramic Wave Dark",
      "author": "Kauan Vidigal",
      "file": "templates/ceramic-wave-dark.json",
      "preview": "Glazed undulations with rounded highlights (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "ceramic-wave",
      "mode": "dark"
    },
    "colors": {
      "background": "#192027",
      "primary": "#A5D8FF",
      "secondary": "#F9C7A0",
      "text": "#F2F7FC",
      "textSecondary": "#C1CCD8",
      "cardBackground": "#2B3238",
      "cardBorder": "#50565B",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 70% 15%, #2B3238 0%, #192027 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.76
      },
      "parallax": {
        "enabled": true,
        "pointer": 23,
        "scroll": 0.065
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
          "id": "ceramic-wave-waves-1",
          "kind": "waves",
          "count": 6,
          "colors": [
            "#A5D8FF",
            "#F9C7A0"
          ],
          "opacity": 0.21,
          "size": {
            "min": 300,
            "max": 722
          },
          "duration": {
            "min": 44,
            "max": 79
          },
          "travel": {
            "x": 29,
            "y": 12
          },
          "position": {
            "x": -1,
            "y": 20
          },
          "blur": 0,
          "glow": 2,
          "rotation": -14,
          "depth": 0.55,
          "seed": 10919
        },
        {
          "id": "ceramic-wave-orbs-2",
          "kind": "orbs",
          "count": 5,
          "colors": [
            "#A5D8FF",
            "#F9C7A0"
          ],
          "opacity": 0.16,
          "size": {
            "min": 180,
            "max": 472
          },
          "duration": {
            "min": 42,
            "max": 73
          },
          "travel": {
            "x": 14,
            "y": 12
          },
          "position": {
            "x": 22,
            "y": -2
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.97,
          "seed": 10938
        },
        {
          "id": "ceramic-wave-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#A5D8FF",
            "#F9C7A0"
          ],
          "opacity": 0.278,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 46,
            "max": 83
          },
          "travel": {
            "x": 19,
            "y": -14
          },
          "position": {
            "x": 45,
            "y": 11
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10957
        }
      ]
    }
  },
  {
    "layout": {
      "id": "ceramic-wave-light",
      "name": "Ceramic Wave Light",
      "author": "Kauan Vidigal",
      "file": "templates/ceramic-wave-light.json",
      "preview": "Glazed undulations with rounded highlights (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "ceramic-wave",
      "mode": "light"
    },
    "colors": {
      "background": "#F8F8F5",
      "primary": "#3E719F",
      "secondary": "#A55D31",
      "text": "#172436",
      "textSecondary": "#46566A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#CBD9E5",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 70% 15%, #FFFFFF 0%, #F8F8F5 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.76
      },
      "parallax": {
        "enabled": true,
        "pointer": 23,
        "scroll": 0.065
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
          "id": "ceramic-wave-waves-1",
          "kind": "waves",
          "count": 6,
          "colors": [
            "#3E719F",
            "#A55D31"
          ],
          "opacity": 0.143,
          "size": {
            "min": 300,
            "max": 722
          },
          "duration": {
            "min": 44,
            "max": 79
          },
          "travel": {
            "x": 29,
            "y": 12
          },
          "position": {
            "x": -1,
            "y": 20
          },
          "blur": 0,
          "glow": 2,
          "rotation": -14,
          "depth": 0.55,
          "seed": 10919
        },
        {
          "id": "ceramic-wave-orbs-2",
          "kind": "orbs",
          "count": 5,
          "colors": [
            "#3E719F",
            "#A55D31"
          ],
          "opacity": 0.109,
          "size": {
            "min": 180,
            "max": 472
          },
          "duration": {
            "min": 42,
            "max": 73
          },
          "travel": {
            "x": 14,
            "y": 12
          },
          "position": {
            "x": 22,
            "y": -2
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.97,
          "seed": 10938
        },
        {
          "id": "ceramic-wave-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#3E719F",
            "#A55D31"
          ],
          "opacity": 0.189,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 46,
            "max": 83
          },
          "travel": {
            "x": 19,
            "y": -14
          },
          "position": {
            "x": 45,
            "y": 11
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10957
        }
      ]
    }
  },
  {
    "layout": {
      "id": "chrome-ripple-dark",
      "name": "Chrome Ripple Dark",
      "author": "Kauan Vidigal",
      "file": "templates/chrome-ripple-dark.json",
      "preview": "Polished ripple bands with metallic glints (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "chrome-ripple",
      "mode": "dark"
    },
    "colors": {
      "background": "#101820",
      "primary": "#A5D8E8",
      "secondary": "#E2B8D5",
      "text": "#EAF2FA",
      "textSecondary": "#B8C8D5",
      "cardBackground": "#262D34",
      "cardBorder": "#435964",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 75% 12%, #2D2E39 0%, #101820 78%)",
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
            "#A5D8E8",
            "#E2B8D5"
          ],
          "opacity": 0.2,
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
            "#A5D8E8"
          ],
          "opacity": 0.3,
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
            "#E2B8D5"
          ],
          "opacity": 0.16,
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
  },
  {
    "layout": {
      "id": "chrome-ripple-light",
      "name": "Chrome Ripple Light",
      "author": "Kauan Vidigal",
      "file": "templates/chrome-ripple-light.json",
      "preview": "Polished ripple bands with metallic glints (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "chrome-ripple",
      "mode": "light"
    },
    "colors": {
      "background": "#F2F6F8",
      "primary": "#24627A",
      "secondary": "#A04C7B",
      "text": "#17283A",
      "textSecondary": "#526478",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#CAD9DF",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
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
  },
  {
    "layout": {
      "id": "citrus-grove-dark",
      "name": "Citrus Grove Dark",
      "author": "Kauan Vidigal",
      "file": "templates/citrus-grove-dark.json",
      "preview": "Bright citrus sparks over leafy waves (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "citrus-grove",
      "mode": "dark"
    },
    "colors": {
      "background": "#181D0F",
      "primary": "#BEF264",
      "secondary": "#FDE047",
      "text": "#F6F9F1",
      "textSecondary": "#CAD0BE",
      "cardBackground": "#2A2F1E",
      "cardBorder": "#535946",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 18%, #2A2F1E 0%, #181D0F 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.54
      },
      "parallax": {
        "enabled": true,
        "pointer": 13,
        "scroll": 0.057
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
          "id": "citrus-grove-stars-1",
          "kind": "stars",
          "count": 18,
          "colors": [
            "#BEF264",
            "#FDE047"
          ],
          "opacity": 0.38,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 44,
            "max": 83
          },
          "travel": {
            "x": 14,
            "y": -13
          },
          "position": {
            "x": 23,
            "y": -2
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.86,
          "seed": 203900
        },
        {
          "id": "citrus-grove-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#BEF264",
            "#FDE047"
          ],
          "opacity": 0.13,
          "size": {
            "min": 227,
            "max": 451
          },
          "duration": {
            "min": 43,
            "max": 70
          },
          "travel": {
            "x": 11,
            "y": 9
          },
          "position": {
            "x": 27,
            "y": -4
          },
          "blur": 51,
          "glow": 0,
          "rotation": 0,
          "depth": 0.99,
          "seed": 203919
        },
        {
          "id": "citrus-grove-waves-3",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#BEF264",
            "#FDE047"
          ],
          "opacity": 0.22,
          "size": {
            "min": 369,
            "max": 637
          },
          "duration": {
            "min": 54,
            "max": 83
          },
          "travel": {
            "x": 24,
            "y": 12
          },
          "position": {
            "x": 18,
            "y": 14
          },
          "blur": 0,
          "glow": 2,
          "rotation": 15,
          "depth": 0.77,
          "seed": 203938
        }
      ]
    }
  },
  {
    "layout": {
      "id": "citrus-grove-light",
      "name": "Citrus Grove Light",
      "author": "Kauan Vidigal",
      "file": "templates/citrus-grove-light.json",
      "preview": "Bright citrus sparks over leafy waves (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "citrus-grove",
      "mode": "light"
    },
    "colors": {
      "background": "#F9FBF5",
      "primary": "#56781C",
      "secondary": "#7F6F1E",
      "text": "#282E1A",
      "textSecondary": "#585E4A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E2E8D4",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 18%, #FFFFFF 0%, #F9FBF5 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.54
      },
      "parallax": {
        "enabled": true,
        "pointer": 13,
        "scroll": 0.057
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
          "id": "citrus-grove-stars-1",
          "kind": "stars",
          "count": 18,
          "colors": [
            "#56781C",
            "#7F6F1E"
          ],
          "opacity": 0.243,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 44,
            "max": 83
          },
          "travel": {
            "x": 14,
            "y": -13
          },
          "position": {
            "x": 23,
            "y": -2
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.86,
          "seed": 203900
        },
        {
          "id": "citrus-grove-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#56781C",
            "#7F6F1E"
          ],
          "opacity": 0.083,
          "size": {
            "min": 227,
            "max": 451
          },
          "duration": {
            "min": 43,
            "max": 70
          },
          "travel": {
            "x": 11,
            "y": 9
          },
          "position": {
            "x": 27,
            "y": -4
          },
          "blur": 51,
          "glow": 0,
          "rotation": 0,
          "depth": 0.99,
          "seed": 203919
        },
        {
          "id": "citrus-grove-waves-3",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#56781C",
            "#7F6F1E"
          ],
          "opacity": 0.141,
          "size": {
            "min": 369,
            "max": 637
          },
          "duration": {
            "min": 54,
            "max": 83
          },
          "travel": {
            "x": 24,
            "y": 12
          },
          "position": {
            "x": 18,
            "y": 14
          },
          "blur": 0,
          "glow": 2,
          "rotation": 15,
          "depth": 0.77,
          "seed": 203938
        }
      ]
    }
  },
  {
    "layout": {
      "id": "cloud-harbor-dark",
      "name": "Cloud Harbor Dark",
      "author": "Kauan Vidigal",
      "file": "templates/cloud-harbor-dark.json",
      "preview": "Slow cloud banks drifting above a calm open horizon (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "cloud-harbor",
      "mode": "dark"
    },
    "colors": {
      "background": "#142438",
      "primary": "#BAE6FD",
      "secondary": "#FDE68A",
      "text": "#F0F6FC",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#21384E",
      "cardBorder": "#496279",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 50%, #21384E 0%, #142438 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.75
      },
      "parallax": {
        "enabled": true,
        "pointer": 16,
        "scroll": 0.06
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "cloud-harbor-orbs-1",
          "kind": "orbs",
          "count": 10,
          "colors": [
            "#BAE6FD",
            "#FDE68A"
          ],
          "opacity": 0.19,
          "size": {
            "min": 260,
            "max": 500
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 34,
            "y": -3
          },
          "position": {
            "x": -8,
            "y": -3
          },
          "blur": 44,
          "glow": 0,
          "rotation": 0,
          "depth": 0.8,
          "seed": 3506
        },
        {
          "id": "cloud-harbor-waves-2",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#BAE6FD",
            "#FDE68A"
          ],
          "opacity": 0.13,
          "size": {
            "min": 440,
            "max": 720
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -20,
            "y": 5
          },
          "position": {
            "x": -8,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -4,
          "depth": 1.35,
          "seed": 3525
        }
      ]
    }
  },
  {
    "layout": {
      "id": "cloud-harbor-light",
      "name": "Cloud Harbor Light",
      "author": "Kauan Vidigal",
      "file": "templates/cloud-harbor-light.json",
      "preview": "Slow cloud banks drifting above a calm open horizon (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "cloud-harbor",
      "mode": "light"
    },
    "colors": {
      "background": "#F3FAFF",
      "primary": "#0369A1",
      "secondary": "#92400E",
      "text": "#213D50",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C8E0EC",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 50%, #FFFFFF 0%, #F3FAFF 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.75
      },
      "parallax": {
        "enabled": true,
        "pointer": 16,
        "scroll": 0.06
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "cloud-harbor-orbs-1",
          "kind": "orbs",
          "count": 10,
          "colors": [
            "#0369A1",
            "#92400E"
          ],
          "opacity": 0.137,
          "size": {
            "min": 260,
            "max": 500
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 34,
            "y": -3
          },
          "position": {
            "x": -8,
            "y": -3
          },
          "blur": 44,
          "glow": 0,
          "rotation": 0,
          "depth": 0.8,
          "seed": 3506
        },
        {
          "id": "cloud-harbor-waves-2",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#0369A1",
            "#92400E"
          ],
          "opacity": 0.094,
          "size": {
            "min": 440,
            "max": 720
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -20,
            "y": 5
          },
          "position": {
            "x": -8,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -4,
          "depth": 1.35,
          "seed": 3525
        }
      ]
    }
  },
  {
    "layout": {
      "id": "clover-field-dark",
      "name": "Clover Field Dark",
      "author": "Kauan Vidigal",
      "file": "templates/clover-field-dark.json",
      "preview": "Clover field with drifting pollen (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "clover-field",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F1D13",
      "primary": "#86EFAC",
      "secondary": "#FDE047",
      "text": "#F1F9F3",
      "textSecondary": "#BED0C4",
      "cardBackground": "#1E2F23",
      "cardBorder": "#46594C",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 22% 14%, #1E2F23 0%, #0F1D13 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.51
      },
      "parallax": {
        "enabled": true,
        "pointer": 22,
        "scroll": 0.058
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
          "id": "clover-field-stars-1",
          "kind": "stars",
          "count": 18,
          "colors": [
            "#86EFAC",
            "#FDE047"
          ],
          "opacity": 0.38,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 44,
            "max": 83
          },
          "travel": {
            "x": 23,
            "y": -9
          },
          "position": {
            "x": 24,
            "y": 16
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.55,
          "seed": 206200
        },
        {
          "id": "clover-field-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#86EFAC",
            "#FDE047"
          ],
          "opacity": 0.17,
          "size": {
            "min": 204,
            "max": 426
          },
          "duration": {
            "min": 48,
            "max": 71
          },
          "travel": {
            "x": 12,
            "y": 2
          },
          "position": {
            "x": 6,
            "y": -2
          },
          "blur": 44,
          "glow": 0,
          "rotation": 0,
          "depth": 0.65,
          "seed": 206219
        },
        {
          "id": "clover-field-waves-3",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#86EFAC",
            "#FDE047"
          ],
          "opacity": 0.21,
          "size": {
            "min": 322,
            "max": 631
          },
          "duration": {
            "min": 49,
            "max": 80
          },
          "travel": {
            "x": 15,
            "y": 6
          },
          "position": {
            "x": -5,
            "y": 17
          },
          "blur": 0,
          "glow": 2,
          "rotation": -3,
          "depth": 0.51,
          "seed": 206238
        }
      ]
    }
  },
  {
    "layout": {
      "id": "clover-field-light",
      "name": "Clover Field Light",
      "author": "Kauan Vidigal",
      "file": "templates/clover-field-light.json",
      "preview": "Clover field with drifting pollen (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "clover-field",
      "mode": "light"
    },
    "colors": {
      "background": "#F5FBF7",
      "primary": "#1E7F41",
      "secondary": "#7C6D1D",
      "text": "#1A2E20",
      "textSecondary": "#4A5E51",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4E8DB",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 22% 14%, #FFFFFF 0%, #F5FBF7 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.51
      },
      "parallax": {
        "enabled": true,
        "pointer": 22,
        "scroll": 0.058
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
          "id": "clover-field-stars-1",
          "kind": "stars",
          "count": 18,
          "colors": [
            "#1E7F41",
            "#7C6D1D"
          ],
          "opacity": 0.243,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 44,
            "max": 83
          },
          "travel": {
            "x": 23,
            "y": -9
          },
          "position": {
            "x": 24,
            "y": 16
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.55,
          "seed": 206200
        },
        {
          "id": "clover-field-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#1E7F41",
            "#7C6D1D"
          ],
          "opacity": 0.109,
          "size": {
            "min": 204,
            "max": 426
          },
          "duration": {
            "min": 48,
            "max": 71
          },
          "travel": {
            "x": 12,
            "y": 2
          },
          "position": {
            "x": 6,
            "y": -2
          },
          "blur": 44,
          "glow": 0,
          "rotation": 0,
          "depth": 0.65,
          "seed": 206219
        },
        {
          "id": "clover-field-waves-3",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#1E7F41",
            "#7C6D1D"
          ],
          "opacity": 0.134,
          "size": {
            "min": 322,
            "max": 631
          },
          "duration": {
            "min": 49,
            "max": 80
          },
          "travel": {
            "x": 15,
            "y": 6
          },
          "position": {
            "x": -5,
            "y": 17
          },
          "blur": 0,
          "glow": 2,
          "rotation": -3,
          "depth": 0.51,
          "seed": 206238
        }
      ]
    }
  },
  {
    "layout": {
      "id": "cobalt-circuit-dark",
      "name": "Cobalt Circuit Dark",
      "author": "Kauan Vidigal",
      "file": "templates/cobalt-circuit-dark.json",
      "preview": "Cobalt circuitry with fast cyan traces (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "cobalt-circuit",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F141D",
      "primary": "#93C5FD",
      "secondary": "#67E8F9",
      "text": "#F1F4F9",
      "textSecondary": "#BEC5D0",
      "cardBackground": "#1E242F",
      "cardBorder": "#464D59",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 22%, #1E242F 0%, #0F141D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.59
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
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
          "id": "cobalt-circuit-grid-1",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#93C5FD",
            "#67E8F9"
          ],
          "opacity": 0.08,
          "size": {
            "min": 50,
            "max": 68
          },
          "duration": {
            "min": 73,
            "max": 104
          },
          "travel": {
            "x": 8,
            "y": 5
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -6,
          "depth": 0.54,
          "seed": 204100
        },
        {
          "id": "cobalt-circuit-streaks-2",
          "kind": "streaks",
          "count": 7,
          "colors": [
            "#93C5FD",
            "#67E8F9"
          ],
          "opacity": 0.32,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 55,
            "max": 84
          },
          "travel": {
            "x": -10,
            "y": 15
          },
          "position": {
            "x": 4,
            "y": 8
          },
          "blur": 0,
          "glow": 0,
          "rotation": -17,
          "depth": 0.55,
          "seed": 204119,
          "length": 113
        },
        {
          "id": "cobalt-circuit-orbs-3",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#93C5FD",
            "#67E8F9"
          ],
          "opacity": 0.12,
          "size": {
            "min": 250,
            "max": 462
          },
          "duration": {
            "min": 49,
            "max": 68
          },
          "travel": {
            "x": 13,
            "y": -1
          },
          "position": {
            "x": 3,
            "y": 16
          },
          "blur": 52,
          "glow": 0,
          "rotation": 0,
          "depth": 0.95,
          "seed": 204138
        }
      ]
    }
  },
  {
    "layout": {
      "id": "cobalt-circuit-light",
      "name": "Cobalt Circuit Light",
      "author": "Kauan Vidigal",
      "file": "templates/cobalt-circuit-light.json",
      "preview": "Cobalt circuitry with fast cyan traces (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "cobalt-circuit",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F7FB",
      "primary": "#2967AE",
      "secondary": "#1F7783",
      "text": "#1A212E",
      "textSecondary": "#4A515E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4DBE8",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 22%, #FFFFFF 0%, #F5F7FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.59
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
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
          "id": "cobalt-circuit-grid-1",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#2967AE",
            "#1F7783"
          ],
          "opacity": 0.051,
          "size": {
            "min": 50,
            "max": 68
          },
          "duration": {
            "min": 73,
            "max": 104
          },
          "travel": {
            "x": 8,
            "y": 5
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -6,
          "depth": 0.54,
          "seed": 204100
        },
        {
          "id": "cobalt-circuit-streaks-2",
          "kind": "streaks",
          "count": 7,
          "colors": [
            "#2967AE",
            "#1F7783"
          ],
          "opacity": 0.205,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 55,
            "max": 84
          },
          "travel": {
            "x": -10,
            "y": 15
          },
          "position": {
            "x": 4,
            "y": 8
          },
          "blur": 0,
          "glow": 0,
          "rotation": -17,
          "depth": 0.55,
          "seed": 204119,
          "length": 113
        },
        {
          "id": "cobalt-circuit-orbs-3",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#2967AE",
            "#1F7783"
          ],
          "opacity": 0.077,
          "size": {
            "min": 250,
            "max": 462
          },
          "duration": {
            "min": 49,
            "max": 68
          },
          "travel": {
            "x": 13,
            "y": -1
          },
          "position": {
            "x": 3,
            "y": 16
          },
          "blur": 52,
          "glow": 0,
          "rotation": 0,
          "depth": 0.95,
          "seed": 204138
        }
      ]
    }
  },
  {
    "layout": {
      "id": "comet-trail-dark",
      "name": "Comet Trail",
      "author": "Kauan Vidigal",
      "file": "templates/comet-trail-dark.json",
      "preview": "Turquoise comet trails above a deep teal field",
      "supportsLightAndDarkModes": false,
      "mode": "dark"
    },
    "colors": {
      "background": "#03171C",
      "primary": "#2DD4BF",
      "secondary": "#67E8F9",
      "text": "#EAF2FF",
      "textSecondary": "#A7B9CE",
      "cardBackground": "#08292F",
      "cardBorder": "#18505B",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 15% 0%, #08292F 0%, #03171C 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "streaks-1",
          "kind": "streaks",
          "count": 6,
          "opacity": 0.5,
          "size": {
            "min": 1,
            "max": 2
          },
          "duration": {
            "min": 12,
            "max": 25
          },
          "travel": {
            "x": -28,
            "y": 120
          },
          "blur": 0,
          "glow": 5,
          "rotation": 24,
          "depth": 1.1,
          "length": 120,
          "colors": [
            "#2DD4BF",
            "#67E8F9"
          ],
          "seed": 1453
        },
        {
          "id": "stars-2",
          "kind": "stars",
          "count": 28,
          "opacity": 0.56,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 24,
            "max": 48
          },
          "travel": {
            "x": 4,
            "y": 110
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 0.7,
          "colors": [
            "#2DD4BF",
            "#67E8F9"
          ],
          "seed": 1470
        },
        {
          "id": "grid-3",
          "kind": "grid",
          "count": 1,
          "opacity": 0.12,
          "size": {
            "min": 48,
            "max": 64
          },
          "duration": {
            "min": 48,
            "max": 70
          },
          "travel": {
            "x": 3,
            "y": 4
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 0.25,
          "colors": [
            "#2DD4BF",
            "#67E8F9"
          ],
          "seed": 1487
        }
      ]
    }
  },
  {
    "layout": {
      "id": "contour-mesh-dark",
      "name": "Contour Mesh Dark",
      "author": "Kauan Vidigal",
      "file": "templates/contour-mesh-dark.json",
      "preview": "Topographic lines with layered green depth (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "contour-mesh",
      "mode": "dark"
    },
    "colors": {
      "background": "#121B22",
      "primary": "#6EE7B7",
      "secondary": "#93C5FD",
      "text": "#F2F7FC",
      "textSecondary": "#C1CCD8",
      "cardBackground": "#252D34",
      "cardBorder": "#4B5257",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 70% 15%, #252D34 0%, #121B22 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.76
      },
      "parallax": {
        "enabled": true,
        "pointer": 23,
        "scroll": 0.065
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
          "id": "contour-mesh-grid-1",
          "kind": "grid",
          "count": 3,
          "colors": [
            "#6EE7B7",
            "#93C5FD"
          ],
          "opacity": 0.17,
          "size": {
            "min": 250,
            "max": 572
          },
          "duration": {
            "min": 45,
            "max": 79
          },
          "travel": {
            "x": 17,
            "y": 12
          },
          "position": {
            "x": 20,
            "y": -8
          },
          "blur": 0,
          "glow": 1,
          "rotation": 1,
          "depth": 0.55,
          "seed": 10515
        },
        {
          "id": "contour-mesh-waves-2",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#6EE7B7",
            "#93C5FD"
          ],
          "opacity": 0.21,
          "size": {
            "min": 300,
            "max": 722
          },
          "duration": {
            "min": 40,
            "max": 75
          },
          "travel": {
            "x": 22,
            "y": 12
          },
          "position": {
            "x": 43,
            "y": 5
          },
          "blur": 0,
          "glow": 2,
          "rotation": 12,
          "depth": 0.97,
          "seed": 10534
        },
        {
          "id": "contour-mesh-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#6EE7B7",
            "#93C5FD"
          ],
          "opacity": 0.093,
          "size": {
            "min": 180,
            "max": 472
          },
          "duration": {
            "min": 38,
            "max": 69
          },
          "travel": {
            "x": 27,
            "y": 12
          },
          "position": {
            "x": 1,
            "y": 18
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10553
        }
      ]
    }
  },
  {
    "layout": {
      "id": "contour-mesh-light",
      "name": "Contour Mesh Light",
      "author": "Kauan Vidigal",
      "file": "templates/contour-mesh-light.json",
      "preview": "Topographic lines with layered green depth (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "contour-mesh",
      "mode": "light"
    },
    "colors": {
      "background": "#F4F8F7",
      "primary": "#26795C",
      "secondary": "#376DAA",
      "text": "#172436",
      "textSecondary": "#46566A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C4DBD3",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 70% 15%, #FFFFFF 0%, #F4F8F7 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.76
      },
      "parallax": {
        "enabled": true,
        "pointer": 23,
        "scroll": 0.065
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
          "id": "contour-mesh-grid-1",
          "kind": "grid",
          "count": 3,
          "colors": [
            "#26795C",
            "#376DAA"
          ],
          "opacity": 0.116,
          "size": {
            "min": 250,
            "max": 572
          },
          "duration": {
            "min": 45,
            "max": 79
          },
          "travel": {
            "x": 17,
            "y": 12
          },
          "position": {
            "x": 20,
            "y": -8
          },
          "blur": 0,
          "glow": 1,
          "rotation": 1,
          "depth": 0.55,
          "seed": 10515
        },
        {
          "id": "contour-mesh-waves-2",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#26795C",
            "#376DAA"
          ],
          "opacity": 0.143,
          "size": {
            "min": 300,
            "max": 722
          },
          "duration": {
            "min": 40,
            "max": 75
          },
          "travel": {
            "x": 22,
            "y": 12
          },
          "position": {
            "x": 43,
            "y": 5
          },
          "blur": 0,
          "glow": 2,
          "rotation": 12,
          "depth": 0.97,
          "seed": 10534
        },
        {
          "id": "contour-mesh-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#26795C",
            "#376DAA"
          ],
          "opacity": 0.063,
          "size": {
            "min": 180,
            "max": 472
          },
          "duration": {
            "min": 38,
            "max": 69
          },
          "travel": {
            "x": 27,
            "y": 12
          },
          "position": {
            "x": 1,
            "y": 18
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10553
        }
      ]
    }
  },
  {
    "layout": {
      "id": "copper-rain-dark",
      "name": "Copper Rain Dark",
      "author": "Kauan Vidigal",
      "file": "templates/copper-rain-dark.json",
      "preview": "Fine metallic rain and warm drifting sparks (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "copper-rain",
      "mode": "dark"
    },
    "colors": {
      "background": "#201716",
      "primary": "#FDBA74",
      "secondary": "#FDE68A",
      "text": "#FFF8F1",
      "textSecondary": "#DECEC6",
      "cardBackground": "#322A29",
      "cardBorder": "#564F4E",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 15%, #322A29 0%, #201716 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.62
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
        "scroll": 0.045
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
          "id": "copper-rain-streaks-1",
          "kind": "streaks",
          "count": 14,
          "colors": [
            "#FDBA74",
            "#FDE68A"
          ],
          "opacity": 0.4,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 35,
            "max": 62
          },
          "travel": {
            "x": 15,
            "y": 95
          },
          "position": {
            "x": 21,
            "y": -1
          },
          "blur": 0,
          "glow": 5,
          "rotation": 0,
          "depth": 0.55,
          "seed": 11121,
          "length": 33
        },
        {
          "id": "copper-rain-stars-2",
          "kind": "stars",
          "count": 24,
          "colors": [
            "#FDBA74",
            "#FDE68A"
          ],
          "opacity": 0.48,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 43,
            "max": 78
          },
          "travel": {
            "x": 20,
            "y": -14
          },
          "position": {
            "x": 44,
            "y": 12
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.97,
          "seed": 11140
        },
        {
          "id": "copper-rain-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#FDBA74",
            "#FDE68A"
          ],
          "opacity": 0.093,
          "size": {
            "min": 180,
            "max": 424
          },
          "duration": {
            "min": 39,
            "max": 68
          },
          "travel": {
            "x": 25,
            "y": 12
          },
          "position": {
            "x": 2,
            "y": 25
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 11159
        }
      ]
    }
  },
  {
    "layout": {
      "id": "copper-rain-light",
      "name": "Copper Rain Light",
      "author": "Kauan Vidigal",
      "file": "templates/copper-rain-light.json",
      "preview": "Fine metallic rain and warm drifting sparks (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "copper-rain",
      "mode": "light"
    },
    "colors": {
      "background": "#FCF7F1",
      "primary": "#9A5524",
      "secondary": "#8F6913",
      "text": "#30251F",
      "textSecondary": "#5B5049",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E4D1C4",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 15%, #FFFFFF 0%, #FCF7F1 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.62
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
        "scroll": 0.045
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
          "id": "copper-rain-streaks-1",
          "kind": "streaks",
          "count": 14,
          "colors": [
            "#9A5524",
            "#8F6913"
          ],
          "opacity": 0.272,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 35,
            "max": 62
          },
          "travel": {
            "x": 15,
            "y": 95
          },
          "position": {
            "x": 21,
            "y": -1
          },
          "blur": 0,
          "glow": 5,
          "rotation": 0,
          "depth": 0.55,
          "seed": 11121,
          "length": 33
        },
        {
          "id": "copper-rain-stars-2",
          "kind": "stars",
          "count": 24,
          "colors": [
            "#9A5524",
            "#8F6913"
          ],
          "opacity": 0.326,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 43,
            "max": 78
          },
          "travel": {
            "x": 20,
            "y": -14
          },
          "position": {
            "x": 44,
            "y": 12
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.97,
          "seed": 11140
        },
        {
          "id": "copper-rain-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#9A5524",
            "#8F6913"
          ],
          "opacity": 0.063,
          "size": {
            "min": 180,
            "max": 424
          },
          "duration": {
            "min": 39,
            "max": 68
          },
          "travel": {
            "x": 25,
            "y": 12
          },
          "position": {
            "x": 2,
            "y": 25
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 11159
        }
      ]
    }
  },
  {
    "layout": {
      "id": "coral-lagoon-dark",
      "name": "Coral Lagoon Dark",
      "author": "Kauan Vidigal",
      "file": "templates/coral-lagoon-dark.json",
      "preview": "Turquoise lagoon currents with coral highlights and rising bubbles (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "coral-lagoon",
      "mode": "dark"
    },
    "colors": {
      "background": "#07252A",
      "primary": "#5EEAD4",
      "secondary": "#FDA4AF",
      "text": "#E6FFFB",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#103B3F",
      "cardBorder": "#2D6062",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 65% 50%, #103B3F 0%, #07252A 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.09
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "coral-lagoon-orbs-1",
          "kind": "orbs",
          "count": 20,
          "colors": [
            "#5EEAD4",
            "#FDA4AF"
          ],
          "opacity": 0.32,
          "size": {
            "min": 5,
            "max": 28
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": -8,
            "y": -110
          },
          "position": {
            "x": -4,
            "y": -3
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.7,
          "seed": 4112
        },
        {
          "id": "coral-lagoon-waves-2",
          "kind": "waves",
          "count": 6,
          "colors": [
            "#5EEAD4",
            "#FDA4AF"
          ],
          "opacity": 0.2,
          "size": {
            "min": 180,
            "max": 450
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 28,
            "y": 10
          },
          "position": {
            "x": -4,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 8,
          "depth": 0.9,
          "seed": 4131
        },
        {
          "id": "coral-lagoon-streaks-3",
          "kind": "streaks",
          "count": 4,
          "colors": [
            "#5EEAD4",
            "#FDA4AF"
          ],
          "opacity": 0.11,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 5,
            "y": 20
          },
          "position": {
            "x": -4,
            "y": 3
          },
          "blur": 6,
          "glow": 0,
          "rotation": 24,
          "depth": 0.3,
          "length": 220,
          "seed": 4150
        }
      ]
    }
  },
  {
    "layout": {
      "id": "coral-lagoon-light",
      "name": "Coral Lagoon Light",
      "author": "Kauan Vidigal",
      "file": "templates/coral-lagoon-light.json",
      "preview": "Turquoise lagoon currents with coral highlights and rising bubbles (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "coral-lagoon",
      "mode": "light"
    },
    "colors": {
      "background": "#EFFDF9",
      "primary": "#0F766E",
      "secondary": "#BE185D",
      "text": "#1D4541",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#B9E4D9",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 65% 50%, #FFFFFF 0%, #EFFDF9 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.09
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "coral-lagoon-orbs-1",
          "kind": "orbs",
          "count": 20,
          "colors": [
            "#0F766E",
            "#BE185D"
          ],
          "opacity": 0.23,
          "size": {
            "min": 5,
            "max": 28
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": -8,
            "y": -110
          },
          "position": {
            "x": -4,
            "y": -3
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.7,
          "seed": 4112
        },
        {
          "id": "coral-lagoon-waves-2",
          "kind": "waves",
          "count": 6,
          "colors": [
            "#0F766E",
            "#BE185D"
          ],
          "opacity": 0.144,
          "size": {
            "min": 180,
            "max": 450
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 28,
            "y": 10
          },
          "position": {
            "x": -4,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 8,
          "depth": 0.9,
          "seed": 4131
        },
        {
          "id": "coral-lagoon-streaks-3",
          "kind": "streaks",
          "count": 4,
          "colors": [
            "#0F766E",
            "#BE185D"
          ],
          "opacity": 0.079,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 5,
            "y": 20
          },
          "position": {
            "x": -4,
            "y": 3
          },
          "blur": 6,
          "glow": 0,
          "rotation": 24,
          "depth": 0.3,
          "length": 220,
          "seed": 4150
        }
      ]
    }
  },
  {
    "layout": {
      "id": "cosmic-tide-dark",
      "name": "Cosmic Tide Dark",
      "author": "Kauan Vidigal",
      "file": "templates/cosmic-tide-dark.json",
      "preview": "Orbital wave fields, fine stars and slow galactic currents (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "cosmic-tide",
      "mode": "dark"
    },
    "colors": {
      "background": "#111A34",
      "primary": "#A5B4FC",
      "secondary": "#F0ABFC",
      "text": "#EDF0FF",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#202D4B",
      "cardBorder": "#435779",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 50% 10%, #202D4B 0%, #111A34 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 28,
        "scroll": 0.075
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "cosmic-tide-waves-1",
          "kind": "waves",
          "count": 7,
          "colors": [
            "#A5B4FC",
            "#F0ABFC"
          ],
          "opacity": 0.22,
          "size": {
            "min": 240,
            "max": 620
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 18,
            "y": -12
          },
          "position": {
            "x": 4,
            "y": -3
          },
          "blur": 0,
          "glow": 3,
          "rotation": 38,
          "depth": 1.3,
          "seed": 4819
        },
        {
          "id": "cosmic-tide-stars-2",
          "kind": "stars",
          "count": 38,
          "colors": [
            "#A5B4FC",
            "#F0ABFC"
          ],
          "opacity": 0.5,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -16,
            "y": 65
          },
          "position": {
            "x": 4,
            "y": 0
          },
          "blur": 0,
          "glow": 5,
          "rotation": 0,
          "depth": 0.4,
          "seed": 4838
        },
        {
          "id": "cosmic-tide-orbs-3",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#A5B4FC",
            "#F0ABFC"
          ],
          "opacity": 0.15,
          "size": {
            "min": 160,
            "max": 340
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 22,
            "y": 9
          },
          "position": {
            "x": 4,
            "y": 3
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.8,
          "seed": 4857
        }
      ]
    }
  },
  {
    "layout": {
      "id": "cosmic-tide-light",
      "name": "Cosmic Tide Light",
      "author": "Kauan Vidigal",
      "file": "templates/cosmic-tide-light.json",
      "preview": "Orbital wave fields, fine stars and slow galactic currents (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "cosmic-tide",
      "mode": "light"
    },
    "colors": {
      "background": "#F3F6FF",
      "primary": "#4338CA",
      "secondary": "#A21CAF",
      "text": "#293657",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C8D4EF",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 50% 10%, #FFFFFF 0%, #F3F6FF 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 28,
        "scroll": 0.075
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "cosmic-tide-waves-1",
          "kind": "waves",
          "count": 7,
          "colors": [
            "#4338CA",
            "#A21CAF"
          ],
          "opacity": 0.158,
          "size": {
            "min": 240,
            "max": 620
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 18,
            "y": -12
          },
          "position": {
            "x": 4,
            "y": -3
          },
          "blur": 0,
          "glow": 3,
          "rotation": 38,
          "depth": 1.3,
          "seed": 4819
        },
        {
          "id": "cosmic-tide-stars-2",
          "kind": "stars",
          "count": 38,
          "colors": [
            "#4338CA",
            "#A21CAF"
          ],
          "opacity": 0.36,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -16,
            "y": 65
          },
          "position": {
            "x": 4,
            "y": 0
          },
          "blur": 0,
          "glow": 5,
          "rotation": 0,
          "depth": 0.4,
          "seed": 4838
        },
        {
          "id": "cosmic-tide-orbs-3",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#4338CA",
            "#A21CAF"
          ],
          "opacity": 0.108,
          "size": {
            "min": 160,
            "max": 340
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 22,
            "y": 9
          },
          "position": {
            "x": 4,
            "y": 3
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.8,
          "seed": 4857
        }
      ]
    }
  },
  {
    "layout": {
      "id": "crimson-tide-dark",
      "name": "Crimson Tide Dark",
      "author": "Kauan Vidigal",
      "file": "templates/crimson-tide-dark.json",
      "preview": "Crimson swells with fine red spray (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "crimson-tide",
      "mode": "dark"
    },
    "colors": {
      "background": "#1D0F10",
      "primary": "#FCA5A5",
      "secondary": "#FDA4AF",
      "text": "#F9F1F1",
      "textSecondary": "#D0BEBF",
      "cardBackground": "#2F1E1F",
      "cardBorder": "#594647",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 14%, #2F1E1F 0%, #1D0F10 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.49
      },
      "parallax": {
        "enabled": true,
        "pointer": 18,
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
          "id": "crimson-tide-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#FCA5A5",
            "#FDA4AF"
          ],
          "opacity": 0.22,
          "size": {
            "min": 358,
            "max": 617
          },
          "duration": {
            "min": 47,
            "max": 84
          },
          "travel": {
            "x": 12,
            "y": 7
          },
          "position": {
            "x": 11,
            "y": 6
          },
          "blur": 0,
          "glow": 1,
          "rotation": -8,
          "depth": 1.1,
          "seed": 205200
        },
        {
          "id": "crimson-tide-streaks-2",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#FCA5A5",
            "#FDA4AF"
          ],
          "opacity": 0.32,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 55,
            "max": 83
          },
          "travel": {
            "x": -7,
            "y": 18
          },
          "position": {
            "x": 16,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": -18,
          "depth": 0.73,
          "seed": 205219,
          "length": 138
        },
        {
          "id": "crimson-tide-stars-3",
          "kind": "stars",
          "count": 19,
          "colors": [
            "#FCA5A5",
            "#FDA4AF"
          ],
          "opacity": 0.44,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 50,
            "max": 79
          },
          "travel": {
            "x": 9,
            "y": -9
          },
          "position": {
            "x": 27,
            "y": 13
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.97,
          "seed": 205238
        }
      ]
    }
  },
  {
    "layout": {
      "id": "crimson-tide-light",
      "name": "Crimson Tide Light",
      "author": "Kauan Vidigal",
      "file": "templates/crimson-tide-light.json",
      "preview": "Crimson swells with fine red spray (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "crimson-tide",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF5F5",
      "primary": "#AE2929",
      "secondary": "#AE2939",
      "text": "#2E1A1B",
      "textSecondary": "#5E4A4B",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8D4D5",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 14%, #FFFFFF 0%, #FBF5F5 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.49
      },
      "parallax": {
        "enabled": true,
        "pointer": 18,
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
          "id": "crimson-tide-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#AE2929",
            "#AE2939"
          ],
          "opacity": 0.141,
          "size": {
            "min": 358,
            "max": 617
          },
          "duration": {
            "min": 47,
            "max": 84
          },
          "travel": {
            "x": 12,
            "y": 7
          },
          "position": {
            "x": 11,
            "y": 6
          },
          "blur": 0,
          "glow": 1,
          "rotation": -8,
          "depth": 1.1,
          "seed": 205200
        },
        {
          "id": "crimson-tide-streaks-2",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#AE2929",
            "#AE2939"
          ],
          "opacity": 0.205,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 55,
            "max": 83
          },
          "travel": {
            "x": -7,
            "y": 18
          },
          "position": {
            "x": 16,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": -18,
          "depth": 0.73,
          "seed": 205219,
          "length": 138
        },
        {
          "id": "crimson-tide-stars-3",
          "kind": "stars",
          "count": 19,
          "colors": [
            "#AE2929",
            "#AE2939"
          ],
          "opacity": 0.282,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 50,
            "max": 79
          },
          "travel": {
            "x": 9,
            "y": -9
          },
          "position": {
            "x": 27,
            "y": 13
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.97,
          "seed": 205238
        }
      ]
    }
  },
  {
    "layout": {
      "id": "crystal-cavern-dark",
      "name": "Crystal Cavern Dark",
      "author": "Kauan Vidigal",
      "file": "templates/crystal-cavern-dark.json",
      "preview": "Faceted grids and luminous mineral trails inside a violet cavern (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "crystal-cavern",
      "mode": "dark"
    },
    "colors": {
      "background": "#1B1530",
      "primary": "#C4B5FD",
      "secondary": "#67E8F9",
      "text": "#F2EBFF",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#2C2445",
      "cardBorder": "#53446F",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 50% 50%, #2C2445 0%, #1B1530 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 32,
        "scroll": 0.075
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "crystal-cavern-grid-1",
          "kind": "grid",
          "count": 4,
          "colors": [
            "#C4B5FD",
            "#67E8F9"
          ],
          "opacity": 0.13,
          "size": {
            "min": 100,
            "max": 210
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 10,
            "y": -8
          },
          "position": {
            "x": 8,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 45,
          "depth": 1.1,
          "seed": 4415
        },
        {
          "id": "crystal-cavern-streaks-2",
          "kind": "streaks",
          "count": 8,
          "colors": [
            "#C4B5FD",
            "#67E8F9"
          ],
          "opacity": 0.28,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 12,
            "y": 45
          },
          "position": {
            "x": 8,
            "y": 0
          },
          "blur": 0,
          "glow": 10,
          "rotation": -25,
          "depth": 1.6,
          "length": 170,
          "seed": 4434
        },
        {
          "id": "crystal-cavern-stars-3",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#C4B5FD",
            "#67E8F9"
          ],
          "opacity": 0.48,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": -6,
            "y": -18
          },
          "position": {
            "x": 8,
            "y": 3
          },
          "blur": 0,
          "glow": 7,
          "rotation": 0,
          "depth": 0.45,
          "seed": 4453
        }
      ]
    }
  },
  {
    "layout": {
      "id": "crystal-cavern-light",
      "name": "Crystal Cavern Light",
      "author": "Kauan Vidigal",
      "file": "templates/crystal-cavern-light.json",
      "preview": "Faceted grids and luminous mineral trails inside a violet cavern (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "crystal-cavern",
      "mode": "light"
    },
    "colors": {
      "background": "#F7F3FF",
      "primary": "#6D28D9",
      "secondary": "#0E7490",
      "text": "#382D50",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D7CAEB",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 50% 50%, #FFFFFF 0%, #F7F3FF 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 32,
        "scroll": 0.075
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "crystal-cavern-grid-1",
          "kind": "grid",
          "count": 4,
          "colors": [
            "#6D28D9",
            "#0E7490"
          ],
          "opacity": 0.094,
          "size": {
            "min": 100,
            "max": 210
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 10,
            "y": -8
          },
          "position": {
            "x": 8,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 45,
          "depth": 1.1,
          "seed": 4415
        },
        {
          "id": "crystal-cavern-streaks-2",
          "kind": "streaks",
          "count": 8,
          "colors": [
            "#6D28D9",
            "#0E7490"
          ],
          "opacity": 0.202,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 12,
            "y": 45
          },
          "position": {
            "x": 8,
            "y": 0
          },
          "blur": 0,
          "glow": 10,
          "rotation": -25,
          "depth": 1.6,
          "length": 170,
          "seed": 4434
        },
        {
          "id": "crystal-cavern-stars-3",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#6D28D9",
            "#0E7490"
          ],
          "opacity": 0.346,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": -6,
            "y": -18
          },
          "position": {
            "x": 8,
            "y": 3
          },
          "blur": 0,
          "glow": 7,
          "rotation": 0,
          "depth": 0.45,
          "seed": 4453
        }
      ]
    }
  },
  {
    "layout": {
      "id": "desert-mirage-dark",
      "name": "Desert Mirage Dark",
      "author": "Kauan Vidigal",
      "file": "templates/desert-mirage-dark.json",
      "preview": "Sweeping dune contours and fine sand moving in a warm mirage (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "desert-mirage",
      "mode": "dark"
    },
    "colors": {
      "background": "#261D15",
      "primary": "#FCD34D",
      "secondary": "#FDBA74",
      "text": "#FFF1D7",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#3A2D20",
      "cardBorder": "#66523A",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 10%, #3A2D20 0%, #261D15 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.75
      },
      "parallax": {
        "enabled": true,
        "pointer": 32,
        "scroll": 0.06
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "desert-mirage-waves-1",
          "kind": "waves",
          "count": 8,
          "colors": [
            "#FCD34D",
            "#FDBA74"
          ],
          "opacity": 0.2,
          "size": {
            "min": 360,
            "max": 700
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 26,
            "y": 4
          },
          "position": {
            "x": 8,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": -9,
          "depth": 1.2,
          "seed": 3910
        },
        {
          "id": "desert-mirage-orbs-2",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#FCD34D",
            "#FDBA74"
          ],
          "opacity": 0.14,
          "size": {
            "min": 180,
            "max": 380
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -15,
            "y": 8
          },
          "position": {
            "x": 8,
            "y": 0
          },
          "blur": 48,
          "glow": 0,
          "rotation": 0,
          "depth": 0.45,
          "seed": 3929
        },
        {
          "id": "desert-mirage-stars-3",
          "kind": "stars",
          "count": 30,
          "colors": [
            "#FCD34D",
            "#FDBA74"
          ],
          "opacity": 0.35,
          "size": {
            "min": 1,
            "max": 2
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 115,
            "y": 16
          },
          "position": {
            "x": 8,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 1.7,
          "seed": 3948
        }
      ]
    }
  },
  {
    "layout": {
      "id": "desert-mirage-light",
      "name": "Desert Mirage Light",
      "author": "Kauan Vidigal",
      "file": "templates/desert-mirage-light.json",
      "preview": "Sweeping dune contours and fine sand moving in a warm mirage (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "desert-mirage",
      "mode": "light"
    },
    "colors": {
      "background": "#FFF9EB",
      "primary": "#92400E",
      "secondary": "#9A3412",
      "text": "#4B3922",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E9D6AF",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 10%, #FFFFFF 0%, #FFF9EB 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.75
      },
      "parallax": {
        "enabled": true,
        "pointer": 32,
        "scroll": 0.06
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "desert-mirage-waves-1",
          "kind": "waves",
          "count": 8,
          "colors": [
            "#92400E",
            "#9A3412"
          ],
          "opacity": 0.144,
          "size": {
            "min": 360,
            "max": 700
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 26,
            "y": 4
          },
          "position": {
            "x": 8,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": -9,
          "depth": 1.2,
          "seed": 3910
        },
        {
          "id": "desert-mirage-orbs-2",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#92400E",
            "#9A3412"
          ],
          "opacity": 0.101,
          "size": {
            "min": 180,
            "max": 380
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -15,
            "y": 8
          },
          "position": {
            "x": 8,
            "y": 0
          },
          "blur": 48,
          "glow": 0,
          "rotation": 0,
          "depth": 0.45,
          "seed": 3929
        },
        {
          "id": "desert-mirage-stars-3",
          "kind": "stars",
          "count": 30,
          "colors": [
            "#92400E",
            "#9A3412"
          ],
          "opacity": 0.252,
          "size": {
            "min": 1,
            "max": 2
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 115,
            "y": 16
          },
          "position": {
            "x": 8,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 1.7,
          "seed": 3948
        }
      ]
    }
  },
  {
    "layout": {
      "id": "dune-parallax-light",
      "name": "Dune Parallax",
      "author": "Kauan Vidigal",
      "file": "templates/dune-parallax-light.json",
      "preview": "Sand-colored contour waves with terracotta depth",
      "supportsLightAndDarkModes": false,
      "mode": "light"
    },
    "colors": {
      "background": "#FCF7ED",
      "primary": "#92400E",
      "secondary": "#9A3412",
      "text": "#17233B",
      "textSecondary": "#475569",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8D5AF",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 75% 0%, #FFFFFF 0%, #FCF7ED 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.08
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "waves-1",
          "kind": "waves",
          "count": 3,
          "opacity": 0.10400000000000001,
          "size": {
            "min": 180,
            "max": 300
          },
          "duration": {
            "min": 32,
            "max": 60
          },
          "travel": {
            "x": 15,
            "y": 7
          },
          "blur": 24,
          "glow": 0,
          "rotation": -12,
          "depth": 1,
          "colors": [
            "#92400E",
            "#9A3412"
          ],
          "seed": 2968
        },
        {
          "id": "grid-2",
          "kind": "grid",
          "count": 1,
          "opacity": 0.078,
          "size": {
            "min": 48,
            "max": 64
          },
          "duration": {
            "min": 48,
            "max": 70
          },
          "travel": {
            "x": 3,
            "y": 4
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 0.25,
          "colors": [
            "#92400E",
            "#9A3412"
          ],
          "seed": 2985
        },
        {
          "id": "orbs-3",
          "kind": "orbs",
          "count": 4,
          "opacity": 0.11699999999999999,
          "size": {
            "min": 140,
            "max": 260
          },
          "duration": {
            "min": 28,
            "max": 52
          },
          "travel": {
            "x": 12,
            "y": -8
          },
          "blur": 36,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "colors": [
            "#92400E",
            "#9A3412"
          ],
          "seed": 3002
        }
      ]
    }
  },
  {
    "layout": {
      "id": "dune-sapphire-dark",
      "name": "Dune Sapphire Dark",
      "author": "Kauan Vidigal",
      "file": "templates/dune-sapphire-dark.json",
      "preview": "Sapphire night over amber dunes (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "dune-sapphire",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F151D",
      "primary": "#93C5FD",
      "secondary": "#FCD34D",
      "text": "#F1F4F9",
      "textSecondary": "#BEC6D0",
      "cardBackground": "#1E252F",
      "cardBorder": "#464E59",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 74% 22%, #1E252F 0%, #0F151D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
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
          "id": "dune-sapphire-waves-1",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#93C5FD",
            "#FCD34D"
          ],
          "opacity": 0.18,
          "size": {
            "min": 338,
            "max": 606
          },
          "duration": {
            "min": 47,
            "max": 80
          },
          "travel": {
            "x": 21,
            "y": 6
          },
          "position": {
            "x": 35,
            "y": -1
          },
          "blur": 0,
          "glow": 1,
          "rotation": 3,
          "depth": 0.95,
          "seed": 205700
        },
        {
          "id": "dune-sapphire-orbs-2",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#93C5FD",
            "#FCD34D"
          ],
          "opacity": 0.11,
          "size": {
            "min": 194,
            "max": 454
          },
          "duration": {
            "min": 46,
            "max": 70
          },
          "travel": {
            "x": 15,
            "y": -2
          },
          "position": {
            "x": -8,
            "y": -5
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.79,
          "seed": 205719
        },
        {
          "id": "dune-sapphire-stars-3",
          "kind": "stars",
          "count": 22,
          "colors": [
            "#93C5FD",
            "#FCD34D"
          ],
          "opacity": 0.46,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 49,
            "max": 86
          },
          "travel": {
            "x": 10,
            "y": -14
          },
          "position": {
            "x": 1,
            "y": 13
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.46,
          "seed": 205738
        }
      ]
    }
  },
  {
    "layout": {
      "id": "dune-sapphire-light",
      "name": "Dune Sapphire Light",
      "author": "Kauan Vidigal",
      "file": "templates/dune-sapphire-light.json",
      "preview": "Sapphire night over amber dunes (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "dune-sapphire",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F7FB",
      "primary": "#2967AE",
      "secondary": "#81691E",
      "text": "#1A222E",
      "textSecondary": "#4A535E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4DDE8",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 74% 22%, #FFFFFF 0%, #F5F7FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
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
          "id": "dune-sapphire-waves-1",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#2967AE",
            "#81691E"
          ],
          "opacity": 0.115,
          "size": {
            "min": 338,
            "max": 606
          },
          "duration": {
            "min": 47,
            "max": 80
          },
          "travel": {
            "x": 21,
            "y": 6
          },
          "position": {
            "x": 35,
            "y": -1
          },
          "blur": 0,
          "glow": 1,
          "rotation": 3,
          "depth": 0.95,
          "seed": 205700
        },
        {
          "id": "dune-sapphire-orbs-2",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#2967AE",
            "#81691E"
          ],
          "opacity": 0.07,
          "size": {
            "min": 194,
            "max": 454
          },
          "duration": {
            "min": 46,
            "max": 70
          },
          "travel": {
            "x": 15,
            "y": -2
          },
          "position": {
            "x": -8,
            "y": -5
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.79,
          "seed": 205719
        },
        {
          "id": "dune-sapphire-stars-3",
          "kind": "stars",
          "count": 22,
          "colors": [
            "#2967AE",
            "#81691E"
          ],
          "opacity": 0.294,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 49,
            "max": 86
          },
          "travel": {
            "x": 10,
            "y": -14
          },
          "position": {
            "x": 1,
            "y": 13
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.46,
          "seed": 205738
        }
      ]
    }
  },
  {
    "layout": {
      "id": "ember-orchard-dark",
      "name": "Ember Orchard Dark",
      "author": "Kauan Vidigal",
      "file": "templates/ember-orchard-dark.json",
      "preview": "Warm orchard dusk with slow embers (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "ember-orchard",
      "mode": "dark"
    },
    "colors": {
      "background": "#1D130F",
      "primary": "#FDBA74",
      "secondary": "#FCA5A5",
      "text": "#F9F3F1",
      "textSecondary": "#D0C3BE",
      "cardBackground": "#2F231E",
      "cardBorder": "#594B46",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 10%, #2F231E 0%, #1D130F 82%)",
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
            "#FDBA74",
            "#FCA5A5"
          ],
          "opacity": 0.17,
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
            "#FDBA74",
            "#FCA5A5"
          ],
          "opacity": 0.37,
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
            "#FDBA74",
            "#FCA5A5"
          ],
          "opacity": 0.28,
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
  },
  {
    "layout": {
      "id": "ember-orchard-light",
      "name": "Ember Orchard Light",
      "author": "Kauan Vidigal",
      "file": "templates/ember-orchard-light.json",
      "preview": "Warm orchard dusk with slow embers (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "ember-orchard",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF7F5",
      "primary": "#996024",
      "secondary": "#AE2929",
      "text": "#2E201A",
      "textSecondary": "#5E504A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8DAD4",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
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
  },
  {
    "layout": {
      "id": "firefly-grove-dark",
      "name": "Firefly Grove Dark",
      "author": "Kauan Vidigal",
      "file": "templates/firefly-grove-dark.json",
      "preview": "Warm fireflies drifting through soft woodland shadows (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "firefly-grove",
      "mode": "dark"
    },
    "colors": {
      "background": "#0A1913",
      "primary": "#BEF264",
      "secondary": "#86EFAC",
      "text": "#EFFAE8",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#14291D",
      "cardBorder": "#35513C",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 30%, #14291D 0%, #0A1913 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.75
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.06
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "firefly-grove-stars-1",
          "kind": "stars",
          "count": 36,
          "colors": [
            "#BEF264",
            "#86EFAC"
          ],
          "opacity": 0.65,
          "size": {
            "min": 2,
            "max": 6
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 12,
            "y": -24
          },
          "position": {
            "x": -4,
            "y": -3
          },
          "blur": 0,
          "glow": 12,
          "rotation": 0,
          "depth": 1.6,
          "seed": 3102
        },
        {
          "id": "firefly-grove-orbs-2",
          "kind": "orbs",
          "count": 5,
          "colors": [
            "#BEF264",
            "#86EFAC"
          ],
          "opacity": 0.13,
          "size": {
            "min": 90,
            "max": 210
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -10,
            "y": 6
          },
          "position": {
            "x": -4,
            "y": 0
          },
          "blur": 34,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 3121
        },
        {
          "id": "firefly-grove-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#BEF264",
            "#86EFAC"
          ],
          "opacity": 0.09,
          "size": {
            "min": 280,
            "max": 460
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 7,
            "y": 4
          },
          "position": {
            "x": -4,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 32,
          "depth": 0.3,
          "seed": 3140
        }
      ]
    }
  },
  {
    "layout": {
      "id": "firefly-grove-light",
      "name": "Firefly Grove Light",
      "author": "Kauan Vidigal",
      "file": "templates/firefly-grove-light.json",
      "preview": "Warm fireflies drifting through soft woodland shadows (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "firefly-grove",
      "mode": "light"
    },
    "colors": {
      "background": "#F6FBEF",
      "primary": "#4D7C0F",
      "secondary": "#047857",
      "text": "#273A1B",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#CEDDBB",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 30%, #FFFFFF 0%, #F6FBEF 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.75
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.06
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "firefly-grove-stars-1",
          "kind": "stars",
          "count": 36,
          "colors": [
            "#4D7C0F",
            "#047857"
          ],
          "opacity": 0.468,
          "size": {
            "min": 2,
            "max": 6
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 12,
            "y": -24
          },
          "position": {
            "x": -4,
            "y": -3
          },
          "blur": 0,
          "glow": 12,
          "rotation": 0,
          "depth": 1.6,
          "seed": 3102
        },
        {
          "id": "firefly-grove-orbs-2",
          "kind": "orbs",
          "count": 5,
          "colors": [
            "#4D7C0F",
            "#047857"
          ],
          "opacity": 0.094,
          "size": {
            "min": 90,
            "max": 210
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -10,
            "y": 6
          },
          "position": {
            "x": -4,
            "y": 0
          },
          "blur": 34,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 3121
        },
        {
          "id": "firefly-grove-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#4D7C0F",
            "#047857"
          ],
          "opacity": 0.065,
          "size": {
            "min": 280,
            "max": 460
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 7,
            "y": 4
          },
          "position": {
            "x": -4,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 32,
          "depth": 0.3,
          "seed": 3140
        }
      ]
    }
  },
  {
    "layout": {
      "id": "folded-light-dark",
      "name": "Folded Light Dark",
      "author": "Kauan Vidigal",
      "file": "templates/folded-light-dark.json",
      "preview": "Overlapping paper-like planes and light traces (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "folded-light",
      "mode": "dark"
    },
    "colors": {
      "background": "#1C1821",
      "primary": "#FBCFE8",
      "secondary": "#DDD6FE",
      "text": "#F2F7FC",
      "textSecondary": "#C1CCD8",
      "cardBackground": "#2E2A33",
      "cardBorder": "#524F56",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 25% 15%, #2E2A33 0%, #1C1821 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.55
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
        "scroll": 0.035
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
          "id": "folded-light-waves-1",
          "kind": "waves",
          "count": 6,
          "colors": [
            "#FBCFE8",
            "#DDD6FE"
          ],
          "opacity": 0.21,
          "size": {
            "min": 300,
            "max": 650
          },
          "duration": {
            "min": 41,
            "max": 76
          },
          "travel": {
            "x": 20,
            "y": 12
          },
          "position": {
            "x": 31,
            "y": -1
          },
          "blur": 0,
          "glow": 2,
          "rotation": 8,
          "depth": 0.55,
          "seed": 10616
        },
        {
          "id": "folded-light-streaks-2",
          "kind": "streaks",
          "count": 15,
          "colors": [
            "#FBCFE8",
            "#DDD6FE"
          ],
          "opacity": 0.4,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 35,
            "max": 64
          },
          "travel": {
            "x": 25,
            "y": -75
          },
          "position": {
            "x": -11,
            "y": 12
          },
          "blur": 0,
          "glow": 5,
          "rotation": 19,
          "depth": 0.97,
          "seed": 10635,
          "length": 33
        },
        {
          "id": "folded-light-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#FBCFE8",
            "#DDD6FE"
          ],
          "opacity": 0.093,
          "size": {
            "min": 180,
            "max": 400
          },
          "duration": {
            "min": 39,
            "max": 70
          },
          "travel": {
            "x": 30,
            "y": 12
          },
          "position": {
            "x": 12,
            "y": 25
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10654
        }
      ]
    }
  },
  {
    "layout": {
      "id": "folded-light-light",
      "name": "Folded Light Light",
      "author": "Kauan Vidigal",
      "file": "templates/folded-light-light.json",
      "preview": "Overlapping paper-like planes and light traces (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "folded-light",
      "mode": "light"
    },
    "colors": {
      "background": "#FCF8FA",
      "primary": "#A34376",
      "secondary": "#7256A6",
      "text": "#172436",
      "textSecondary": "#46566A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E6CCDA",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 25% 15%, #FFFFFF 0%, #FCF8FA 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.55
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
        "scroll": 0.035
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
          "id": "folded-light-waves-1",
          "kind": "waves",
          "count": 6,
          "colors": [
            "#A34376",
            "#7256A6"
          ],
          "opacity": 0.143,
          "size": {
            "min": 300,
            "max": 650
          },
          "duration": {
            "min": 41,
            "max": 76
          },
          "travel": {
            "x": 20,
            "y": 12
          },
          "position": {
            "x": 31,
            "y": -1
          },
          "blur": 0,
          "glow": 2,
          "rotation": 8,
          "depth": 0.55,
          "seed": 10616
        },
        {
          "id": "folded-light-streaks-2",
          "kind": "streaks",
          "count": 15,
          "colors": [
            "#A34376",
            "#7256A6"
          ],
          "opacity": 0.272,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 35,
            "max": 64
          },
          "travel": {
            "x": 25,
            "y": -75
          },
          "position": {
            "x": -11,
            "y": 12
          },
          "blur": 0,
          "glow": 5,
          "rotation": 19,
          "depth": 0.97,
          "seed": 10635,
          "length": 33
        },
        {
          "id": "folded-light-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#A34376",
            "#7256A6"
          ],
          "opacity": 0.063,
          "size": {
            "min": 180,
            "max": 400
          },
          "duration": {
            "min": 39,
            "max": 70
          },
          "travel": {
            "x": 30,
            "y": 12
          },
          "position": {
            "x": 12,
            "y": 25
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10654
        }
      ]
    }
  },
  {
    "layout": {
      "id": "forest-canopy-dark",
      "name": "Forest Canopy Dark",
      "author": "Kauan Vidigal",
      "file": "templates/forest-canopy-dark.json",
      "preview": "Soft canopy circles and scattered sunlight between layered leaves (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "forest-canopy",
      "mode": "dark"
    },
    "colors": {
      "background": "#0B1B12",
      "primary": "#86EFAC",
      "secondary": "#FDE68A",
      "text": "#EAF5E9",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#162D1F",
      "cardBorder": "#375540",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 65% 10%, #162D1F 0%, #0B1B12 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 28,
        "scroll": 0.09
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "forest-canopy-orbs-1",
          "kind": "orbs",
          "count": 14,
          "colors": [
            "#86EFAC",
            "#FDE68A"
          ],
          "opacity": 0.16,
          "size": {
            "min": 90,
            "max": 230
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 16,
            "y": 8
          },
          "position": {
            "x": 4,
            "y": -3
          },
          "blur": 24,
          "glow": 0,
          "rotation": 0,
          "depth": 1.1,
          "seed": 3304
        },
        {
          "id": "forest-canopy-stars-2",
          "kind": "stars",
          "count": 22,
          "colors": [
            "#86EFAC",
            "#FDE68A"
          ],
          "opacity": 0.34,
          "size": {
            "min": 2,
            "max": 7
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -10,
            "y": 25
          },
          "position": {
            "x": 4,
            "y": 0
          },
          "blur": 0,
          "glow": 8,
          "rotation": 0,
          "depth": 1.8,
          "seed": 3323
        },
        {
          "id": "forest-canopy-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#86EFAC",
            "#FDE68A"
          ],
          "opacity": 0.1,
          "size": {
            "min": 360,
            "max": 640
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 6,
            "y": -4
          },
          "position": {
            "x": 4,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 42,
          "depth": 0.4,
          "seed": 3342
        }
      ]
    }
  },
  {
    "layout": {
      "id": "forest-canopy-light",
      "name": "Forest Canopy Light",
      "author": "Kauan Vidigal",
      "file": "templates/forest-canopy-light.json",
      "preview": "Soft canopy circles and scattered sunlight between layered leaves (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "forest-canopy",
      "mode": "light"
    },
    "colors": {
      "background": "#F1F8ED",
      "primary": "#166534",
      "secondary": "#92400E",
      "text": "#253E27",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C4D8BD",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 65% 10%, #FFFFFF 0%, #F1F8ED 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 28,
        "scroll": 0.09
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "forest-canopy-orbs-1",
          "kind": "orbs",
          "count": 14,
          "colors": [
            "#166534",
            "#92400E"
          ],
          "opacity": 0.115,
          "size": {
            "min": 90,
            "max": 230
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 16,
            "y": 8
          },
          "position": {
            "x": 4,
            "y": -3
          },
          "blur": 24,
          "glow": 0,
          "rotation": 0,
          "depth": 1.1,
          "seed": 3304
        },
        {
          "id": "forest-canopy-stars-2",
          "kind": "stars",
          "count": 22,
          "colors": [
            "#166534",
            "#92400E"
          ],
          "opacity": 0.245,
          "size": {
            "min": 2,
            "max": 7
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -10,
            "y": 25
          },
          "position": {
            "x": 4,
            "y": 0
          },
          "blur": 0,
          "glow": 8,
          "rotation": 0,
          "depth": 1.8,
          "seed": 3323
        },
        {
          "id": "forest-canopy-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#166534",
            "#92400E"
          ],
          "opacity": 0.072,
          "size": {
            "min": 360,
            "max": 640
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 6,
            "y": -4
          },
          "position": {
            "x": 4,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 42,
          "depth": 0.4,
          "seed": 3342
        }
      ]
    }
  },
  {
    "layout": {
      "id": "frost-fern-dark",
      "name": "Frost Fern Dark",
      "author": "Kauan Vidigal",
      "file": "templates/frost-fern-dark.json",
      "preview": "Frosted ferns and cold bright specks (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "frost-fern",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F191D",
      "primary": "#7DD3FC",
      "secondary": "#86EFAC",
      "text": "#F1F7F9",
      "textSecondary": "#BECBD0",
      "cardBackground": "#1E2A2F",
      "cardBorder": "#465459",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 10%, #1E2A2F 0%, #0F191D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.53
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
        "scroll": 0.051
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
          "id": "frost-fern-stars-1",
          "kind": "stars",
          "count": 21,
          "colors": [
            "#7DD3FC",
            "#86EFAC"
          ],
          "opacity": 0.4,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 44,
            "max": 81
          },
          "travel": {
            "x": 21,
            "y": -12
          },
          "position": {
            "x": -9,
            "y": -5
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.5,
          "seed": 205500
        },
        {
          "id": "frost-fern-waves-2",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#7DD3FC",
            "#86EFAC"
          ],
          "opacity": 0.2,
          "size": {
            "min": 316,
            "max": 602
          },
          "duration": {
            "min": 48,
            "max": 87
          },
          "travel": {
            "x": 22,
            "y": 7
          },
          "position": {
            "x": 28,
            "y": 7
          },
          "blur": 0,
          "glow": 0,
          "rotation": -8,
          "depth": 1.07,
          "seed": 205519
        },
        {
          "id": "frost-fern-orbs-3",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#7DD3FC",
            "#86EFAC"
          ],
          "opacity": 0.14,
          "size": {
            "min": 221,
            "max": 416
          },
          "duration": {
            "min": 50,
            "max": 76
          },
          "travel": {
            "x": 10,
            "y": 10
          },
          "position": {
            "x": 0,
            "y": 7
          },
          "blur": 43,
          "glow": 0,
          "rotation": 0,
          "depth": 0.65,
          "seed": 205538
        }
      ]
    }
  },
  {
    "layout": {
      "id": "frost-fern-light",
      "name": "Frost Fern Light",
      "author": "Kauan Vidigal",
      "file": "templates/frost-fern-light.json",
      "preview": "Frosted ferns and cold bright specks (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "frost-fern",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F9FB",
      "primary": "#25759B",
      "secondary": "#1D7C40",
      "text": "#1A292E",
      "textSecondary": "#4A595E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4E3E8",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 10%, #FFFFFF 0%, #F5F9FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.53
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
        "scroll": 0.051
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
          "id": "frost-fern-stars-1",
          "kind": "stars",
          "count": 21,
          "colors": [
            "#25759B",
            "#1D7C40"
          ],
          "opacity": 0.256,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 44,
            "max": 81
          },
          "travel": {
            "x": 21,
            "y": -12
          },
          "position": {
            "x": -9,
            "y": -5
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.5,
          "seed": 205500
        },
        {
          "id": "frost-fern-waves-2",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#25759B",
            "#1D7C40"
          ],
          "opacity": 0.128,
          "size": {
            "min": 316,
            "max": 602
          },
          "duration": {
            "min": 48,
            "max": 87
          },
          "travel": {
            "x": 22,
            "y": 7
          },
          "position": {
            "x": 28,
            "y": 7
          },
          "blur": 0,
          "glow": 0,
          "rotation": -8,
          "depth": 1.07,
          "seed": 205519
        },
        {
          "id": "frost-fern-orbs-3",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#25759B",
            "#1D7C40"
          ],
          "opacity": 0.09,
          "size": {
            "min": 221,
            "max": 416
          },
          "duration": {
            "min": 50,
            "max": 76
          },
          "travel": {
            "x": 10,
            "y": 10
          },
          "position": {
            "x": 0,
            "y": 7
          },
          "blur": 43,
          "glow": 0,
          "rotation": 0,
          "depth": 0.65,
          "seed": 205538
        }
      ]
    }
  },
  {
    "layout": {
      "id": "glacier-fjord-dark",
      "name": "Glacier Fjord Dark",
      "author": "Kauan Vidigal",
      "file": "templates/glacier-fjord-dark.json",
      "preview": "Icy contours, crystalline geometry and sparse drifting snow (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "glacier-fjord",
      "mode": "dark"
    },
    "colors": {
      "background": "#0C2130",
      "primary": "#A5F3FC",
      "secondary": "#C7D2FE",
      "text": "#EAF8FF",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#163547",
      "cardBorder": "#3B5A70",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 50%, #163547 0%, #0C2130 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 28,
        "scroll": 0.045
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "glacier-fjord-waves-1",
          "kind": "waves",
          "count": 6,
          "colors": [
            "#A5F3FC",
            "#C7D2FE"
          ],
          "opacity": 0.22,
          "size": {
            "min": 260,
            "max": 560
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 14,
            "y": 6
          },
          "position": {
            "x": 4,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": -10,
          "depth": 1.2,
          "seed": 3809
        },
        {
          "id": "glacier-fjord-grid-2",
          "kind": "grid",
          "count": 2,
          "colors": [
            "#A5F3FC",
            "#C7D2FE"
          ],
          "opacity": 0.09,
          "size": {
            "min": 180,
            "max": 280
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -8,
            "y": 4
          },
          "position": {
            "x": 4,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 28,
          "depth": 0.45,
          "seed": 3828
        },
        {
          "id": "glacier-fjord-stars-3",
          "kind": "stars",
          "count": 28,
          "colors": [
            "#A5F3FC",
            "#C7D2FE"
          ],
          "opacity": 0.5,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 12,
            "y": 95
          },
          "position": {
            "x": 4,
            "y": 3
          },
          "blur": 0,
          "glow": 2,
          "rotation": 0,
          "depth": 1.8,
          "seed": 3847
        }
      ]
    }
  },
  {
    "layout": {
      "id": "glacier-fjord-light",
      "name": "Glacier Fjord Light",
      "author": "Kauan Vidigal",
      "file": "templates/glacier-fjord-light.json",
      "preview": "Icy contours, crystalline geometry and sparse drifting snow (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "glacier-fjord",
      "mode": "light"
    },
    "colors": {
      "background": "#F0FCFF",
      "primary": "#0E7490",
      "secondary": "#4338CA",
      "text": "#25404F",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C1DFE9",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 50%, #FFFFFF 0%, #F0FCFF 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 28,
        "scroll": 0.045
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "glacier-fjord-waves-1",
          "kind": "waves",
          "count": 6,
          "colors": [
            "#0E7490",
            "#4338CA"
          ],
          "opacity": 0.158,
          "size": {
            "min": 260,
            "max": 560
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 14,
            "y": 6
          },
          "position": {
            "x": 4,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": -10,
          "depth": 1.2,
          "seed": 3809
        },
        {
          "id": "glacier-fjord-grid-2",
          "kind": "grid",
          "count": 2,
          "colors": [
            "#0E7490",
            "#4338CA"
          ],
          "opacity": 0.065,
          "size": {
            "min": 180,
            "max": 280
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -8,
            "y": 4
          },
          "position": {
            "x": 4,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 28,
          "depth": 0.45,
          "seed": 3828
        },
        {
          "id": "glacier-fjord-stars-3",
          "kind": "stars",
          "count": 28,
          "colors": [
            "#0E7490",
            "#4338CA"
          ],
          "opacity": 0.36,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 12,
            "y": 95
          },
          "position": {
            "x": 4,
            "y": 3
          },
          "blur": 0,
          "glow": 2,
          "rotation": 0,
          "depth": 1.8,
          "seed": 3847
        }
      ]
    }
  },
  {
    "layout": {
      "id": "glass-canopy-dark",
      "name": "Glass Canopy Dark",
      "author": "Kauan Vidigal",
      "file": "templates/glass-canopy-dark.json",
      "preview": "Refracted forms floating above a soft canopy (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "glass-canopy",
      "mode": "dark"
    },
    "colors": {
      "background": "#0C1A20",
      "primary": "#86EFAC",
      "secondary": "#93C5FD",
      "text": "#EAF2FA",
      "textSecondary": "#B8C8D5",
      "cardBackground": "#222F34",
      "cardBorder": "#356250",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 10%, #1F323F 0%, #0C1A20 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.48
      },
      "parallax": {
        "enabled": true,
        "pointer": 11,
        "scroll": 0.035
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
          "id": "glass-canopy-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#86EFAC",
            "#93C5FD"
          ],
          "opacity": 0.17,
          "size": {
            "min": 300,
            "max": 560
          },
          "duration": {
            "min": 53,
            "max": 82
          },
          "travel": {
            "x": 11,
            "y": 14
          },
          "position": {
            "x": -5,
            "y": -12
          },
          "blur": 0,
          "glow": 0,
          "rotation": -8,
          "depth": 0.7,
          "seed": 203100
        },
        {
          "id": "glass-canopy-grid-2",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#93C5FD"
          ],
          "opacity": 0.08,
          "size": {
            "min": 66,
            "max": 84
          },
          "duration": {
            "min": 80,
            "max": 108
          },
          "travel": {
            "x": 4,
            "y": -3
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -7,
          "depth": 0.35,
          "seed": 203119
        },
        {
          "id": "glass-canopy-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#86EFAC"
          ],
          "opacity": 0.19,
          "size": {
            "min": 200,
            "max": 330
          },
          "duration": {
            "min": 68,
            "max": 100
          },
          "travel": {
            "x": -8,
            "y": 9
          },
          "position": {
            "x": 4,
            "y": 6
          },
          "blur": 62,
          "glow": 0,
          "rotation": 0,
          "depth": 1.3,
          "seed": 203138
        }
      ]
    }
  },
  {
    "layout": {
      "id": "glass-canopy-light",
      "name": "Glass Canopy Light",
      "author": "Kauan Vidigal",
      "file": "templates/glass-canopy-light.json",
      "preview": "Refracted forms floating above a soft canopy (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "glass-canopy",
      "mode": "light"
    },
    "colors": {
      "background": "#F4FAF7",
      "primary": "#28724C",
      "secondary": "#396BA9",
      "text": "#17283A",
      "textSecondary": "#526478",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#CBDDD4",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 10%, #ECF4F3 0%, #F4FAF7 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.48
      },
      "parallax": {
        "enabled": true,
        "pointer": 11,
        "scroll": 0.035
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
          "id": "glass-canopy-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#28724C",
            "#396BA9"
          ],
          "opacity": 0.105,
          "size": {
            "min": 300,
            "max": 560
          },
          "duration": {
            "min": 53,
            "max": 82
          },
          "travel": {
            "x": 11,
            "y": 14
          },
          "position": {
            "x": -5,
            "y": -12
          },
          "blur": 0,
          "glow": 0,
          "rotation": -8,
          "depth": 0.7,
          "seed": 203100
        },
        {
          "id": "glass-canopy-grid-2",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#396BA9"
          ],
          "opacity": 0.05,
          "size": {
            "min": 66,
            "max": 84
          },
          "duration": {
            "min": 80,
            "max": 108
          },
          "travel": {
            "x": 4,
            "y": -3
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -7,
          "depth": 0.35,
          "seed": 203119
        },
        {
          "id": "glass-canopy-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#28724C"
          ],
          "opacity": 0.118,
          "size": {
            "min": 200,
            "max": 330
          },
          "duration": {
            "min": 68,
            "max": 100
          },
          "travel": {
            "x": -8,
            "y": 9
          },
          "position": {
            "x": 4,
            "y": 6
          },
          "blur": 62,
          "glow": 0,
          "rotation": 0,
          "depth": 1.3,
          "seed": 203138
        }
      ]
    }
  },
  {
    "layout": {
      "id": "golden-savanna-dark",
      "name": "Golden Savanna Dark",
      "author": "Kauan Vidigal",
      "file": "templates/golden-savanna-dark.json",
      "preview": "Golden grass-like trails and warm dust drifting across open plains (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "golden-savanna",
      "mode": "dark"
    },
    "colors": {
      "background": "#292112",
      "primary": "#FDE68A",
      "secondary": "#FDBA74",
      "text": "#FFF5DB",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#3C3120",
      "cardBorder": "#6C5938",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 30%, #3C3120 0%, #292112 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.045
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "golden-savanna-streaks-1",
          "kind": "streaks",
          "count": 18,
          "colors": [
            "#FDE68A",
            "#FDBA74"
          ],
          "opacity": 0.24,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 12,
            "y": 5
          },
          "position": {
            "x": -4,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": -24,
          "depth": 1.5,
          "length": 150,
          "seed": 4617
        },
        {
          "id": "golden-savanna-stars-2",
          "kind": "stars",
          "count": 28,
          "colors": [
            "#FDE68A",
            "#FDBA74"
          ],
          "opacity": 0.35,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 80,
            "y": -18
          },
          "position": {
            "x": -4,
            "y": 0
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.8,
          "seed": 4636
        },
        {
          "id": "golden-savanna-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#FDE68A",
            "#FDBA74"
          ],
          "opacity": 0.15,
          "size": {
            "min": 240,
            "max": 440
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": -12,
            "y": 6
          },
          "position": {
            "x": -4,
            "y": 3
          },
          "blur": 50,
          "glow": 0,
          "rotation": 0,
          "depth": 0.3,
          "seed": 4655
        }
      ]
    }
  },
  {
    "layout": {
      "id": "golden-savanna-light",
      "name": "Golden Savanna Light",
      "author": "Kauan Vidigal",
      "file": "templates/golden-savanna-light.json",
      "preview": "Golden grass-like trails and warm dust drifting across open plains (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "golden-savanna",
      "mode": "light"
    },
    "colors": {
      "background": "#FFFAEC",
      "primary": "#854D0E",
      "secondary": "#9A3412",
      "text": "#4D3D22",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8D7B3",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 30%, #FFFFFF 0%, #FFFAEC 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.045
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "golden-savanna-streaks-1",
          "kind": "streaks",
          "count": 18,
          "colors": [
            "#854D0E",
            "#9A3412"
          ],
          "opacity": 0.173,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 12,
            "y": 5
          },
          "position": {
            "x": -4,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": -24,
          "depth": 1.5,
          "length": 150,
          "seed": 4617
        },
        {
          "id": "golden-savanna-stars-2",
          "kind": "stars",
          "count": 28,
          "colors": [
            "#854D0E",
            "#9A3412"
          ],
          "opacity": 0.252,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 80,
            "y": -18
          },
          "position": {
            "x": -4,
            "y": 0
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.8,
          "seed": 4636
        },
        {
          "id": "golden-savanna-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#854D0E",
            "#9A3412"
          ],
          "opacity": 0.108,
          "size": {
            "min": 240,
            "max": 440
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": -12,
            "y": 6
          },
          "position": {
            "x": -4,
            "y": 3
          },
          "blur": 50,
          "glow": 0,
          "rotation": 0,
          "depth": 0.3,
          "seed": 4655
        }
      ]
    }
  },
  {
    "layout": {
      "id": "graphite-bloom-dark",
      "name": "Graphite Bloom Dark",
      "author": "Kauan Vidigal",
      "file": "templates/graphite-bloom-dark.json",
      "preview": "Graphite mesh with quiet rose blooms (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "graphite-bloom",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F131D",
      "primary": "#CBD5E1",
      "secondary": "#F9A8D4",
      "text": "#F1F3F9",
      "textSecondary": "#BEC4D0",
      "cardBackground": "#1E232F",
      "cardBorder": "#464C59",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 18%, #1E232F 0%, #0F131D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.66
      },
      "parallax": {
        "enabled": true,
        "pointer": 22,
        "scroll": 0.059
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
          "id": "graphite-bloom-grid-1",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#CBD5E1",
            "#F9A8D4"
          ],
          "opacity": 0.09,
          "size": {
            "min": 54,
            "max": 64
          },
          "duration": {
            "min": 73,
            "max": 103
          },
          "travel": {
            "x": 4,
            "y": 5
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -2,
          "depth": 0.45,
          "seed": 203500
        },
        {
          "id": "graphite-bloom-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#CBD5E1",
            "#F9A8D4"
          ],
          "opacity": 0.2,
          "size": {
            "min": 234,
            "max": 442
          },
          "duration": {
            "min": 46,
            "max": 69
          },
          "travel": {
            "x": 10,
            "y": 0
          },
          "position": {
            "x": 2,
            "y": 13
          },
          "blur": 53,
          "glow": 0,
          "rotation": 0,
          "depth": 1,
          "seed": 203519
        },
        {
          "id": "graphite-bloom-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#CBD5E1",
            "#F9A8D4"
          ],
          "opacity": 0.43,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 57,
            "max": 86
          },
          "travel": {
            "x": 14,
            "y": -5
          },
          "position": {
            "x": -9,
            "y": 18
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.56,
          "seed": 203538
        }
      ]
    }
  },
  {
    "layout": {
      "id": "graphite-bloom-light",
      "name": "Graphite Bloom Light",
      "author": "Kauan Vidigal",
      "file": "templates/graphite-bloom-light.json",
      "preview": "Graphite mesh with quiet rose blooms (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "graphite-bloom",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F7FB",
      "primary": "#4E6888",
      "secondary": "#AE2971",
      "text": "#1A202E",
      "textSecondary": "#4A515E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4DBE8",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 18%, #FFFFFF 0%, #F5F7FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.66
      },
      "parallax": {
        "enabled": true,
        "pointer": 22,
        "scroll": 0.059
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
          "id": "graphite-bloom-grid-1",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#4E6888",
            "#AE2971"
          ],
          "opacity": 0.058,
          "size": {
            "min": 54,
            "max": 64
          },
          "duration": {
            "min": 73,
            "max": 103
          },
          "travel": {
            "x": 4,
            "y": 5
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -2,
          "depth": 0.45,
          "seed": 203500
        },
        {
          "id": "graphite-bloom-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#4E6888",
            "#AE2971"
          ],
          "opacity": 0.128,
          "size": {
            "min": 234,
            "max": 442
          },
          "duration": {
            "min": 46,
            "max": 69
          },
          "travel": {
            "x": 10,
            "y": 0
          },
          "position": {
            "x": 2,
            "y": 13
          },
          "blur": 53,
          "glow": 0,
          "rotation": 0,
          "depth": 1,
          "seed": 203519
        },
        {
          "id": "graphite-bloom-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#4E6888",
            "#AE2971"
          ],
          "opacity": 0.275,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 57,
            "max": 86
          },
          "travel": {
            "x": 14,
            "y": -5
          },
          "position": {
            "x": -9,
            "y": 18
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.56,
          "seed": 203538
        }
      ]
    }
  },
  {
    "layout": {
      "id": "harbor-fog-dark",
      "name": "Harbor Fog Dark",
      "author": "Kauan Vidigal",
      "file": "templates/harbor-fog-dark.json",
      "preview": "Harbor mist with slow teal currents (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "harbor-fog",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F171D",
      "primary": "#93C5FD",
      "secondary": "#5EEAD4",
      "text": "#F1F5F9",
      "textSecondary": "#BEC8D0",
      "cardBackground": "#1E282F",
      "cardBorder": "#465159",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 18%, #1E282F 0%, #0F171D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.71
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
          "id": "harbor-fog-orbs-1",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#93C5FD",
            "#5EEAD4"
          ],
          "opacity": 0.14,
          "size": {
            "min": 201,
            "max": 445
          },
          "duration": {
            "min": 43,
            "max": 68
          },
          "travel": {
            "x": 13,
            "y": 2
          },
          "position": {
            "x": -3,
            "y": 1
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 203800
        },
        {
          "id": "harbor-fog-waves-2",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#93C5FD",
            "#5EEAD4"
          ],
          "opacity": 0.19,
          "size": {
            "min": 326,
            "max": 647
          },
          "duration": {
            "min": 51,
            "max": 82
          },
          "travel": {
            "x": 15,
            "y": 7
          },
          "position": {
            "x": 22,
            "y": -6
          },
          "blur": 0,
          "glow": 2,
          "rotation": -13,
          "depth": 0.69,
          "seed": 203819
        },
        {
          "id": "harbor-fog-streaks-3",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#93C5FD",
            "#5EEAD4"
          ],
          "opacity": 0.26,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 53,
            "max": 81
          },
          "travel": {
            "x": -7,
            "y": 14
          },
          "position": {
            "x": 21,
            "y": 6
          },
          "blur": 0,
          "glow": 0,
          "rotation": -14,
          "depth": 0.54,
          "seed": 203838,
          "length": 121
        }
      ]
    }
  },
  {
    "layout": {
      "id": "harbor-fog-light",
      "name": "Harbor Fog Light",
      "author": "Kauan Vidigal",
      "file": "templates/harbor-fog-light.json",
      "preview": "Harbor mist with slow teal currents (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "harbor-fog",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F8FB",
      "primary": "#2967AE",
      "secondary": "#1D7A6C",
      "text": "#1A252E",
      "textSecondary": "#4A565E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4E0E8",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 18%, #FFFFFF 0%, #F5F8FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.71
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
          "id": "harbor-fog-orbs-1",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#2967AE",
            "#1D7A6C"
          ],
          "opacity": 0.09,
          "size": {
            "min": 201,
            "max": 445
          },
          "duration": {
            "min": 43,
            "max": 68
          },
          "travel": {
            "x": 13,
            "y": 2
          },
          "position": {
            "x": -3,
            "y": 1
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 203800
        },
        {
          "id": "harbor-fog-waves-2",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#2967AE",
            "#1D7A6C"
          ],
          "opacity": 0.122,
          "size": {
            "min": 326,
            "max": 647
          },
          "duration": {
            "min": 51,
            "max": 82
          },
          "travel": {
            "x": 15,
            "y": 7
          },
          "position": {
            "x": 22,
            "y": -6
          },
          "blur": 0,
          "glow": 2,
          "rotation": -13,
          "depth": 0.69,
          "seed": 203819
        },
        {
          "id": "harbor-fog-streaks-3",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#2967AE",
            "#1D7A6C"
          ],
          "opacity": 0.166,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 53,
            "max": 81
          },
          "travel": {
            "x": -7,
            "y": 14
          },
          "position": {
            "x": 21,
            "y": 6
          },
          "blur": 0,
          "glow": 0,
          "rotation": -14,
          "depth": 0.54,
          "seed": 203838,
          "length": 121
        }
      ]
    }
  },
  {
    "layout": {
      "id": "hologram-bloom-dark",
      "name": "Hologram Bloom Dark",
      "author": "Kauan Vidigal",
      "file": "templates/hologram-bloom-dark.json",
      "preview": "Luminous blooms over a fine spatial grid (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "hologram-bloom",
      "mode": "dark"
    },
    "colors": {
      "background": "#0C1026",
      "primary": "#5EEAD4",
      "secondary": "#C4B5FD",
      "text": "#EAF2FA",
      "textSecondary": "#B8C8D5",
      "cardBackground": "#22263A",
      "cardBorder": "#285A61",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 18%, #262744 0%, #0C1026 78%)",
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
          "id": "hologram-bloom-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#5EEAD4",
            "#C4B5FD"
          ],
          "opacity": 0.23,
          "size": {
            "min": 180,
            "max": 360
          },
          "duration": {
            "min": 40,
            "max": 66
          },
          "travel": {
            "x": 12,
            "y": -9
          },
          "position": {
            "x": -8,
            "y": 1
          },
          "blur": 45,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "seed": 202900
        },
        {
          "id": "hologram-bloom-grid-2",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#5EEAD4"
          ],
          "opacity": 0.09,
          "size": {
            "min": 52,
            "max": 68
          },
          "duration": {
            "min": 75,
            "max": 105
          },
          "travel": {
            "x": 6,
            "y": 4
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 6,
          "depth": 0.45,
          "seed": 202919
        },
        {
          "id": "hologram-bloom-stars-3",
          "kind": "stars",
          "count": 12,
          "colors": [
            "#C4B5FD"
          ],
          "opacity": 0.42,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 65,
            "max": 95
          },
          "travel": {
            "x": 4,
            "y": -6
          },
          "position": {
            "x": 1,
            "y": -2
          },
          "blur": 0,
          "glow": 5,
          "rotation": 0,
          "depth": 0.8,
          "seed": 202938
        }
      ]
    }
  },
  {
    "layout": {
      "id": "hologram-bloom-light",
      "name": "Hologram Bloom Light",
      "author": "Kauan Vidigal",
      "file": "templates/hologram-bloom-light.json",
      "preview": "Luminous blooms over a fine spatial grid (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "hologram-bloom",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F4FC",
      "primary": "#167D7A",
      "secondary": "#684CB5",
      "text": "#17283A",
      "textSecondary": "#526478",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C7E0DF",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 18%, #EFECF9 0%, #F5F4FC 78%)",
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
          "id": "hologram-bloom-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#167D7A",
            "#684CB5"
          ],
          "opacity": 0.143,
          "size": {
            "min": 180,
            "max": 360
          },
          "duration": {
            "min": 40,
            "max": 66
          },
          "travel": {
            "x": 12,
            "y": -9
          },
          "position": {
            "x": -8,
            "y": 1
          },
          "blur": 45,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "seed": 202900
        },
        {
          "id": "hologram-bloom-grid-2",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#167D7A"
          ],
          "opacity": 0.056,
          "size": {
            "min": 52,
            "max": 68
          },
          "duration": {
            "min": 75,
            "max": 105
          },
          "travel": {
            "x": 6,
            "y": 4
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 6,
          "depth": 0.45,
          "seed": 202919
        },
        {
          "id": "hologram-bloom-stars-3",
          "kind": "stars",
          "count": 12,
          "colors": [
            "#684CB5"
          ],
          "opacity": 0.26,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 65,
            "max": 95
          },
          "travel": {
            "x": 4,
            "y": -6
          },
          "position": {
            "x": 1,
            "y": -2
          },
          "blur": 0,
          "glow": 5,
          "rotation": 0,
          "depth": 0.8,
          "seed": 202938
        }
      ]
    }
  },
  {
    "layout": {
      "id": "honey-dusk-dark",
      "name": "Honey Dusk Dark",
      "author": "Kauan Vidigal",
      "file": "templates/honey-dusk-dark.json",
      "preview": "Honey light fading into violet dusk (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "honey-dusk",
      "mode": "dark"
    },
    "colors": {
      "background": "#1D180F",
      "primary": "#FCD34D",
      "secondary": "#C4B5FD",
      "text": "#F9F6F1",
      "textSecondary": "#D0CABE",
      "cardBackground": "#2F291E",
      "cardBorder": "#595246",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 74% 22%, #2F291E 0%, #1D180F 82%)",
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
            "#FCD34D",
            "#C4B5FD"
          ],
          "opacity": 0.1,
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
            "#FCD34D",
            "#C4B5FD"
          ],
          "opacity": 0.18,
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
            "#FCD34D",
            "#C4B5FD"
          ],
          "opacity": 0.46,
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
  },
  {
    "layout": {
      "id": "honey-dusk-light",
      "name": "Honey Dusk Light",
      "author": "Kauan Vidigal",
      "file": "templates/honey-dusk-light.json",
      "preview": "Honey light fading into violet dusk (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "honey-dusk",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF9F5",
      "primary": "#836B1F",
      "secondary": "#4429AE",
      "text": "#2E271A",
      "textSecondary": "#5E584A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8E1D4",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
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
  },
  {
    "layout": {
      "id": "honeycomb-glow-dark",
      "name": "Honeycomb Glow Dark",
      "author": "Kauan Vidigal",
      "file": "templates/honeycomb-glow-dark.json",
      "preview": "Warm luminous lattice and floating highlights (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "honeycomb-glow",
      "mode": "dark"
    },
    "colors": {
      "background": "#201C12",
      "primary": "#FDE68A",
      "secondary": "#A7F3D0",
      "text": "#FFF8F1",
      "textSecondary": "#DECEC6",
      "cardBackground": "#322E25",
      "cardBorder": "#56524B",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 15%, #322E25 0%, #201C12 82%)",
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
          "id": "honeycomb-glow-grid-1",
          "kind": "grid",
          "count": 4,
          "colors": [
            "#FDE68A",
            "#A7F3D0"
          ],
          "opacity": 0.17,
          "size": {
            "min": 250,
            "max": 548
          },
          "duration": {
            "min": 47,
            "max": 79
          },
          "travel": {
            "x": 18,
            "y": 12
          },
          "position": {
            "x": 32,
            "y": 6
          },
          "blur": 0,
          "glow": 1,
          "rotation": 7,
          "depth": 0.55,
          "seed": 11222
        },
        {
          "id": "honeycomb-glow-orbs-2",
          "kind": "orbs",
          "count": 5,
          "colors": [
            "#FDE68A",
            "#A7F3D0"
          ],
          "opacity": 0.16,
          "size": {
            "min": 180,
            "max": 448
          },
          "duration": {
            "min": 40,
            "max": 69
          },
          "travel": {
            "x": 23,
            "y": 12
          },
          "position": {
            "x": -10,
            "y": 19
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.97,
          "seed": 11241
        },
        {
          "id": "honeycomb-glow-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#FDE68A",
            "#A7F3D0"
          ],
          "opacity": 0.278,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 44,
            "max": 79
          },
          "travel": {
            "x": 28,
            "y": -14
          },
          "position": {
            "x": 13,
            "y": -3
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.39,
          "seed": 11260
        }
      ]
    }
  },
  {
    "layout": {
      "id": "honeycomb-glow-light",
      "name": "Honeycomb Glow Light",
      "author": "Kauan Vidigal",
      "file": "templates/honeycomb-glow-light.json",
      "preview": "Warm luminous lattice and floating highlights (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "honeycomb-glow",
      "mode": "light"
    },
    "colors": {
      "background": "#FCFAF0",
      "primary": "#946B18",
      "secondary": "#26785F",
      "text": "#30251F",
      "textSecondary": "#5B5049",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E2D7C1",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 15%, #FFFFFF 0%, #FCFAF0 82%)",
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
          "id": "honeycomb-glow-grid-1",
          "kind": "grid",
          "count": 4,
          "colors": [
            "#946B18",
            "#26785F"
          ],
          "opacity": 0.116,
          "size": {
            "min": 250,
            "max": 548
          },
          "duration": {
            "min": 47,
            "max": 79
          },
          "travel": {
            "x": 18,
            "y": 12
          },
          "position": {
            "x": 32,
            "y": 6
          },
          "blur": 0,
          "glow": 1,
          "rotation": 7,
          "depth": 0.55,
          "seed": 11222
        },
        {
          "id": "honeycomb-glow-orbs-2",
          "kind": "orbs",
          "count": 5,
          "colors": [
            "#946B18",
            "#26785F"
          ],
          "opacity": 0.109,
          "size": {
            "min": 180,
            "max": 448
          },
          "duration": {
            "min": 40,
            "max": 69
          },
          "travel": {
            "x": 23,
            "y": 12
          },
          "position": {
            "x": -10,
            "y": 19
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.97,
          "seed": 11241
        },
        {
          "id": "honeycomb-glow-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#946B18",
            "#26785F"
          ],
          "opacity": 0.189,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 44,
            "max": 79
          },
          "travel": {
            "x": 28,
            "y": -14
          },
          "position": {
            "x": 13,
            "y": -3
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.39,
          "seed": 11260
        }
      ]
    }
  },
  {
    "layout": {
      "id": "ink-lagoon-dark",
      "name": "Ink Lagoon Dark",
      "author": "Kauan Vidigal",
      "file": "templates/ink-lagoon-dark.json",
      "preview": "Ink blue lagoon with teal undertow (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "ink-lagoon",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F101D",
      "primary": "#A5B4FC",
      "secondary": "#5EEAD4",
      "text": "#F1F1F9",
      "textSecondary": "#BEBFD0",
      "cardBackground": "#1E1F2F",
      "cardBorder": "#464759",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 10%, #1E1F2F 0%, #0F101D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.48
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
        "scroll": 0.046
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
          "id": "ink-lagoon-waves-1",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#A5B4FC",
            "#5EEAD4"
          ],
          "opacity": 0.18,
          "size": {
            "min": 350,
            "max": 614
          },
          "duration": {
            "min": 55,
            "max": 79
          },
          "travel": {
            "x": 21,
            "y": 11
          },
          "position": {
            "x": 30,
            "y": 10
          },
          "blur": 0,
          "glow": 2,
          "rotation": 11,
          "depth": 0.54,
          "seed": 205300
        },
        {
          "id": "ink-lagoon-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#A5B4FC",
            "#5EEAD4"
          ],
          "opacity": 0.2,
          "size": {
            "min": 188,
            "max": 405
          },
          "duration": {
            "min": 48,
            "max": 70
          },
          "travel": {
            "x": 16,
            "y": 7
          },
          "position": {
            "x": 11,
            "y": 17
          },
          "blur": 55,
          "glow": 0,
          "rotation": 0,
          "depth": 0.63,
          "seed": 205319
        },
        {
          "id": "ink-lagoon-streaks-3",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#A5B4FC",
            "#5EEAD4"
          ],
          "opacity": 0.24,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 57,
            "max": 88
          },
          "travel": {
            "x": -10,
            "y": 13
          },
          "position": {
            "x": 9,
            "y": -5
          },
          "blur": 0,
          "glow": 0,
          "rotation": -20,
          "depth": 0.71,
          "seed": 205338,
          "length": 138
        }
      ]
    }
  },
  {
    "layout": {
      "id": "ink-lagoon-light",
      "name": "Ink Lagoon Light",
      "author": "Kauan Vidigal",
      "file": "templates/ink-lagoon-light.json",
      "preview": "Ink blue lagoon with teal undertow (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "ink-lagoon",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F5FB",
      "primary": "#2940AE",
      "secondary": "#1C786A",
      "text": "#1A1B2E",
      "textSecondary": "#4A4B5E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4D5E8",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 10%, #FFFFFF 0%, #F5F5FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.48
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
        "scroll": 0.046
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
          "id": "ink-lagoon-waves-1",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#2940AE",
            "#1C786A"
          ],
          "opacity": 0.115,
          "size": {
            "min": 350,
            "max": 614
          },
          "duration": {
            "min": 55,
            "max": 79
          },
          "travel": {
            "x": 21,
            "y": 11
          },
          "position": {
            "x": 30,
            "y": 10
          },
          "blur": 0,
          "glow": 2,
          "rotation": 11,
          "depth": 0.54,
          "seed": 205300
        },
        {
          "id": "ink-lagoon-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#2940AE",
            "#1C786A"
          ],
          "opacity": 0.128,
          "size": {
            "min": 188,
            "max": 405
          },
          "duration": {
            "min": 48,
            "max": 70
          },
          "travel": {
            "x": 16,
            "y": 7
          },
          "position": {
            "x": 11,
            "y": 17
          },
          "blur": 55,
          "glow": 0,
          "rotation": 0,
          "depth": 0.63,
          "seed": 205319
        },
        {
          "id": "ink-lagoon-streaks-3",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#2940AE",
            "#1C786A"
          ],
          "opacity": 0.154,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 57,
            "max": 88
          },
          "travel": {
            "x": -10,
            "y": 13
          },
          "position": {
            "x": 9,
            "y": -5
          },
          "blur": 0,
          "glow": 0,
          "rotation": -20,
          "depth": 0.71,
          "seed": 205338,
          "length": 138
        }
      ]
    }
  },
  {
    "layout": {
      "id": "iridescent-drift-dark",
      "name": "Iridescent Drift Dark",
      "author": "Kauan Vidigal",
      "file": "templates/iridescent-drift-dark.json",
      "preview": "Translucent colors moving across a quiet field (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "iridescent-drift",
      "mode": "dark"
    },
    "colors": {
      "background": "#111428",
      "primary": "#67E8F9",
      "secondary": "#FDA4AF",
      "text": "#EAF2FA",
      "textSecondary": "#B8C8D5",
      "cardBackground": "#26293B",
      "cardBorder": "#2E5C6F",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 72% 22%, #32283B 0%, #111428 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.52
      },
      "parallax": {
        "enabled": true,
        "pointer": 18,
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
          "id": "iridescent-drift-orbs-1",
          "kind": "orbs",
          "count": 5,
          "colors": [
            "#67E8F9",
            "#FDA4AF"
          ],
          "opacity": 0.22,
          "size": {
            "min": 190,
            "max": 390
          },
          "duration": {
            "min": 50,
            "max": 80
          },
          "travel": {
            "x": 20,
            "y": 12
          },
          "position": {
            "x": -10,
            "y": -8
          },
          "blur": 48,
          "glow": 0,
          "rotation": 0,
          "depth": 0.7,
          "seed": 203000
        },
        {
          "id": "iridescent-drift-waves-2",
          "kind": "waves",
          "count": 2,
          "colors": [
            "#FDA4AF"
          ],
          "opacity": 0.17,
          "size": {
            "min": 430,
            "max": 660
          },
          "duration": {
            "min": 65,
            "max": 96
          },
          "travel": {
            "x": -12,
            "y": -4
          },
          "position": {
            "x": 10,
            "y": 15
          },
          "blur": 0,
          "glow": 0,
          "rotation": 20,
          "depth": 1.4,
          "seed": 203019
        },
        {
          "id": "iridescent-drift-stars-3",
          "kind": "stars",
          "count": 9,
          "colors": [
            "#67E8F9"
          ],
          "opacity": 0.38,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 75,
            "max": 102
          },
          "travel": {
            "x": 5,
            "y": -9
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.35,
          "seed": 203038
        }
      ]
    }
  },
  {
    "layout": {
      "id": "iridescent-drift-light",
      "name": "Iridescent Drift Light",
      "author": "Kauan Vidigal",
      "file": "templates/iridescent-drift-light.json",
      "preview": "Translucent colors moving across a quiet field (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "iridescent-drift",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF6FA",
      "primary": "#087B96",
      "secondary": "#BD4264",
      "text": "#17283A",
      "textSecondary": "#526478",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C4DFE6",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 72% 22%, #F8EEF3 0%, #FBF6FA 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.52
      },
      "parallax": {
        "enabled": true,
        "pointer": 18,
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
          "id": "iridescent-drift-orbs-1",
          "kind": "orbs",
          "count": 5,
          "colors": [
            "#087B96",
            "#BD4264"
          ],
          "opacity": 0.136,
          "size": {
            "min": 190,
            "max": 390
          },
          "duration": {
            "min": 50,
            "max": 80
          },
          "travel": {
            "x": 20,
            "y": 12
          },
          "position": {
            "x": -10,
            "y": -8
          },
          "blur": 48,
          "glow": 0,
          "rotation": 0,
          "depth": 0.7,
          "seed": 203000
        },
        {
          "id": "iridescent-drift-waves-2",
          "kind": "waves",
          "count": 2,
          "colors": [
            "#BD4264"
          ],
          "opacity": 0.105,
          "size": {
            "min": 430,
            "max": 660
          },
          "duration": {
            "min": 65,
            "max": 96
          },
          "travel": {
            "x": -12,
            "y": -4
          },
          "position": {
            "x": 10,
            "y": 15
          },
          "blur": 0,
          "glow": 0,
          "rotation": 20,
          "depth": 1.4,
          "seed": 203019
        },
        {
          "id": "iridescent-drift-stars-3",
          "kind": "stars",
          "count": 9,
          "colors": [
            "#087B96"
          ],
          "opacity": 0.236,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 75,
            "max": 102
          },
          "travel": {
            "x": 5,
            "y": -9
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.35,
          "seed": 203038
        }
      ]
    }
  },
  {
    "layout": {
      "id": "jade-terrace-dark",
      "name": "Jade Terrace Dark",
      "author": "Kauan Vidigal",
      "file": "templates/jade-terrace-dark.json",
      "preview": "Layered jade terraces over a fine lattice (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "jade-terrace",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F1D18",
      "primary": "#6EE7B7",
      "secondary": "#5EEAD4",
      "text": "#F1F9F6",
      "textSecondary": "#BED0CA",
      "cardBackground": "#1E2F29",
      "cardBorder": "#465952",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 14%, #1E2F29 0%, #0F1D18 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.57
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.047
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
          "id": "jade-terrace-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#6EE7B7",
            "#5EEAD4"
          ],
          "opacity": 0.18,
          "size": {
            "min": 334,
            "max": 607
          },
          "duration": {
            "min": 57,
            "max": 76
          },
          "travel": {
            "x": 21,
            "y": 9
          },
          "position": {
            "x": 31,
            "y": 21
          },
          "blur": 0,
          "glow": 1,
          "rotation": 1,
          "depth": 0.62,
          "seed": 203300
        },
        {
          "id": "jade-terrace-grid-2",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#6EE7B7",
            "#5EEAD4"
          ],
          "opacity": 0.09,
          "size": {
            "min": 54,
            "max": 69
          },
          "duration": {
            "min": 76,
            "max": 101
          },
          "travel": {
            "x": 7,
            "y": 6
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 6,
          "depth": 0.49,
          "seed": 203319
        },
        {
          "id": "jade-terrace-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#6EE7B7",
            "#5EEAD4"
          ],
          "opacity": 0.19,
          "size": {
            "min": 204,
            "max": 468
          },
          "duration": {
            "min": 44,
            "max": 68
          },
          "travel": {
            "x": 13,
            "y": 12
          },
          "position": {
            "x": -12,
            "y": -5
          },
          "blur": 44,
          "glow": 0,
          "rotation": 0,
          "depth": 1.11,
          "seed": 203338
        }
      ]
    }
  },
  {
    "layout": {
      "id": "jade-terrace-light",
      "name": "Jade Terrace Light",
      "author": "Kauan Vidigal",
      "file": "templates/jade-terrace-light.json",
      "preview": "Layered jade terraces over a fine lattice (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "jade-terrace",
      "mode": "light"
    },
    "colors": {
      "background": "#F5FBF9",
      "primary": "#1D7C57",
      "secondary": "#1D7C6D",
      "text": "#1A2E27",
      "textSecondary": "#4A5E58",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4E8E1",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 14%, #FFFFFF 0%, #F5FBF9 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.57
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.047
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
          "id": "jade-terrace-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#1D7C57",
            "#1D7C6D"
          ],
          "opacity": 0.115,
          "size": {
            "min": 334,
            "max": 607
          },
          "duration": {
            "min": 57,
            "max": 76
          },
          "travel": {
            "x": 21,
            "y": 9
          },
          "position": {
            "x": 31,
            "y": 21
          },
          "blur": 0,
          "glow": 1,
          "rotation": 1,
          "depth": 0.62,
          "seed": 203300
        },
        {
          "id": "jade-terrace-grid-2",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#1D7C57",
            "#1D7C6D"
          ],
          "opacity": 0.058,
          "size": {
            "min": 54,
            "max": 69
          },
          "duration": {
            "min": 76,
            "max": 101
          },
          "travel": {
            "x": 7,
            "y": 6
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 6,
          "depth": 0.49,
          "seed": 203319
        },
        {
          "id": "jade-terrace-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#1D7C57",
            "#1D7C6D"
          ],
          "opacity": 0.122,
          "size": {
            "min": 204,
            "max": 468
          },
          "duration": {
            "min": 44,
            "max": 68
          },
          "travel": {
            "x": 13,
            "y": 12
          },
          "position": {
            "x": -12,
            "y": -5
          },
          "blur": 44,
          "glow": 0,
          "rotation": 0,
          "depth": 1.11,
          "seed": 203338
        }
      ]
    }
  },
  {
    "layout": {
      "id": "kelp-drift-dark",
      "name": "Kelp Drift Dark",
      "author": "Kauan Vidigal",
      "file": "templates/kelp-drift-dark.json",
      "preview": "Underwater ribbons and suspended light (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "kelp-drift",
      "mode": "dark"
    },
    "colors": {
      "background": "#071C22",
      "primary": "#5EEAD4",
      "secondary": "#A7F3D0",
      "text": "#EAF2FA",
      "textSecondary": "#B8C8D5",
      "cardBackground": "#1D3036",
      "cardBorder": "#25625F",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 62% 15%, #1D3A3A 0%, #071C22 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.52
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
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
          "id": "kelp-drift-waves-1",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#5EEAD4"
          ],
          "opacity": 0.18,
          "size": {
            "min": 270,
            "max": 480
          },
          "duration": {
            "min": 56,
            "max": 90
          },
          "travel": {
            "x": 14,
            "y": -16
          },
          "position": {
            "x": -7,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 24,
          "depth": 1.25,
          "seed": 203300
        },
        {
          "id": "kelp-drift-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#5EEAD4",
            "#A7F3D0"
          ],
          "opacity": 0.2,
          "size": {
            "min": 180,
            "max": 330
          },
          "duration": {
            "min": 65,
            "max": 95
          },
          "travel": {
            "x": -8,
            "y": 8
          },
          "position": {
            "x": 5,
            "y": 9
          },
          "blur": 55,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 203319
        },
        {
          "id": "kelp-drift-streaks-3",
          "kind": "streaks",
          "count": 6,
          "colors": [
            "#A7F3D0"
          ],
          "opacity": 0.28,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 52,
            "max": 82
          },
          "travel": {
            "x": 9,
            "y": -20
          },
          "position": {
            "x": -2,
            "y": 4
          },
          "blur": 0,
          "glow": 0,
          "rotation": 12,
          "depth": 0.9,
          "seed": 203338,
          "length": 90
        }
      ]
    }
  },
  {
    "layout": {
      "id": "kelp-drift-light",
      "name": "Kelp Drift Light",
      "author": "Kauan Vidigal",
      "file": "templates/kelp-drift-light.json",
      "preview": "Underwater ribbons and suspended light (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "kelp-drift",
      "mode": "light"
    },
    "colors": {
      "background": "#EFF9F7",
      "primary": "#147D78",
      "secondary": "#37785F",
      "text": "#17283A",
      "textSecondary": "#526478",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C7E0DF",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 62% 15%, #E7F3F0 0%, #EFF9F7 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.52
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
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
          "id": "kelp-drift-waves-1",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#147D78"
          ],
          "opacity": 0.112,
          "size": {
            "min": 270,
            "max": 480
          },
          "duration": {
            "min": 56,
            "max": 90
          },
          "travel": {
            "x": 14,
            "y": -16
          },
          "position": {
            "x": -7,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 24,
          "depth": 1.25,
          "seed": 203300
        },
        {
          "id": "kelp-drift-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#147D78",
            "#37785F"
          ],
          "opacity": 0.124,
          "size": {
            "min": 180,
            "max": 330
          },
          "duration": {
            "min": 65,
            "max": 95
          },
          "travel": {
            "x": -8,
            "y": 8
          },
          "position": {
            "x": 5,
            "y": 9
          },
          "blur": 55,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 203319
        },
        {
          "id": "kelp-drift-streaks-3",
          "kind": "streaks",
          "count": 6,
          "colors": [
            "#37785F"
          ],
          "opacity": 0.174,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 52,
            "max": 82
          },
          "travel": {
            "x": 9,
            "y": -20
          },
          "position": {
            "x": -2,
            "y": 4
          },
          "blur": 0,
          "glow": 0,
          "rotation": 12,
          "depth": 0.9,
          "seed": 203338,
          "length": 90
        }
      ]
    }
  },
  {
    "layout": {
      "id": "kinetic-ink-dark",
      "name": "Kinetic Ink Dark",
      "author": "Kauan Vidigal",
      "file": "templates/kinetic-ink-dark.json",
      "preview": "Editorial ink trails moving through soft waves (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "kinetic-ink",
      "mode": "dark"
    },
    "colors": {
      "background": "#151820",
      "primary": "#93C5FD",
      "secondary": "#FDA4AF",
      "text": "#F2F7FC",
      "textSecondary": "#C1CCD8",
      "cardBackground": "#282A32",
      "cardBorder": "#4D4F56",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 15%, #282A32 0%, #151820 82%)",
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
            "#93C5FD",
            "#FDA4AF"
          ],
          "opacity": 0.4,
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
            "#93C5FD",
            "#FDA4AF"
          ],
          "opacity": 0.21,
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
            "#93C5FD",
            "#FDA4AF"
          ],
          "opacity": 0.093,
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
  },
  {
    "layout": {
      "id": "kinetic-ink-light",
      "name": "Kinetic Ink Light",
      "author": "Kauan Vidigal",
      "file": "templates/kinetic-ink-light.json",
      "preview": "Editorial ink trails moving through soft waves (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "kinetic-ink",
      "mode": "light"
    },
    "colors": {
      "background": "#F7F8FA",
      "primary": "#376BA4",
      "secondary": "#B44B61",
      "text": "#172436",
      "textSecondary": "#46566A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C9D7E6",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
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
  },
  {
    "layout": {
      "id": "lapis-thread-dark",
      "name": "Lapis Thread Dark",
      "author": "Kauan Vidigal",
      "file": "templates/lapis-thread-dark.json",
      "preview": "Lapis threads woven through fine light (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "lapis-thread",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F111D",
      "primary": "#A5B4FC",
      "secondary": "#93C5FD",
      "text": "#F1F2F9",
      "textSecondary": "#BEC0D0",
      "cardBackground": "#1E202F",
      "cardBorder": "#464859",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 18%, #1E202F 0%, #0F111D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.57
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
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
          "id": "lapis-thread-grid-1",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#A5B4FC",
            "#93C5FD"
          ],
          "opacity": 0.08,
          "size": {
            "min": 53,
            "max": 65
          },
          "duration": {
            "min": 76,
            "max": 105
          },
          "travel": {
            "x": 4,
            "y": 6
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 6,
          "depth": 0.51,
          "seed": 206900
        },
        {
          "id": "lapis-thread-streaks-2",
          "kind": "streaks",
          "count": 7,
          "colors": [
            "#A5B4FC",
            "#93C5FD"
          ],
          "opacity": 0.24,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 52,
            "max": 87
          },
          "travel": {
            "x": -10,
            "y": 18
          },
          "position": {
            "x": 30,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -19,
          "depth": 0.74,
          "seed": 206919,
          "length": 132
        },
        {
          "id": "lapis-thread-stars-3",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#A5B4FC",
            "#93C5FD"
          ],
          "opacity": 0.42,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 53,
            "max": 85
          },
          "travel": {
            "x": 5,
            "y": -13
          },
          "position": {
            "x": 7,
            "y": 1
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.95,
          "seed": 206938
        }
      ]
    }
  },
  {
    "layout": {
      "id": "lapis-thread-light",
      "name": "Lapis Thread Light",
      "author": "Kauan Vidigal",
      "file": "templates/lapis-thread-light.json",
      "preview": "Lapis threads woven through fine light (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "lapis-thread",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F6FB",
      "primary": "#2940AE",
      "secondary": "#2967AE",
      "text": "#1A1C2E",
      "textSecondary": "#4A4D5E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4D7E8",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 18%, #FFFFFF 0%, #F5F6FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.57
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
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
          "id": "lapis-thread-grid-1",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#2940AE",
            "#2967AE"
          ],
          "opacity": 0.051,
          "size": {
            "min": 53,
            "max": 65
          },
          "duration": {
            "min": 76,
            "max": 105
          },
          "travel": {
            "x": 4,
            "y": 6
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 6,
          "depth": 0.51,
          "seed": 206900
        },
        {
          "id": "lapis-thread-streaks-2",
          "kind": "streaks",
          "count": 7,
          "colors": [
            "#2940AE",
            "#2967AE"
          ],
          "opacity": 0.154,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 52,
            "max": 87
          },
          "travel": {
            "x": -10,
            "y": 18
          },
          "position": {
            "x": 30,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -19,
          "depth": 0.74,
          "seed": 206919,
          "length": 132
        },
        {
          "id": "lapis-thread-stars-3",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#2940AE",
            "#2967AE"
          ],
          "opacity": 0.269,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 53,
            "max": 85
          },
          "travel": {
            "x": 5,
            "y": -13
          },
          "position": {
            "x": 7,
            "y": 1
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.95,
          "seed": 206938
        }
      ]
    }
  },
  {
    "layout": {
      "id": "lavender-mist-dark",
      "name": "Lavender Mist Dark",
      "author": "Kauan Vidigal",
      "file": "templates/lavender-mist-dark.json",
      "preview": "Lavender fog, quiet contour waves and distant pearl lights (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "lavender-mist",
      "mode": "dark"
    },
    "colors": {
      "background": "#21192F",
      "primary": "#D8B4FE",
      "secondary": "#C4B5FD",
      "text": "#F5EEFF",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#322540",
      "cardBorder": "#58446D",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 50% 30%, #322540 0%, #21192F 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 16,
        "scroll": 0.075
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "lavender-mist-orbs-1",
          "kind": "orbs",
          "count": 8,
          "colors": [
            "#D8B4FE",
            "#C4B5FD"
          ],
          "opacity": 0.17,
          "size": {
            "min": 220,
            "max": 450
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 18,
            "y": -10
          },
          "position": {
            "x": -8,
            "y": -3
          },
          "blur": 58,
          "glow": 0,
          "rotation": 0,
          "depth": 0.65,
          "seed": 4011
        },
        {
          "id": "lavender-mist-waves-2",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#D8B4FE",
            "#C4B5FD"
          ],
          "opacity": 0.13,
          "size": {
            "min": 300,
            "max": 600
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -16,
            "y": 5
          },
          "position": {
            "x": -8,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 14,
          "depth": 1.2,
          "seed": 4030
        },
        {
          "id": "lavender-mist-stars-3",
          "kind": "stars",
          "count": 16,
          "colors": [
            "#D8B4FE",
            "#C4B5FD"
          ],
          "opacity": 0.3,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 5,
            "y": -22
          },
          "position": {
            "x": -8,
            "y": 3
          },
          "blur": 0,
          "glow": 6,
          "rotation": 0,
          "depth": 1.6,
          "seed": 4049
        }
      ]
    }
  },
  {
    "layout": {
      "id": "lavender-mist-light",
      "name": "Lavender Mist Light",
      "author": "Kauan Vidigal",
      "file": "templates/lavender-mist-light.json",
      "preview": "Lavender fog, quiet contour waves and distant pearl lights (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "lavender-mist",
      "mode": "light"
    },
    "colors": {
      "background": "#FAF5FF",
      "primary": "#7E22CE",
      "secondary": "#6D28D9",
      "text": "#3E2C52",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#DEC9EF",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 50% 30%, #FFFFFF 0%, #FAF5FF 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 16,
        "scroll": 0.075
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "lavender-mist-orbs-1",
          "kind": "orbs",
          "count": 8,
          "colors": [
            "#7E22CE",
            "#6D28D9"
          ],
          "opacity": 0.122,
          "size": {
            "min": 220,
            "max": 450
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 18,
            "y": -10
          },
          "position": {
            "x": -8,
            "y": -3
          },
          "blur": 58,
          "glow": 0,
          "rotation": 0,
          "depth": 0.65,
          "seed": 4011
        },
        {
          "id": "lavender-mist-waves-2",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#7E22CE",
            "#6D28D9"
          ],
          "opacity": 0.094,
          "size": {
            "min": 300,
            "max": 600
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -16,
            "y": 5
          },
          "position": {
            "x": -8,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 14,
          "depth": 1.2,
          "seed": 4030
        },
        {
          "id": "lavender-mist-stars-3",
          "kind": "stars",
          "count": 16,
          "colors": [
            "#7E22CE",
            "#6D28D9"
          ],
          "opacity": 0.216,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 5,
            "y": -22
          },
          "position": {
            "x": -8,
            "y": 3
          },
          "blur": 0,
          "glow": 6,
          "rotation": 0,
          "depth": 1.6,
          "seed": 4049
        }
      ]
    }
  },
  {
    "layout": {
      "id": "lilac-harbor-dark",
      "name": "Lilac Harbor Dark",
      "author": "Kauan Vidigal",
      "file": "templates/lilac-harbor-dark.json",
      "preview": "Lilac water with a pale morning sky (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "lilac-harbor",
      "mode": "dark"
    },
    "colors": {
      "background": "#120F1D",
      "primary": "#C4B5FD",
      "secondary": "#7DD3FC",
      "text": "#F3F1F9",
      "textSecondary": "#C2BED0",
      "cardBackground": "#221E2F",
      "cardBorder": "#4A4659",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 74% 10%, #221E2F 0%, #120F1D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.67
      },
      "parallax": {
        "enabled": true,
        "pointer": 19,
        "scroll": 0.038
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
          "id": "lilac-harbor-waves-1",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#C4B5FD",
            "#7DD3FC"
          ],
          "opacity": 0.22,
          "size": {
            "min": 321,
            "max": 606
          },
          "duration": {
            "min": 47,
            "max": 80
          },
          "travel": {
            "x": 21,
            "y": 11
          },
          "position": {
            "x": 17,
            "y": 15
          },
          "blur": 0,
          "glow": 1,
          "rotation": 16,
          "depth": 0.93,
          "seed": 204900
        },
        {
          "id": "lilac-harbor-stars-2",
          "kind": "stars",
          "count": 17,
          "colors": [
            "#C4B5FD",
            "#7DD3FC"
          ],
          "opacity": 0.36,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 46,
            "max": 81
          },
          "travel": {
            "x": 16,
            "y": -6
          },
          "position": {
            "x": -6,
            "y": 9
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.89,
          "seed": 204919
        },
        {
          "id": "lilac-harbor-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#C4B5FD",
            "#7DD3FC"
          ],
          "opacity": 0.15,
          "size": {
            "min": 250,
            "max": 477
          },
          "duration": {
            "min": 50,
            "max": 72
          },
          "travel": {
            "x": 11,
            "y": 2
          },
          "position": {
            "x": 29,
            "y": -6
          },
          "blur": 51,
          "glow": 0,
          "rotation": 0,
          "depth": 1.07,
          "seed": 204938
        }
      ]
    }
  },
  {
    "layout": {
      "id": "lilac-harbor-light",
      "name": "Lilac Harbor Light",
      "author": "Kauan Vidigal",
      "file": "templates/lilac-harbor-light.json",
      "preview": "Lilac water with a pale morning sky (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "lilac-harbor",
      "mode": "light"
    },
    "colors": {
      "background": "#F6F5FB",
      "primary": "#4429AE",
      "secondary": "#247399",
      "text": "#1F1A2E",
      "textSecondary": "#4F4A5E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D9D4E8",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 74% 10%, #FFFFFF 0%, #F6F5FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.67
      },
      "parallax": {
        "enabled": true,
        "pointer": 19,
        "scroll": 0.038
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
          "id": "lilac-harbor-waves-1",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#4429AE",
            "#247399"
          ],
          "opacity": 0.141,
          "size": {
            "min": 321,
            "max": 606
          },
          "duration": {
            "min": 47,
            "max": 80
          },
          "travel": {
            "x": 21,
            "y": 11
          },
          "position": {
            "x": 17,
            "y": 15
          },
          "blur": 0,
          "glow": 1,
          "rotation": 16,
          "depth": 0.93,
          "seed": 204900
        },
        {
          "id": "lilac-harbor-stars-2",
          "kind": "stars",
          "count": 17,
          "colors": [
            "#4429AE",
            "#247399"
          ],
          "opacity": 0.23,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 46,
            "max": 81
          },
          "travel": {
            "x": 16,
            "y": -6
          },
          "position": {
            "x": -6,
            "y": 9
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.89,
          "seed": 204919
        },
        {
          "id": "lilac-harbor-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#4429AE",
            "#247399"
          ],
          "opacity": 0.096,
          "size": {
            "min": 250,
            "max": 477
          },
          "duration": {
            "min": 50,
            "max": 72
          },
          "travel": {
            "x": 11,
            "y": 2
          },
          "position": {
            "x": 29,
            "y": -6
          },
          "blur": 51,
          "glow": 0,
          "rotation": 0,
          "depth": 1.07,
          "seed": 204938
        }
      ]
    }
  },
  {
    "layout": {
      "id": "lotus-pond-dark",
      "name": "Lotus Pond Dark",
      "author": "Kauan Vidigal",
      "file": "templates/lotus-pond-dark.json",
      "preview": "Layered pond ripples, rose reflections and floating water lights (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "lotus-pond",
      "mode": "dark"
    },
    "colors": {
      "background": "#102723",
      "primary": "#99F6E4",
      "secondary": "#F9A8D4",
      "text": "#EAF9F2",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#1D3B33",
      "cardBorder": "#3D6656",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 65% 10%, #1D3B33 0%, #102723 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 16,
        "scroll": 0.09
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "lotus-pond-waves-1",
          "kind": "waves",
          "count": 9,
          "colors": [
            "#99F6E4",
            "#F9A8D4"
          ],
          "opacity": 0.22,
          "size": {
            "min": 130,
            "max": 430
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 14,
            "y": 4
          },
          "position": {
            "x": -8,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 1.4,
          "seed": 4516
        },
        {
          "id": "lotus-pond-orbs-2",
          "kind": "orbs",
          "count": 9,
          "colors": [
            "#99F6E4",
            "#F9A8D4"
          ],
          "opacity": 0.2,
          "size": {
            "min": 12,
            "max": 44
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -14,
            "y": 7
          },
          "position": {
            "x": -8,
            "y": 0
          },
          "blur": 3,
          "glow": 0,
          "rotation": 0,
          "depth": 0.8,
          "seed": 4535
        },
        {
          "id": "lotus-pond-stars-3",
          "kind": "stars",
          "count": 16,
          "colors": [
            "#99F6E4",
            "#F9A8D4"
          ],
          "opacity": 0.4,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 5,
            "y": -20
          },
          "position": {
            "x": -8,
            "y": 3
          },
          "blur": 0,
          "glow": 8,
          "rotation": 0,
          "depth": 1.8,
          "seed": 4554
        }
      ]
    }
  },
  {
    "layout": {
      "id": "lotus-pond-light",
      "name": "Lotus Pond Light",
      "author": "Kauan Vidigal",
      "file": "templates/lotus-pond-light.json",
      "preview": "Layered pond ripples, rose reflections and floating water lights (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "lotus-pond",
      "mode": "light"
    },
    "colors": {
      "background": "#F1FCF5",
      "primary": "#047857",
      "secondary": "#BE185D",
      "text": "#28493B",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C1E1CD",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 65% 10%, #FFFFFF 0%, #F1FCF5 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 16,
        "scroll": 0.09
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "lotus-pond-waves-1",
          "kind": "waves",
          "count": 9,
          "colors": [
            "#047857",
            "#BE185D"
          ],
          "opacity": 0.158,
          "size": {
            "min": 130,
            "max": 430
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 14,
            "y": 4
          },
          "position": {
            "x": -8,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 1.4,
          "seed": 4516
        },
        {
          "id": "lotus-pond-orbs-2",
          "kind": "orbs",
          "count": 9,
          "colors": [
            "#047857",
            "#BE185D"
          ],
          "opacity": 0.144,
          "size": {
            "min": 12,
            "max": 44
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -14,
            "y": 7
          },
          "position": {
            "x": -8,
            "y": 0
          },
          "blur": 3,
          "glow": 0,
          "rotation": 0,
          "depth": 0.8,
          "seed": 4535
        },
        {
          "id": "lotus-pond-stars-3",
          "kind": "stars",
          "count": 16,
          "colors": [
            "#047857",
            "#BE185D"
          ],
          "opacity": 0.288,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 5,
            "y": -20
          },
          "position": {
            "x": -8,
            "y": 3
          },
          "blur": 0,
          "glow": 8,
          "rotation": 0,
          "depth": 1.8,
          "seed": 4554
        }
      ]
    }
  },
  {
    "layout": {
      "id": "lunar-dust-light",
      "name": "Lunar Dust",
      "author": "Kauan Vidigal",
      "file": "templates/lunar-dust-light.json",
      "preview": "Fine indigo stardust on a pale lunar surface",
      "supportsLightAndDarkModes": false,
      "mode": "light"
    },
    "colors": {
      "background": "#F3F5FF",
      "primary": "#4338CA",
      "secondary": "#6366F1",
      "text": "#17233B",
      "textSecondary": "#475569",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D8DCF5",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 0%, #FFFFFF 0%, #F3F5FF 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 1
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "stars-1",
          "kind": "stars",
          "count": 36,
          "opacity": 0.36400000000000005,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 24,
            "max": 48
          },
          "travel": {
            "x": 4,
            "y": 110
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 0.7,
          "colors": [
            "#4338CA",
            "#6366F1"
          ],
          "seed": 1251
        },
        {
          "id": "orbs-2",
          "kind": "orbs",
          "count": 4,
          "opacity": 0.11699999999999999,
          "size": {
            "min": 140,
            "max": 260
          },
          "duration": {
            "min": 28,
            "max": 52
          },
          "travel": {
            "x": 12,
            "y": -8
          },
          "blur": 36,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "colors": [
            "#4338CA",
            "#6366F1"
          ],
          "seed": 1268
        }
      ]
    }
  },
  {
    "layout": {
      "id": "magenta-pulse-dark",
      "name": "Magenta Pulse Dark",
      "author": "Kauan Vidigal",
      "file": "templates/magenta-pulse-dark.json",
      "preview": "Magenta pulses across a warm grid (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "magenta-pulse",
      "mode": "dark"
    },
    "colors": {
      "background": "#1D0F1B",
      "primary": "#F0ABFC",
      "secondary": "#FDBA74",
      "text": "#F9F1F8",
      "textSecondary": "#D0BECE",
      "cardBackground": "#2F1E2D",
      "cardBorder": "#594657",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 74% 14%, #2F1E2D 0%, #1D0F1B 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.64
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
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
          "id": "magenta-pulse-streaks-1",
          "kind": "streaks",
          "count": 7,
          "colors": [
            "#F0ABFC",
            "#FDBA74"
          ],
          "opacity": 0.26,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 57,
            "max": 81
          },
          "travel": {
            "x": -8,
            "y": 17
          },
          "position": {
            "x": 2,
            "y": 9
          },
          "blur": 0,
          "glow": 0,
          "rotation": -14,
          "depth": 0.53,
          "seed": 205600,
          "length": 105
        },
        {
          "id": "magenta-pulse-grid-2",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#F0ABFC",
            "#FDBA74"
          ],
          "opacity": 0.09,
          "size": {
            "min": 52,
            "max": 66
          },
          "duration": {
            "min": 78,
            "max": 106
          },
          "travel": {
            "x": 7,
            "y": 4
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 4,
          "depth": 0.47,
          "seed": 205619
        },
        {
          "id": "magenta-pulse-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#F0ABFC",
            "#FDBA74"
          ],
          "opacity": 0.15,
          "size": {
            "min": 206,
            "max": 464
          },
          "duration": {
            "min": 44,
            "max": 74
          },
          "travel": {
            "x": 15,
            "y": 2
          },
          "position": {
            "x": 8,
            "y": 12
          },
          "blur": 53,
          "glow": 0,
          "rotation": 0,
          "depth": 1.02,
          "seed": 205638
        }
      ]
    }
  },
  {
    "layout": {
      "id": "magenta-pulse-light",
      "name": "Magenta Pulse Light",
      "author": "Kauan Vidigal",
      "file": "templates/magenta-pulse-light.json",
      "preview": "Magenta pulses across a warm grid (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "magenta-pulse",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF5FB",
      "primary": "#9A29AE",
      "secondary": "#996024",
      "text": "#2E1A2C",
      "textSecondary": "#5E4A5D",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8D4E6",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 74% 14%, #FFFFFF 0%, #FBF5FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.64
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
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
          "id": "magenta-pulse-streaks-1",
          "kind": "streaks",
          "count": 7,
          "colors": [
            "#9A29AE",
            "#996024"
          ],
          "opacity": 0.166,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 57,
            "max": 81
          },
          "travel": {
            "x": -8,
            "y": 17
          },
          "position": {
            "x": 2,
            "y": 9
          },
          "blur": 0,
          "glow": 0,
          "rotation": -14,
          "depth": 0.53,
          "seed": 205600,
          "length": 105
        },
        {
          "id": "magenta-pulse-grid-2",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#9A29AE",
            "#996024"
          ],
          "opacity": 0.058,
          "size": {
            "min": 52,
            "max": 66
          },
          "duration": {
            "min": 78,
            "max": 106
          },
          "travel": {
            "x": 7,
            "y": 4
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 4,
          "depth": 0.47,
          "seed": 205619
        },
        {
          "id": "magenta-pulse-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#9A29AE",
            "#996024"
          ],
          "opacity": 0.096,
          "size": {
            "min": 206,
            "max": 464
          },
          "duration": {
            "min": 44,
            "max": 74
          },
          "travel": {
            "x": 15,
            "y": 2
          },
          "position": {
            "x": 8,
            "y": 12
          },
          "blur": 53,
          "glow": 0,
          "rotation": 0,
          "depth": 1.02,
          "seed": 205638
        }
      ]
    }
  },
  {
    "layout": {
      "id": "matrix-amber-dark",
      "name": "Matrix Amber",
      "author": "Kauan Vidigal",
      "file": "templates/matrix-amber-dark.json",
      "preview": "Amber terminal characters and a warm phosphor glow",
      "supportsLightAndDarkModes": false,
      "mode": "dark"
    },
    "colors": {
      "background": "#140E03",
      "primary": "#FBBF24",
      "secondary": "#FDE68A",
      "text": "#EAF2FF",
      "textSecondary": "#A7B9CE",
      "cardBackground": "#251A07",
      "cardBorder": "#5C4618",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 0%, #251A07 0%, #140E03 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "matrix-1",
          "kind": "matrix",
          "count": 12,
          "opacity": 0.28,
          "size": {
            "min": 13,
            "max": 17
          },
          "duration": {
            "min": 22,
            "max": 38
          },
          "travel": {
            "x": 0,
            "y": 115
          },
          "blur": 0,
          "glow": 2,
          "rotation": 0,
          "depth": 0.35,
          "characters": "0123456789アイウエオカキクケコサシスセソ",
          "rows": 16,
          "colors": [
            "#FBBF24",
            "#FDE68A"
          ],
          "seed": 1958
        },
        {
          "id": "orbs-2",
          "kind": "orbs",
          "count": 4,
          "opacity": 0.18,
          "size": {
            "min": 140,
            "max": 260
          },
          "duration": {
            "min": 28,
            "max": 52
          },
          "travel": {
            "x": 12,
            "y": -8
          },
          "blur": 36,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "colors": [
            "#FBBF24",
            "#FDE68A"
          ],
          "seed": 1975
        }
      ]
    }
  },
  {
    "layout": {
      "id": "matrix-cyan-dark",
      "name": "Matrix Cyan",
      "author": "Kauan Vidigal",
      "file": "templates/matrix-cyan-dark.json",
      "preview": "Cyan code streams over a precise blue grid",
      "supportsLightAndDarkModes": false,
      "mode": "dark"
    },
    "colors": {
      "background": "#03131B",
      "primary": "#22D3EE",
      "secondary": "#7DD3FC",
      "text": "#EAF2FF",
      "textSecondary": "#A7B9CE",
      "cardBackground": "#082331",
      "cardBorder": "#164B60",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 0%, #082331 0%, #03131B 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "matrix-1",
          "kind": "matrix",
          "count": 13,
          "opacity": 0.28,
          "size": {
            "min": 13,
            "max": 17
          },
          "duration": {
            "min": 18,
            "max": 38
          },
          "travel": {
            "x": 0,
            "y": 115
          },
          "blur": 0,
          "glow": 2,
          "rotation": 0,
          "depth": 0.35,
          "characters": "0123456789アイウエオカキクケコサシスセソ",
          "rows": 16,
          "colors": [
            "#22D3EE",
            "#7DD3FC"
          ],
          "seed": 2059
        },
        {
          "id": "grid-2",
          "kind": "grid",
          "count": 1,
          "opacity": 0.12,
          "size": {
            "min": 48,
            "max": 64
          },
          "duration": {
            "min": 48,
            "max": 70
          },
          "travel": {
            "x": 3,
            "y": 4
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 0.25,
          "colors": [
            "#22D3EE",
            "#7DD3FC"
          ],
          "seed": 2076
        },
        {
          "id": "stars-3",
          "kind": "stars",
          "count": 36,
          "opacity": 0.56,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 24,
            "max": 48
          },
          "travel": {
            "x": 4,
            "y": 110
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 0.7,
          "colors": [
            "#22D3EE",
            "#7DD3FC"
          ],
          "seed": 2093
        }
      ]
    }
  },
  {
    "layout": {
      "id": "matrix-mint-light",
      "name": "Matrix Mint",
      "author": "Kauan Vidigal",
      "file": "templates/matrix-mint-light.json",
      "preview": "Emerald characters drifting across cool mint",
      "supportsLightAndDarkModes": false,
      "mode": "light"
    },
    "colors": {
      "background": "#EDFCF7",
      "primary": "#047857",
      "secondary": "#0F766E",
      "text": "#17233B",
      "textSecondary": "#475569",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C1E8DA",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 0%, #FFFFFF 0%, #EDFCF7 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "matrix-1",
          "kind": "matrix",
          "count": 13,
          "opacity": 0.18200000000000002,
          "size": {
            "min": 13,
            "max": 17
          },
          "duration": {
            "min": 21,
            "max": 38
          },
          "travel": {
            "x": 0,
            "y": 115
          },
          "blur": 0,
          "glow": 2,
          "rotation": 0,
          "depth": 0.35,
          "characters": "0123456789アイウエオカキクケコサシスセソ",
          "rows": 16,
          "colors": [
            "#047857",
            "#0F766E"
          ],
          "seed": 2362
        },
        {
          "id": "waves-2",
          "kind": "waves",
          "count": 3,
          "opacity": 0.10400000000000001,
          "size": {
            "min": 180,
            "max": 300
          },
          "duration": {
            "min": 32,
            "max": 60
          },
          "travel": {
            "x": 15,
            "y": 7
          },
          "blur": 24,
          "glow": 0,
          "rotation": -12,
          "depth": 1,
          "colors": [
            "#047857",
            "#0F766E"
          ],
          "seed": 2379
        }
      ]
    }
  },
  {
    "layout": {
      "id": "matrix-paper-light",
      "name": "Matrix Paper",
      "author": "Kauan Vidigal",
      "file": "templates/matrix-paper-light.json",
      "preview": "Quiet green code on a readable paper canvas",
      "supportsLightAndDarkModes": false,
      "mode": "light"
    },
    "colors": {
      "background": "#F6FAF5",
      "primary": "#166534",
      "secondary": "#4D7C0F",
      "text": "#17233B",
      "textSecondary": "#475569",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D1E3CD",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 15% 0%, #FFFFFF 0%, #F6FAF5 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "matrix-1",
          "kind": "matrix",
          "count": 12,
          "opacity": 0.18200000000000002,
          "size": {
            "min": 13,
            "max": 17
          },
          "duration": {
            "min": 20,
            "max": 38
          },
          "travel": {
            "x": 0,
            "y": 115
          },
          "blur": 0,
          "glow": 2,
          "rotation": 0,
          "depth": 0.35,
          "characters": "0123456789アイウエオカキクケコサシスセソ",
          "rows": 16,
          "colors": [
            "#166534",
            "#4D7C0F"
          ],
          "seed": 2261
        },
        {
          "id": "grid-2",
          "kind": "grid",
          "count": 1,
          "opacity": 0.078,
          "size": {
            "min": 48,
            "max": 64
          },
          "duration": {
            "min": 48,
            "max": 70
          },
          "travel": {
            "x": 3,
            "y": 4
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 0.25,
          "colors": [
            "#166534",
            "#4D7C0F"
          ],
          "seed": 2278
        }
      ]
    }
  },
  {
    "layout": {
      "id": "matrix-rain-dark",
      "name": "Matrix Rain",
      "author": "Kauan Vidigal",
      "file": "templates/matrix-rain-dark.json",
      "preview": "Green code rain with a restrained terminal grid",
      "supportsLightAndDarkModes": false,
      "mode": "dark"
    },
    "colors": {
      "background": "#020A05",
      "primary": "#4ADE80",
      "secondary": "#A3E635",
      "text": "#EAF2FF",
      "textSecondary": "#A7B9CE",
      "cardBackground": "#06190D",
      "cardBorder": "#17452B",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 15% 0%, #06190D 0%, #020A05 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 1
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "matrix-1",
          "kind": "matrix",
          "count": 14,
          "opacity": 0.28,
          "size": {
            "min": 13,
            "max": 17
          },
          "duration": {
            "min": 21,
            "max": 38
          },
          "travel": {
            "x": 0,
            "y": 115
          },
          "blur": 0,
          "glow": 2,
          "rotation": 0,
          "depth": 0.35,
          "characters": "0123456789アイウエオカキクケコサシスセソ",
          "rows": 16,
          "colors": [
            "#4ADE80",
            "#A3E635"
          ],
          "seed": 1857
        },
        {
          "id": "grid-2",
          "kind": "grid",
          "count": 1,
          "opacity": 0.12,
          "size": {
            "min": 48,
            "max": 64
          },
          "duration": {
            "min": 48,
            "max": 70
          },
          "travel": {
            "x": 3,
            "y": 4
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 0.25,
          "colors": [
            "#4ADE80",
            "#A3E635"
          ],
          "seed": 1874
        }
      ]
    }
  },
  {
    "layout": {
      "id": "matrix-violet-dark",
      "name": "Matrix Violet",
      "author": "Kauan Vidigal",
      "file": "templates/matrix-violet-dark.json",
      "preview": "Lavender code rain with magenta atmospheric light",
      "supportsLightAndDarkModes": false,
      "mode": "dark"
    },
    "colors": {
      "background": "#10071D",
      "primary": "#D8B4FE",
      "secondary": "#F9A8D4",
      "text": "#EAF2FF",
      "textSecondary": "#A7B9CE",
      "cardBackground": "#211032",
      "cardBorder": "#55316D",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 75% 0%, #211032 0%, #10071D 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 1
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "matrix-1",
          "kind": "matrix",
          "count": 14,
          "opacity": 0.28,
          "size": {
            "min": 13,
            "max": 17
          },
          "duration": {
            "min": 19,
            "max": 38
          },
          "travel": {
            "x": 0,
            "y": 115
          },
          "blur": 0,
          "glow": 2,
          "rotation": 0,
          "depth": 0.35,
          "characters": "0123456789アイウエオカキクケコサシスセソ",
          "rows": 16,
          "colors": [
            "#D8B4FE",
            "#F9A8D4"
          ],
          "seed": 2160
        },
        {
          "id": "orbs-2",
          "kind": "orbs",
          "count": 4,
          "opacity": 0.18,
          "size": {
            "min": 140,
            "max": 260
          },
          "duration": {
            "min": 28,
            "max": 52
          },
          "travel": {
            "x": 12,
            "y": -8
          },
          "blur": 36,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "colors": [
            "#D8B4FE",
            "#F9A8D4"
          ],
          "seed": 2177
        }
      ]
    }
  },
  {
    "layout": {
      "id": "meteor-copper-dark",
      "name": "Meteor Copper",
      "author": "Kauan Vidigal",
      "file": "templates/meteor-copper-dark.json",
      "preview": "Copper meteors crossing a charcoal sky",
      "supportsLightAndDarkModes": false,
      "mode": "dark"
    },
    "colors": {
      "background": "#17100F",
      "primary": "#FDBA74",
      "secondary": "#FB7185",
      "text": "#EAF2FF",
      "textSecondary": "#A7B9CE",
      "cardBackground": "#2B1B18",
      "cardBorder": "#634134",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 75% 0%, #2B1B18 0%, #17100F 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "streaks-1",
          "kind": "streaks",
          "count": 6,
          "opacity": 0.5,
          "size": {
            "min": 1,
            "max": 2
          },
          "duration": {
            "min": 12,
            "max": 25
          },
          "travel": {
            "x": -28,
            "y": 120
          },
          "blur": 0,
          "glow": 5,
          "rotation": 24,
          "depth": 1.1,
          "length": 120,
          "colors": [
            "#FDBA74",
            "#FB7185"
          ],
          "seed": 1756
        },
        {
          "id": "stars-2",
          "kind": "stars",
          "count": 40,
          "opacity": 0.56,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 24,
            "max": 48
          },
          "travel": {
            "x": 4,
            "y": 110
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 0.7,
          "colors": [
            "#FDBA74",
            "#FB7185"
          ],
          "seed": 1773
        }
      ]
    }
  },
  {
    "layout": {
      "id": "midnight-orchid-dark",
      "name": "Midnight Orchid Dark",
      "author": "Kauan Vidigal",
      "file": "templates/midnight-orchid-dark.json",
      "preview": "Deep orchid glow under a midnight sky (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "midnight-orchid",
      "mode": "dark"
    },
    "colors": {
      "background": "#1B0F1D",
      "primary": "#F0ABFC",
      "secondary": "#A5B4FC",
      "text": "#F8F1F9",
      "textSecondary": "#CDBED0",
      "cardBackground": "#2C1E2F",
      "cardBorder": "#564659",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 22% 14%, #2C1E2F 0%, #1B0F1D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.55
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
        "scroll": 0.042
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
          "id": "midnight-orchid-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#F0ABFC",
            "#A5B4FC"
          ],
          "opacity": 0.14,
          "size": {
            "min": 183,
            "max": 470
          },
          "duration": {
            "min": 49,
            "max": 70
          },
          "travel": {
            "x": 12,
            "y": 1
          },
          "position": {
            "x": 9,
            "y": 4
          },
          "blur": 48,
          "glow": 0,
          "rotation": 0,
          "depth": 1.25,
          "seed": 204400
        },
        {
          "id": "midnight-orchid-stars-2",
          "kind": "stars",
          "count": 14,
          "colors": [
            "#F0ABFC",
            "#A5B4FC"
          ],
          "opacity": 0.4,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 52,
            "max": 94
          },
          "travel": {
            "x": 20,
            "y": -12
          },
          "position": {
            "x": -1,
            "y": 13
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.94,
          "seed": 204419
        },
        {
          "id": "midnight-orchid-waves-3",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#F0ABFC",
            "#A5B4FC"
          ],
          "opacity": 0.17,
          "size": {
            "min": 373,
            "max": 610
          },
          "duration": {
            "min": 49,
            "max": 79
          },
          "travel": {
            "x": 13,
            "y": 12
          },
          "position": {
            "x": -8,
            "y": 13
          },
          "blur": 0,
          "glow": 2,
          "rotation": 16,
          "depth": 0.9,
          "seed": 204438
        }
      ]
    }
  },
  {
    "layout": {
      "id": "midnight-orchid-light",
      "name": "Midnight Orchid Light",
      "author": "Kauan Vidigal",
      "file": "templates/midnight-orchid-light.json",
      "preview": "Deep orchid glow under a midnight sky (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "midnight-orchid",
      "mode": "light"
    },
    "colors": {
      "background": "#FAF5FB",
      "primary": "#9A29AE",
      "secondary": "#2940AE",
      "text": "#2B1A2E",
      "textSecondary": "#5C4A5E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E5D4E8",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 22% 14%, #FFFFFF 0%, #FAF5FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.55
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
        "scroll": 0.042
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
          "id": "midnight-orchid-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#9A29AE",
            "#2940AE"
          ],
          "opacity": 0.09,
          "size": {
            "min": 183,
            "max": 470
          },
          "duration": {
            "min": 49,
            "max": 70
          },
          "travel": {
            "x": 12,
            "y": 1
          },
          "position": {
            "x": 9,
            "y": 4
          },
          "blur": 48,
          "glow": 0,
          "rotation": 0,
          "depth": 1.25,
          "seed": 204400
        },
        {
          "id": "midnight-orchid-stars-2",
          "kind": "stars",
          "count": 14,
          "colors": [
            "#9A29AE",
            "#2940AE"
          ],
          "opacity": 0.256,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 52,
            "max": 94
          },
          "travel": {
            "x": 20,
            "y": -12
          },
          "position": {
            "x": -1,
            "y": 13
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.94,
          "seed": 204419
        },
        {
          "id": "midnight-orchid-waves-3",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#9A29AE",
            "#2940AE"
          ],
          "opacity": 0.109,
          "size": {
            "min": 373,
            "max": 610
          },
          "duration": {
            "min": 49,
            "max": 79
          },
          "travel": {
            "x": 13,
            "y": 12
          },
          "position": {
            "x": -8,
            "y": 13
          },
          "blur": 0,
          "glow": 2,
          "rotation": 16,
          "depth": 0.9,
          "seed": 204438
        }
      ]
    }
  },
  {
    "layout": {
      "id": "moire-gradient-dark",
      "name": "Moire Gradient Dark",
      "author": "Kauan Vidigal",
      "file": "templates/moire-gradient-dark.json",
      "preview": "Restrained interference bands with layered color (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "moire-gradient",
      "mode": "dark"
    },
    "colors": {
      "background": "#111827",
      "primary": "#A5B4FC",
      "secondary": "#5EEAD4",
      "text": "#F2F7FC",
      "textSecondary": "#C1CCD8",
      "cardBackground": "#242A38",
      "cardBorder": "#4A4F5B",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 15%, #242A38 0%, #111827 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.62
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
        "scroll": 0.045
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
          "id": "moire-gradient-grid-1",
          "kind": "grid",
          "count": 5,
          "colors": [
            "#A5B4FC",
            "#5EEAD4"
          ],
          "opacity": 0.17,
          "size": {
            "min": 250,
            "max": 524
          },
          "duration": {
            "min": 47,
            "max": 81
          },
          "travel": {
            "x": 23,
            "y": 12
          },
          "position": {
            "x": 42,
            "y": 6
          },
          "blur": 0,
          "glow": 1,
          "rotation": 15,
          "depth": 0.55,
          "seed": 10717
        },
        {
          "id": "moire-gradient-waves-2",
          "kind": "waves",
          "count": 7,
          "colors": [
            "#A5B4FC",
            "#5EEAD4"
          ],
          "opacity": 0.21,
          "size": {
            "min": 300,
            "max": 674
          },
          "duration": {
            "min": 42,
            "max": 77
          },
          "travel": {
            "x": 28,
            "y": 12
          },
          "position": {
            "x": 0,
            "y": 19
          },
          "blur": 0,
          "glow": 2,
          "rotation": -17,
          "depth": 0.97,
          "seed": 10736
        },
        {
          "id": "moire-gradient-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#A5B4FC",
            "#5EEAD4"
          ],
          "opacity": 0.093,
          "size": {
            "min": 180,
            "max": 424
          },
          "duration": {
            "min": 40,
            "max": 71
          },
          "travel": {
            "x": 13,
            "y": 12
          },
          "position": {
            "x": 23,
            "y": -3
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10755
        }
      ]
    }
  },
  {
    "layout": {
      "id": "moire-gradient-light",
      "name": "Moire Gradient Light",
      "author": "Kauan Vidigal",
      "file": "templates/moire-gradient-light.json",
      "preview": "Restrained interference bands with layered color (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "moire-gradient",
      "mode": "light"
    },
    "colors": {
      "background": "#F6F7FB",
      "primary": "#505FB2",
      "secondary": "#147D78",
      "text": "#172436",
      "textSecondary": "#46566A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D0D4EA",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 15%, #FFFFFF 0%, #F6F7FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.62
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
        "scroll": 0.045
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
          "id": "moire-gradient-grid-1",
          "kind": "grid",
          "count": 5,
          "colors": [
            "#505FB2",
            "#147D78"
          ],
          "opacity": 0.116,
          "size": {
            "min": 250,
            "max": 524
          },
          "duration": {
            "min": 47,
            "max": 81
          },
          "travel": {
            "x": 23,
            "y": 12
          },
          "position": {
            "x": 42,
            "y": 6
          },
          "blur": 0,
          "glow": 1,
          "rotation": 15,
          "depth": 0.55,
          "seed": 10717
        },
        {
          "id": "moire-gradient-waves-2",
          "kind": "waves",
          "count": 7,
          "colors": [
            "#505FB2",
            "#147D78"
          ],
          "opacity": 0.143,
          "size": {
            "min": 300,
            "max": 674
          },
          "duration": {
            "min": 42,
            "max": 77
          },
          "travel": {
            "x": 28,
            "y": 12
          },
          "position": {
            "x": 0,
            "y": 19
          },
          "blur": 0,
          "glow": 2,
          "rotation": -17,
          "depth": 0.97,
          "seed": 10736
        },
        {
          "id": "moire-gradient-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#505FB2",
            "#147D78"
          ],
          "opacity": 0.063,
          "size": {
            "min": 180,
            "max": 424
          },
          "duration": {
            "min": 40,
            "max": 71
          },
          "travel": {
            "x": 13,
            "y": 12
          },
          "position": {
            "x": 23,
            "y": -3
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10755
        }
      ]
    }
  },
  {
    "layout": {
      "id": "mossy-stone-dark",
      "name": "Mossy Stone Dark",
      "author": "Kauan Vidigal",
      "file": "templates/mossy-stone-dark.json",
      "preview": "Moss light over calm stone contours (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "mossy-stone",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F1D11",
      "primary": "#86EFAC",
      "secondary": "#D6D3D1",
      "text": "#F1F9F2",
      "textSecondary": "#BED0C1",
      "cardBackground": "#1E2F21",
      "cardBorder": "#465949",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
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
  },
  {
    "layout": {
      "id": "mossy-stone-light",
      "name": "Mossy Stone Light",
      "author": "Kauan Vidigal",
      "file": "templates/mossy-stone-light.json",
      "preview": "Moss light over calm stone contours (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "mossy-stone",
      "mode": "light"
    },
    "colors": {
      "background": "#F5FBF6",
      "primary": "#1E7F41",
      "secondary": "#716A65",
      "text": "#1A2E1D",
      "textSecondary": "#4A5E4D",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4E8D7",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 18%, #FFFFFF 0%, #F5FBF6 82%)",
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
            "#1E7F41",
            "#716A65"
          ],
          "opacity": 0.077,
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
            "#1E7F41",
            "#716A65"
          ],
          "opacity": 0.109,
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
            "#1E7F41",
            "#716A65"
          ],
          "opacity": 0.25,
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
  },
  {
    "layout": {
      "id": "mulberry-silk-dark",
      "name": "Mulberry Silk Dark",
      "author": "Kauan Vidigal",
      "file": "templates/mulberry-silk-dark.json",
      "preview": "Mulberry silk in long slow folds (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "mulberry-silk",
      "mode": "dark"
    },
    "colors": {
      "background": "#1D0F1A",
      "primary": "#F0ABFC",
      "secondary": "#C4B5FD",
      "text": "#F9F1F7",
      "textSecondary": "#D0BECC",
      "cardBackground": "#2F1E2B",
      "cardBorder": "#594655",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 10%, #2F1E2B 0%, #1D0F1A 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.72
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
        "scroll": 0.057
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
          "id": "mulberry-silk-waves-1",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#F0ABFC",
            "#C4B5FD"
          ],
          "opacity": 0.21,
          "size": {
            "min": 319,
            "max": 649
          },
          "duration": {
            "min": 58,
            "max": 84
          },
          "travel": {
            "x": 18,
            "y": 11
          },
          "position": {
            "x": 10,
            "y": 12
          },
          "blur": 0,
          "glow": 2,
          "rotation": -3,
          "depth": 0.84,
          "seed": 206600
        },
        {
          "id": "mulberry-silk-streaks-2",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#F0ABFC",
            "#C4B5FD"
          ],
          "opacity": 0.28,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 53,
            "max": 87
          },
          "travel": {
            "x": -9,
            "y": 17
          },
          "position": {
            "x": -6,
            "y": 4
          },
          "blur": 0,
          "glow": 0,
          "rotation": -17,
          "depth": 0.73,
          "seed": 206619,
          "length": 122
        },
        {
          "id": "mulberry-silk-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#F0ABFC",
            "#C4B5FD"
          ],
          "opacity": 0.15,
          "size": {
            "min": 244,
            "max": 408
          },
          "duration": {
            "min": 48,
            "max": 74
          },
          "travel": {
            "x": 14,
            "y": -1
          },
          "position": {
            "x": 13,
            "y": 11
          },
          "blur": 52,
          "glow": 0,
          "rotation": 0,
          "depth": 0.62,
          "seed": 206638
        }
      ]
    }
  },
  {
    "layout": {
      "id": "mulberry-silk-light",
      "name": "Mulberry Silk Light",
      "author": "Kauan Vidigal",
      "file": "templates/mulberry-silk-light.json",
      "preview": "Mulberry silk in long slow folds (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "mulberry-silk",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF5FA",
      "primary": "#9A29AE",
      "secondary": "#4429AE",
      "text": "#2E1A2A",
      "textSecondary": "#5E4A5A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8D4E4",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 10%, #FFFFFF 0%, #FBF5FA 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.72
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
        "scroll": 0.057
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
          "id": "mulberry-silk-waves-1",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#9A29AE",
            "#4429AE"
          ],
          "opacity": 0.134,
          "size": {
            "min": 319,
            "max": 649
          },
          "duration": {
            "min": 58,
            "max": 84
          },
          "travel": {
            "x": 18,
            "y": 11
          },
          "position": {
            "x": 10,
            "y": 12
          },
          "blur": 0,
          "glow": 2,
          "rotation": -3,
          "depth": 0.84,
          "seed": 206600
        },
        {
          "id": "mulberry-silk-streaks-2",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#9A29AE",
            "#4429AE"
          ],
          "opacity": 0.179,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 53,
            "max": 87
          },
          "travel": {
            "x": -9,
            "y": 17
          },
          "position": {
            "x": -6,
            "y": 4
          },
          "blur": 0,
          "glow": 0,
          "rotation": -17,
          "depth": 0.73,
          "seed": 206619,
          "length": 122
        },
        {
          "id": "mulberry-silk-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#9A29AE",
            "#4429AE"
          ],
          "opacity": 0.096,
          "size": {
            "min": 244,
            "max": 408
          },
          "duration": {
            "min": 48,
            "max": 74
          },
          "travel": {
            "x": 14,
            "y": -1
          },
          "position": {
            "x": 13,
            "y": 11
          },
          "blur": 52,
          "glow": 0,
          "rotation": 0,
          "depth": 0.62,
          "seed": 206638
        }
      ]
    }
  },
  {
    "layout": {
      "id": "mycelium-threads-dark",
      "name": "Mycelium Threads Dark",
      "author": "Kauan Vidigal",
      "file": "templates/mycelium-threads-dark.json",
      "preview": "Organic threads crossing a sparse lattice (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "mycelium-threads",
      "mode": "dark"
    },
    "colors": {
      "background": "#0D1B18",
      "primary": "#A3E635",
      "secondary": "#5EEAD4",
      "text": "#EAF2FA",
      "textSecondary": "#B8C8D5",
      "cardBackground": "#23302D",
      "cardBorder": "#406022",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 18% 20%, #183832 0%, #0D1B18 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.58
      },
      "parallax": {
        "enabled": true,
        "pointer": 13,
        "scroll": 0.045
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
          "id": "mycelium-threads-grid-1",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#A3E635"
          ],
          "opacity": 0.08,
          "size": {
            "min": 72,
            "max": 96
          },
          "duration": {
            "min": 78,
            "max": 106
          },
          "travel": {
            "x": -4,
            "y": 6
          },
          "position": {
            "x": -2,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 4,
          "depth": 0.4,
          "seed": 203200
        },
        {
          "id": "mycelium-threads-streaks-2",
          "kind": "streaks",
          "count": 8,
          "colors": [
            "#5EEAD4"
          ],
          "opacity": 0.27,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 45,
            "max": 74
          },
          "travel": {
            "x": 10,
            "y": -12
          },
          "position": {
            "x": -4,
            "y": 1
          },
          "blur": 0,
          "glow": 0,
          "rotation": 28,
          "depth": 1.2,
          "seed": 203219,
          "length": 100
        },
        {
          "id": "mycelium-threads-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#A3E635",
            "#5EEAD4"
          ],
          "opacity": 0.2,
          "size": {
            "min": 130,
            "max": 240
          },
          "duration": {
            "min": 60,
            "max": 87
          },
          "travel": {
            "x": -7,
            "y": 5
          },
          "position": {
            "x": 7,
            "y": -5
          },
          "blur": 38,
          "glow": 0,
          "rotation": 0,
          "depth": 0.65,
          "seed": 203238
        }
      ]
    }
  },
  {
    "layout": {
      "id": "mycelium-threads-light",
      "name": "Mycelium Threads Light",
      "author": "Kauan Vidigal",
      "file": "templates/mycelium-threads-light.json",
      "preview": "Organic threads crossing a sparse lattice (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "mycelium-threads",
      "mode": "light"
    },
    "colors": {
      "background": "#F6F9EE",
      "primary": "#4D751C",
      "secondary": "#137A76",
      "text": "#17283A",
      "textSecondary": "#526478",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4DEC9",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 18% 20%, #ECF3E9 0%, #F6F9EE 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.58
      },
      "parallax": {
        "enabled": true,
        "pointer": 13,
        "scroll": 0.045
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
          "id": "mycelium-threads-grid-1",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#4D751C"
          ],
          "opacity": 0.05,
          "size": {
            "min": 72,
            "max": 96
          },
          "duration": {
            "min": 78,
            "max": 106
          },
          "travel": {
            "x": -4,
            "y": 6
          },
          "position": {
            "x": -2,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 4,
          "depth": 0.4,
          "seed": 203200
        },
        {
          "id": "mycelium-threads-streaks-2",
          "kind": "streaks",
          "count": 8,
          "colors": [
            "#137A76"
          ],
          "opacity": 0.167,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 45,
            "max": 74
          },
          "travel": {
            "x": 10,
            "y": -12
          },
          "position": {
            "x": -4,
            "y": 1
          },
          "blur": 0,
          "glow": 0,
          "rotation": 28,
          "depth": 1.2,
          "seed": 203219,
          "length": 100
        },
        {
          "id": "mycelium-threads-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#4D751C",
            "#137A76"
          ],
          "opacity": 0.124,
          "size": {
            "min": 130,
            "max": 240
          },
          "duration": {
            "min": 60,
            "max": 87
          },
          "travel": {
            "x": -7,
            "y": 5
          },
          "position": {
            "x": 7,
            "y": -5
          },
          "blur": 38,
          "glow": 0,
          "rotation": 0,
          "depth": 0.65,
          "seed": 203238
        }
      ]
    }
  },
  {
    "layout": {
      "id": "nebula-reef-dark",
      "name": "Nebula Reef Dark",
      "author": "Kauan Vidigal",
      "file": "templates/nebula-reef-dark.json",
      "preview": "Reef teal crossed by a pink nebula (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "nebula-reef",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F1D1D",
      "primary": "#5EEAD4",
      "secondary": "#F9A8D4",
      "text": "#F1F9F9",
      "textSecondary": "#BED0D0",
      "cardBackground": "#1E2F2F",
      "cardBorder": "#465959",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 14%, #1E2F2F 0%, #0F1D1D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.63
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
        "scroll": 0.047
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
          "id": "nebula-reef-orbs-1",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#5EEAD4",
            "#F9A8D4"
          ],
          "opacity": 0.18,
          "size": {
            "min": 208,
            "max": 427
          },
          "duration": {
            "min": 47,
            "max": 72
          },
          "travel": {
            "x": 11,
            "y": -10
          },
          "position": {
            "x": 17,
            "y": 21
          },
          "blur": 46,
          "glow": 0,
          "rotation": 0,
          "depth": 1.03,
          "seed": 206300
        },
        {
          "id": "nebula-reef-waves-2",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#5EEAD4",
            "#F9A8D4"
          ],
          "opacity": 0.19,
          "size": {
            "min": 337,
            "max": 620
          },
          "duration": {
            "min": 48,
            "max": 86
          },
          "travel": {
            "x": 18,
            "y": 8
          },
          "position": {
            "x": -8,
            "y": 1
          },
          "blur": 0,
          "glow": 2,
          "rotation": -7,
          "depth": 1.12,
          "seed": 206319
        },
        {
          "id": "nebula-reef-stars-3",
          "kind": "stars",
          "count": 15,
          "colors": [
            "#5EEAD4",
            "#F9A8D4"
          ],
          "opacity": 0.41,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 57,
            "max": 85
          },
          "travel": {
            "x": 23,
            "y": -8
          },
          "position": {
            "x": 14,
            "y": 9
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.51,
          "seed": 206338
        }
      ]
    }
  },
  {
    "layout": {
      "id": "nebula-reef-light",
      "name": "Nebula Reef Light",
      "author": "Kauan Vidigal",
      "file": "templates/nebula-reef-light.json",
      "preview": "Reef teal crossed by a pink nebula (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "nebula-reef",
      "mode": "light"
    },
    "colors": {
      "background": "#F5FBFB",
      "primary": "#1D7C6D",
      "secondary": "#AE2971",
      "text": "#1A2E2E",
      "textSecondary": "#4A5E5E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4E8E8",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 14%, #FFFFFF 0%, #F5FBFB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.63
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
        "scroll": 0.047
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
          "id": "nebula-reef-orbs-1",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#1D7C6D",
            "#AE2971"
          ],
          "opacity": 0.115,
          "size": {
            "min": 208,
            "max": 427
          },
          "duration": {
            "min": 47,
            "max": 72
          },
          "travel": {
            "x": 11,
            "y": -10
          },
          "position": {
            "x": 17,
            "y": 21
          },
          "blur": 46,
          "glow": 0,
          "rotation": 0,
          "depth": 1.03,
          "seed": 206300
        },
        {
          "id": "nebula-reef-waves-2",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#1D7C6D",
            "#AE2971"
          ],
          "opacity": 0.122,
          "size": {
            "min": 337,
            "max": 620
          },
          "duration": {
            "min": 48,
            "max": 86
          },
          "travel": {
            "x": 18,
            "y": 8
          },
          "position": {
            "x": -8,
            "y": 1
          },
          "blur": 0,
          "glow": 2,
          "rotation": -7,
          "depth": 1.12,
          "seed": 206319
        },
        {
          "id": "nebula-reef-stars-3",
          "kind": "stars",
          "count": 15,
          "colors": [
            "#1D7C6D",
            "#AE2971"
          ],
          "opacity": 0.262,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 57,
            "max": 85
          },
          "travel": {
            "x": 23,
            "y": -8
          },
          "position": {
            "x": 14,
            "y": 9
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.51,
          "seed": 206338
        }
      ]
    }
  },
  {
    "layout": {
      "id": "nebula-violet-dark",
      "name": "Nebula Violet",
      "author": "Kauan Vidigal",
      "file": "templates/nebula-violet-dark.json",
      "preview": "Violet nebula clouds with distant starlight",
      "supportsLightAndDarkModes": false,
      "mode": "dark"
    },
    "colors": {
      "background": "#12091F",
      "primary": "#C084FC",
      "secondary": "#F0ABFC",
      "text": "#EAF2FF",
      "textSecondary": "#A7B9CE",
      "cardBackground": "#211332",
      "cardBorder": "#57366E",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 0%, #211332 0%, #12091F 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "orbs-1",
          "kind": "orbs",
          "count": 4,
          "opacity": 0.18,
          "size": {
            "min": 140,
            "max": 260
          },
          "duration": {
            "min": 28,
            "max": 52
          },
          "travel": {
            "x": 12,
            "y": -8
          },
          "blur": 36,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "colors": [
            "#C084FC",
            "#F0ABFC"
          ],
          "seed": 1655
        },
        {
          "id": "stars-2",
          "kind": "stars",
          "count": 36,
          "opacity": 0.56,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 24,
            "max": 48
          },
          "travel": {
            "x": 4,
            "y": 110
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 0.7,
          "colors": [
            "#C084FC",
            "#F0ABFC"
          ],
          "seed": 1672
        },
        {
          "id": "waves-3",
          "kind": "waves",
          "count": 3,
          "opacity": 0.16,
          "size": {
            "min": 180,
            "max": 300
          },
          "duration": {
            "min": 32,
            "max": 60
          },
          "travel": {
            "x": 15,
            "y": 7
          },
          "blur": 24,
          "glow": 0,
          "rotation": -12,
          "depth": 1,
          "colors": [
            "#C084FC",
            "#F0ABFC"
          ],
          "seed": 1689
        }
      ]
    }
  },
  {
    "layout": {
      "id": "nordic-dusk-dark",
      "name": "Nordic Dusk Dark",
      "author": "Kauan Vidigal",
      "file": "templates/nordic-dusk-dark.json",
      "preview": "Cold blue twilight with soft northern haze (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "nordic-dusk",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F121D",
      "primary": "#A5B4FC",
      "secondary": "#7DD3FC",
      "text": "#F1F2F9",
      "textSecondary": "#BEC2D0",
      "cardBackground": "#1E212F",
      "cardBorder": "#464959",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 22% 10%, #1E212F 0%, #0F121D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.5
      },
      "parallax": {
        "enabled": true,
        "pointer": 13,
        "scroll": 0.053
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
          "id": "nordic-dusk-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#A5B4FC",
            "#7DD3FC"
          ],
          "opacity": 0.2,
          "size": {
            "min": 250,
            "max": 428
          },
          "duration": {
            "min": 44,
            "max": 75
          },
          "travel": {
            "x": 15,
            "y": 11
          },
          "position": {
            "x": 35,
            "y": -2
          },
          "blur": 45,
          "glow": 0,
          "rotation": 0,
          "depth": 0.84,
          "seed": 203200
        },
        {
          "id": "nordic-dusk-waves-2",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#A5B4FC",
            "#7DD3FC"
          ],
          "opacity": 0.16,
          "size": {
            "min": 334,
            "max": 640
          },
          "duration": {
            "min": 48,
            "max": 88
          },
          "travel": {
            "x": 9,
            "y": 8
          },
          "position": {
            "x": 10,
            "y": 13
          },
          "blur": 0,
          "glow": 1,
          "rotation": 5,
          "depth": 0.59,
          "seed": 203219
        },
        {
          "id": "nordic-dusk-stars-3",
          "kind": "stars",
          "count": 15,
          "colors": [
            "#A5B4FC",
            "#7DD3FC"
          ],
          "opacity": 0.37,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 54,
            "max": 90
          },
          "travel": {
            "x": 20,
            "y": -13
          },
          "position": {
            "x": -8,
            "y": 19
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.65,
          "seed": 203238
        }
      ]
    }
  },
  {
    "layout": {
      "id": "nordic-dusk-light",
      "name": "Nordic Dusk Light",
      "author": "Kauan Vidigal",
      "file": "templates/nordic-dusk-light.json",
      "preview": "Cold blue twilight with soft northern haze (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "nordic-dusk",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F6FB",
      "primary": "#2940AE",
      "secondary": "#247399",
      "text": "#1A1E2E",
      "textSecondary": "#4A4E5E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4D8E8",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 22% 10%, #FFFFFF 0%, #F5F6FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.5
      },
      "parallax": {
        "enabled": true,
        "pointer": 13,
        "scroll": 0.053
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
          "id": "nordic-dusk-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#2940AE",
            "#247399"
          ],
          "opacity": 0.128,
          "size": {
            "min": 250,
            "max": 428
          },
          "duration": {
            "min": 44,
            "max": 75
          },
          "travel": {
            "x": 15,
            "y": 11
          },
          "position": {
            "x": 35,
            "y": -2
          },
          "blur": 45,
          "glow": 0,
          "rotation": 0,
          "depth": 0.84,
          "seed": 203200
        },
        {
          "id": "nordic-dusk-waves-2",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#2940AE",
            "#247399"
          ],
          "opacity": 0.102,
          "size": {
            "min": 334,
            "max": 640
          },
          "duration": {
            "min": 48,
            "max": 88
          },
          "travel": {
            "x": 9,
            "y": 8
          },
          "position": {
            "x": 10,
            "y": 13
          },
          "blur": 0,
          "glow": 1,
          "rotation": 5,
          "depth": 0.59,
          "seed": 203219
        },
        {
          "id": "nordic-dusk-stars-3",
          "kind": "stars",
          "count": 15,
          "colors": [
            "#2940AE",
            "#247399"
          ],
          "opacity": 0.237,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 54,
            "max": 90
          },
          "travel": {
            "x": 20,
            "y": -13
          },
          "position": {
            "x": -8,
            "y": 19
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.65,
          "seed": 203238
        }
      ]
    }
  },
  {
    "layout": {
      "id": "ocean-depths-dark",
      "name": "Ocean Depths Dark",
      "author": "Kauan Vidigal",
      "file": "templates/ocean-depths-dark.json",
      "preview": "Layered ocean currents, rising bubbles and gentle light shafts (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "ocean-depths",
      "mode": "dark"
    },
    "colors": {
      "background": "#041C2C",
      "primary": "#67E8F9",
      "secondary": "#60A5FA",
      "text": "#E3F5FF",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#0C2C40",
      "cardBorder": "#24516A",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 50% 50%, #0C2C40 0%, #041C2C 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.075
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "ocean-depths-waves-1",
          "kind": "waves",
          "count": 7,
          "colors": [
            "#67E8F9",
            "#60A5FA"
          ],
          "opacity": 0.23,
          "size": {
            "min": 240,
            "max": 620
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 24,
            "y": 10
          },
          "position": {
            "x": 0,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 1.3,
          "seed": 3203
        },
        {
          "id": "ocean-depths-orbs-2",
          "kind": "orbs",
          "count": 14,
          "colors": [
            "#67E8F9",
            "#60A5FA"
          ],
          "opacity": 0.26,
          "size": {
            "min": 8,
            "max": 38
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 5,
            "y": -100
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 6,
          "rotation": 0,
          "depth": 1.8,
          "seed": 3222
        },
        {
          "id": "ocean-depths-streaks-3",
          "kind": "streaks",
          "count": 5,
          "colors": [
            "#67E8F9",
            "#60A5FA"
          ],
          "opacity": 0.13,
          "size": {
            "min": 3,
            "max": 8
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 4,
            "y": 18
          },
          "position": {
            "x": 0,
            "y": 3
          },
          "blur": 12,
          "glow": 0,
          "rotation": 17,
          "depth": 0.25,
          "length": 300,
          "seed": 3241
        }
      ]
    }
  },
  {
    "layout": {
      "id": "ocean-depths-light",
      "name": "Ocean Depths Light",
      "author": "Kauan Vidigal",
      "file": "templates/ocean-depths-light.json",
      "preview": "Layered ocean currents, rising bubbles and gentle light shafts (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "ocean-depths",
      "mode": "light"
    },
    "colors": {
      "background": "#EFFBFF",
      "primary": "#0E7490",
      "secondary": "#1D4ED8",
      "text": "#123B4C",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#BDDDE8",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 50% 50%, #FFFFFF 0%, #EFFBFF 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.075
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "ocean-depths-waves-1",
          "kind": "waves",
          "count": 7,
          "colors": [
            "#0E7490",
            "#1D4ED8"
          ],
          "opacity": 0.166,
          "size": {
            "min": 240,
            "max": 620
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": 24,
            "y": 10
          },
          "position": {
            "x": 0,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 1.3,
          "seed": 3203
        },
        {
          "id": "ocean-depths-orbs-2",
          "kind": "orbs",
          "count": 14,
          "colors": [
            "#0E7490",
            "#1D4ED8"
          ],
          "opacity": 0.187,
          "size": {
            "min": 8,
            "max": 38
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 5,
            "y": -100
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 6,
          "rotation": 0,
          "depth": 1.8,
          "seed": 3222
        },
        {
          "id": "ocean-depths-streaks-3",
          "kind": "streaks",
          "count": 5,
          "colors": [
            "#0E7490",
            "#1D4ED8"
          ],
          "opacity": 0.094,
          "size": {
            "min": 3,
            "max": 8
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 4,
            "y": 18
          },
          "position": {
            "x": 0,
            "y": 3
          },
          "blur": 12,
          "glow": 0,
          "rotation": 17,
          "depth": 0.25,
          "length": 300,
          "seed": 3241
        }
      ]
    }
  },
  {
    "layout": {
      "id": "opal-ember-dark",
      "name": "Opal Ember Dark",
      "author": "Kauan Vidigal",
      "file": "templates/opal-ember-dark.json",
      "preview": "Opal haze warmed by distant embers (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "opal-ember",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F1A1D",
      "primary": "#67E8F9",
      "secondary": "#FDBA74",
      "text": "#F1F8F9",
      "textSecondary": "#BECDD0",
      "cardBackground": "#1E2C2F",
      "cardBorder": "#465559",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 10%, #1E2C2F 0%, #0F1A1D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.56
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.042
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
          "id": "opal-ember-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#67E8F9",
            "#FDBA74"
          ],
          "opacity": 0.11,
          "size": {
            "min": 246,
            "max": 480
          },
          "duration": {
            "min": 46,
            "max": 76
          },
          "travel": {
            "x": 15,
            "y": 0
          },
          "position": {
            "x": 30,
            "y": 17
          },
          "blur": 44,
          "glow": 0,
          "rotation": 0,
          "depth": 0.64,
          "seed": 205900
        },
        {
          "id": "opal-ember-stars-2",
          "kind": "stars",
          "count": 27,
          "colors": [
            "#67E8F9",
            "#FDBA74"
          ],
          "opacity": 0.46,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 60,
            "max": 96
          },
          "travel": {
            "x": 24,
            "y": -10
          },
          "position": {
            "x": 32,
            "y": -4
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.78,
          "seed": 205919
        },
        {
          "id": "opal-ember-waves-3",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#67E8F9",
            "#FDBA74"
          ],
          "opacity": 0.21,
          "size": {
            "min": 380,
            "max": 639
          },
          "duration": {
            "min": 54,
            "max": 76
          },
          "travel": {
            "x": 20,
            "y": 6
          },
          "position": {
            "x": 3,
            "y": 21
          },
          "blur": 0,
          "glow": 0,
          "rotation": 13,
          "depth": 0.71,
          "seed": 205938
        }
      ]
    }
  },
  {
    "layout": {
      "id": "opal-ember-light",
      "name": "Opal Ember Light",
      "author": "Kauan Vidigal",
      "file": "templates/opal-ember-light.json",
      "preview": "Opal haze warmed by distant embers (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "opal-ember",
      "mode": "light"
    },
    "colors": {
      "background": "#F5FAFB",
      "primary": "#1F7985",
      "secondary": "#9B6125",
      "text": "#1A2A2E",
      "textSecondary": "#4A5B5E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4E4E8",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 10%, #FFFFFF 0%, #F5FAFB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.56
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.042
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
          "id": "opal-ember-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#1F7985",
            "#9B6125"
          ],
          "opacity": 0.07,
          "size": {
            "min": 246,
            "max": 480
          },
          "duration": {
            "min": 46,
            "max": 76
          },
          "travel": {
            "x": 15,
            "y": 0
          },
          "position": {
            "x": 30,
            "y": 17
          },
          "blur": 44,
          "glow": 0,
          "rotation": 0,
          "depth": 0.64,
          "seed": 205900
        },
        {
          "id": "opal-ember-stars-2",
          "kind": "stars",
          "count": 27,
          "colors": [
            "#1F7985",
            "#9B6125"
          ],
          "opacity": 0.294,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 60,
            "max": 96
          },
          "travel": {
            "x": 24,
            "y": -10
          },
          "position": {
            "x": 32,
            "y": -4
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.78,
          "seed": 205919
        },
        {
          "id": "opal-ember-waves-3",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#1F7985",
            "#9B6125"
          ],
          "opacity": 0.134,
          "size": {
            "min": 380,
            "max": 639
          },
          "duration": {
            "min": 54,
            "max": 76
          },
          "travel": {
            "x": 20,
            "y": 6
          },
          "position": {
            "x": 3,
            "y": 21
          },
          "blur": 0,
          "glow": 0,
          "rotation": 13,
          "depth": 0.71,
          "seed": 205938
        }
      ]
    }
  },
  {
    "layout": {
      "id": "opaline-fog-dark",
      "name": "Opaline Fog Dark",
      "author": "Kauan Vidigal",
      "file": "templates/opaline-fog-dark.json",
      "preview": "Soft opal layers in a drifting mist (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "opaline-fog",
      "mode": "dark"
    },
    "colors": {
      "background": "#0B1220",
      "primary": "#7DD3FC",
      "secondary": "#D8B4FE",
      "text": "#EAF2FA",
      "textSecondary": "#B8C8D5",
      "cardBackground": "#212734",
      "cardBorder": "#32546B",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 14%, #28293F 0%, #0B1220 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.55
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
        "scroll": 0.045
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
          "id": "opaline-fog-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#7DD3FC",
            "#D8B4FE"
          ],
          "opacity": 0.22,
          "size": {
            "min": 260,
            "max": 480
          },
          "duration": {
            "min": 48,
            "max": 74
          },
          "travel": {
            "x": 14,
            "y": -8
          },
          "position": {
            "x": -4,
            "y": -4
          },
          "blur": 54,
          "glow": 0,
          "rotation": 0,
          "depth": 0.6,
          "seed": 202700
        },
        {
          "id": "opaline-fog-waves-2",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#7DD3FC"
          ],
          "opacity": 0.18,
          "size": {
            "min": 380,
            "max": 620
          },
          "duration": {
            "min": 58,
            "max": 90
          },
          "travel": {
            "x": 9,
            "y": 6
          },
          "position": {
            "x": 3,
            "y": 6
          },
          "blur": 0,
          "glow": 0,
          "rotation": -12,
          "depth": 1.25,
          "seed": 202719
        },
        {
          "id": "opaline-fog-stars-3",
          "kind": "stars",
          "count": 10,
          "colors": [
            "#D8B4FE"
          ],
          "opacity": 0.38,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 66,
            "max": 96
          },
          "travel": {
            "x": 3,
            "y": -4
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.35,
          "seed": 202738
        }
      ]
    }
  },
  {
    "layout": {
      "id": "opaline-fog-light",
      "name": "Opaline Fog Light",
      "author": "Kauan Vidigal",
      "file": "templates/opaline-fog-light.json",
      "preview": "Soft opal layers in a drifting mist (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "opaline-fog",
      "mode": "light"
    },
    "colors": {
      "background": "#F6F8FC",
      "primary": "#2563A6",
      "secondary": "#8454B3",
      "text": "#17283A",
      "textSecondary": "#526478",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#CBDAEA",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 14%, #F1F1F9 0%, #F6F8FC 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.55
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
        "scroll": 0.045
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
          "id": "opaline-fog-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#2563A6",
            "#8454B3"
          ],
          "opacity": 0.136,
          "size": {
            "min": 260,
            "max": 480
          },
          "duration": {
            "min": 48,
            "max": 74
          },
          "travel": {
            "x": 14,
            "y": -8
          },
          "position": {
            "x": -4,
            "y": -4
          },
          "blur": 54,
          "glow": 0,
          "rotation": 0,
          "depth": 0.6,
          "seed": 202700
        },
        {
          "id": "opaline-fog-waves-2",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#2563A6"
          ],
          "opacity": 0.112,
          "size": {
            "min": 380,
            "max": 620
          },
          "duration": {
            "min": 58,
            "max": 90
          },
          "travel": {
            "x": 9,
            "y": 6
          },
          "position": {
            "x": 3,
            "y": 6
          },
          "blur": 0,
          "glow": 0,
          "rotation": -12,
          "depth": 1.25,
          "seed": 202719
        },
        {
          "id": "opaline-fog-stars-3",
          "kind": "stars",
          "count": 10,
          "colors": [
            "#8454B3"
          ],
          "opacity": 0.236,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 66,
            "max": 96
          },
          "travel": {
            "x": 3,
            "y": -4
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.35,
          "seed": 202738
        }
      ]
    }
  },
  {
    "layout": {
      "id": "orbit-mist-dark",
      "name": "Orbit Mist Dark",
      "author": "Kauan Vidigal",
      "file": "templates/orbit-mist-dark.json",
      "preview": "Faint orbital haze with distant points of light (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "orbit-mist",
      "mode": "dark"
    },
    "colors": {
      "background": "#0C1426",
      "primary": "#93C5FD",
      "secondary": "#C4B5FD",
      "text": "#EAF2FA",
      "textSecondary": "#B8C8D5",
      "cardBackground": "#22293A",
      "cardBorder": "#3A506F",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 32% 16%, #262B44 0%, #0C1426 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.5
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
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
          "id": "orbit-mist-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#C4B5FD"
          ],
          "opacity": 0.22,
          "size": {
            "min": 220,
            "max": 460
          },
          "duration": {
            "min": 55,
            "max": 83
          },
          "travel": {
            "x": 14,
            "y": -8
          },
          "position": {
            "x": -8,
            "y": -4
          },
          "blur": 58,
          "glow": 0,
          "rotation": 0,
          "depth": 0.6,
          "seed": 203700
        },
        {
          "id": "orbit-mist-stars-2",
          "kind": "stars",
          "count": 14,
          "colors": [
            "#93C5FD"
          ],
          "opacity": 0.43,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 69,
            "max": 102
          },
          "travel": {
            "x": 4,
            "y": -10
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.35,
          "seed": 203719
        },
        {
          "id": "orbit-mist-waves-3",
          "kind": "waves",
          "count": 2,
          "colors": [
            "#93C5FD",
            "#C4B5FD"
          ],
          "opacity": 0.15,
          "size": {
            "min": 390,
            "max": 610
          },
          "duration": {
            "min": 80,
            "max": 110
          },
          "travel": {
            "x": -7,
            "y": 5
          },
          "position": {
            "x": 9,
            "y": 7
          },
          "blur": 0,
          "glow": 0,
          "rotation": 28,
          "depth": 0.4,
          "seed": 203738
        }
      ]
    }
  },
  {
    "layout": {
      "id": "orbit-mist-light",
      "name": "Orbit Mist Light",
      "author": "Kauan Vidigal",
      "file": "templates/orbit-mist-light.json",
      "preview": "Faint orbital haze with distant points of light (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "orbit-mist",
      "mode": "light"
    },
    "colors": {
      "background": "#F4F7FD",
      "primary": "#3B68B8",
      "secondary": "#7055B0",
      "text": "#17283A",
      "textSecondary": "#526478",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D0DBEE",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 32% 16%, #EEF0FA 0%, #F4F7FD 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.5
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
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
          "id": "orbit-mist-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#7055B0"
          ],
          "opacity": 0.136,
          "size": {
            "min": 220,
            "max": 460
          },
          "duration": {
            "min": 55,
            "max": 83
          },
          "travel": {
            "x": 14,
            "y": -8
          },
          "position": {
            "x": -8,
            "y": -4
          },
          "blur": 58,
          "glow": 0,
          "rotation": 0,
          "depth": 0.6,
          "seed": 203700
        },
        {
          "id": "orbit-mist-stars-2",
          "kind": "stars",
          "count": 14,
          "colors": [
            "#3B68B8"
          ],
          "opacity": 0.267,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 69,
            "max": 102
          },
          "travel": {
            "x": 4,
            "y": -10
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.35,
          "seed": 203719
        },
        {
          "id": "orbit-mist-waves-3",
          "kind": "waves",
          "count": 2,
          "colors": [
            "#3B68B8",
            "#7055B0"
          ],
          "opacity": 0.093,
          "size": {
            "min": 390,
            "max": 610
          },
          "duration": {
            "min": 80,
            "max": 110
          },
          "travel": {
            "x": -7,
            "y": 5
          },
          "position": {
            "x": 9,
            "y": 7
          },
          "blur": 0,
          "glow": 0,
          "rotation": 28,
          "depth": 0.4,
          "seed": 203738
        }
      ]
    }
  },
  {
    "layout": {
      "id": "papaya-breeze-dark",
      "name": "Papaya Breeze Dark",
      "author": "Kauan Vidigal",
      "file": "templates/papaya-breeze-dark.json",
      "preview": "Papaya glow with a fresh green breeze (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "papaya-breeze",
      "mode": "dark"
    },
    "colors": {
      "background": "#1D150F",
      "primary": "#FDBA74",
      "secondary": "#BEF264",
      "text": "#F9F4F1",
      "textSecondary": "#D0C6BE",
      "cardBackground": "#2F251E",
      "cardBorder": "#594E46",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 74% 22%, #2F251E 0%, #1D150F 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.58
      },
      "parallax": {
        "enabled": true,
        "pointer": 22,
        "scroll": 0.038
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
          "id": "papaya-breeze-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#FDBA74",
            "#BEF264"
          ],
          "opacity": 0.15,
          "size": {
            "min": 234,
            "max": 404
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 14,
            "y": 7
          },
          "position": {
            "x": 22,
            "y": -3
          },
          "blur": 51,
          "glow": 0,
          "rotation": 0,
          "depth": 0.7,
          "seed": 206800
        },
        {
          "id": "papaya-breeze-stars-2",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#FDBA74",
            "#BEF264"
          ],
          "opacity": 0.43,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 65,
            "max": 89
          },
          "travel": {
            "x": 15,
            "y": -8
          },
          "position": {
            "x": 24,
            "y": 15
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.46,
          "seed": 206819
        },
        {
          "id": "papaya-breeze-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#FDBA74",
            "#BEF264"
          ],
          "opacity": 0.18,
          "size": {
            "min": 334,
            "max": 646
          },
          "duration": {
            "min": 55,
            "max": 76
          },
          "travel": {
            "x": 17,
            "y": 8
          },
          "position": {
            "x": 36,
            "y": 4
          },
          "blur": 0,
          "glow": 0,
          "rotation": -2,
          "depth": 0.69,
          "seed": 206838
        }
      ]
    }
  },
  {
    "layout": {
      "id": "papaya-breeze-light",
      "name": "Papaya Breeze Light",
      "author": "Kauan Vidigal",
      "file": "templates/papaya-breeze-light.json",
      "preview": "Papaya glow with a fresh green breeze (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "papaya-breeze",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF7F5",
      "primary": "#996024",
      "secondary": "#56781C",
      "text": "#2E221A",
      "textSecondary": "#5E534A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8DDD4",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 74% 22%, #FFFFFF 0%, #FBF7F5 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.58
      },
      "parallax": {
        "enabled": true,
        "pointer": 22,
        "scroll": 0.038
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
          "id": "papaya-breeze-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#996024",
            "#56781C"
          ],
          "opacity": 0.096,
          "size": {
            "min": 234,
            "max": 404
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 14,
            "y": 7
          },
          "position": {
            "x": 22,
            "y": -3
          },
          "blur": 51,
          "glow": 0,
          "rotation": 0,
          "depth": 0.7,
          "seed": 206800
        },
        {
          "id": "papaya-breeze-stars-2",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#996024",
            "#56781C"
          ],
          "opacity": 0.275,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 65,
            "max": 89
          },
          "travel": {
            "x": 15,
            "y": -8
          },
          "position": {
            "x": 24,
            "y": 15
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.46,
          "seed": 206819
        },
        {
          "id": "papaya-breeze-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#996024",
            "#56781C"
          ],
          "opacity": 0.115,
          "size": {
            "min": 334,
            "max": 646
          },
          "duration": {
            "min": 55,
            "max": 76
          },
          "travel": {
            "x": 17,
            "y": 8
          },
          "position": {
            "x": 36,
            "y": 4
          },
          "blur": 0,
          "glow": 0,
          "rotation": -2,
          "depth": 0.69,
          "seed": 206838
        }
      ]
    }
  },
  {
    "layout": {
      "id": "paper-lanterns-dark",
      "name": "Paper Lanterns Dark",
      "author": "Kauan Vidigal",
      "file": "templates/paper-lanterns-dark.json",
      "preview": "Warm lantern-like lights ascending through a quiet evening haze (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "paper-lanterns",
      "mode": "dark"
    },
    "colors": {
      "background": "#2B1721",
      "primary": "#FDBA74",
      "secondary": "#F9A8D4",
      "text": "#FFF0F1",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#422532",
      "cardBorder": "#724555",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 65% 30%, #422532 0%, #2B1721 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 32,
        "scroll": 0.09
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "paper-lanterns-orbs-1",
          "kind": "orbs",
          "count": 15,
          "colors": [
            "#FDBA74",
            "#F9A8D4"
          ],
          "opacity": 0.42,
          "size": {
            "min": 18,
            "max": 54
          },
          "duration": {
            "min": 30,
            "max": 58
          },
          "travel": {
            "x": 12,
            "y": -115
          },
          "position": {
            "x": 8,
            "y": -3
          },
          "blur": 2,
          "glow": 14,
          "rotation": 0,
          "depth": 1.6,
          "seed": 4920
        },
        {
          "id": "paper-lanterns-streaks-2",
          "kind": "streaks",
          "count": 10,
          "colors": [
            "#FDBA74",
            "#F9A8D4"
          ],
          "opacity": 0.28,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -5,
            "y": -95
          },
          "position": {
            "x": 8,
            "y": 0
          },
          "blur": 0,
          "glow": 6,
          "rotation": 0,
          "depth": 0.9,
          "length": 24,
          "seed": 4939
        },
        {
          "id": "paper-lanterns-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#FDBA74",
            "#F9A8D4"
          ],
          "opacity": 0.1,
          "size": {
            "min": 360,
            "max": 650
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 16,
            "y": 4
          },
          "position": {
            "x": 8,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": -8,
          "depth": 0.35,
          "seed": 4958
        }
      ]
    }
  },
  {
    "layout": {
      "id": "paper-lanterns-light",
      "name": "Paper Lanterns Light",
      "author": "Kauan Vidigal",
      "file": "templates/paper-lanterns-light.json",
      "preview": "Warm lantern-like lights ascending through a quiet evening haze (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "paper-lanterns",
      "mode": "light"
    },
    "colors": {
      "background": "#FFF5F0",
      "primary": "#9A3412",
      "secondary": "#BE185D",
      "text": "#522C36",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#EDCDBF",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 65% 30%, #FFFFFF 0%, #FFF5F0 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 32,
        "scroll": 0.09
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "paper-lanterns-orbs-1",
          "kind": "orbs",
          "count": 15,
          "colors": [
            "#9A3412",
            "#BE185D"
          ],
          "opacity": 0.302,
          "size": {
            "min": 18,
            "max": 54
          },
          "duration": {
            "min": 30,
            "max": 58
          },
          "travel": {
            "x": 12,
            "y": -115
          },
          "position": {
            "x": 8,
            "y": -3
          },
          "blur": 2,
          "glow": 14,
          "rotation": 0,
          "depth": 1.6,
          "seed": 4920
        },
        {
          "id": "paper-lanterns-streaks-2",
          "kind": "streaks",
          "count": 10,
          "colors": [
            "#9A3412",
            "#BE185D"
          ],
          "opacity": 0.202,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": -5,
            "y": -95
          },
          "position": {
            "x": 8,
            "y": 0
          },
          "blur": 0,
          "glow": 6,
          "rotation": 0,
          "depth": 0.9,
          "length": 24,
          "seed": 4939
        },
        {
          "id": "paper-lanterns-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#9A3412",
            "#BE185D"
          ],
          "opacity": 0.072,
          "size": {
            "min": 360,
            "max": 650
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 16,
            "y": 4
          },
          "position": {
            "x": 8,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": -8,
          "depth": 0.35,
          "seed": 4958
        }
      ]
    }
  },
  {
    "layout": {
      "id": "peach-nebula-dark",
      "name": "Peach Nebula Dark",
      "author": "Kauan Vidigal",
      "file": "templates/peach-nebula-dark.json",
      "preview": "Peach clouds and pale stars in slow drift (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "peach-nebula",
      "mode": "dark"
    },
    "colors": {
      "background": "#1D120F",
      "primary": "#FDC9A8",
      "secondary": "#F9A8D4",
      "text": "#F9F2F1",
      "textSecondary": "#D0C2BE",
      "cardBackground": "#2F211E",
      "cardBorder": "#594946",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 18%, #2F211E 0%, #1D120F 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.5
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
        "scroll": 0.047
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
          "id": "peach-nebula-orbs-1",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#FDC9A8",
            "#F9A8D4"
          ],
          "opacity": 0.14,
          "size": {
            "min": 225,
            "max": 460
          },
          "duration": {
            "min": 49,
            "max": 75
          },
          "travel": {
            "x": 13,
            "y": -3
          },
          "position": {
            "x": 14,
            "y": 3
          },
          "blur": 54,
          "glow": 0,
          "rotation": 0,
          "depth": 1.04,
          "seed": 203400
        },
        {
          "id": "peach-nebula-stars-2",
          "kind": "stars",
          "count": 17,
          "colors": [
            "#FDC9A8",
            "#F9A8D4"
          ],
          "opacity": 0.47,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 58,
            "max": 80
          },
          "travel": {
            "x": 23,
            "y": -10
          },
          "position": {
            "x": 32,
            "y": 16
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.61,
          "seed": 203419
        },
        {
          "id": "peach-nebula-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#FDC9A8",
            "#F9A8D4"
          ],
          "opacity": 0.2,
          "size": {
            "min": 366,
            "max": 605
          },
          "duration": {
            "min": 54,
            "max": 78
          },
          "travel": {
            "x": 21,
            "y": 12
          },
          "position": {
            "x": 2,
            "y": 17
          },
          "blur": 0,
          "glow": 1,
          "rotation": 15,
          "depth": 0.81,
          "seed": 203438
        }
      ]
    }
  },
  {
    "layout": {
      "id": "peach-nebula-light",
      "name": "Peach Nebula Light",
      "author": "Kauan Vidigal",
      "file": "templates/peach-nebula-light.json",
      "preview": "Peach clouds and pale stars in slow drift (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "peach-nebula",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF6F5",
      "primary": "#A65827",
      "secondary": "#AE2971",
      "text": "#2E1E1A",
      "textSecondary": "#5E4E4A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8D8D4",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 18%, #FFFFFF 0%, #FBF6F5 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.5
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
        "scroll": 0.047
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
          "id": "peach-nebula-orbs-1",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#A65827",
            "#AE2971"
          ],
          "opacity": 0.09,
          "size": {
            "min": 225,
            "max": 460
          },
          "duration": {
            "min": 49,
            "max": 75
          },
          "travel": {
            "x": 13,
            "y": -3
          },
          "position": {
            "x": 14,
            "y": 3
          },
          "blur": 54,
          "glow": 0,
          "rotation": 0,
          "depth": 1.04,
          "seed": 203400
        },
        {
          "id": "peach-nebula-stars-2",
          "kind": "stars",
          "count": 17,
          "colors": [
            "#A65827",
            "#AE2971"
          ],
          "opacity": 0.301,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 58,
            "max": 80
          },
          "travel": {
            "x": 23,
            "y": -10
          },
          "position": {
            "x": 32,
            "y": 16
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.61,
          "seed": 203419
        },
        {
          "id": "peach-nebula-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#A65827",
            "#AE2971"
          ],
          "opacity": 0.128,
          "size": {
            "min": 366,
            "max": 605
          },
          "duration": {
            "min": 54,
            "max": 78
          },
          "travel": {
            "x": 21,
            "y": 12
          },
          "position": {
            "x": 2,
            "y": 17
          },
          "blur": 0,
          "glow": 1,
          "rotation": 15,
          "depth": 0.81,
          "seed": 203438
        }
      ]
    }
  },
  {
    "layout": {
      "id": "petal-parallax-light",
      "name": "Petal Parallax",
      "author": "Kauan Vidigal",
      "file": "templates/petal-parallax-light.json",
      "preview": "Rose and lilac layers floating like soft petals",
      "supportsLightAndDarkModes": false,
      "mode": "light"
    },
    "colors": {
      "background": "#FDF2F8",
      "primary": "#A21CAF",
      "secondary": "#BE185D",
      "text": "#17233B",
      "textSecondary": "#475569",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#F2CBE6",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 0%, #FFFFFF 0%, #FDF2F8 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.08
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "orbs-1",
          "kind": "orbs",
          "count": 4,
          "opacity": 0.11699999999999999,
          "size": {
            "min": 140,
            "max": 260
          },
          "duration": {
            "min": 28,
            "max": 52
          },
          "travel": {
            "x": 12,
            "y": -8
          },
          "blur": 36,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "colors": [
            "#A21CAF",
            "#BE185D"
          ],
          "seed": 2867
        },
        {
          "id": "waves-2",
          "kind": "waves",
          "count": 3,
          "opacity": 0.10400000000000001,
          "size": {
            "min": 180,
            "max": 300
          },
          "duration": {
            "min": 32,
            "max": 60
          },
          "travel": {
            "x": 15,
            "y": 7
          },
          "blur": 24,
          "glow": 0,
          "rotation": -12,
          "depth": 1,
          "colors": [
            "#A21CAF",
            "#BE185D"
          ],
          "seed": 2884
        },
        {
          "id": "stars-3",
          "kind": "stars",
          "count": 36,
          "opacity": 0.36400000000000005,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 24,
            "max": 48
          },
          "travel": {
            "x": 4,
            "y": 110
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 0.7,
          "colors": [
            "#A21CAF",
            "#BE185D"
          ],
          "seed": 2901
        }
      ]
    }
  },
  {
    "layout": {
      "id": "pine-smoke-dark",
      "name": "Pine Smoke Dark",
      "author": "Kauan Vidigal",
      "file": "templates/pine-smoke-dark.json",
      "preview": "Pine shadows and drifting grey smoke (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "pine-smoke",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F1D16",
      "primary": "#6EE7B7",
      "secondary": "#CBD5E1",
      "text": "#F1F9F5",
      "textSecondary": "#BED0C7",
      "cardBackground": "#1E2F26",
      "cardBorder": "#46594F",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 10%, #1E2F26 0%, #0F1D16 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.64
      },
      "parallax": {
        "enabled": true,
        "pointer": 16,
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
          "id": "pine-smoke-streaks-1",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#6EE7B7",
            "#CBD5E1"
          ],
          "opacity": 0.27,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 52,
            "max": 88
          },
          "travel": {
            "x": -6,
            "y": 16
          },
          "position": {
            "x": 14,
            "y": 16
          },
          "blur": 0,
          "glow": 0,
          "rotation": -20,
          "depth": 0.77,
          "seed": 204800,
          "length": 112
        },
        {
          "id": "pine-smoke-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#6EE7B7",
            "#CBD5E1"
          ],
          "opacity": 0.2,
          "size": {
            "min": 228,
            "max": 407
          },
          "duration": {
            "min": 50,
            "max": 70
          },
          "travel": {
            "x": 13,
            "y": 6
          },
          "position": {
            "x": 16,
            "y": -5
          },
          "blur": 49,
          "glow": 0,
          "rotation": 0,
          "depth": 1.32,
          "seed": 204819
        },
        {
          "id": "pine-smoke-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#6EE7B7",
            "#CBD5E1"
          ],
          "opacity": 0.19,
          "size": {
            "min": 361,
            "max": 615
          },
          "duration": {
            "min": 53,
            "max": 81
          },
          "travel": {
            "x": 21,
            "y": 12
          },
          "position": {
            "x": 9,
            "y": 7
          },
          "blur": 0,
          "glow": 2,
          "rotation": 8,
          "depth": 0.95,
          "seed": 204838
        }
      ]
    }
  },
  {
    "layout": {
      "id": "pine-smoke-light",
      "name": "Pine Smoke Light",
      "author": "Kauan Vidigal",
      "file": "templates/pine-smoke-light.json",
      "preview": "Pine shadows and drifting grey smoke (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "pine-smoke",
      "mode": "light"
    },
    "colors": {
      "background": "#F5FBF8",
      "primary": "#1D7C57",
      "secondary": "#4E6888",
      "text": "#1A2E24",
      "textSecondary": "#4A5E54",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4E8DE",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 10%, #FFFFFF 0%, #F5FBF8 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.64
      },
      "parallax": {
        "enabled": true,
        "pointer": 16,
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
          "id": "pine-smoke-streaks-1",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#1D7C57",
            "#4E6888"
          ],
          "opacity": 0.173,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 52,
            "max": 88
          },
          "travel": {
            "x": -6,
            "y": 16
          },
          "position": {
            "x": 14,
            "y": 16
          },
          "blur": 0,
          "glow": 0,
          "rotation": -20,
          "depth": 0.77,
          "seed": 204800,
          "length": 112
        },
        {
          "id": "pine-smoke-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#1D7C57",
            "#4E6888"
          ],
          "opacity": 0.128,
          "size": {
            "min": 228,
            "max": 407
          },
          "duration": {
            "min": 50,
            "max": 70
          },
          "travel": {
            "x": 13,
            "y": 6
          },
          "position": {
            "x": 16,
            "y": -5
          },
          "blur": 49,
          "glow": 0,
          "rotation": 0,
          "depth": 1.32,
          "seed": 204819
        },
        {
          "id": "pine-smoke-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#1D7C57",
            "#4E6888"
          ],
          "opacity": 0.122,
          "size": {
            "min": 361,
            "max": 615
          },
          "duration": {
            "min": 53,
            "max": 81
          },
          "travel": {
            "x": 21,
            "y": 12
          },
          "position": {
            "x": 9,
            "y": 7
          },
          "blur": 0,
          "glow": 2,
          "rotation": 8,
          "depth": 0.95,
          "seed": 204838
        }
      ]
    }
  },
  {
    "layout": {
      "id": "plasma-veil-dark",
      "name": "Plasma Veil Dark",
      "author": "Kauan Vidigal",
      "file": "templates/plasma-veil-dark.json",
      "preview": "Pink plasma veil over a cyan lattice (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "plasma-veil",
      "mode": "dark"
    },
    "colors": {
      "background": "#1D0F18",
      "primary": "#F9A8D4",
      "secondary": "#67E8F9",
      "text": "#F9F1F6",
      "textSecondary": "#D0BECA",
      "cardBackground": "#2F1E29",
      "cardBorder": "#594652",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 22%, #2F1E29 0%, #1D0F18 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.67
      },
      "parallax": {
        "enabled": true,
        "pointer": 16,
        "scroll": 0.042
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
          "id": "plasma-veil-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#F9A8D4",
            "#67E8F9"
          ],
          "opacity": 0.13,
          "size": {
            "min": 260,
            "max": 478
          },
          "duration": {
            "min": 49,
            "max": 76
          },
          "travel": {
            "x": 13,
            "y": 3
          },
          "position": {
            "x": -12,
            "y": 2
          },
          "blur": 45,
          "glow": 0,
          "rotation": 0,
          "depth": 0.78,
          "seed": 204700
        },
        {
          "id": "plasma-veil-grid-2",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#F9A8D4",
            "#67E8F9"
          ],
          "opacity": 0.1,
          "size": {
            "min": 54,
            "max": 69
          },
          "duration": {
            "min": 76,
            "max": 105
          },
          "travel": {
            "x": 5,
            "y": 6
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 4,
          "depth": 0.52,
          "seed": 204719
        },
        {
          "id": "plasma-veil-stars-3",
          "kind": "stars",
          "count": 23,
          "colors": [
            "#F9A8D4",
            "#67E8F9"
          ],
          "opacity": 0.38,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 45,
            "max": 80
          },
          "travel": {
            "x": 25,
            "y": -11
          },
          "position": {
            "x": 24,
            "y": 2
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.72,
          "seed": 204738
        }
      ]
    }
  },
  {
    "layout": {
      "id": "plasma-veil-light",
      "name": "Plasma Veil Light",
      "author": "Kauan Vidigal",
      "file": "templates/plasma-veil-light.json",
      "preview": "Pink plasma veil over a cyan lattice (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "plasma-veil",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF5F9",
      "primary": "#AE2971",
      "secondary": "#1F7783",
      "text": "#2E1A27",
      "textSecondary": "#5E4A58",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8D4E1",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 22%, #FFFFFF 0%, #FBF5F9 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.67
      },
      "parallax": {
        "enabled": true,
        "pointer": 16,
        "scroll": 0.042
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
          "id": "plasma-veil-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#AE2971",
            "#1F7783"
          ],
          "opacity": 0.083,
          "size": {
            "min": 260,
            "max": 478
          },
          "duration": {
            "min": 49,
            "max": 76
          },
          "travel": {
            "x": 13,
            "y": 3
          },
          "position": {
            "x": -12,
            "y": 2
          },
          "blur": 45,
          "glow": 0,
          "rotation": 0,
          "depth": 0.78,
          "seed": 204700
        },
        {
          "id": "plasma-veil-grid-2",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#AE2971",
            "#1F7783"
          ],
          "opacity": 0.064,
          "size": {
            "min": 54,
            "max": 69
          },
          "duration": {
            "min": 76,
            "max": 105
          },
          "travel": {
            "x": 5,
            "y": 6
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 4,
          "depth": 0.52,
          "seed": 204719
        },
        {
          "id": "plasma-veil-stars-3",
          "kind": "stars",
          "count": 23,
          "colors": [
            "#AE2971",
            "#1F7783"
          ],
          "opacity": 0.243,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 45,
            "max": 80
          },
          "travel": {
            "x": 25,
            "y": -11
          },
          "position": {
            "x": 24,
            "y": 2
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.72,
          "seed": 204738
        }
      ]
    }
  },
  {
    "layout": {
      "id": "polar-neon-dark",
      "name": "Polar Neon Dark",
      "author": "Kauan Vidigal",
      "file": "templates/polar-neon-dark.json",
      "preview": "Icy neon traces over a polar grid (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "polar-neon",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F1B1D",
      "primary": "#67E8F9",
      "secondary": "#BEF264",
      "text": "#F1F8F9",
      "textSecondary": "#BECDD0",
      "cardBackground": "#1E2C2F",
      "cardBorder": "#465659",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 10%, #1E2C2F 0%, #0F1B1D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.6
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
        "scroll": 0.036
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
          "id": "polar-neon-streaks-1",
          "kind": "streaks",
          "count": 6,
          "colors": [
            "#67E8F9",
            "#BEF264"
          ],
          "opacity": 0.29,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 56,
            "max": 85
          },
          "travel": {
            "x": -7,
            "y": 12
          },
          "position": {
            "x": -8,
            "y": -6
          },
          "blur": 0,
          "glow": 0,
          "rotation": -20,
          "depth": 0.67,
          "seed": 203600,
          "length": 126
        },
        {
          "id": "polar-neon-grid-2",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#67E8F9",
            "#BEF264"
          ],
          "opacity": 0.09,
          "size": {
            "min": 53,
            "max": 64
          },
          "duration": {
            "min": 75,
            "max": 105
          },
          "travel": {
            "x": 6,
            "y": 6
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -7,
          "depth": 0.58,
          "seed": 203619
        },
        {
          "id": "polar-neon-stars-3",
          "kind": "stars",
          "count": 18,
          "colors": [
            "#67E8F9",
            "#BEF264"
          ],
          "opacity": 0.39,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 62,
            "max": 95
          },
          "travel": {
            "x": 13,
            "y": -4
          },
          "position": {
            "x": -12,
            "y": -3
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1,
          "seed": 203638
        }
      ]
    }
  },
  {
    "layout": {
      "id": "polar-neon-light",
      "name": "Polar Neon Light",
      "author": "Kauan Vidigal",
      "file": "templates/polar-neon-light.json",
      "preview": "Icy neon traces over a polar grid (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "polar-neon",
      "mode": "light"
    },
    "colors": {
      "background": "#F5FAFB",
      "primary": "#1F7985",
      "secondary": "#56781C",
      "text": "#1A2B2E",
      "textSecondary": "#4A5C5E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4E5E8",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 10%, #FFFFFF 0%, #F5FAFB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.6
      },
      "parallax": {
        "enabled": true,
        "pointer": 15,
        "scroll": 0.036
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
          "id": "polar-neon-streaks-1",
          "kind": "streaks",
          "count": 6,
          "colors": [
            "#1F7985",
            "#56781C"
          ],
          "opacity": 0.186,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 56,
            "max": 85
          },
          "travel": {
            "x": -7,
            "y": 12
          },
          "position": {
            "x": -8,
            "y": -6
          },
          "blur": 0,
          "glow": 0,
          "rotation": -20,
          "depth": 0.67,
          "seed": 203600,
          "length": 126
        },
        {
          "id": "polar-neon-grid-2",
          "kind": "grid",
          "count": 1,
          "colors": [
            "#1F7985",
            "#56781C"
          ],
          "opacity": 0.058,
          "size": {
            "min": 53,
            "max": 64
          },
          "duration": {
            "min": 75,
            "max": 105
          },
          "travel": {
            "x": 6,
            "y": 6
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": -7,
          "depth": 0.58,
          "seed": 203619
        },
        {
          "id": "polar-neon-stars-3",
          "kind": "stars",
          "count": 18,
          "colors": [
            "#1F7985",
            "#56781C"
          ],
          "opacity": 0.25,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 62,
            "max": 95
          },
          "travel": {
            "x": 13,
            "y": -4
          },
          "position": {
            "x": -12,
            "y": -3
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1,
          "seed": 203638
        }
      ]
    }
  },
  {
    "layout": {
      "id": "polaris-parallax-dark",
      "name": "Polaris Parallax",
      "author": "Kauan Vidigal",
      "file": "templates/polaris-parallax-dark.json",
      "preview": "Polar light ribbons and a sparse distant sky",
      "supportsLightAndDarkModes": false,
      "mode": "dark"
    },
    "colors": {
      "background": "#081522",
      "primary": "#7DD3FC",
      "secondary": "#A5B4FC",
      "text": "#EAF2FF",
      "textSecondary": "#A7B9CE",
      "cardBackground": "#14283C",
      "cardBorder": "#35516F",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 75% 0%, #14283C 0%, #081522 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.08
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "waves-1",
          "kind": "waves",
          "count": 3,
          "opacity": 0.16,
          "size": {
            "min": 180,
            "max": 300
          },
          "duration": {
            "min": 32,
            "max": 60
          },
          "travel": {
            "x": 15,
            "y": 7
          },
          "blur": 24,
          "glow": 0,
          "rotation": -12,
          "depth": 1,
          "colors": [
            "#7DD3FC",
            "#A5B4FC"
          ],
          "seed": 2564
        },
        {
          "id": "stars-2",
          "kind": "stars",
          "count": 40,
          "opacity": 0.56,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 24,
            "max": 48
          },
          "travel": {
            "x": 4,
            "y": 110
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 0.7,
          "colors": [
            "#7DD3FC",
            "#A5B4FC"
          ],
          "seed": 2581
        },
        {
          "id": "orbs-3",
          "kind": "orbs",
          "count": 4,
          "opacity": 0.18,
          "size": {
            "min": 140,
            "max": 260
          },
          "duration": {
            "min": 28,
            "max": 52
          },
          "travel": {
            "x": 12,
            "y": -8
          },
          "blur": 36,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "colors": [
            "#7DD3FC",
            "#A5B4FC"
          ],
          "seed": 2598
        }
      ]
    }
  },
  {
    "layout": {
      "id": "pollen-field-dark",
      "name": "Pollen Field Dark",
      "author": "Kauan Vidigal",
      "file": "templates/pollen-field-dark.json",
      "preview": "Warm particles across a spacious field (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "pollen-field",
      "mode": "dark"
    },
    "colors": {
      "background": "#201719",
      "primary": "#FDE68A",
      "secondary": "#FDA4AF",
      "text": "#F9F1EB",
      "textSecondary": "#D3C0B8",
      "cardBackground": "#342C2E",
      "cardBorder": "#6B5D3F",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 26% 12%, #3F2B2E 0%, #201719 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.58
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
          "id": "pollen-field-stars-1",
          "kind": "stars",
          "count": 16,
          "colors": [
            "#FDE68A"
          ],
          "opacity": 0.46,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 45,
            "max": 78
          },
          "travel": {
            "x": 4,
            "y": -19
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 6,
          "rotation": 0,
          "depth": 1.2,
          "seed": 203400
        },
        {
          "id": "pollen-field-orbs-2",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#FDA4AF"
          ],
          "opacity": 0.18,
          "size": {
            "min": 110,
            "max": 220
          },
          "duration": {
            "min": 60,
            "max": 90
          },
          "travel": {
            "x": 10,
            "y": -8
          },
          "position": {
            "x": -4,
            "y": 5
          },
          "blur": 30,
          "glow": 0,
          "rotation": 0,
          "depth": 0.6,
          "seed": 203419
        },
        {
          "id": "pollen-field-streaks-3",
          "kind": "streaks",
          "count": 4,
          "colors": [
            "#FDE68A"
          ],
          "opacity": 0.23,
          "size": {
            "min": 2,
            "max": 3
          },
          "duration": {
            "min": 70,
            "max": 100
          },
          "travel": {
            "x": -6,
            "y": -14
          },
          "position": {
            "x": 4,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 12,
          "depth": 0.35,
          "seed": 203438,
          "length": 55
        }
      ]
    }
  },
  {
    "layout": {
      "id": "pollen-field-light",
      "name": "Pollen Field Light",
      "author": "Kauan Vidigal",
      "file": "templates/pollen-field-light.json",
      "preview": "Warm particles across a spacious field (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "pollen-field",
      "mode": "light"
    },
    "colors": {
      "background": "#FFF9F2",
      "primary": "#946014",
      "secondary": "#AC5062",
      "text": "#302620",
      "textSecondary": "#66584F",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E5D9C7",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 26% 12%, #FBF1EC 0%, #FFF9F2 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.58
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
          "id": "pollen-field-stars-1",
          "kind": "stars",
          "count": 16,
          "colors": [
            "#946014"
          ],
          "opacity": 0.285,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 45,
            "max": 78
          },
          "travel": {
            "x": 4,
            "y": -19
          },
          "position": {
            "x": 0,
            "y": 0
          },
          "blur": 0,
          "glow": 6,
          "rotation": 0,
          "depth": 1.2,
          "seed": 203400
        },
        {
          "id": "pollen-field-orbs-2",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#AC5062"
          ],
          "opacity": 0.112,
          "size": {
            "min": 110,
            "max": 220
          },
          "duration": {
            "min": 60,
            "max": 90
          },
          "travel": {
            "x": 10,
            "y": -8
          },
          "position": {
            "x": -4,
            "y": 5
          },
          "blur": 30,
          "glow": 0,
          "rotation": 0,
          "depth": 0.6,
          "seed": 203419
        },
        {
          "id": "pollen-field-streaks-3",
          "kind": "streaks",
          "count": 4,
          "colors": [
            "#946014"
          ],
          "opacity": 0.143,
          "size": {
            "min": 2,
            "max": 3
          },
          "duration": {
            "min": 70,
            "max": 100
          },
          "travel": {
            "x": -6,
            "y": -14
          },
          "position": {
            "x": 4,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 12,
          "depth": 0.35,
          "seed": 203438,
          "length": 55
        }
      ]
    }
  },
  {
    "layout": {
      "id": "prism-depth-dark",
      "name": "Prism Depth",
      "author": "Kauan Vidigal",
      "file": "templates/prism-depth-dark.json",
      "preview": "Layered violet and rose prisms with pointer depth",
      "supportsLightAndDarkModes": false,
      "mode": "dark"
    },
    "colors": {
      "background": "#100D25",
      "primary": "#A78BFA",
      "secondary": "#F472B6",
      "text": "#EAF2FF",
      "textSecondary": "#A7B9CE",
      "cardBackground": "#211A39",
      "cardBorder": "#4C3B6A",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 0%, #211A39 0%, #100D25 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 1
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.08
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "orbs-1",
          "kind": "orbs",
          "count": 4,
          "opacity": 0.18,
          "size": {
            "min": 140,
            "max": 260
          },
          "duration": {
            "min": 28,
            "max": 52
          },
          "travel": {
            "x": 12,
            "y": -8
          },
          "blur": 36,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "colors": [
            "#A78BFA",
            "#F472B6"
          ],
          "seed": 2463
        },
        {
          "id": "grid-2",
          "kind": "grid",
          "count": 1,
          "opacity": 0.12,
          "size": {
            "min": 48,
            "max": 64
          },
          "duration": {
            "min": 48,
            "max": 70
          },
          "travel": {
            "x": 3,
            "y": 4
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 0.25,
          "colors": [
            "#A78BFA",
            "#F472B6"
          ],
          "seed": 2480
        },
        {
          "id": "waves-3",
          "kind": "waves",
          "count": 3,
          "opacity": 0.16,
          "size": {
            "min": 180,
            "max": 300
          },
          "duration": {
            "min": 32,
            "max": 60
          },
          "travel": {
            "x": 15,
            "y": 7
          },
          "blur": 24,
          "glow": 0,
          "rotation": -12,
          "depth": 1,
          "colors": [
            "#A78BFA",
            "#F472B6"
          ],
          "seed": 2497
        }
      ]
    }
  },
  {
    "layout": {
      "id": "quantum-filament-dark",
      "name": "Quantum Filament Dark",
      "author": "Kauan Vidigal",
      "file": "templates/quantum-filament-dark.json",
      "preview": "Fine luminous filaments over a technical mesh (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "quantum-filament",
      "mode": "dark"
    },
    "colors": {
      "background": "#0D1220",
      "primary": "#67E8F9",
      "secondary": "#A5B4FC",
      "text": "#EAF2FA",
      "textSecondary": "#B8C8D5",
      "cardBackground": "#232734",
      "cardBorder": "#2C5B6A",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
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
  },
  {
    "layout": {
      "id": "quantum-filament-light",
      "name": "Quantum Filament Light",
      "author": "Kauan Vidigal",
      "file": "templates/quantum-filament-light.json",
      "preview": "Fine luminous filaments over a technical mesh (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "quantum-filament",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F8FC",
      "primary": "#08758F",
      "secondary": "#515FAE",
      "text": "#17283A",
      "textSecondary": "#526478",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C4DEE4",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 12%, #EEF1F8 0%, #F5F8FC 78%)",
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
            "#08758F"
          ],
          "opacity": 0.18,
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
            "#515FAE"
          ],
          "opacity": 0.05,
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
            "#08758F",
            "#515FAE"
          ],
          "opacity": 0.254,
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
  },
  {
    "layout": {
      "id": "quartz-dawn-dark",
      "name": "Quartz Dawn Dark",
      "author": "Kauan Vidigal",
      "file": "templates/quartz-dawn-dark.json",
      "preview": "Rose quartz dawn over a pale sky (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "quartz-dawn",
      "mode": "dark"
    },
    "colors": {
      "background": "#1D0F15",
      "primary": "#F9A8D4",
      "secondary": "#7DD3FC",
      "text": "#F9F1F4",
      "textSecondary": "#D0BEC5",
      "cardBackground": "#2F1E25",
      "cardBorder": "#59464D",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 18%, #2F1E25 0%, #1D0F15 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.62
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
        "scroll": 0.057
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
          "id": "quartz-dawn-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#F9A8D4",
            "#7DD3FC"
          ],
          "opacity": 0.2,
          "size": {
            "min": 356,
            "max": 642
          },
          "duration": {
            "min": 45,
            "max": 88
          },
          "travel": {
            "x": 20,
            "y": 9
          },
          "position": {
            "x": 14,
            "y": 13
          },
          "blur": 0,
          "glow": 1,
          "rotation": -9,
          "depth": 1.16,
          "seed": 206400
        },
        {
          "id": "quartz-dawn-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#F9A8D4",
            "#7DD3FC"
          ],
          "opacity": 0.18,
          "size": {
            "min": 243,
            "max": 439
          },
          "duration": {
            "min": 49,
            "max": 74
          },
          "travel": {
            "x": 10,
            "y": -7
          },
          "position": {
            "x": 33,
            "y": 10
          },
          "blur": 43,
          "glow": 0,
          "rotation": 0,
          "depth": 0.76,
          "seed": 206419
        },
        {
          "id": "quartz-dawn-stars-3",
          "kind": "stars",
          "count": 20,
          "colors": [
            "#F9A8D4",
            "#7DD3FC"
          ],
          "opacity": 0.36,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 55,
            "max": 93
          },
          "travel": {
            "x": 25,
            "y": -8
          },
          "position": {
            "x": 2,
            "y": 0
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.69,
          "seed": 206438
        }
      ]
    }
  },
  {
    "layout": {
      "id": "quartz-dawn-light",
      "name": "Quartz Dawn Light",
      "author": "Kauan Vidigal",
      "file": "templates/quartz-dawn-light.json",
      "preview": "Rose quartz dawn over a pale sky (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "quartz-dawn",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF5F7",
      "primary": "#AE2971",
      "secondary": "#247399",
      "text": "#2E1A22",
      "textSecondary": "#5E4A52",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8D4DC",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 18%, #FFFFFF 0%, #FBF5F7 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.62
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
        "scroll": 0.057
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
          "id": "quartz-dawn-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#AE2971",
            "#247399"
          ],
          "opacity": 0.128,
          "size": {
            "min": 356,
            "max": 642
          },
          "duration": {
            "min": 45,
            "max": 88
          },
          "travel": {
            "x": 20,
            "y": 9
          },
          "position": {
            "x": 14,
            "y": 13
          },
          "blur": 0,
          "glow": 1,
          "rotation": -9,
          "depth": 1.16,
          "seed": 206400
        },
        {
          "id": "quartz-dawn-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#AE2971",
            "#247399"
          ],
          "opacity": 0.115,
          "size": {
            "min": 243,
            "max": 439
          },
          "duration": {
            "min": 49,
            "max": 74
          },
          "travel": {
            "x": 10,
            "y": -7
          },
          "position": {
            "x": 33,
            "y": 10
          },
          "blur": 43,
          "glow": 0,
          "rotation": 0,
          "depth": 0.76,
          "seed": 206419
        },
        {
          "id": "quartz-dawn-stars-3",
          "kind": "stars",
          "count": 20,
          "colors": [
            "#AE2971",
            "#247399"
          ],
          "opacity": 0.23,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 55,
            "max": 93
          },
          "travel": {
            "x": 25,
            "y": -8
          },
          "position": {
            "x": 2,
            "y": 0
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.69,
          "seed": 206438
        }
      ]
    }
  },
  {
    "layout": {
      "id": "reef-parallax-dark",
      "name": "Reef Parallax",
      "author": "Kauan Vidigal",
      "file": "templates/reef-parallax-dark.json",
      "preview": "Ocean currents, coral light and layered underwater depth",
      "supportsLightAndDarkModes": false,
      "mode": "dark"
    },
    "colors": {
      "background": "#031C20",
      "primary": "#2DD4BF",
      "secondary": "#FDA4AF",
      "text": "#EAF2FF",
      "textSecondary": "#A7B9CE",
      "cardBackground": "#0A3035",
      "cardBorder": "#246069",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 15% 0%, #0A3035 0%, #031C20 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.08
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "waves-1",
          "kind": "waves",
          "count": 3,
          "opacity": 0.16,
          "size": {
            "min": 180,
            "max": 300
          },
          "duration": {
            "min": 32,
            "max": 60
          },
          "travel": {
            "x": 15,
            "y": 7
          },
          "blur": 24,
          "glow": 0,
          "rotation": -12,
          "depth": 1,
          "colors": [
            "#2DD4BF",
            "#FDA4AF"
          ],
          "seed": 2665
        },
        {
          "id": "orbs-2",
          "kind": "orbs",
          "count": 4,
          "opacity": 0.18,
          "size": {
            "min": 140,
            "max": 260
          },
          "duration": {
            "min": 28,
            "max": 52
          },
          "travel": {
            "x": 12,
            "y": -8
          },
          "blur": 36,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "colors": [
            "#2DD4BF",
            "#FDA4AF"
          ],
          "seed": 2682
        }
      ]
    }
  },
  {
    "layout": {
      "id": "rosewood-drift-dark",
      "name": "Rosewood Drift Dark",
      "author": "Kauan Vidigal",
      "file": "templates/rosewood-drift-dark.json",
      "preview": "Rosewood ribbons with amber highlights (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "rosewood-drift",
      "mode": "dark"
    },
    "colors": {
      "background": "#1D0F11",
      "primary": "#FDA4AF",
      "secondary": "#FCD34D",
      "text": "#F9F1F2",
      "textSecondary": "#D0BEC1",
      "cardBackground": "#2F1E21",
      "cardBorder": "#594649",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 10%, #2F1E21 0%, #1D0F11 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.58
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.035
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
          "id": "rosewood-drift-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#FDA4AF",
            "#FCD34D"
          ],
          "opacity": 0.18,
          "size": {
            "min": 308,
            "max": 637
          },
          "duration": {
            "min": 57,
            "max": 82
          },
          "travel": {
            "x": 16,
            "y": 9
          },
          "position": {
            "x": 21,
            "y": 18
          },
          "blur": 0,
          "glow": 1,
          "rotation": 7,
          "depth": 0.58,
          "seed": 204000
        },
        {
          "id": "rosewood-drift-orbs-2",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#FDA4AF",
            "#FCD34D"
          ],
          "opacity": 0.16,
          "size": {
            "min": 240,
            "max": 479
          },
          "duration": {
            "min": 42,
            "max": 76
          },
          "travel": {
            "x": 14,
            "y": -5
          },
          "position": {
            "x": -1,
            "y": 19
          },
          "blur": 51,
          "glow": 0,
          "rotation": 0,
          "depth": 0.62,
          "seed": 204019
        },
        {
          "id": "rosewood-drift-stars-3",
          "kind": "stars",
          "count": 21,
          "colors": [
            "#FDA4AF",
            "#FCD34D"
          ],
          "opacity": 0.47,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 56,
            "max": 96
          },
          "travel": {
            "x": 23,
            "y": -6
          },
          "position": {
            "x": -1,
            "y": -3
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.41,
          "seed": 204038
        }
      ]
    }
  },
  {
    "layout": {
      "id": "rosewood-drift-light",
      "name": "Rosewood Drift Light",
      "author": "Kauan Vidigal",
      "file": "templates/rosewood-drift-light.json",
      "preview": "Rosewood ribbons with amber highlights (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "rosewood-drift",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF5F6",
      "primary": "#AE2939",
      "secondary": "#81691E",
      "text": "#2E1A1D",
      "textSecondary": "#5E4A4D",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8D4D7",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 10%, #FFFFFF 0%, #FBF5F6 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.58
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.035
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
          "id": "rosewood-drift-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#AE2939",
            "#81691E"
          ],
          "opacity": 0.115,
          "size": {
            "min": 308,
            "max": 637
          },
          "duration": {
            "min": 57,
            "max": 82
          },
          "travel": {
            "x": 16,
            "y": 9
          },
          "position": {
            "x": 21,
            "y": 18
          },
          "blur": 0,
          "glow": 1,
          "rotation": 7,
          "depth": 0.58,
          "seed": 204000
        },
        {
          "id": "rosewood-drift-orbs-2",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#AE2939",
            "#81691E"
          ],
          "opacity": 0.102,
          "size": {
            "min": 240,
            "max": 479
          },
          "duration": {
            "min": 42,
            "max": 76
          },
          "travel": {
            "x": 14,
            "y": -5
          },
          "position": {
            "x": -1,
            "y": 19
          },
          "blur": 51,
          "glow": 0,
          "rotation": 0,
          "depth": 0.62,
          "seed": 204019
        },
        {
          "id": "rosewood-drift-stars-3",
          "kind": "stars",
          "count": 21,
          "colors": [
            "#AE2939",
            "#81691E"
          ],
          "opacity": 0.301,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 56,
            "max": 96
          },
          "travel": {
            "x": 23,
            "y": -6
          },
          "position": {
            "x": -1,
            "y": -3
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.41,
          "seed": 204038
        }
      ]
    }
  },
  {
    "layout": {
      "id": "rust-mesa-dark",
      "name": "Rust Mesa Dark",
      "author": "Kauan Vidigal",
      "file": "templates/rust-mesa-dark.json",
      "preview": "Rust mesas with a cool desert wind (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "rust-mesa",
      "mode": "dark"
    },
    "colors": {
      "background": "#1D140F",
      "primary": "#FDBA74",
      "secondary": "#5EEAD4",
      "text": "#F9F4F1",
      "textSecondary": "#D0C5BE",
      "cardBackground": "#2F241E",
      "cardBorder": "#594D46",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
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
  },
  {
    "layout": {
      "id": "rust-mesa-light",
      "name": "Rust Mesa Light",
      "author": "Kauan Vidigal",
      "file": "templates/rust-mesa-light.json",
      "preview": "Rust mesas with a cool desert wind (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "rust-mesa",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF7F5",
      "primary": "#996024",
      "secondary": "#1D7A6C",
      "text": "#2E211A",
      "textSecondary": "#5E514A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8DBD4",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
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
  },
  {
    "layout": {
      "id": "saffron-hour-dark",
      "name": "Saffron Hour Dark",
      "author": "Kauan Vidigal",
      "file": "templates/saffron-hour-dark.json",
      "preview": "Warm horizon glow over slow ribbons (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "saffron-hour",
      "mode": "dark"
    },
    "colors": {
      "background": "#241A12",
      "primary": "#FCD34D",
      "secondary": "#FB923C",
      "text": "#FFF8F1",
      "textSecondary": "#DECEC6",
      "cardBackground": "#362C25",
      "cardBorder": "#59514B",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 25% 15%, #362C25 0%, #241A12 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.55
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
        "scroll": 0.035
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
          "id": "saffron-hour-orbs-1",
          "kind": "orbs",
          "count": 6,
          "colors": [
            "#FCD34D",
            "#FB923C"
          ],
          "opacity": 0.16,
          "size": {
            "min": 180,
            "max": 400
          },
          "duration": {
            "min": 38,
            "max": 74
          },
          "travel": {
            "x": 12,
            "y": 12
          },
          "position": {
            "x": 10,
            "y": -8
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 11020
        },
        {
          "id": "saffron-hour-waves-2",
          "kind": "waves",
          "count": 7,
          "colors": [
            "#FCD34D",
            "#FB923C"
          ],
          "opacity": 0.21,
          "size": {
            "min": 300,
            "max": 650
          },
          "duration": {
            "min": 40,
            "max": 80
          },
          "travel": {
            "x": 17,
            "y": 12
          },
          "position": {
            "x": 33,
            "y": 5
          },
          "blur": 0,
          "glow": 2,
          "rotation": 4,
          "depth": 0.97,
          "seed": 11039
        },
        {
          "id": "saffron-hour-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#FCD34D",
            "#FB923C"
          ],
          "opacity": 0.278,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 42,
            "max": 84
          },
          "travel": {
            "x": 22,
            "y": -14
          },
          "position": {
            "x": -9,
            "y": 18
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.39,
          "seed": 11058
        }
      ]
    }
  },
  {
    "layout": {
      "id": "saffron-hour-light",
      "name": "Saffron Hour Light",
      "author": "Kauan Vidigal",
      "file": "templates/saffron-hour-light.json",
      "preview": "Warm horizon glow over slow ribbons (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "saffron-hour",
      "mode": "light"
    },
    "colors": {
      "background": "#FFFAEF",
      "primary": "#956414",
      "secondary": "#B45321",
      "text": "#30251F",
      "textSecondary": "#5B5049",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E2D5C0",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 25% 15%, #FFFFFF 0%, #FFFAEF 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.55
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
        "scroll": 0.035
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
          "id": "saffron-hour-orbs-1",
          "kind": "orbs",
          "count": 6,
          "colors": [
            "#956414",
            "#B45321"
          ],
          "opacity": 0.109,
          "size": {
            "min": 180,
            "max": 400
          },
          "duration": {
            "min": 38,
            "max": 74
          },
          "travel": {
            "x": 12,
            "y": 12
          },
          "position": {
            "x": 10,
            "y": -8
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 11020
        },
        {
          "id": "saffron-hour-waves-2",
          "kind": "waves",
          "count": 7,
          "colors": [
            "#956414",
            "#B45321"
          ],
          "opacity": 0.143,
          "size": {
            "min": 300,
            "max": 650
          },
          "duration": {
            "min": 40,
            "max": 80
          },
          "travel": {
            "x": 17,
            "y": 12
          },
          "position": {
            "x": 33,
            "y": 5
          },
          "blur": 0,
          "glow": 2,
          "rotation": 4,
          "depth": 0.97,
          "seed": 11039
        },
        {
          "id": "saffron-hour-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#956414",
            "#B45321"
          ],
          "opacity": 0.189,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 42,
            "max": 84
          },
          "travel": {
            "x": 22,
            "y": -14
          },
          "position": {
            "x": -9,
            "y": 18
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.39,
          "seed": 11058
        }
      ]
    }
  },
  {
    "layout": {
      "id": "sakura-breeze-dark",
      "name": "Sakura Breeze Dark",
      "author": "Kauan Vidigal",
      "file": "templates/sakura-breeze-dark.json",
      "preview": "Rose petals and small highlights carried across a spring breeze (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "sakura-breeze",
      "mode": "dark"
    },
    "colors": {
      "background": "#281420",
      "primary": "#FDA4AF",
      "secondary": "#F0ABFC",
      "text": "#FCEAF3",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#3C2132",
      "cardBorder": "#664056",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 50% 10%, #3C2132 0%, #281420 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.075
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "sakura-breeze-orbs-1",
          "kind": "orbs",
          "count": 26,
          "colors": [
            "#FDA4AF",
            "#F0ABFC"
          ],
          "opacity": 0.4,
          "size": {
            "min": 6,
            "max": 16
          },
          "duration": {
            "min": 22,
            "max": 44
          },
          "travel": {
            "x": 90,
            "y": 85
          },
          "position": {
            "x": -4,
            "y": -3
          },
          "blur": 1,
          "glow": 0,
          "rotation": 0,
          "depth": 1.6,
          "seed": 3607
        },
        {
          "id": "sakura-breeze-stars-2",
          "kind": "stars",
          "count": 14,
          "colors": [
            "#FDA4AF",
            "#F0ABFC"
          ],
          "opacity": 0.32,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 65,
            "y": 48
          },
          "position": {
            "x": -4,
            "y": 0
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.7,
          "seed": 3626
        },
        {
          "id": "sakura-breeze-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#FDA4AF",
            "#F0ABFC"
          ],
          "opacity": 0.1,
          "size": {
            "min": 340,
            "max": 560
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 20,
            "y": -6
          },
          "position": {
            "x": -4,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 25,
          "depth": 0.35,
          "seed": 3645
        }
      ]
    }
  },
  {
    "layout": {
      "id": "sakura-breeze-light",
      "name": "Sakura Breeze Light",
      "author": "Kauan Vidigal",
      "file": "templates/sakura-breeze-light.json",
      "preview": "Rose petals and small highlights carried across a spring breeze (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "sakura-breeze",
      "mode": "light"
    },
    "colors": {
      "background": "#FFF3F8",
      "primary": "#BE185D",
      "secondary": "#7E22CE",
      "text": "#4B263C",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#F0C6D8",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 50% 10%, #FFFFFF 0%, #FFF3F8 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8500000000000001
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.075
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "sakura-breeze-orbs-1",
          "kind": "orbs",
          "count": 26,
          "colors": [
            "#BE185D",
            "#7E22CE"
          ],
          "opacity": 0.288,
          "size": {
            "min": 6,
            "max": 16
          },
          "duration": {
            "min": 22,
            "max": 44
          },
          "travel": {
            "x": 90,
            "y": 85
          },
          "position": {
            "x": -4,
            "y": -3
          },
          "blur": 1,
          "glow": 0,
          "rotation": 0,
          "depth": 1.6,
          "seed": 3607
        },
        {
          "id": "sakura-breeze-stars-2",
          "kind": "stars",
          "count": 14,
          "colors": [
            "#BE185D",
            "#7E22CE"
          ],
          "opacity": 0.23,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 65,
            "y": 48
          },
          "position": {
            "x": -4,
            "y": 0
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.7,
          "seed": 3626
        },
        {
          "id": "sakura-breeze-waves-3",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#BE185D",
            "#7E22CE"
          ],
          "opacity": 0.072,
          "size": {
            "min": 340,
            "max": 560
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 20,
            "y": -6
          },
          "position": {
            "x": -4,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 25,
          "depth": 0.35,
          "seed": 3645
        }
      ]
    }
  },
  {
    "layout": {
      "id": "satellite-echo-dark",
      "name": "Satellite Echo Dark",
      "author": "Kauan Vidigal",
      "file": "templates/satellite-echo-dark.json",
      "preview": "Quiet radial haze and distant star signals (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "satellite-echo",
      "mode": "dark"
    },
    "colors": {
      "background": "#0B1825",
      "primary": "#7DD3FC",
      "secondary": "#FDE68A",
      "text": "#F2F7FC",
      "textSecondary": "#C1CCD8",
      "cardBackground": "#1F2A36",
      "cardBorder": "#464F59",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 15%, #1F2A36 0%, #0B1825 82%)",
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
          "id": "satellite-echo-orbs-1",
          "kind": "orbs",
          "count": 6,
          "colors": [
            "#7DD3FC",
            "#FDE68A"
          ],
          "opacity": 0.16,
          "size": {
            "min": 180,
            "max": 448
          },
          "duration": {
            "min": 42,
            "max": 68
          },
          "travel": {
            "x": 14,
            "y": 12
          },
          "position": {
            "x": 9,
            "y": 20
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 10414
        },
        {
          "id": "satellite-echo-stars-2",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#7DD3FC",
            "#FDE68A"
          ],
          "opacity": 0.48,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 46,
            "max": 78
          },
          "travel": {
            "x": 19,
            "y": -14
          },
          "position": {
            "x": 32,
            "y": -2
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.97,
          "seed": 10433
        },
        {
          "id": "satellite-echo-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#7DD3FC",
            "#FDE68A"
          ],
          "opacity": 0.278,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 46,
            "max": 78
          },
          "travel": {
            "x": 24,
            "y": -14
          },
          "position": {
            "x": -10,
            "y": 11
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10452
        }
      ]
    }
  },
  {
    "layout": {
      "id": "satellite-echo-light",
      "name": "Satellite Echo Light",
      "author": "Kauan Vidigal",
      "file": "templates/satellite-echo-light.json",
      "preview": "Quiet radial haze and distant star signals (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "satellite-echo",
      "mode": "light"
    },
    "colors": {
      "background": "#F4F8FB",
      "primary": "#266B9E",
      "secondary": "#876014",
      "text": "#172436",
      "textSecondary": "#46566A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#C4D7E5",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 15%, #FFFFFF 0%, #F4F8FB 82%)",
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
          "id": "satellite-echo-orbs-1",
          "kind": "orbs",
          "count": 6,
          "colors": [
            "#266B9E",
            "#876014"
          ],
          "opacity": 0.109,
          "size": {
            "min": 180,
            "max": 448
          },
          "duration": {
            "min": 42,
            "max": 68
          },
          "travel": {
            "x": 14,
            "y": 12
          },
          "position": {
            "x": 9,
            "y": 20
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 10414
        },
        {
          "id": "satellite-echo-stars-2",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#266B9E",
            "#876014"
          ],
          "opacity": 0.326,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 46,
            "max": 78
          },
          "travel": {
            "x": 19,
            "y": -14
          },
          "position": {
            "x": 32,
            "y": -2
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.97,
          "seed": 10433
        },
        {
          "id": "satellite-echo-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#266B9E",
            "#876014"
          ],
          "opacity": 0.189,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 46,
            "max": 78
          },
          "travel": {
            "x": 24,
            "y": -14
          },
          "position": {
            "x": -10,
            "y": 11
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10452
        }
      ]
    }
  },
  {
    "layout": {
      "id": "sea-glass-dark",
      "name": "Sea Glass Dark",
      "author": "Kauan Vidigal",
      "file": "templates/sea-glass-dark.json",
      "preview": "Polished sea glass in green shallows (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "sea-glass",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F1D1A",
      "primary": "#5EEAD4",
      "secondary": "#86EFAC",
      "text": "#F1F9F7",
      "textSecondary": "#BED0CC",
      "cardBackground": "#1E2F2B",
      "cardBorder": "#465955",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 22%, #1E2F2B 0%, #0F1D1A 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 21,
        "scroll": 0.042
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
          "id": "sea-glass-orbs-1",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#5EEAD4",
            "#86EFAC"
          ],
          "opacity": 0.18,
          "size": {
            "min": 257,
            "max": 450
          },
          "duration": {
            "min": 46,
            "max": 74
          },
          "travel": {
            "x": 14,
            "y": -3
          },
          "position": {
            "x": 6,
            "y": 7
          },
          "blur": 46,
          "glow": 0,
          "rotation": 0,
          "depth": 0.97,
          "seed": 205100
        },
        {
          "id": "sea-glass-waves-2",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#5EEAD4",
            "#86EFAC"
          ],
          "opacity": 0.2,
          "size": {
            "min": 363,
            "max": 637
          },
          "duration": {
            "min": 58,
            "max": 90
          },
          "travel": {
            "x": 24,
            "y": 6
          },
          "position": {
            "x": 8,
            "y": 19
          },
          "blur": 0,
          "glow": 1,
          "rotation": -5,
          "depth": 0.8,
          "seed": 205119
        },
        {
          "id": "sea-glass-stars-3",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#5EEAD4",
            "#86EFAC"
          ],
          "opacity": 0.47,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 50,
            "max": 95
          },
          "travel": {
            "x": 4,
            "y": -9
          },
          "position": {
            "x": 31,
            "y": 16
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.87,
          "seed": 205138
        }
      ]
    }
  },
  {
    "layout": {
      "id": "sea-glass-light",
      "name": "Sea Glass Light",
      "author": "Kauan Vidigal",
      "file": "templates/sea-glass-light.json",
      "preview": "Polished sea glass in green shallows (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "sea-glass",
      "mode": "light"
    },
    "colors": {
      "background": "#F5FBFA",
      "primary": "#1D7C6D",
      "secondary": "#1E7F41",
      "text": "#1A2E2A",
      "textSecondary": "#4A5E5A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4E8E4",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 30% 22%, #FFFFFF 0%, #F5FBFA 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 21,
        "scroll": 0.042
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
          "id": "sea-glass-orbs-1",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#1D7C6D",
            "#1E7F41"
          ],
          "opacity": 0.115,
          "size": {
            "min": 257,
            "max": 450
          },
          "duration": {
            "min": 46,
            "max": 74
          },
          "travel": {
            "x": 14,
            "y": -3
          },
          "position": {
            "x": 6,
            "y": 7
          },
          "blur": 46,
          "glow": 0,
          "rotation": 0,
          "depth": 0.97,
          "seed": 205100
        },
        {
          "id": "sea-glass-waves-2",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#1D7C6D",
            "#1E7F41"
          ],
          "opacity": 0.128,
          "size": {
            "min": 363,
            "max": 637
          },
          "duration": {
            "min": 58,
            "max": 90
          },
          "travel": {
            "x": 24,
            "y": 6
          },
          "position": {
            "x": 8,
            "y": 19
          },
          "blur": 0,
          "glow": 1,
          "rotation": -5,
          "depth": 0.8,
          "seed": 205119
        },
        {
          "id": "sea-glass-stars-3",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#1D7C6D",
            "#1E7F41"
          ],
          "opacity": 0.301,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 50,
            "max": 95
          },
          "travel": {
            "x": 4,
            "y": -9
          },
          "position": {
            "x": 31,
            "y": 16
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.87,
          "seed": 205138
        }
      ]
    }
  },
  {
    "layout": {
      "id": "silver-rain-dark",
      "name": "Silver Rain Dark",
      "author": "Kauan Vidigal",
      "file": "templates/silver-rain-dark.json",
      "preview": "Slanted silver rainfall, broad ripples and low mist (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "silver-rain",
      "mode": "dark"
    },
    "colors": {
      "background": "#101B2B",
      "primary": "#93C5FD",
      "secondary": "#CBD5E1",
      "text": "#ECF2FC",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#1A2B40",
      "cardBorder": "#3D526D",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 30%, #1A2B40 0%, #101B2B 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 32,
        "scroll": 0.045
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "silver-rain-streaks-1",
          "kind": "streaks",
          "count": 34,
          "colors": [
            "#93C5FD",
            "#CBD5E1"
          ],
          "opacity": 0.42,
          "size": {
            "min": 1,
            "max": 2
          },
          "duration": {
            "min": 10,
            "max": 20
          },
          "travel": {
            "x": -20,
            "y": 150
          },
          "position": {
            "x": 8,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 10,
          "depth": 1.5,
          "length": 84,
          "seed": 3405
        },
        {
          "id": "silver-rain-waves-2",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#93C5FD",
            "#CBD5E1"
          ],
          "opacity": 0.17,
          "size": {
            "min": 180,
            "max": 500
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 8,
            "y": 3
          },
          "position": {
            "x": 8,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 0.6,
          "seed": 3424
        },
        {
          "id": "silver-rain-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#93C5FD",
            "#CBD5E1"
          ],
          "opacity": 0.1,
          "size": {
            "min": 280,
            "max": 500
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": -12,
            "y": 4
          },
          "position": {
            "x": 8,
            "y": 3
          },
          "blur": 56,
          "glow": 0,
          "rotation": 0,
          "depth": 0.25,
          "seed": 3443
        }
      ]
    }
  },
  {
    "layout": {
      "id": "silver-rain-light",
      "name": "Silver Rain Light",
      "author": "Kauan Vidigal",
      "file": "templates/silver-rain-light.json",
      "preview": "Slanted silver rainfall, broad ripples and low mist (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "silver-rain",
      "mode": "light"
    },
    "colors": {
      "background": "#F1F5FA",
      "primary": "#1D4ED8",
      "secondary": "#475569",
      "text": "#24354B",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#CAD5E3",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 20% 30%, #FFFFFF 0%, #F1F5FA 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.65
      },
      "parallax": {
        "enabled": true,
        "pointer": 32,
        "scroll": 0.045
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "silver-rain-streaks-1",
          "kind": "streaks",
          "count": 34,
          "colors": [
            "#1D4ED8",
            "#475569"
          ],
          "opacity": 0.302,
          "size": {
            "min": 1,
            "max": 2
          },
          "duration": {
            "min": 10,
            "max": 20
          },
          "travel": {
            "x": -20,
            "y": 150
          },
          "position": {
            "x": 8,
            "y": -3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 10,
          "depth": 1.5,
          "length": 84,
          "seed": 3405
        },
        {
          "id": "silver-rain-waves-2",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#1D4ED8",
            "#475569"
          ],
          "opacity": 0.122,
          "size": {
            "min": 180,
            "max": 500
          },
          "duration": {
            "min": 37,
            "max": 65
          },
          "travel": {
            "x": 8,
            "y": 3
          },
          "position": {
            "x": 8,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 0.6,
          "seed": 3424
        },
        {
          "id": "silver-rain-orbs-3",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#1D4ED8",
            "#475569"
          ],
          "opacity": 0.072,
          "size": {
            "min": 280,
            "max": 500
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": -12,
            "y": 4
          },
          "position": {
            "x": 8,
            "y": 3
          },
          "blur": 56,
          "glow": 0,
          "rotation": 0,
          "depth": 0.25,
          "seed": 3443
        }
      ]
    }
  },
  {
    "layout": {
      "id": "solar-sparks-dark",
      "name": "Solar Sparks",
      "author": "Kauan Vidigal",
      "file": "templates/solar-sparks-dark.json",
      "preview": "Golden sparks and warm solar halos",
      "supportsLightAndDarkModes": false,
      "mode": "dark"
    },
    "colors": {
      "background": "#1A0E08",
      "primary": "#FBBF24",
      "secondary": "#FB923C",
      "text": "#EAF2FF",
      "textSecondary": "#A7B9CE",
      "cardBackground": "#29170E",
      "cardBorder": "#694323",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 75% 0%, #29170E 0%, #1A0E08 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.8
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "streaks-1",
          "kind": "streaks",
          "count": 6,
          "opacity": 0.5,
          "size": {
            "min": 1,
            "max": 2
          },
          "duration": {
            "min": 12,
            "max": 25
          },
          "travel": {
            "x": -28,
            "y": 120
          },
          "blur": 0,
          "glow": 5,
          "rotation": 24,
          "depth": 1.1,
          "length": 100,
          "colors": [
            "#FBBF24",
            "#FB923C"
          ],
          "seed": 1352
        },
        {
          "id": "orbs-2",
          "kind": "orbs",
          "count": 4,
          "opacity": 0.18,
          "size": {
            "min": 140,
            "max": 260
          },
          "duration": {
            "min": 28,
            "max": 52
          },
          "travel": {
            "x": 12,
            "y": -8
          },
          "blur": 36,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "colors": [
            "#FBBF24",
            "#FB923C"
          ],
          "seed": 1369
        },
        {
          "id": "stars-3",
          "kind": "stars",
          "count": 40,
          "opacity": 0.56,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 24,
            "max": 48
          },
          "travel": {
            "x": 4,
            "y": 110
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 0.7,
          "colors": [
            "#FBBF24",
            "#FB923C"
          ],
          "seed": 1386
        }
      ]
    }
  },
  {
    "layout": {
      "id": "starfall-cobalt-dark",
      "name": "Starfall Cobalt",
      "author": "Kauan Vidigal",
      "file": "templates/starfall-cobalt-dark.json",
      "preview": "Silver starfall across a deep cobalt sky",
      "supportsLightAndDarkModes": false,
      "mode": "dark"
    },
    "colors": {
      "background": "#060F2B",
      "primary": "#60A5FA",
      "secondary": "#BFDBFE",
      "text": "#EAF2FF",
      "textSecondary": "#A7B9CE",
      "cardBackground": "#101F40",
      "cardBorder": "#294575",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 0%, #101F40 0%, #060F2B 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.9
      },
      "parallax": {
        "enabled": true,
        "pointer": 10,
        "scroll": 0.025
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "stars-1",
          "kind": "stars",
          "count": 32,
          "opacity": 0.56,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 24,
            "max": 48
          },
          "travel": {
            "x": 4,
            "y": 110
          },
          "blur": 0,
          "glow": 3,
          "rotation": 0,
          "depth": 0.7,
          "colors": [
            "#60A5FA",
            "#BFDBFE"
          ],
          "seed": 1150
        },
        {
          "id": "streaks-2",
          "kind": "streaks",
          "count": 6,
          "opacity": 0.5,
          "size": {
            "min": 1,
            "max": 2
          },
          "duration": {
            "min": 12,
            "max": 25
          },
          "travel": {
            "x": -28,
            "y": 120
          },
          "blur": 0,
          "glow": 5,
          "rotation": 24,
          "depth": 1.1,
          "length": 120,
          "colors": [
            "#60A5FA",
            "#BFDBFE"
          ],
          "seed": 1167
        }
      ]
    }
  },
  {
    "layout": {
      "id": "storm-lantern-dark",
      "name": "Storm Lantern Dark",
      "author": "Kauan Vidigal",
      "file": "templates/storm-lantern-dark.json",
      "preview": "Storm rain around a steady amber light (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "storm-lantern",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F121D",
      "primary": "#A5B4FC",
      "secondary": "#FDBA74",
      "text": "#F1F3F9",
      "textSecondary": "#BEC2D0",
      "cardBackground": "#1E222F",
      "cardBorder": "#464A59",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 18%, #1E222F 0%, #0F121D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.66
      },
      "parallax": {
        "enabled": true,
        "pointer": 22,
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
          "id": "storm-lantern-streaks-1",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#A5B4FC",
            "#FDBA74"
          ],
          "opacity": 0.3,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 51,
            "max": 84
          },
          "travel": {
            "x": -6,
            "y": 12
          },
          "position": {
            "x": 18,
            "y": -1
          },
          "blur": 0,
          "glow": 0,
          "rotation": -18,
          "depth": 0.48,
          "seed": 206500,
          "length": 126
        },
        {
          "id": "storm-lantern-orbs-2",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#A5B4FC",
            "#FDBA74"
          ],
          "opacity": 0.19,
          "size": {
            "min": 190,
            "max": 431
          },
          "duration": {
            "min": 46,
            "max": 68
          },
          "travel": {
            "x": 15,
            "y": -1
          },
          "position": {
            "x": -6,
            "y": 13
          },
          "blur": 49,
          "glow": 0,
          "rotation": 0,
          "depth": 0.73,
          "seed": 206519
        },
        {
          "id": "storm-lantern-stars-3",
          "kind": "stars",
          "count": 14,
          "colors": [
            "#A5B4FC",
            "#FDBA74"
          ],
          "opacity": 0.46,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 44,
            "max": 93
          },
          "travel": {
            "x": 12,
            "y": -12
          },
          "position": {
            "x": -4,
            "y": 18
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.47,
          "seed": 206538
        }
      ]
    }
  },
  {
    "layout": {
      "id": "storm-lantern-light",
      "name": "Storm Lantern Light",
      "author": "Kauan Vidigal",
      "file": "templates/storm-lantern-light.json",
      "preview": "Storm rain around a steady amber light (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "storm-lantern",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F6FB",
      "primary": "#2940AE",
      "secondary": "#996024",
      "text": "#1A1E2E",
      "textSecondary": "#4A4F5E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4D9E8",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 18%, #FFFFFF 0%, #F5F6FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.66
      },
      "parallax": {
        "enabled": true,
        "pointer": 22,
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
          "id": "storm-lantern-streaks-1",
          "kind": "streaks",
          "count": 9,
          "colors": [
            "#2940AE",
            "#996024"
          ],
          "opacity": 0.192,
          "size": {
            "min": 2,
            "max": 5
          },
          "duration": {
            "min": 51,
            "max": 84
          },
          "travel": {
            "x": -6,
            "y": 12
          },
          "position": {
            "x": 18,
            "y": -1
          },
          "blur": 0,
          "glow": 0,
          "rotation": -18,
          "depth": 0.48,
          "seed": 206500,
          "length": 126
        },
        {
          "id": "storm-lantern-orbs-2",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#2940AE",
            "#996024"
          ],
          "opacity": 0.122,
          "size": {
            "min": 190,
            "max": 431
          },
          "duration": {
            "min": 46,
            "max": 68
          },
          "travel": {
            "x": 15,
            "y": -1
          },
          "position": {
            "x": -6,
            "y": 13
          },
          "blur": 49,
          "glow": 0,
          "rotation": 0,
          "depth": 0.73,
          "seed": 206519
        },
        {
          "id": "storm-lantern-stars-3",
          "kind": "stars",
          "count": 14,
          "colors": [
            "#2940AE",
            "#996024"
          ],
          "opacity": 0.294,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 44,
            "max": 93
          },
          "travel": {
            "x": 12,
            "y": -12
          },
          "position": {
            "x": -4,
            "y": 18
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.47,
          "seed": 206538
        }
      ]
    }
  },
  {
    "layout": {
      "id": "sunlit-linen-dark",
      "name": "Sunlit Linen Dark",
      "author": "Kauan Vidigal",
      "file": "templates/sunlit-linen-dark.json",
      "preview": "Sunlit linen folds with warm dust (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "sunlit-linen",
      "mode": "dark"
    },
    "colors": {
      "background": "#1D180F",
      "primary": "#FCD34D",
      "secondary": "#FDA4AF",
      "text": "#F9F6F1",
      "textSecondary": "#D0C9BE",
      "cardBackground": "#2F281E",
      "cardBorder": "#595246",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 18%, #2F281E 0%, #1D180F 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.64
      },
      "parallax": {
        "enabled": true,
        "pointer": 21,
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
          "id": "sunlit-linen-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#FCD34D",
            "#FDA4AF"
          ],
          "opacity": 0.2,
          "size": {
            "min": 364,
            "max": 636
          },
          "duration": {
            "min": 57,
            "max": 86
          },
          "travel": {
            "x": 12,
            "y": 9
          },
          "position": {
            "x": 4,
            "y": 13
          },
          "blur": 0,
          "glow": 1,
          "rotation": -7,
          "depth": 1.24,
          "seed": 204300
        },
        {
          "id": "sunlit-linen-stars-2",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#FCD34D",
            "#FDA4AF"
          ],
          "opacity": 0.41,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 63,
            "max": 88
          },
          "travel": {
            "x": 13,
            "y": -11
          },
          "position": {
            "x": 15,
            "y": 14
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.92,
          "seed": 204319
        },
        {
          "id": "sunlit-linen-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#FCD34D",
            "#FDA4AF"
          ],
          "opacity": 0.19,
          "size": {
            "min": 218,
            "max": 449
          },
          "duration": {
            "min": 48,
            "max": 74
          },
          "travel": {
            "x": 13,
            "y": -2
          },
          "position": {
            "x": -3,
            "y": 14
          },
          "blur": 51,
          "glow": 0,
          "rotation": 0,
          "depth": 0.82,
          "seed": 204338
        }
      ]
    }
  },
  {
    "layout": {
      "id": "sunlit-linen-light",
      "name": "Sunlit Linen Light",
      "author": "Kauan Vidigal",
      "file": "templates/sunlit-linen-light.json",
      "preview": "Sunlit linen folds with warm dust (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "sunlit-linen",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF9F5",
      "primary": "#836B1F",
      "secondary": "#AE2939",
      "text": "#2E261A",
      "textSecondary": "#5E574A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8E1D4",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 18%, #FFFFFF 0%, #FBF9F5 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.64
      },
      "parallax": {
        "enabled": true,
        "pointer": 21,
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
          "id": "sunlit-linen-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#836B1F",
            "#AE2939"
          ],
          "opacity": 0.128,
          "size": {
            "min": 364,
            "max": 636
          },
          "duration": {
            "min": 57,
            "max": 86
          },
          "travel": {
            "x": 12,
            "y": 9
          },
          "position": {
            "x": 4,
            "y": 13
          },
          "blur": 0,
          "glow": 1,
          "rotation": -7,
          "depth": 1.24,
          "seed": 204300
        },
        {
          "id": "sunlit-linen-stars-2",
          "kind": "stars",
          "count": 26,
          "colors": [
            "#836B1F",
            "#AE2939"
          ],
          "opacity": 0.262,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 63,
            "max": 88
          },
          "travel": {
            "x": 13,
            "y": -11
          },
          "position": {
            "x": 15,
            "y": 14
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.92,
          "seed": 204319
        },
        {
          "id": "sunlit-linen-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#836B1F",
            "#AE2939"
          ],
          "opacity": 0.122,
          "size": {
            "min": 218,
            "max": 449
          },
          "duration": {
            "min": 48,
            "max": 74
          },
          "travel": {
            "x": 13,
            "y": -2
          },
          "position": {
            "x": -3,
            "y": 14
          },
          "blur": 51,
          "glow": 0,
          "rotation": 0,
          "depth": 0.82,
          "seed": 204338
        }
      ]
    }
  },
  {
    "layout": {
      "id": "sunrise-parallax-light",
      "name": "Sunrise Parallax",
      "author": "Kauan Vidigal",
      "file": "templates/sunrise-parallax-light.json",
      "preview": "Peach sunrise ribbons with gentle warm parallax",
      "supportsLightAndDarkModes": false,
      "mode": "light"
    },
    "colors": {
      "background": "#FFF7ED",
      "primary": "#C2410C",
      "secondary": "#BE185D",
      "text": "#17233B",
      "textSecondary": "#475569",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#FED7AA",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 0%, #FFFFFF 0%, #FFF7ED 70%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 1
      },
      "parallax": {
        "enabled": true,
        "pointer": 24,
        "scroll": 0.08
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "waves-1",
          "kind": "waves",
          "count": 3,
          "opacity": 0.10400000000000001,
          "size": {
            "min": 180,
            "max": 300
          },
          "duration": {
            "min": 32,
            "max": 60
          },
          "travel": {
            "x": 15,
            "y": 7
          },
          "blur": 24,
          "glow": 0,
          "rotation": -12,
          "depth": 1,
          "colors": [
            "#C2410C",
            "#BE185D"
          ],
          "seed": 2766
        },
        {
          "id": "orbs-2",
          "kind": "orbs",
          "count": 4,
          "opacity": 0.11699999999999999,
          "size": {
            "min": 140,
            "max": 260
          },
          "duration": {
            "min": 28,
            "max": 52
          },
          "travel": {
            "x": 12,
            "y": -8
          },
          "blur": 36,
          "glow": 0,
          "rotation": 0,
          "depth": 1.2,
          "colors": [
            "#C2410C",
            "#BE185D"
          ],
          "seed": 2783
        }
      ]
    }
  },
  {
    "layout": {
      "id": "synaptic-pulse-dark",
      "name": "Synaptic Pulse Dark",
      "author": "Kauan Vidigal",
      "file": "templates/synaptic-pulse-dark.json",
      "preview": "Sparse signal nodes across a subtle network (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "synaptic-pulse",
      "mode": "dark"
    },
    "colors": {
      "background": "#101323",
      "primary": "#F0ABFC",
      "secondary": "#67E8F9",
      "text": "#F2F7FC",
      "textSecondary": "#C1CCD8",
      "cardBackground": "#232635",
      "cardBorder": "#494C58",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 25% 15%, #232635 0%, #101323 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.55
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
        "scroll": 0.035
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
          "id": "synaptic-pulse-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#F0ABFC",
            "#67E8F9"
          ],
          "opacity": 0.16,
          "size": {
            "min": 180,
            "max": 400
          },
          "duration": {
            "min": 40,
            "max": 73
          },
          "travel": {
            "x": 28,
            "y": 12
          },
          "position": {
            "x": -13,
            "y": 6
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 10212
        },
        {
          "id": "synaptic-pulse-grid-2",
          "kind": "grid",
          "count": 3,
          "colors": [
            "#F0ABFC",
            "#67E8F9"
          ],
          "opacity": 0.17,
          "size": {
            "min": 250,
            "max": 500
          },
          "duration": {
            "min": 47,
            "max": 83
          },
          "travel": {
            "x": 13,
            "y": 12
          },
          "position": {
            "x": 10,
            "y": 19
          },
          "blur": 0,
          "glow": 1,
          "rotation": -9,
          "depth": 0.97,
          "seed": 10231
        },
        {
          "id": "synaptic-pulse-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#F0ABFC",
            "#67E8F9"
          ],
          "opacity": 0.278,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 44,
            "max": 83
          },
          "travel": {
            "x": 18,
            "y": -14
          },
          "position": {
            "x": 33,
            "y": -3
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10250
        }
      ]
    }
  },
  {
    "layout": {
      "id": "synaptic-pulse-light",
      "name": "Synaptic Pulse Light",
      "author": "Kauan Vidigal",
      "file": "templates/synaptic-pulse-light.json",
      "preview": "Sparse signal nodes across a subtle network (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "synaptic-pulse",
      "mode": "light"
    },
    "colors": {
      "background": "#FAF6FC",
      "primary": "#9A42A6",
      "secondary": "#08758F",
      "text": "#172436",
      "textSecondary": "#46566A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E4CCE7",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 25% 15%, #FFFFFF 0%, #FAF6FC 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.55
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
        "scroll": 0.035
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
          "id": "synaptic-pulse-orbs-1",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#9A42A6",
            "#08758F"
          ],
          "opacity": 0.109,
          "size": {
            "min": 180,
            "max": 400
          },
          "duration": {
            "min": 40,
            "max": 73
          },
          "travel": {
            "x": 28,
            "y": 12
          },
          "position": {
            "x": -13,
            "y": 6
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 10212
        },
        {
          "id": "synaptic-pulse-grid-2",
          "kind": "grid",
          "count": 3,
          "colors": [
            "#9A42A6",
            "#08758F"
          ],
          "opacity": 0.116,
          "size": {
            "min": 250,
            "max": 500
          },
          "duration": {
            "min": 47,
            "max": 83
          },
          "travel": {
            "x": 13,
            "y": 12
          },
          "position": {
            "x": 10,
            "y": 19
          },
          "blur": 0,
          "glow": 1,
          "rotation": -9,
          "depth": 0.97,
          "seed": 10231
        },
        {
          "id": "synaptic-pulse-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#9A42A6",
            "#08758F"
          ],
          "opacity": 0.189,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 44,
            "max": 83
          },
          "travel": {
            "x": 18,
            "y": -14
          },
          "position": {
            "x": 33,
            "y": -3
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10250
        }
      ]
    }
  },
  {
    "layout": {
      "id": "terracotta-current-dark",
      "name": "Terracotta Current Dark",
      "author": "Kauan Vidigal",
      "file": "templates/terracotta-current-dark.json",
      "preview": "Earthy currents and rounded clay light (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "terracotta-current",
      "mode": "dark"
    },
    "colors": {
      "background": "#241B1A",
      "primary": "#FDBA8C",
      "secondary": "#A7D7B5",
      "text": "#F9F1EB",
      "textSecondary": "#D3C0B8",
      "cardBackground": "#38302F",
      "cardBorder": "#6E5141",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 72% 14%, #363530 0%, #241B1A 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.53
      },
      "parallax": {
        "enabled": true,
        "pointer": 13,
        "scroll": 0.045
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
          "id": "terracotta-current-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#FDBA8C"
          ],
          "opacity": 0.19,
          "size": {
            "min": 320,
            "max": 580
          },
          "duration": {
            "min": 55,
            "max": 90
          },
          "travel": {
            "x": -12,
            "y": 9
          },
          "position": {
            "x": 0,
            "y": 7
          },
          "blur": 0,
          "glow": 0,
          "rotation": 16,
          "depth": 1.15,
          "seed": 203600
        },
        {
          "id": "terracotta-current-orbs-2",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#A7D7B5"
          ],
          "opacity": 0.21,
          "size": {
            "min": 150,
            "max": 310
          },
          "duration": {
            "min": 66,
            "max": 100
          },
          "travel": {
            "x": 9,
            "y": -6
          },
          "position": {
            "x": -6,
            "y": -5
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.5,
          "seed": 203619
        },
        {
          "id": "terracotta-current-stars-3",
          "kind": "stars",
          "count": 10,
          "colors": [
            "#FDBA8C",
            "#A7D7B5"
          ],
          "opacity": 0.37,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 76,
            "max": 108
          },
          "travel": {
            "x": 3,
            "y": -8
          },
          "position": {
            "x": 4,
            "y": 0
          },
          "blur": 0,
          "glow": 5,
          "rotation": 0,
          "depth": 0.85,
          "seed": 203638
        }
      ]
    }
  },
  {
    "layout": {
      "id": "terracotta-current-light",
      "name": "Terracotta Current Light",
      "author": "Kauan Vidigal",
      "file": "templates/terracotta-current-light.json",
      "preview": "Earthy currents and rounded clay light (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "terracotta-current",
      "mode": "light"
    },
    "colors": {
      "background": "#FBF6F1",
      "primary": "#A34C37",
      "secondary": "#477960",
      "text": "#302620",
      "textSecondary": "#66584F",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E9D4CF",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 72% 14%, #F3F0EA 0%, #FBF6F1 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.53
      },
      "parallax": {
        "enabled": true,
        "pointer": 13,
        "scroll": 0.045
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
          "id": "terracotta-current-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#A34C37"
          ],
          "opacity": 0.118,
          "size": {
            "min": 320,
            "max": 580
          },
          "duration": {
            "min": 55,
            "max": 90
          },
          "travel": {
            "x": -12,
            "y": 9
          },
          "position": {
            "x": 0,
            "y": 7
          },
          "blur": 0,
          "glow": 0,
          "rotation": 16,
          "depth": 1.15,
          "seed": 203600
        },
        {
          "id": "terracotta-current-orbs-2",
          "kind": "orbs",
          "count": 4,
          "colors": [
            "#477960"
          ],
          "opacity": 0.13,
          "size": {
            "min": 150,
            "max": 310
          },
          "duration": {
            "min": 66,
            "max": 100
          },
          "travel": {
            "x": 9,
            "y": -6
          },
          "position": {
            "x": -6,
            "y": -5
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.5,
          "seed": 203619
        },
        {
          "id": "terracotta-current-stars-3",
          "kind": "stars",
          "count": 10,
          "colors": [
            "#A34C37",
            "#477960"
          ],
          "opacity": 0.229,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 76,
            "max": 108
          },
          "travel": {
            "x": 3,
            "y": -8
          },
          "position": {
            "x": 4,
            "y": 0
          },
          "blur": 0,
          "glow": 5,
          "rotation": 0,
          "depth": 0.85,
          "seed": 203638
        }
      ]
    }
  },
  {
    "layout": {
      "id": "thunder-horizon-dark",
      "name": "Thunder Horizon Dark",
      "author": "Kauan Vidigal",
      "file": "templates/thunder-horizon-dark.json",
      "preview": "Slow storm clouds and distant rain without flashing effects (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "thunder-horizon",
      "mode": "dark"
    },
    "colors": {
      "background": "#171C32",
      "primary": "#A5B4FC",
      "secondary": "#7DD3FC",
      "text": "#EFF1FF",
      "textSecondary": "#B9C8CB",
      "cardBackground": "#272E48",
      "cardBorder": "#4A5475",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 30%, #272E48 0%, #171C32 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.75
      },
      "parallax": {
        "enabled": true,
        "pointer": 28,
        "scroll": 0.06
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "thunder-horizon-orbs-1",
          "kind": "orbs",
          "count": 7,
          "colors": [
            "#A5B4FC",
            "#7DD3FC"
          ],
          "opacity": 0.2,
          "size": {
            "min": 260,
            "max": 520
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": -24,
            "y": 5
          },
          "position": {
            "x": 4,
            "y": -3
          },
          "blur": 44,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 4314
        },
        {
          "id": "thunder-horizon-streaks-2",
          "kind": "streaks",
          "count": 22,
          "colors": [
            "#A5B4FC",
            "#7DD3FC"
          ],
          "opacity": 0.3,
          "size": {
            "min": 1,
            "max": 2
          },
          "duration": {
            "min": 14,
            "max": 24
          },
          "travel": {
            "x": -25,
            "y": 135
          },
          "position": {
            "x": 4,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 16,
          "depth": 1.7,
          "length": 110,
          "seed": 4333
        },
        {
          "id": "thunder-horizon-waves-3",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#A5B4FC",
            "#7DD3FC"
          ],
          "opacity": 0.14,
          "size": {
            "min": 400,
            "max": 680
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 18,
            "y": -5
          },
          "position": {
            "x": 4,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 1.1,
          "seed": 4352
        }
      ]
    }
  },
  {
    "layout": {
      "id": "thunder-horizon-light",
      "name": "Thunder Horizon Light",
      "author": "Kauan Vidigal",
      "file": "templates/thunder-horizon-light.json",
      "preview": "Slow storm clouds and distant rain without flashing effects (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "thunder-horizon",
      "mode": "light"
    },
    "colors": {
      "background": "#F3F5FF",
      "primary": "#4338CA",
      "secondary": "#0369A1",
      "text": "#2B3350",
      "textSecondary": "#526269",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#CCD2EB",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 35% 30%, #FFFFFF 0%, #F3F5FF 78%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.75
      },
      "parallax": {
        "enabled": true,
        "pointer": 28,
        "scroll": 0.06
      },
      "accessibility": {
        "reducedMotion": "static",
        "showPauseButton": true
      },
      "layers": [
        {
          "id": "thunder-horizon-orbs-1",
          "kind": "orbs",
          "count": 7,
          "colors": [
            "#4338CA",
            "#0369A1"
          ],
          "opacity": 0.144,
          "size": {
            "min": 260,
            "max": 520
          },
          "duration": {
            "min": 32,
            "max": 58
          },
          "travel": {
            "x": -24,
            "y": 5
          },
          "position": {
            "x": 4,
            "y": -3
          },
          "blur": 44,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 4314
        },
        {
          "id": "thunder-horizon-streaks-2",
          "kind": "streaks",
          "count": 22,
          "colors": [
            "#4338CA",
            "#0369A1"
          ],
          "opacity": 0.216,
          "size": {
            "min": 1,
            "max": 2
          },
          "duration": {
            "min": 14,
            "max": 24
          },
          "travel": {
            "x": -25,
            "y": 135
          },
          "position": {
            "x": 4,
            "y": 0
          },
          "blur": 0,
          "glow": 0,
          "rotation": 16,
          "depth": 1.7,
          "length": 110,
          "seed": 4333
        },
        {
          "id": "thunder-horizon-waves-3",
          "kind": "waves",
          "count": 4,
          "colors": [
            "#4338CA",
            "#0369A1"
          ],
          "opacity": 0.101,
          "size": {
            "min": 400,
            "max": 680
          },
          "duration": {
            "min": 42,
            "max": 72
          },
          "travel": {
            "x": 18,
            "y": -5
          },
          "position": {
            "x": 4,
            "y": 3
          },
          "blur": 0,
          "glow": 0,
          "rotation": 0,
          "depth": 1.1,
          "seed": 4352
        }
      ]
    }
  },
  {
    "layout": {
      "id": "tidal-glass-dark",
      "name": "Tidal Glass Dark",
      "author": "Kauan Vidigal",
      "file": "templates/tidal-glass-dark.json",
      "preview": "Clear tidal swells under drifting glass light (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "tidal-glass",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F181D",
      "primary": "#7DD3FC",
      "secondary": "#A5B4FC",
      "text": "#F1F6F9",
      "textSecondary": "#BECAD0",
      "cardBackground": "#1E292F",
      "cardBorder": "#465259",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 22%, #1E292F 0%, #0F181D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.49
      },
      "parallax": {
        "enabled": true,
        "pointer": 19,
        "scroll": 0.047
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
          "id": "tidal-glass-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#7DD3FC",
            "#A5B4FC"
          ],
          "opacity": 0.17,
          "size": {
            "min": 380,
            "max": 640
          },
          "duration": {
            "min": 52,
            "max": 85
          },
          "travel": {
            "x": 22,
            "y": 7
          },
          "position": {
            "x": 24,
            "y": 0
          },
          "blur": 0,
          "glow": 1,
          "rotation": -10,
          "depth": 0.68,
          "seed": 203000
        },
        {
          "id": "tidal-glass-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#7DD3FC",
            "#A5B4FC"
          ],
          "opacity": 0.11,
          "size": {
            "min": 240,
            "max": 442
          },
          "duration": {
            "min": 49,
            "max": 73
          },
          "travel": {
            "x": 10,
            "y": -8
          },
          "position": {
            "x": 33,
            "y": 15
          },
          "blur": 55,
          "glow": 0,
          "rotation": 0,
          "depth": 1.1,
          "seed": 203019
        },
        {
          "id": "tidal-glass-stars-3",
          "kind": "stars",
          "count": 23,
          "colors": [
            "#7DD3FC",
            "#A5B4FC"
          ],
          "opacity": 0.41,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 59,
            "max": 82
          },
          "travel": {
            "x": 3,
            "y": -11
          },
          "position": {
            "x": 36,
            "y": 5
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.55,
          "seed": 203038
        }
      ]
    }
  },
  {
    "layout": {
      "id": "tidal-glass-light",
      "name": "Tidal Glass Light",
      "author": "Kauan Vidigal",
      "file": "templates/tidal-glass-light.json",
      "preview": "Clear tidal swells under drifting glass light (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "tidal-glass",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F9FB",
      "primary": "#25759B",
      "secondary": "#2940AE",
      "text": "#1A272E",
      "textSecondary": "#4A585E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4E1E8",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 55% 22%, #FFFFFF 0%, #F5F9FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.49
      },
      "parallax": {
        "enabled": true,
        "pointer": 19,
        "scroll": 0.047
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
          "id": "tidal-glass-waves-1",
          "kind": "waves",
          "count": 3,
          "colors": [
            "#25759B",
            "#2940AE"
          ],
          "opacity": 0.109,
          "size": {
            "min": 380,
            "max": 640
          },
          "duration": {
            "min": 52,
            "max": 85
          },
          "travel": {
            "x": 22,
            "y": 7
          },
          "position": {
            "x": 24,
            "y": 0
          },
          "blur": 0,
          "glow": 1,
          "rotation": -10,
          "depth": 0.68,
          "seed": 203000
        },
        {
          "id": "tidal-glass-orbs-2",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#25759B",
            "#2940AE"
          ],
          "opacity": 0.07,
          "size": {
            "min": 240,
            "max": 442
          },
          "duration": {
            "min": 49,
            "max": 73
          },
          "travel": {
            "x": 10,
            "y": -8
          },
          "position": {
            "x": 33,
            "y": 15
          },
          "blur": 55,
          "glow": 0,
          "rotation": 0,
          "depth": 1.1,
          "seed": 203019
        },
        {
          "id": "tidal-glass-stars-3",
          "kind": "stars",
          "count": 23,
          "colors": [
            "#25759B",
            "#2940AE"
          ],
          "opacity": 0.262,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 59,
            "max": 82
          },
          "travel": {
            "x": 3,
            "y": -11
          },
          "position": {
            "x": 36,
            "y": 5
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.55,
          "seed": 203038
        }
      ]
    }
  },
  {
    "layout": {
      "id": "tundra-light-dark",
      "name": "Tundra Light Dark",
      "author": "Kauan Vidigal",
      "file": "templates/tundra-light-dark.json",
      "preview": "Low tundra light over a frozen grid (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "tundra-light",
      "mode": "dark"
    },
    "colors": {
      "background": "#0F181D",
      "primary": "#BAE6FD",
      "secondary": "#CBD5E1",
      "text": "#F1F6F9",
      "textSecondary": "#BEC9D0",
      "cardBackground": "#1E282F",
      "cardBorder": "#465259",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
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
  },
  {
    "layout": {
      "id": "tundra-light-light",
      "name": "Tundra Light Light",
      "author": "Kauan Vidigal",
      "file": "templates/tundra-light-light.json",
      "preview": "Low tundra light over a frozen grid (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "tundra-light",
      "mode": "light"
    },
    "colors": {
      "background": "#F5F9FB",
      "primary": "#25749D",
      "secondary": "#4E6888",
      "text": "#1A262E",
      "textSecondary": "#4A575E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D4E1E8",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 74% 10%, #FFFFFF 0%, #F5F9FB 82%)",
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
            "#25749D",
            "#4E6888"
          ],
          "opacity": 0.051,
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
            "#25749D",
            "#4E6888"
          ],
          "opacity": 0.122,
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
            "#25749D",
            "#4E6888"
          ],
          "opacity": 0.237,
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
  },
  {
    "layout": {
      "id": "ultraviolet-silk-dark",
      "name": "Ultraviolet Silk Dark",
      "author": "Kauan Vidigal",
      "file": "templates/ultraviolet-silk-dark.json",
      "preview": "Flowing violet folds with fine light trails (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "ultraviolet-silk",
      "mode": "dark"
    },
    "colors": {
      "background": "#160F25",
      "primary": "#C4B5FD",
      "secondary": "#F0ABFC",
      "text": "#F2F7FC",
      "textSecondary": "#C1CCD8",
      "cardBackground": "#292236",
      "cardBorder": "#4E4959",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 15%, #292236 0%, #160F25 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.62
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
        "scroll": 0.045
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
          "id": "ultraviolet-silk-waves-1",
          "kind": "waves",
          "count": 6,
          "colors": [
            "#C4B5FD",
            "#F0ABFC"
          ],
          "opacity": 0.21,
          "size": {
            "min": 300,
            "max": 674
          },
          "duration": {
            "min": 43,
            "max": 80
          },
          "travel": {
            "x": 31,
            "y": 12
          },
          "position": {
            "x": -2,
            "y": 13
          },
          "blur": 0,
          "glow": 2,
          "rotation": -13,
          "depth": 0.55,
          "seed": 10313
        },
        {
          "id": "ultraviolet-silk-streaks-2",
          "kind": "streaks",
          "count": 15,
          "colors": [
            "#C4B5FD",
            "#F0ABFC"
          ],
          "opacity": 0.4,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 37,
            "max": 68
          },
          "travel": {
            "x": 16,
            "y": -75
          },
          "position": {
            "x": 21,
            "y": 26
          },
          "blur": 0,
          "glow": 5,
          "rotation": -2,
          "depth": 0.97,
          "seed": 10332,
          "length": 51
        },
        {
          "id": "ultraviolet-silk-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#C4B5FD",
            "#F0ABFC"
          ],
          "opacity": 0.093,
          "size": {
            "min": 180,
            "max": 424
          },
          "duration": {
            "min": 41,
            "max": 74
          },
          "travel": {
            "x": 21,
            "y": 12
          },
          "position": {
            "x": 44,
            "y": 4
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10351
        }
      ]
    }
  },
  {
    "layout": {
      "id": "ultraviolet-silk-light",
      "name": "Ultraviolet Silk Light",
      "author": "Kauan Vidigal",
      "file": "templates/ultraviolet-silk-light.json",
      "preview": "Flowing violet folds with fine light trails (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "ultraviolet-silk",
      "mode": "light"
    },
    "colors": {
      "background": "#F9F5FC",
      "primary": "#7045A6",
      "secondary": "#A43B93",
      "text": "#172436",
      "textSecondary": "#46566A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D8CDE7",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 40% 15%, #FFFFFF 0%, #F9F5FC 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.62
      },
      "parallax": {
        "enabled": true,
        "pointer": 17,
        "scroll": 0.045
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
          "id": "ultraviolet-silk-waves-1",
          "kind": "waves",
          "count": 6,
          "colors": [
            "#7045A6",
            "#A43B93"
          ],
          "opacity": 0.143,
          "size": {
            "min": 300,
            "max": 674
          },
          "duration": {
            "min": 43,
            "max": 80
          },
          "travel": {
            "x": 31,
            "y": 12
          },
          "position": {
            "x": -2,
            "y": 13
          },
          "blur": 0,
          "glow": 2,
          "rotation": -13,
          "depth": 0.55,
          "seed": 10313
        },
        {
          "id": "ultraviolet-silk-streaks-2",
          "kind": "streaks",
          "count": 15,
          "colors": [
            "#7045A6",
            "#A43B93"
          ],
          "opacity": 0.272,
          "size": {
            "min": 2,
            "max": 4
          },
          "duration": {
            "min": 37,
            "max": 68
          },
          "travel": {
            "x": 16,
            "y": -75
          },
          "position": {
            "x": 21,
            "y": 26
          },
          "blur": 0,
          "glow": 5,
          "rotation": -2,
          "depth": 0.97,
          "seed": 10332,
          "length": 51
        },
        {
          "id": "ultraviolet-silk-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#7045A6",
            "#A43B93"
          ],
          "opacity": 0.063,
          "size": {
            "min": 180,
            "max": 424
          },
          "duration": {
            "min": 41,
            "max": 74
          },
          "travel": {
            "x": 21,
            "y": 12
          },
          "position": {
            "x": 44,
            "y": 4
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 10351
        }
      ]
    }
  },
  {
    "layout": {
      "id": "velour-night-dark",
      "name": "Velour Night Dark",
      "author": "Kauan Vidigal",
      "file": "templates/velour-night-dark.json",
      "preview": "Velour purple night with rose glow (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "velour-night",
      "mode": "dark"
    },
    "colors": {
      "background": "#180F1D",
      "primary": "#D8B4FE",
      "secondary": "#FDA4AF",
      "text": "#F6F1F9",
      "textSecondary": "#C9BED0",
      "cardBackground": "#281E2F",
      "cardBorder": "#524659",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 18%, #281E2F 0%, #180F1D 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.63
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.051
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
          "id": "velour-night-orbs-1",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#D8B4FE",
            "#FDA4AF"
          ],
          "opacity": 0.19,
          "size": {
            "min": 221,
            "max": 465
          },
          "duration": {
            "min": 49,
            "max": 76
          },
          "travel": {
            "x": 12,
            "y": 2
          },
          "position": {
            "x": -12,
            "y": -1
          },
          "blur": 54,
          "glow": 0,
          "rotation": 0,
          "depth": 0.74,
          "seed": 206000
        },
        {
          "id": "velour-night-waves-2",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#D8B4FE",
            "#FDA4AF"
          ],
          "opacity": 0.19,
          "size": {
            "min": 367,
            "max": 617
          },
          "duration": {
            "min": 48,
            "max": 80
          },
          "travel": {
            "x": 12,
            "y": 11
          },
          "position": {
            "x": 7,
            "y": 21
          },
          "blur": 0,
          "glow": 0,
          "rotation": -2,
          "depth": 1.04,
          "seed": 206019
        },
        {
          "id": "velour-night-stars-3",
          "kind": "stars",
          "count": 28,
          "colors": [
            "#D8B4FE",
            "#FDA4AF"
          ],
          "opacity": 0.4,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 64,
            "max": 85
          },
          "travel": {
            "x": 27,
            "y": -8
          },
          "position": {
            "x": -10,
            "y": 18
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.69,
          "seed": 206038
        }
      ]
    }
  },
  {
    "layout": {
      "id": "velour-night-light",
      "name": "Velour Night Light",
      "author": "Kauan Vidigal",
      "file": "templates/velour-night-light.json",
      "preview": "Velour purple night with rose glow (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "velour-night",
      "mode": "light"
    },
    "colors": {
      "background": "#F9F5FB",
      "primary": "#6929AE",
      "secondary": "#AE2939",
      "text": "#261A2E",
      "textSecondary": "#574A5E",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E1D4E8",
      "error": "#B91C1C",
      "success": "#147C3B"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 68% 18%, #FFFFFF 0%, #F9F5FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.63
      },
      "parallax": {
        "enabled": true,
        "pointer": 20,
        "scroll": 0.051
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
          "id": "velour-night-orbs-1",
          "kind": "orbs",
          "count": 3,
          "colors": [
            "#6929AE",
            "#AE2939"
          ],
          "opacity": 0.122,
          "size": {
            "min": 221,
            "max": 465
          },
          "duration": {
            "min": 49,
            "max": 76
          },
          "travel": {
            "x": 12,
            "y": 2
          },
          "position": {
            "x": -12,
            "y": -1
          },
          "blur": 54,
          "glow": 0,
          "rotation": 0,
          "depth": 0.74,
          "seed": 206000
        },
        {
          "id": "velour-night-waves-2",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#6929AE",
            "#AE2939"
          ],
          "opacity": 0.122,
          "size": {
            "min": 367,
            "max": 617
          },
          "duration": {
            "min": 48,
            "max": 80
          },
          "travel": {
            "x": 12,
            "y": 11
          },
          "position": {
            "x": 7,
            "y": 21
          },
          "blur": 0,
          "glow": 0,
          "rotation": -2,
          "depth": 1.04,
          "seed": 206019
        },
        {
          "id": "velour-night-stars-3",
          "kind": "stars",
          "count": 28,
          "colors": [
            "#6929AE",
            "#AE2939"
          ],
          "opacity": 0.256,
          "size": {
            "min": 1,
            "max": 4
          },
          "duration": {
            "min": 64,
            "max": 85
          },
          "travel": {
            "x": 27,
            "y": -8
          },
          "position": {
            "x": -10,
            "y": 18
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.69,
          "seed": 206038
        }
      ]
    }
  },
  {
    "layout": {
      "id": "velvet-spectrum-dark",
      "name": "Velvet Spectrum Dark",
      "author": "Kauan Vidigal",
      "file": "templates/velvet-spectrum-dark.json",
      "preview": "Low-light color sweep with scattered glints (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "velvet-spectrum",
      "mode": "dark"
    },
    "colors": {
      "background": "#161322",
      "primary": "#C4B5FD",
      "secondary": "#F9A8D4",
      "text": "#F2F7FC",
      "textSecondary": "#C1CCD8",
      "cardBackground": "#292634",
      "cardBorder": "#4E4C57",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 25% 15%, #292634 0%, #161322 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.55
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
        "scroll": 0.035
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
          "id": "velvet-spectrum-waves-1",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#C4B5FD",
            "#F9A8D4"
          ],
          "opacity": 0.21,
          "size": {
            "min": 300,
            "max": 650
          },
          "duration": {
            "min": 44,
            "max": 77
          },
          "travel": {
            "x": 24,
            "y": 12
          },
          "position": {
            "x": -11,
            "y": 20
          },
          "blur": 0,
          "glow": 2,
          "rotation": 21,
          "depth": 0.55,
          "seed": 11424
        },
        {
          "id": "velvet-spectrum-stars-2",
          "kind": "stars",
          "count": 24,
          "colors": [
            "#C4B5FD",
            "#F9A8D4"
          ],
          "opacity": 0.48,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 46,
            "max": 81
          },
          "travel": {
            "x": 29,
            "y": -14
          },
          "position": {
            "x": 12,
            "y": -2
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.97,
          "seed": 11443
        },
        {
          "id": "velvet-spectrum-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#C4B5FD",
            "#F9A8D4"
          ],
          "opacity": 0.093,
          "size": {
            "min": 180,
            "max": 400
          },
          "duration": {
            "min": 42,
            "max": 71
          },
          "travel": {
            "x": 14,
            "y": 12
          },
          "position": {
            "x": 35,
            "y": 11
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 11462
        }
      ]
    }
  },
  {
    "layout": {
      "id": "velvet-spectrum-light",
      "name": "Velvet Spectrum Light",
      "author": "Kauan Vidigal",
      "file": "templates/velvet-spectrum-light.json",
      "preview": "Low-light color sweep with scattered glints (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "velvet-spectrum",
      "mode": "light"
    },
    "colors": {
      "background": "#FAF6FB",
      "primary": "#7055AD",
      "secondary": "#A54882",
      "text": "#172436",
      "textSecondary": "#46566A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#D8D1E9",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 25% 15%, #FFFFFF 0%, #FAF6FB 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.55
      },
      "parallax": {
        "enabled": true,
        "pointer": 14,
        "scroll": 0.035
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
          "id": "velvet-spectrum-waves-1",
          "kind": "waves",
          "count": 5,
          "colors": [
            "#7055AD",
            "#A54882"
          ],
          "opacity": 0.143,
          "size": {
            "min": 300,
            "max": 650
          },
          "duration": {
            "min": 44,
            "max": 77
          },
          "travel": {
            "x": 24,
            "y": 12
          },
          "position": {
            "x": -11,
            "y": 20
          },
          "blur": 0,
          "glow": 2,
          "rotation": 21,
          "depth": 0.55,
          "seed": 11424
        },
        {
          "id": "velvet-spectrum-stars-2",
          "kind": "stars",
          "count": 24,
          "colors": [
            "#7055AD",
            "#A54882"
          ],
          "opacity": 0.326,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 46,
            "max": 81
          },
          "travel": {
            "x": 29,
            "y": -14
          },
          "position": {
            "x": 12,
            "y": -2
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 0.97,
          "seed": 11443
        },
        {
          "id": "velvet-spectrum-orbs-3",
          "kind": "orbs",
          "count": 2,
          "colors": [
            "#7055AD",
            "#A54882"
          ],
          "opacity": 0.063,
          "size": {
            "min": 180,
            "max": 400
          },
          "duration": {
            "min": 42,
            "max": 71
          },
          "travel": {
            "x": 14,
            "y": 12
          },
          "position": {
            "x": 35,
            "y": 11
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 1.39,
          "seed": 11462
        }
      ]
    }
  },
  {
    "layout": {
      "id": "warm-clay-dark",
      "name": "Warm Clay Dark",
      "author": "Kauan Vidigal",
      "file": "templates/warm-clay-dark.json",
      "preview": "Tactile earth layers in gentle parallax (dark; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "warm-clay",
      "mode": "dark"
    },
    "colors": {
      "background": "#211B1B",
      "primary": "#FCA5A5",
      "secondary": "#FCD8A8",
      "text": "#FFF8F1",
      "textSecondary": "#DECEC6",
      "cardBackground": "#332D2D",
      "cardBorder": "#565252",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 70% 15%, #332D2D 0%, #211B1B 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.76
      },
      "parallax": {
        "enabled": true,
        "pointer": 23,
        "scroll": 0.065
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
          "id": "warm-clay-orbs-1",
          "kind": "orbs",
          "count": 6,
          "colors": [
            "#FCA5A5",
            "#FCD8A8"
          ],
          "opacity": 0.16,
          "size": {
            "min": 180,
            "max": 472
          },
          "duration": {
            "min": 41,
            "max": 70
          },
          "travel": {
            "x": 21,
            "y": 12
          },
          "position": {
            "x": 43,
            "y": 13
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 11323
        },
        {
          "id": "warm-clay-waves-2",
          "kind": "waves",
          "count": 7,
          "colors": [
            "#FCA5A5",
            "#FCD8A8"
          ],
          "opacity": 0.21,
          "size": {
            "min": 300,
            "max": 722
          },
          "duration": {
            "min": 43,
            "max": 76
          },
          "travel": {
            "x": 26,
            "y": 12
          },
          "position": {
            "x": 1,
            "y": 26
          },
          "blur": 0,
          "glow": 2,
          "rotation": -18,
          "depth": 0.97,
          "seed": 11342
        },
        {
          "id": "warm-clay-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#FCA5A5",
            "#FCD8A8"
          ],
          "opacity": 0.278,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 45,
            "max": 80
          },
          "travel": {
            "x": 31,
            "y": -14
          },
          "position": {
            "x": 24,
            "y": 4
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.39,
          "seed": 11361
        }
      ]
    }
  },
  {
    "layout": {
      "id": "warm-clay-light",
      "name": "Warm Clay Light",
      "author": "Kauan Vidigal",
      "file": "templates/warm-clay-light.json",
      "preview": "Tactile earth layers in gentle parallax (light; 2027-inspired)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "warm-clay",
      "mode": "light"
    },
    "colors": {
      "background": "#FCF8F2",
      "primary": "#A84C54",
      "secondary": "#986125",
      "text": "#30251F",
      "textSecondary": "#5B5049",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#E8CFD1",
      "error": "#B91C1C",
      "success": "#15803D"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 70% 15%, #FFFFFF 0%, #FCF8F2 82%)",
      "opacity": 1,
      "animation": {
        "enabled": true,
        "speed": 0.76
      },
      "parallax": {
        "enabled": true,
        "pointer": 23,
        "scroll": 0.065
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
          "id": "warm-clay-orbs-1",
          "kind": "orbs",
          "count": 6,
          "colors": [
            "#A84C54",
            "#986125"
          ],
          "opacity": 0.109,
          "size": {
            "min": 180,
            "max": 472
          },
          "duration": {
            "min": 41,
            "max": 70
          },
          "travel": {
            "x": 21,
            "y": 12
          },
          "position": {
            "x": 43,
            "y": 13
          },
          "blur": 42,
          "glow": 0,
          "rotation": 0,
          "depth": 0.55,
          "seed": 11323
        },
        {
          "id": "warm-clay-waves-2",
          "kind": "waves",
          "count": 7,
          "colors": [
            "#A84C54",
            "#986125"
          ],
          "opacity": 0.143,
          "size": {
            "min": 300,
            "max": 722
          },
          "duration": {
            "min": 43,
            "max": 76
          },
          "travel": {
            "x": 26,
            "y": 12
          },
          "position": {
            "x": 1,
            "y": 26
          },
          "blur": 0,
          "glow": 2,
          "rotation": -18,
          "depth": 0.97,
          "seed": 11342
        },
        {
          "id": "warm-clay-stars-3",
          "kind": "stars",
          "count": 13,
          "colors": [
            "#A84C54",
            "#986125"
          ],
          "opacity": 0.189,
          "size": {
            "min": 1,
            "max": 3
          },
          "duration": {
            "min": 45,
            "max": 80
          },
          "travel": {
            "x": 31,
            "y": -14
          },
          "position": {
            "x": 24,
            "y": 4
          },
          "blur": 0,
          "glow": 4,
          "rotation": 0,
          "depth": 1.39,
          "seed": 11361
        }
      ]
    }
  },
  {
    "layout": {
      "id": "willow-stream-dark",
      "name": "Willow Stream Dark",
      "author": "Kauan Vidigal",
      "file": "templates/willow-stream-dark.json",
      "preview": "Willow greens over a running stream (dark)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "willow-stream",
      "mode": "dark"
    },
    "colors": {
      "background": "#151D0F",
      "primary": "#BEF264",
      "secondary": "#5EEAD4",
      "text": "#F4F9F1",
      "textSecondary": "#C5D0BE",
      "cardBackground": "#252F1E",
      "cardBorder": "#4D5946",
      "error": "#FDA4AF",
      "success": "#86EFAC"
    },
    "backgroundEffects": {
      "enabled": true,
      "surface": "radial-gradient(ellipse at 22% 14%, #252F1E 0%, #151D0F 82%)",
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
            "#BEF264",
            "#5EEAD4"
          ],
          "opacity": 0.17,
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
            "#BEF264",
            "#5EEAD4"
          ],
          "opacity": 0.26,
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
            "#BEF264",
            "#5EEAD4"
          ],
          "opacity": 0.14,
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
  },
  {
    "layout": {
      "id": "willow-stream-light",
      "name": "Willow Stream Light",
      "author": "Kauan Vidigal",
      "file": "templates/willow-stream-light.json",
      "preview": "Willow greens over a running stream (light)",
      "supportsLightAndDarkModes": true,
      "supportsLightAndDarkModesReference": "willow-stream",
      "mode": "light"
    },
    "colors": {
      "background": "#F7FBF5",
      "primary": "#56781C",
      "secondary": "#1D7C6D",
      "text": "#222E1A",
      "textSecondary": "#525E4A",
      "cardBackground": "#FFFFFF",
      "cardBorder": "#DCE8D4",
      "error": "#B91C1C",
      "success": "#157E3C"
    },
    "backgroundEffects": {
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
  }
];

export const ANIMATED_LAYOUTS = themes.map(({ layout }) => layout);
export const ANIMATED_THEME_COLORS = Object.fromEntries(themes.map(({ layout, colors }) => [layout.id, colors]));
export const ANIMATED_BACKGROUNDS = Object.fromEntries(themes.map(({ layout, backgroundEffects }) => [layout.id, backgroundEffects]));
