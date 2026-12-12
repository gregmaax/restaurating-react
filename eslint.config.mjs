import next from "eslint-config-next/core-web-vitals";
import ts from "typescript-eslint";
import drizzle from "eslint-plugin-drizzle";

const config = [
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      ".pnpm-store/**",
      ".vercel/**",
    ],
  },
  ...next,
  ...[
    ...ts.configs.recommendedTypeChecked,
    ...ts.configs.stylisticTypeChecked,
  ].map((config) => ({
    ...config,
    files: ["**/*.{ts,tsx,js,cjs}"],
  })),
  {
    files: ["**/*.{ts,tsx,js,cjs}"],
    languageOptions: { parserOptions: { project: true } },
    plugins: { drizzle },
    rules: {
      "@typescript-eslint/no-empty-object-type": "off",
      "@typescript-eslint/prefer-nullish-coalescing": "warn",
      "@typescript-eslint/no-non-null-asserted-optional-chain": "off",
      "@typescript-eslint/prefer-optional-chain": "off",
      "@typescript-eslint/no-floating-promises": "off",
      "no-empty-function": "off",
      "@typescript-eslint/no-empty-function": "error",
      "@typescript-eslint/array-type": "off",
      "@typescript-eslint/consistent-type-definitions": "off",
      "@typescript-eslint/consistent-type-imports": [
        "warn",
        {
          prefer: "type-imports",
          fixStyle: "inline-type-imports",
        },
      ],
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/require-await": "off",
      "@typescript-eslint/no-misused-promises": [
        "error",
        {
          checksVoidReturn: {
            attributes: false,
          },
        },
      ],
      "drizzle/enforce-delete-with-where": [
        "error",
        {
          drizzleObjectName: ["db", "ctx.db"],
        },
      ],
      "drizzle/enforce-update-with-where": [
        "error",
        {
          drizzleObjectName: ["db", "ctx.db"],
        },
      ],
    },
  },
];
export default config;
