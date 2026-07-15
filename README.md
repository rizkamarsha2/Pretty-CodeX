# PrettyCodeX

Desktop JSON / JS / XML / CSS / HTML formatter. Paste or open a file on the left, get clean formatted output on the right — with syntax highlighting, validation, and JSON↔XML conversion.

---

## Table of Contents

- [Running locally (dev)](#running-locally-dev)
- [Build guide — Electron](#build-guide--electron)
  - [Windows (.exe)](#windows-exe)
  - [macOS (.dmg / .app)](#macos-dmg--app)
  - [Linux (.AppImage / .deb / .rpm)](#linux-appimage--deb--rpm)
  - [All platforms at once](#all-platforms-at-once)
- [Build guide — NeutralinoJS](#build-guide--neutralinojs)
  - [Windows (.exe)](#windows-exe-1)
  - [macOS (.app)](#macos-app)
  - [Linux (binary)](#linux-binary)
  - [All platforms at once](#all-platforms-at-once-1)
- [Project structure](#project-structure)
- [Tech stack](#tech-stack)

---

## Running locally (dev)

### Prerequisites

- [Node.js 18+](https://nodejs.org/) and npm

```bash
# Install dependencies (first time only)
npm install

# Launch the desktop app
npm start
# or on Linux/Replit
bash start.sh
```

---

## Build guide — Electron

Electron packages your app as a native executable using [electron-builder](https://www.electron.build/).  
All build commands output to the `release/` folder.

### Prerequisites (all platforms)

```bash
npm install          # installs electron + electron-builder
```

For **cross-compiling** (building for a different OS than your host):
- Building **Windows .exe on Linux/macOS** requires [Wine](https://www.winehq.org/) (`brew install --cask wine-stable` or `sudo apt install wine`)
- Building **macOS .dmg on Linux/Windows** is not officially supported — Apple requires code signing on macOS hardware
- Building **Linux on Windows** requires WSL2 or a Linux VM

---

### Windows (.exe)

**On Windows (native — recommended):**

```bash
# NSIS installer (.exe setup wizard)
npm run build:exe

# Portable single-file .exe (no installation needed)
npm run build
```

Output: `release/PrettyCodeX Setup 1.0.0.exe` and `release/PrettyCodeX 1.0.0.exe`

**On Linux/macOS (cross-compile via Wine):**

```bash
# Install Wine first, then:
npm run build:exe -- --win
```

---

### macOS (.dmg / .app)

> Must be run on a macOS machine. Apple Silicon and Intel both supported.

```bash
# Build for the current machine architecture
npx electron-builder --mac

# Build universal binary (Intel + Apple Silicon)
npx electron-builder --mac --universal
```

Output: `release/PrettyCodeX-1.0.0.dmg` and `release/mac/PrettyCodeX.app`

**Code signing (optional, for distribution):**

Set these environment variables before building:

```bash
export CSC_LINK="path/to/your.p12"
export CSC_KEY_PASSWORD="your-p12-password"
npx electron-builder --mac
```

---

### Linux (.AppImage / .deb / .rpm)

**On Linux (native):**

```bash
# AppImage (runs on any distro, no install needed)
npx electron-builder --linux AppImage

# Debian/Ubuntu .deb package
npx electron-builder --linux deb

# Red Hat/Fedora .rpm package
npx electron-builder --linux rpm

# All Linux formats at once
npx electron-builder --linux
```

Output: `release/PrettyCodeX-1.0.0.AppImage`, `release/prettycodex_1.0.0_amd64.deb`, etc.

---

### All platforms at once

```bash
npm run build:all
```

This runs `electron-builder --win` and produces both the NSIS installer and portable .exe.  
To target multiple platforms in one command (requires the respective toolchains above):

```bash
npx electron-builder --win --linux --mac
```

---

## Build guide — NeutralinoJS

[NeutralinoJS](https://neutralino.js.org/) is a lightweight alternative to Electron. It uses the system's built-in webview instead of bundling Chromium, producing much smaller executables (~1–5 MB vs ~100 MB for Electron).

### Initial setup (one time)

```bash
# Install the Neutralino CLI globally
npm install -g @neutralinojs/neu

# Initialise Neutralino in this project
neu create --template neutralino   # only if starting from scratch
# or, if adding to an existing project, run:
neu update
```

Create `neutralino.config.json` in the project root:

```json
{
  "applicationId": "com.prettycodex.app",
  "version": "1.0.0",
  "defaultMode": "window",
  "documentRoot": "/dist/",
  "url": "/index.html",
  "modes": {
    "window": {
      "title": "PrettyCodeX",
      "width": 1280,
      "height": 800,
      "minWidth": 800,
      "minHeight": 600,
      "icon": "/dist/icons/icon.png"
    }
  },
  "cli": {
    "binaryName": "PrettyCodeX",
    "resourcesPath": "/dist/",
    "extensionsPath": "/extensions/",
    "clientLibrary": "/dist/neutralino.js",
    "binaryVersion": "5.3.0",
    "clientVersion": "3.8.0"
  }
}
```

Add the Neutralino client library to `dist/index.html` before `app.js`:

```html
<script src="neutralino.js"></script>
```

Replace any `window.electronAPI.openExternal(url)` calls in `dist/app.js` with:

```js
Neutralino.os.open(url);
```

---

### Windows (.exe)

**On Windows (native — recommended):**

```bash
neu build
```

Output: `dist/PrettyCodeX-win_x64.exe`

**On Linux/macOS (cross-compile):**

```bash
neu build --target win_x64
```

> Wine is NOT required — NeutralinoJS downloads pre-built binaries for each platform.

---

### macOS (.app)

```bash
neu build --target mac_x64      # Intel
neu build --target mac_arm64    # Apple Silicon
neu build --target mac_universal  # both
```

Output: `dist/PrettyCodeX-mac_x64`, `dist/PrettyCodeX-mac_arm64`

To wrap as a `.app` bundle for distribution, use `platbundler` or package it manually:

```bash
npm install -g @neutralinojs/platbundler
platbundler --platform mac
```

---

### Linux (binary)

```bash
neu build --target linux_x64
neu build --target linux_arm64   # Raspberry Pi / ARM servers
```

Output: `dist/PrettyCodeX-linux_x64`

Make it executable and run:

```bash
chmod +x dist/PrettyCodeX-linux_x64
./dist/PrettyCodeX-linux_x64
```

---

### All platforms at once

```bash
neu build --target win_x64 --target linux_x64 --target mac_x64 --target mac_arm64
```

Or configure targets in `neutralino.config.json` under `"cli"."targets"` and run:

```bash
neu build
```

---

## Electron vs NeutralinoJS — quick comparison

| | Electron | NeutralinoJS |
|---|---|---|
| **Executable size** | ~120 MB | ~2–5 MB |
| **Rendering engine** | Bundled Chromium (consistent) | System WebView (varies by OS) |
| **Node.js APIs** | Full Node.js built-in | Via extensions (limited) |
| **Cross-compile** | Needs Wine for Windows | Downloads prebuilt bins |
| **Best for** | Full-featured apps | Lightweight / simple UIs |

---

## Project structure

```
main.js             ← Electron main process
preload.js          ← Electron context bridge (exposes shell.openExternal)
start.sh            ← Dev launcher (sets LD_LIBRARY_PATH for Linux/Replit)
package.json        ← Dependencies + electron-builder config
neutralino.config.json ← NeutralinoJS config (create as per guide above)
dist/
  index.html        ← App UI
  app.js            ← Formatter logic
  styles.css        ← Styles
  icons/icon.png    ← App icon
  bootstrap-5.0.1/
  codemirror-5.2.0/
  beautify/
  ...
release/            ← Built executables (generated, not committed)
```

---

## Tech stack

- **Electron 28** or **NeutralinoJS 5** — desktop shell
- **CodeMirror 5** — code editor with syntax highlighting
- **Bootstrap 5** — UI framework
- **js-beautify** — JSON / JS / HTML / CSS formatting
- **jsonlint** — JSON validation
- **xml-js** — JSON ↔ XML conversion
