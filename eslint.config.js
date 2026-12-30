const js = require("@eslint/js");
const tsPlugin = require("@typescript-eslint/eslint-plugin");
const tsParser = require("@typescript-eslint/parser");
const importPlugin = require("eslint-plugin-import");
const prettierPlugin = require("eslint-plugin-prettier");
const prettierConfig = require("eslint-config-prettier");
const jsonPlugin = require("eslint-plugin-json");

const tsBase = {
  ...js.configs.recommended.rules,
  ...tsPlugin.configs["eslint-recommended"].overrides[0].rules,
  ...Object.assign(
    {},
    ...tsPlugin.configs["flat/recommended"].map((c) => c.rules)
  ),
  ...prettierConfig.rules,
  // added to "recommended" since typescript-eslint 4; off to keep the old rule set
  "@typescript-eslint/no-unused-expressions": "off",
  "@typescript-eslint/no-duplicate-enum-values": "off",
  "@typescript-eslint/no-unsafe-function-type": "off",
  "@typescript-eslint/no-wrapper-object-types": "off",
  "@typescript-eslint/no-empty-object-type": "off",
};

module.exports = [
  { linterOptions: { reportUnusedDisableDirectives: "off" } },
  {
    ignores: [
      "**/src/__tests__/cases/**",
      "**/wrap/**/*.*",
      "**/infra-modules/**/*.*",
      "**/build/**/*.*",
      "**/__tests__/**/*.*",
      "**/node_modules/**/*.*",
      "**/coverage/**/*.*",
      "**/wrap.ts",
    ],
  },
  {
    files: ["**/*.ts"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: ["tsconfig.json", "./packages/**/tsconfig.json"],
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
      import: importPlugin,
      prettier: prettierPlugin,
    },
    rules: {
      ...tsBase,
      ...{
        "prettier/prettier": ["error"],
        "spaced-comment": ["error", "always", { markers: ["/"] }],
        "@typescript-eslint/naming-convention": [
          "error",
          { selector: "default", format: ["camelCase"] },
          { selector: "import", format: null },
          {
            selector: [
              "classProperty",
              "parameterProperty",
              "objectLiteralProperty",
              "classMethod",
              "parameter",
            ],
            format: ["camelCase"],
            leadingUnderscore: "allow",
          },
          {
            selector: ["objectLiteralMethod", "typeMethod"],
            filter: { regex: "^_wrap_.*", match: true },
            format: null,
          },
          {
            selector: "variable",
            format: ["camelCase", "UPPER_CASE"],
            leadingUnderscore: "allow",
          },
          { selector: ["typeLike", "enum"], format: ["PascalCase"] },
          { selector: "enumMember", format: null },
          {
            selector: [
              "classProperty",
              "objectLiteralProperty",
              "typeProperty",
              "classMethod",
              "objectLiteralMethod",
              "typeMethod",
              "accessor",
              "enumMember",
            ],
            format: null,
            modifiers: ["requiresQuotes"],
          },
          { selector: "variable", modifiers: ["destructured"], format: null },
        ],
        "@typescript-eslint/explicit-module-boundary-types": "error",
        "@typescript-eslint/member-ordering": [
          "error",
          {
            classes: {
              order: "as-written",
              memberTypes: [
                "public-constructor",
                "protected-constructor",
                "private-constructor",
                "public-static-method",
                "public-abstract-method",
                "public-instance-method",
                "public-decorated-method",
                "protected-static-method",
                "protected-abstract-method",
                "protected-instance-method",
                "protected-decorated-method",
                "private-static-method",
                "private-instance-method",
                "private-decorated-method",
              ],
            },
          },
        ],
        "@typescript-eslint/no-explicit-any": "error",
        "@typescript-eslint/no-require-imports": "error",
        "@typescript-eslint/no-unused-vars": [
          "error",
          {
            varsIgnorePattern: "^_",
            argsIgnorePattern: "^_",
            caughtErrors: "none",
          },
        ],
        "@typescript-eslint/no-floating-promises": "error",
        "import/no-extraneous-dependencies": [
          "error",
          {
            devDependencies: false,
            optionalDependencies: true,
            peerDependencies: false,
          },
        ],
        "import/order": [
          "error",
          {
            groups: [
              ["index", "sibling", "parent", "internal"],
              ["external", "builtin"],
              "object",
            ],
            "newlines-between": "always",
          },
        ],
      },
    },
  },
  {
    files: ["**/__tests__/**/*.ts", "**/*.spec.ts"],
    rules: { "import/no-extraneous-dependencies": "off" },
  },
  {
    files: ["**/*.d.ts"],
    rules: { "@typescript-eslint/triple-slash-reference": "off" },
  },
  {
    files: ["**/*.json"],
    ...jsonPlugin.configs.recommended,
  },
];
