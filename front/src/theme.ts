import { defineConfig, createSystem, defaultConfig } from "@chakra-ui/react";

const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        darkRed: { value: "#780000" },
        red: { value: "#C1121F" },
        cream: { value: "#FDF0D5" },
        offWhite: { value: "#FAFAFA" },
        darkBlue: { value: "#003049" },
        blue: { value: "#669BBC" },
        brand: {
          900: { value: "#780000" },
          800: { value: "#C1121F" },
          700: { value: "#003049" },
          600: { value: "#669BBC" },
          100: { value: "#FDF0D5" },
        },
      },
      fonts: {
        heading: { value: "'Red Hat Display', sans-serif" },
        body: { value: "'Red Hat Display', sans-serif" },
      },
    },
    breakpoints: {
      sm: "320px",
      md: "768px",
      lg: "960px",
      xl: "1200px",
    },
  },
  globalCss: {
    "html, body": {
      background: "#FDF0D5",
      color: "#003049",
      fontFamily: "'Red Hat Display', sans-serif",
      margin: "0",
      padding: "0",
      width: "100%",
      overflowX: "hidden",
    },
    "#root": {
      width: "100%",
      minHeight: "100vh",
    },
  },
  preflight: true,
});

const system = createSystem(defaultConfig, config);

export default system; 