const base = require("../../../eslint.config.js");

module.exports = [
  ...base,
  {
    files: ["**/*.ts"],
    languageOptions: { parserOptions: { project: ["tsconfig.json"] } },
    rules: {
      "prettier/prettier": ["error"],
      "@typescript-eslint/naming-convention": [
        "error",
        { selector: "default", format: ["camelCase"] },
        { selector: "import", format: null },
        {
          selector: [
            "classProperty",
            "parameterProperty",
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
          format: ["camelCase", "PascalCase", "UPPER_CASE"],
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
        {
          selector: ["objectLiteralProperty", "objectLiteralMethod"],
          format: ["PascalCase", "camelCase"],
        },
      ],
      "@typescript-eslint/explicit-module-boundary-types": "error",
      "@typescript-eslint/member-ordering": "error",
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
];
