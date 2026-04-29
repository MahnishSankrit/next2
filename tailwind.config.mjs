/** @type {import('tailwindcss').Config} */
import daisyui from "daisyui";
// import themes from "daisyui/theme/object";

const config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [daisyui],
  daisyui: {
    themes : ["dark"]
  }
};

export default config;