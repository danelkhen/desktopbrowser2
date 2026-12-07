import { MakerDeb } from "@electron-forge/maker-deb"
import { MakerRpm } from "@electron-forge/maker-rpm"
import { MakerSquirrel } from "@electron-forge/maker-squirrel"
import { MakerZIP } from "@electron-forge/maker-zip"
import { FusesPlugin } from "@electron-forge/plugin-fuses"
import { VitePlugin } from "@electron-forge/plugin-vite"
import { PublisherGitHub } from "@electron-forge/publisher-github"
import type { ForgeConfig } from "@electron-forge/shared-types"
import { FuseV1Options, FuseVersion } from "@electron/fuses"
import fs from "node:fs/promises"
import path from "node:path"

/**
 * Packages the main process loads from node_modules instead of the Vite bundle, because they are native. The Vite
 * plugin packages only `.vite`, so `copyExternals` copies these, with their dependencies, into the package.
 * `level` reads the LevelDB folder of versions before 1.1, once (`importLevelDb`).
 */
const externals = ["level"]

const config: ForgeConfig = {
    packagerConfig: {
        asar: { unpack: "**/*.node" },
        icon: "build/icon",
        executableName: "desktopbrowser2",
        appBundleId: "danelkhen.desktopbrowser2",
        extraResource: ["resources"],
        extendInfo: {
            NSDocumentsFolderUsageDescription: "Browse the media files in your Documents folder.",
            NSDownloadsFolderUsageDescription: "Browse the media files in your Downloads folder.",
        },
    },
    // Native modules ship N-API prebuilds that Electron loads as they are, so nothing is rebuilt.
    rebuildConfig: { onlyModules: [] },
    makers: [
        new MakerSquirrel({ setupIcon: "build/icon.ico" }),
        new MakerZIP({}, ["darwin"]),
        new MakerRpm({}),
        new MakerDeb({}),
    ],
    publishers: [
        new PublisherGitHub({
            repository: { owner: "danelkhen", name: "desktopbrowser2" },
            draft: false,
        }),
    ],
    hooks: {
        packageAfterCopy: async (_config, buildPath) => copyExternals(buildPath),
    },
    plugins: [
        new VitePlugin({
            build: [
                { entry: "src/main/main.ts", config: "vite.main.config.mts", target: "main" },
                { entry: "src/preload/preload.ts", config: "vite.preload.config.mts", target: "preload" },
            ],
            renderer: [{ name: "main_window", config: "vite.renderer.config.mts" }],
        }),
        // Turn off Electron features the app doesn't use, before signing.
        new FusesPlugin({
            version: FuseVersion.V1,
            [FuseV1Options.RunAsNode]: false,
            [FuseV1Options.EnableCookieEncryption]: true,
            [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
            [FuseV1Options.EnableNodeCliInspectArguments]: false,
            [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
            [FuseV1Options.OnlyLoadAppFromAsar]: true,
        }),
    ],
}

export default config

/** Copies `externals` and everything they depend on from node_modules into the package at `buildPath`. */
async function copyExternals(buildPath: string) {
    const names = new Set<string>()
    async function add(name: string) {
        if (names.has(name)) return
        names.add(name)
        const json = await fs.readFile(path.join("node_modules", name, "package.json"), "utf8")
        const pkg = JSON.parse(json) as { dependencies?: Record<string, string> }
        for (const dep of Object.keys(pkg.dependencies ?? {})) {
            await add(dep)
        }
    }
    for (const name of externals) {
        await add(name)
    }
    for (const name of names) {
        await fs.cp(path.join("node_modules", name), path.join(buildPath, "node_modules", name), {
            recursive: true,
        })
    }
}
