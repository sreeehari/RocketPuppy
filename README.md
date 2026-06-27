# Rocket Puppy

A hyper-casual mobile game built with **Phaser 3**, **Vite**, and **Capacitor** (Android).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Game Engine | Phaser 3 |
| Bundler | Vite |
| Mobile | Capacitor (Android) |
| Ads | AdMob via `@capacitor-community/admob` |

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- [Android Studio](https://developer.android.com/studio) (for Android builds)
- Java JDK 17+
- Android SDK with a device/emulator configured

---

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd RocketPuppy
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run in the browser (development)

```bash
npm start
```

Opens the game at `http://localhost:3000` with hot reload enabled.

---

## Building for Android

### 1. Build the web app

```bash
npm run build
```

This compiles and bundles everything into the `dist/` folder.

### 2. Sync with Capacitor

```bash
npx cap sync android
```

Copies the `dist/` output into the Android project and updates native plugins.

### 3. Open in Android Studio

```bash
npx cap open android
```

### 4. Run on device or emulator

Inside Android Studio, select your target device and click **Run** (or press `Shift + F10`).

---

## Project Structure

```
RocketPuppy/
├── src/
│   ├── main.js               # Phaser game config & entry point
│   ├── scenes/
│   │   ├── BootScene.js      # Asset preloading
│   │   ├── MenuScene.js      # Main menu
│   │   ├── GameScene.js      # Core gameplay
│   │   └── GameOverScene.js  # Game over screen
│   └── managers/
│       ├── AdManager.js      # AdMob integration
│       └── StorageManager.js # Local storage / high scores
├── android/                  # Capacitor Android project
├── index.html
├── vite.config.js
├── capacitor.config.json
└── package.json
```

---

## Available Scripts

| Command | Description |
|---|---|
| `npm start` | Start dev server at localhost:3000 |
| `npm run build` | Build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |

---

## App Info

- **App ID:** `com.srihari.rocketpuppy`
- **Resolution:** 480 × 854 (portrait, auto-scaled)
- **Physics:** Arcade (no gravity)
