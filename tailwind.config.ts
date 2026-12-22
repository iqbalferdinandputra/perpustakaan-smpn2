import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/lib/**/*.{ts,tsx}",
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#173B78",
          "blue-dark": "#102B59",
          "blue-light": "#224F9E",
          "blue-soft": "#E8EDF5",
          "blue-tint": "#F4F7FC",
          green: "#25834C",
          "green-soft": "#E9F5EE",
          red: "#C9363E",
          "red-soft": "#FBEBEC",
          yellow: "#E6B83F",
          "yellow-soft": "#FDF6E2",
        },
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(23, 59, 120, 0.06), 0 6px 18px rgba(23, 59, 120, 0.05)",
        floating: "0 14px 36px rgba(23, 59, 120, 0.10), 0 4px 12px rgba(23, 59, 120, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
