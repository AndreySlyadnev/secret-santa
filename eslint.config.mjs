import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "node_modules/**",
    ".pnpm-store/**",
    ".pnpm-cache/**",
    "scripts/**",
  ]),
  {
    rules: {
      // react-hooks v7 флагает идиоматичный fetch-on-mount в useEffect
      // (загрузка данных по клиентскому токену из URL). Паттерн корректен.
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);

export default eslintConfig;
