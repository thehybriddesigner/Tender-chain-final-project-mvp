/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#6D3EF5",
          foreground: "hsl(var(--primary-foreground))",
          50: "#F3EEFE",
          100: "#E6DCFD",
          500: "#7C4FF6",
          600: "#6D3EF5",
          700: "#5A2CE0",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        success: {
          DEFAULT: "#12D98A",
          foreground: "hsl(var(--success-foreground))",
          50: "#E8FCF3",
          700: "#0B8F5C",
        },
        info: {
          DEFAULT: "#48BDF2",
          foreground: "hsl(var(--info-foreground))",
          50: "#EAF7FE",
          700: "#1D80B4",
        },
        warning: {
          DEFAULT: "#F5C542",
          foreground: "hsl(var(--warning-foreground))",
          50: "#FEF8E7",
          700: "#8A6410",
        },
        ink: {
          900: "#0F172A",
          600: "#475569",
          400: "#64748B",
        },
        line: "#E7EAF0",
        surface: "#FAFAFC",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Space Grotesk", "system-ui", "-apple-system", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15,23,42,0.04), 0 8px 24px -12px rgba(15,23,42,0.18)",
        softer: "0 1px 2px rgba(15,23,42,0.04)",
      },
    },
  },
  plugins: [],
}
