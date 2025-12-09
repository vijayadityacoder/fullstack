/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          purple: "#6B5BFF",
          indigo: "#574FEB",
          pink: "#F093FB",
          peach: "#FEC771",
        },
      },
      backgroundImage: {
        "brand-gradient":
          "linear-gradient(135deg, #f7f4ff 0%, #f2e8ff 50%, #fde7ef 100%)",
      },
    },
  },
  plugins: [],
};

