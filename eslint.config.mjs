import js from "@eslint/js"
import prettier from "eslint-config-prettier"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import { defineConfig, globalIgnores } from "eslint/config"
import globals from "globals"
import tseslint from "typescript-eslint"

export default defineConfig([
    globalIgnores([".vite", "out", "scratch"]),
    {
        files: ["**/*.{ts,tsx,mts}"],
        extends: [js.configs.recommended, tseslint.configs.recommended, prettier],
        languageOptions: {
            ecmaVersion: 2023,
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
        rules: {
            "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
            "@typescript-eslint/no-floating-promises": "error",
        },
    },
    {
        files: ["src/main.ts", "src/main/**/*.ts", "src/preload.ts", "*.mts"],
        languageOptions: { globals: globals.node },
    },
    {
        files: ["src/renderer.tsx", "src/renderer/**/*.{ts,tsx}"],
        extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
        languageOptions: { globals: globals.browser },
        rules: {
            // Class names are put together with cx (lib/cx.ts), never by building a string.
            "no-restricted-syntax": [
                "error",
                {
                    selector: "JSXAttribute[name.name=/[cC]lassName$/] TemplateLiteral",
                    message: "Build class names with cx() from lib/cx.ts, not a template string.",
                },
                {
                    selector: "JSXAttribute[name.name=/[cC]lassName$/] BinaryExpression[operator='+']",
                    message: "Build class names with cx() from lib/cx.ts, not by adding strings.",
                },
            ],
        },
    },
])
