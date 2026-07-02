import type { Config } from "tailwindcss";

// slate / white / 主要アクセント色はCSS変数（globals.css）を参照する。
// .dark でスケールが反転するため、既存の bg-white / text-slate-900 などの
// クラスがそのままダークモード対応になる。
const shades = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"] as const;

function varScale(hue: string) {
  return Object.fromEntries(
    shades.map((shade) => [shade, `rgb(var(--cc-${hue}-${shade}) / <alpha-value>)`]),
  );
}

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        white: "rgb(var(--cc-white) / <alpha-value>)",
        slate: varScale("slate"),
        blue: varScale("blue"),
        emerald: varScale("emerald"),
        amber: varScale("amber"),
        red: varScale("red"),
        violet: varScale("violet"),
        rose: varScale("rose"),
        indigo: varScale("indigo"),
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        pop: "var(--shadow-pop)",
        canvas: "0 18px 45px rgba(15, 23, 42, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
