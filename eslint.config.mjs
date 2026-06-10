import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  {
    ignores: [
      "**/.next/**",
      "**/node_modules/**",
      "Ask-AI-09-end/**",
      "dist/**",
      ".eslintrc.cjs",
      "server.js",
      "vite.config.js",
      "tailwind.config.js",
      "postcss.config.js",
      "src/**/*.vue",
      "src/**/*.js",
    ],
  },
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
];

export default eslintConfig;
