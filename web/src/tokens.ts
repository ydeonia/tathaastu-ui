// Made from tokens/tokens.json by scripts/build-tokens.mjs. Do not edit.
export const tokens = {
  "color": {
    "light": {
      "primary": "#f97316",
      "onPrimary": "#2a1100",
      "tonal": "#ffedd5",
      "onTonal": "#7c2d12",
      "link": "#c2410c",
      "danger": "#b91c1c",
      "onDanger": "#ffffff",
      "text": "#1f2937",
      "muted": "#4b5563",
      "line": "#e5e7eb",
      "offTrack": "#e5e7eb",
      "offEdge": "#8b93a1",
      "disabledBg": "#eef0f3",
      "disabledText": "#8a919e",
      "surface": "#ffffff",
      "page": "#fbfafa"
    },
    "dark": {
      "primary": "#fb923c",
      "onPrimary": "#2a1100",
      "tonal": "#4a2411",
      "onTonal": "#fed7aa",
      "link": "#fdba74",
      "danger": "#f87171",
      "onDanger": "#2a0a0a",
      "text": "#f3f4f6",
      "muted": "#b6bdc9",
      "line": "#374151",
      "offTrack": "#2b3340",
      "offEdge": "#98a2b3",
      "disabledBg": "#2a3240",
      "disabledText": "#7b8596",
      "surface": "#1f2937",
      "page": "#121521"
    }
  },
  "glass": {
    "light": {
      "card": [
        "#ffffff",
        0.68
      ],
      "edge": [
        "#ffffff",
        0.95
      ],
      "hair": [
        "#0f172a",
        0.1
      ],
      "cell": [
        "#ffffff",
        0.55
      ],
      "glowA": 0.22,
      "glowB": 0.15
    },
    "dark": {
      "card": [
        "#2c3148",
        0.62
      ],
      "edge": [
        "#ffffff",
        0.12
      ],
      "hair": [
        "#ffffff",
        0.1
      ],
      "cell": [
        "#ffffff",
        0.05
      ],
      "glowA": 0.24,
      "glowB": 0.15
    }
  },
  "radius": {
    "button": 14,
    "buttonSmall": 12,
    "tile": 13,
    "cell": 14,
    "card": 20,
    "page": 24
  },
  "motion": {
    "press": 100,
    "fast": 150,
    "base": 250,
    "spring": 300,
    "pop": 450,
    "burst": 650,
    "pressScale": 0.95,
    "popScale": 1.06
  },
  "button": {
    "web": {
      "s": 36,
      "m": 44,
      "l": 52
    },
    "phone": {
      "s": 44,
      "m": 48,
      "l": 52
    },
    "font": {
      "s": 13.5,
      "m": 15,
      "l": 16
    },
    "maxInRow": 220
  },
  "accents": {
    "saffron": "#f97316",
    "blue": "#3b82f6",
    "green": "#22c55e",
    "purple": "#8b5cf6"
  }
} as const;
