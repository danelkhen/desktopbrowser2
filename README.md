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

Electron, electron-vite, React, Tailwind CSS, react-router, Express, SQLite (Node's built-in `node:sqlite`).

Data is kept in `desktopbrowser2.db` in the app's userData folder. Versions before the SQLite switch kept a LevelDB folder (`db.level`); it's imported once on first start and renamed to `db.level.migrated`.

## Development

Requires Node 26 and pnpm.

```bash
pnpm install
pnpm dev          # run in dev mode
pnpm build        # typecheck + build
pnpm lint
pnpm format
```

## Packaging

```bash
pnpm build:mac
pnpm build:win
pnpm build:linux
```

Pushing a `v*.*.*` tag (`pnpm bump`) builds the macOS and Windows releases on GitHub Actions.
