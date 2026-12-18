import globals from "globals";
import tseslint from "typescript-eslint";


export default [
  {languageOptions: { globals: globals.browser }},
  ...tseslint.configs.recommended,
  { ignores: [".angular/*", "node_modules/", ".idea/", ".vscode/", "dist/", "coverage/"]}
];
