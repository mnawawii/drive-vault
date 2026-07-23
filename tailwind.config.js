/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        vault: {
          bg: "#111116",
          panel: "#1A1A21",
          panel2: "#212129",
          border: "#2C2C36",
          text: "#EDEAE2",
          muted: "#8C8C97",
          brass: "#C9A227",
          brassDim: "#8F7419",
          good: "#5FAE7D",
          bad: "#C25B4A"
        }
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"]
      }
    }
  },
  plugins: []
};
