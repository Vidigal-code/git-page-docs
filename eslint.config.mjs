import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
    baseDirectory: __dirname,
});

const config = [
    {
        // Never lint build output / generated artifacts (post src→frontend move,
        // the Next build dir is frontend/.next).
        ignores: [
            "**/node_modules/**",
            "**/.next/**",
            "**/.next-guide/**",
            "**/.next-validation-*/**",
            ".scannerwork/**",
            "**/out/**",
            "coverage/**",
            "**/*.tsbuildinfo",
        ],
    },
    {
        settings: {
            next: {
                rootDir: "frontend/",
            },
        },
    },
    ...compat.extends("next/core-web-vitals"),
    {
        files: ["frontend/src/**/*.{js,jsx,ts,tsx}"],
        rules: {
            "@next/next/no-html-link-for-pages": "off",
            "no-console": "warn",
        },
    },
    {
        files: ["frontend/src/app/**/*.{js,jsx,ts,tsx}"],
        rules: {
            "no-restricted-imports": [
                "warn",
                {
                    patterns: [
                        {
                            // A page built ahead of time reads the files of the workspace through the server entry of its slice.
                            group: ["@/widgets/*/*", "@/features/*/*", "@/entities/*/*", "@/processes/*/*", "@/page-slices/*/*", "!@/page-slices/*/server"],
                            message: "Use each slice public API (`@/<layer>/<slice>`) instead of deep imports.",
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["frontend/src/page-slices/**/*.{js,jsx,ts,tsx}"],
        rules: {
            "no-restricted-imports": [
                "warn",
                {
                    patterns: [
                        {
                            // The Markdown renderer has an entry of its own, so only what renders in the browser carries it.
                            group: ["@/app/**", "@/widgets/*/*", "@/features/*/*", "@/entities/*/*", "!@/entities/*/markdown", "@/processes/*/*", "@/page-slices/*/*"],
                            message: "Pages must not depend on app internals and should consume public APIs only.",
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["frontend/src/processes/**/*.{js,jsx,ts,tsx}"],
        rules: {
            "no-restricted-imports": [
                "warn",
                {
                    patterns: [
                        {
                            group: [
                                "@/app/**",
                                "@/page-slices/**",
                                "@/widgets/*/*",
                                "@/features/*/*",
                                "@/entities/*/*",
                                "!@/entities/*/server",
                                "@/processes/*/*",
                            ],
                            message: "Processes must not depend on app/page-slices internals and should consume public APIs only.",
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["frontend/src/widgets/**/*.{js,jsx,ts,tsx}"],
        rules: {
            "no-restricted-imports": [
                "warn",
                {
                    patterns: [
                        {
                            // The Markdown renderer has an entry of its own, so only what renders in the browser carries it.
                            group: ["@/app/**", "@/page-slices/**", "@/processes/**", "@/entities/*/*", "!@/entities/*/markdown", "@/features/*/*"],
                            message: "Widgets can depend on features/entities via public API only.",
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["frontend/src/features/**/*.{js,jsx,ts,tsx}"],
        rules: {
            "no-restricted-imports": [
                "warn",
                {
                    patterns: [
                        {
                            group: ["@/app/**", "@/page-slices/**", "@/processes/**", "@/widgets/**", "@/entities/*/*"],
                            message: "Features can depend only on entities/shared public APIs.",
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["frontend/src/entities/**/*.{js,jsx,ts,tsx}"],
        rules: {
            "no-restricted-imports": [
                "warn",
                {
                    patterns: [
                        {
                            group: ["@/app/**", "@/page-slices/**", "@/processes/**", "@/widgets/**", "@/features/**"],
                            message: "Entities must not depend on upper layers.",
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["frontend/src/shared/**/*.{js,jsx,ts,tsx}"],
        rules: {
            "no-restricted-imports": [
                "warn",
                {
                    patterns: [
                        {
                            group: ["@/app/**", "@/page-slices/**", "@/processes/**", "@/widgets/**", "@/features/**", "@/entities/**"],
                            message: "Shared must remain independent from upper layers.",
                        },
                    ],
                },
            ],
        },
    },
    {
        // What a command needs (the configuration, the site, the publication, the models) knows nothing of the commands.
        files: ["cli/src/{ai,config,info,logging,publish,site,ui,update}/**/*.ts"],
        rules: {
            "no-restricted-imports": [
                "warn",
                {
                    patterns: [
                        {
                            group: ["**/commands/**", "**/flows/**", "**/program", "**/run", "**/main"],
                            message: "The modules the commands are built from must not depend on the commands or on the steps they share.",
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["cli/src/flows/**/*.ts"],
        rules: {
            "no-restricted-imports": [
                "warn",
                {
                    patterns: [
                        {
                            group: ["**/commands/**", "**/program", "**/run", "**/main"],
                            message: "A step shared by commands must not depend on a command.",
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["tools/smoke/**/*.{js,mjs,ts,tsx}"],
        rules: {
            "no-restricted-imports": [
                "warn",
                {
                    patterns: [
                        {
                            group: [
                                "../../cli/data/**",
                                "../../cli/builders/**",
                                "../../cli/runtime/**",
                                "../../cli/src/**",
                            ],
                            message: "Smoke tools should depend on stable contracts from cli/contracts.",
                        },
                    ],
                },
            ],
        },
    },
];

export default config;
