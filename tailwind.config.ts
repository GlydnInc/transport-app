import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Semantic tokens used in dashboard/NavShell/layouts ──────────────
        background:      "var(--background)",
        foreground:      "var(--foreground)",
        border:          "var(--border)",
        primary: {
          DEFAULT:       "var(--primary)",
          foreground:    "var(--primary-foreground)",
        },
        muted: {
          DEFAULT:       "var(--muted)",
          foreground:    "var(--muted-foreground)",
        },
        accent: {
          DEFAULT:       "var(--accent)",
          foreground:    "var(--accent-foreground)",
        },

        // ── GLYDN obsidian palette ───────────────────────────────────────────
        "glydn-obsidian": {
          "50":  "#f0f2f8",
          "100": "#d9dff0",
          "200": "#b3bfe1",
          "300": "#8c9fd2",
          "400": "#667fc3",
          "500": "#4060b4",
          "600": "#334d90",
          "700": "#263a6c",
          "800": "#192648",
          "900": "#0f172a",
          "950": "#090d16",
        },

        // ── GLYDN amber brand ────────────────────────────────────────────────
        "glydn-amber": {
          "400": "#fbbf24",
          "500": "#f59e0b",
        },
      },

      fontFamily: {
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui"],
      },

      backdropBlur: {
        obsidian: "12px",
      },

      zIndex: {
        header: "99999",
      },
    },
  },
  plugins: [],
};

export default config;