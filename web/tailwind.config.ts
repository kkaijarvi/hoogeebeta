import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        hoogeeBlue: "#1f365a",
        hoogeeLightBlue: "#7c93c4",
        hoogeeBg: "#e9edf4",
      },
      fontFamily: {
        sans: [
          "SF Compact Text",
          "SF Compact Display",
          "-apple-system",
          "system-ui",
          "SF Pro Text",
          "ui-sans-serif",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 14px 28px rgba(0,0,0,0.06)",
      },
      borderRadius: {
        card: "9px",
      },
    },
  },
  plugins: [],
};

export default config;
