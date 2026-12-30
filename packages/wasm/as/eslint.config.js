const base = require("../../../eslint.config.js");

module.exports = [
  ...base,
  {
    files: ["**/*.ts"],
    languageOptions: {
      parserOptions: { project: ["tsconfig.json"], allowInvalidAST: true },
    },
    rules: {
      "import/no-extraneous-dependencies": "off",
      "@typescript-eslint/ban-ts-comment": "off",
      "@typescript-eslint/naming-convention": [
        "error",
        { selector: "default", format: ["camelCase"] },
        { selector: "import", format: null },
        {
          selector: [
            "classProperty",
            "objectLiteralProperty",
            "parameterProperty",
            "classMethod",
          ],
          format: ["camelCase"],
          leadingUnderscore: "allow",
        },
        {
          selector: "variable",
          format: ["camelCase", "UPPER_CASE"],
          leadingUnderscore: "allow",
        },
        { selector: ["typeLike", "enum"], format: ["PascalCase"] },
        {
          selector: ["parameter"],
          format: ["snake_case"],
          leadingUnderscore: "allow",
        },
        { selector: "enumMember", format: null },
        {
          selector: "function",
          format: null,
          leadingUnderscore: "allowSingleOrDouble",
        },
      ],
    },
  },
];
