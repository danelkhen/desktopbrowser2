# CLAUDE.md

DesktopBrowser2: an Electron tray app for media desktops (browsing TV and movie files). The Electron main process runs an Express + WebSocket server on `http://localhost:7779` that serves the API and the React UI; the UI is used in a browser window on a desktop/TV screen. Electron is essential to how the app works (tray, shell open/explore/trash, auto-update, auto-start): never replace it.

## Guidelines

- Do not add `Co-Authored-By: Claude` (or any Claude attribution) to commit messages or PR descriptions.
- Do not create git branches without explicit approval.
- Do not add npm packages (dependencies or devDependencies) without explicit approval. Propose the package and why first.
- Ad-hoc scripts (checks, experiments, one-off tasks) are written in TypeScript or JavaScript, not Python or long inline shell, and saved in `scratch/` (gitignored) for reference. Run them with `node scratch/<name>.ts`.
- Filenames must match their main export exactly, including case: `createDb.ts` exports `createDb`, `api.ts` exports `api`. Entry points (`src/main.ts`, `src/preload.ts`, `src/renderer.tsx`) and tool configs are exempt. Exception: small related exports can share a file named in lowercase after their area; a lowercase name marks such a file. Many small ones of a kind get a folder, a file each, instead (e.g. `src/renderer/icons/`).
- Constants are camelCase like every other name (`refreshMs`, `maxLevel`), never UPPER_CASE.
- Class names are put together with `cx` (`src/renderer/lib/cx.ts`), never by building a string: `className={cx("rounded-md p-1.5", selected && "bg-accent", className)}`, not a template string or `+`. A class list that would run a line past 120 columns is split into several strings, grouped by what they do (layout and box first, then text, then interaction and states such as `cursor-pointer hover:… disabled:…`).
- Per folder, constants go in `consts.ts` and types/interfaces in `types.ts`, separate from the implementation files. A constant used by only one file stays in that file as a private (non-exported) const instead. Exception: a type together with its own helpers (factory, type guard) lives in a file named after the type.
- Functional style: prefer factory functions with closures (`createDb()` returning an object of functions) over classes. Derive the type from the factory, e.g. `export type Db = ReturnType<typeof createDb>`.
- Returned objects: a function that returns an object literal gets a named type for it (in the folder's `types.ts`), and each return builds a typed const, e.g. `const x: ListFilesRes = { ... }` then `return x`; the function then needs no return type. No inline annotations, no `as const` in place of a type, and every path returns the same type. Factories are exempt: they return their object of functions directly, typed through `ReturnType`.
- Async over promise chains: write `await` with `try`/`catch`, not `.then(…)`/`.catch(…)` callbacks. Where the caller can't be async (a `useEffect`, an event handler), declare a named async function there and call it (`async function load() { … }` then `void load()`). Promise methods stay only where they are the point, e.g. an inline fallback inside an `await` (`await fs.stat(p).catch(() => null)`).
- Simple returns: `return` a name, a literal or one plain call, never a complex expression. Anything with `await`, a cast, nested calls, a property chain on a call or arithmetic goes in a const first. JSX returns are exempt.
- Falsy checks, not `null`/`undefined` comparisons (`if (!file)`, `files.filter(t => t.isFolder)`). Compare only when `0`, `""` or `false` is a real value of that variable; where that isn't obvious, say why in a comment.
- Dates and times are handled with date-fns, never `toLocaleString` / `toLocaleDateString` / `toLocaleTimeString` or `Intl.DateTimeFormat`.
- Natural names, no aliases: destructure under the property's own name, aliasing only when really needed. Name variables after the property they'll fill, so building an object uses shorthand.
- Arrow expression parameters are `t` by default (`files.filter(t => t.isFolder)`). Only an arrow expression (no `{ }` body) takes `t`; an arrow with a body names its parameter properly. An error parameter is `err`. Exceptions: in JSX, a `.map()` that renders each item names it after what it is (`files.map(file => <FileRow … />)`); two parameters, or an arrow inside another's `t`, need their own names (`(a, b) =>` for a comparator); a destructured parameter keeps its fields' names.
- Short names: a function's only const is `x` when it's a trivial value (the result it returns); otherwise prefer short names (`req` over `request`). A parameter is never named `params`, which suggests a `...rest` parameter: an API request parameter is `req`. A component held in a variable is named after what it is, capitalized (`const Icon = fileIcons[type]`). Module-level functions are descriptive; locals are short.
- Type parameters are `T` by default; several are each named after what they stand for, a single capital.
- Options: a function's settings go in one options object, never bare positional values, destructured in the signature (`{ vlc }: { vlc?: boolean } = {}`); named `opts` only when the function needs it whole. Boolean options are optional, false by default and never passed as `false`.
- Simple types over clever ones: prefer a plain cast to type machinery added only to make a type exact; say in a comment when the cast can be wrong.
- No header/banner comments at the top of files. Document with JSDoc on members. Inline comments are fine when they explain something non-obvious. No commented-out code.
- Do not create index files (`index.ts`, barrels, `index.css`, etc.). Import from the specific module instead. The only exception is the root `index.html`, which Vite requires.
- Logging: main-process code logs through `logger` (`src/main/lib/logger.ts`, a wrapper around electron-log), never `console`. The message reads well on its own, with its details in it.

## Structure

Built from Electron Forge's Vite template: `forge.config.mts` (packaging, makers, publishing, fuses), `vite.main.config.mts`, `vite.preload.config.mts`, `vite.renderer.config.mts`, the renderer's `index.html` at the root. As in the template, the entry files sit directly in `src/` (`main.ts`, `preload.ts`, `renderer.tsx`, `renderer.css`, `declarations.d.ts`), and the code they use is in a folder per process. Forge builds into `.vite/` and packages into `out/`.

- `src/main.ts` + `src/main/` — Electron main process: entry, app setup (`setup/`), the API (`api/`), SQLite storage (`db/`), helpers (`lib/`).
- `src/preload.ts` — Electron preload script; what it gives the page is `window.electron` (`ElectronBridge`).
- `resources/` — files the main process loads at runtime (tray icon, …), packaged as an extra resource; find them with `resourcePath`. `build/` holds the app icons.
- `src/renderer.tsx` + `src/renderer/` — React UI (Vite); the entry mounts `App` and imports the Tailwind stylesheet `src/renderer.css`. Code is split by feature; helpers used by more than one feature go in `src/renderer/lib/`, one per file; shared UI components in `src/renderer/components/`.
    - Styling is Tailwind only (no CSS-in-JS, no component library). The app is desktop/TV only: ignore mobile-first; design for wide screens with large, easily readable targets.
    - Routing uses `react-router` in **declarative mode** only (`<BrowserRouter>`, `<Routes>`/`<Route>`). No data mode (`createBrowserRouter`, loaders/actions). Every page's path is in `src/renderer/paths.ts`; a path is never built from a template string. Pages are `<Name>Page.tsx`.
- `src/shared/` — types and code used by both main and renderer. The API is in `api/`: its contracts, `Api.ts` (HTTP) and `WsApi.ts` with `WsEvents.ts` (the WebSocket), the types they use (requests, responses) in `types.ts`, and the supporting types that type the contracts and carry them (`RouteDef`, `HttpMethod`, `ApiClient`, `WsApiClient`, the WebSocket messages) in `support.ts`. Other types one file per type.
- Storage: SQLite in the app's userData folder (`desktopbrowser2.db`), accessed only through the `db` module. `USER_DATA_DIR` points the app at another data folder, for trying things without touching the real data (`USER_DATA_DIR=scratch/data pnpm start`).
- The main process is bundled by Vite and only `.vite/` is packaged, so runtime dependencies must be bundleable. A native one must be external (`vite.main.config.mts`) and listed in `externals` (`forge.config.mts`), which copies it into the package.
- Updates: `update-electron-app` through update.electronjs.org from GitHub releases (Squirrel; Windows, and macOS only when signed).

## Commands

- `pnpm install` — install deps
- `pnpm start` (or `pnpm dev`, the same) — run the app in dev mode (Forge with Vite's dev server). `CI=1` keeps Forge 8's plain output instead of its terminal UI, which left Electron running after Ctrl+C; `shellEmulator` in `pnpm-workspace.yaml` makes that work on Windows too.
- `pnpm package` — build and package the app into `out/`
- `pnpm make` — package and make the installers (Squirrel on Windows, ZIP on macOS, deb/rpm on Linux)
- `pnpm release` — make and publish a GitHub release (CI does this for `v*` tags; `pnpm bump` pushes one)
- `pnpm typecheck` / `pnpm lint` / `pnpm format`

## Conventions

- Package manager is pnpm, with `nodeLinker: hoisted` (Forge needs a flat node_modules).
- Prettier: no semicolons, 120 cols, **4 spaces**, es5 trailing commas, `arrowParens: avoid`. Run `pnpm format` after edits.
- ESLint flat config (`eslint.config.mjs`), with `eslint-config-prettier` so lint never fights formatting.
- TypeScript is pinned to `~6.0` because typescript-eslint does not support TS 7 yet. Don't bump it until it does.
- Use only erasable TS syntax (`erasableSyntaxOnly`): no enums, namespaces or parameter properties.
