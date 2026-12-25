import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier";
import { flatConfigs as importConfigs } from "eslint-plugin-import-x";
import { configs as jsdocConfigs } from "eslint-plugin-jsdoc";
import unicorn from "eslint-plugin-unicorn";
import { configs as webComponentsConfigs } from "eslint-plugin-wc";
import globals from "globals";

export default defineConfig([
  importConfigs.recommended,
  js.configs.recommended,
  jsdocConfigs["flat/recommended-typescript-flavor"],
  unicorn.configs["recommended"],
  webComponentsConfigs["flat/recommended"],
  globalIgnores(["**/.cache/", "_site", "packages/frontend/dist/"]),
  {
    languageOptions: { globals: { ...globals.node } },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: {
      "import-x/extensions": ["error", "ignorePackages"],
      "import-x/order": [
        "error",
        {
          alphabetize: { order: "asc" },
          "newlines-between": "always",
        },
      ],
      "jsdoc/require-hyphen-before-param-description": "error",
      "jsdoc/ts-ban-ts-comment": [
        "error",
        { "ts-expect-error": { descriptionFormat: "^: .+$" } },
      ],
      "unicorn/name-replacements": [
        "error",
        {
          replacements: { application: false, repo: false, utils: false },
        },
      ],
      "unicorn/no-asterisk-prefix-in-documentation-comments": "off",
    },
  },
  {
    files: ["docs/**/*.js"],
    rules: { "import-x/no-unresolved": "off" },
  },
  {
    files: ["**/frontend/**/*.js"],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    files: ["**/frontend/lib/serviceworker.js"],
    languageOptions: { globals: { ...globals.serviceworker } },
  },
  {
    files: ["**/test/**/*.js"],
    rules: { "unicorn/no-process-exit": "off" },
  },
  {
    files: ["**/{packages,helpers}/**/*.js"],
    ignores: ["helpers/undici/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: ["undici", "undici-v7", "undici-v8"].map((name) => ({
            name,
            message:
              "Import from @indiekit-test/undici so dispatchers match the Undici bundled with Node.js.",
          })),
        },
      ],
    },
  },
  prettier,
]);
