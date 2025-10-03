import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./pages/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          pink: "#ff2ebd",
          pinkLight: "#ff7ad6",
        },
      },
      borderWidth: {
        3: "3px",
      },
    },
  },
  plugins: [],
};
export default config;

