# DesktopBrowser2

Web based file explorer for media desktops: browse TV and movie folders from a browser, play in VLC. Runs as an Electron tray app that serves the UI on http://localhost:7779.

## Features

- Quick find (just start typing)
- Sorting by any column(s), folders first
- Folder size calculation
- Next / previous sibling folder navigation
- Remembers the selected file in each folder (shown as "watched")
- Browser navigation and bookmarks
- Columns: Name, Last Modified, Size, Extension
- File/Folder operations: Trash, Delete (Shift), Explore
- VLC integration: play, add subtitles, playing position

## Stack

Electron (Electron Forge with Vite), React, Tailwind CSS, react-router, Express, SQLite (Node's built-in `node:sqlite`).

Data is kept in `desktopbrowser2.db` in the app's userData folder. Versions before the SQLite switch kept a LevelDB folder (`db.level`); it's imported once on first start and renamed to `db.level.migrated`.

## Development

Requires Node 26 and pnpm.

```bash
pnpm install
pnpm start        # run in dev mode
pnpm typecheck
pnpm lint
pnpm format
```

`USER_DATA_DIR=scratch/data pnpm start` runs with a separate data folder.

## Packaging and releases

```bash
pnpm package      # package into out/
pnpm make         # installers: Squirrel (Windows), ZIP (macOS), deb/rpm (Linux)
```

`pnpm bump` tags a new version; GitHub Actions then builds and publishes the macOS and Windows release. Installed apps update themselves from GitHub releases through update.electronjs.org (Windows; macOS needs a signed build).

Versions up to 1.0.40 were NSIS installers that can't update to the Squirrel-based releases: uninstall the old version and install the new one once. The data folder is kept.
