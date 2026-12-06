# Noon (نُـــون) — Modern Holy Quran Audio Streaming App

> A sleek Slate Dark & Glowing Amber Holy Quran audio streaming app built with React Native (Expo SDK 52, Expo Router), TypeScript, Zustand + AsyncStorage, Reanimated 3, FlashList, TrackPlayer media controls, and a native Android In-App Self-Updater targeting Android 15 (API 35).

---

## 📱 Core Features

- **114 Surahs Offline Ready & Per-Reciter Ayah Sync**: Full 114-Surah offline dataset paired with live Quran.com metadata and reciter-matched millisecond Ayah timings from `mp3quran.net/api/v3/ayat_timing`.
- **Bundled Portraits & Arabic Mushaf Typography**: Local portrait assets for 7 renowned reciters + official King Fahd Complex Medina script (`HafsUthmanic`) with Karaoke tap-to-seek and A-B Memorization Loop.
- **Native Lock-Screen & Background Audio**: Powered by `react-native-track-player` with continuous background playback, Bluetooth/headset events, and Noon status-bar notification icon.
- **Persistent Library & Offline Downloads**: Favorites, playback resume positions, playback speed, and per-reciter MP3 downloads persisted locally with `AsyncStorage` and `expo-file-system`.
- **In-App APK Self-Updater (GitHub Releases + JSON Manifest)**: Checks for newer releases inside the app, displays Arabic release notes, downloads `.apk` updates with live progress, handles Android `REQUEST_INSTALL_PACKAGES` permission smoothly, and launches Android's Package Installer via `FileProvider`.

---

## 🔄 Publishing In-App Updates (GitHub Releases)

1. Push future releases to a GitHub repository (e.g., `username/noon-quran`).
2. Create a GitHub Release tagged with the new semver (e.g., `v1.3.0`) and attach the signed APK (`Noon-Quran-v1.3.0.apk`) as a release asset — write what's new in the release description.
3. Either set `DEFAULT_GITHUB_REPO: 'username/noon-quran'` inside `constants/updateConfig.ts` before building, **or** open the **Updates Hub** (`مركز التحديثات`) inside the app on your phone and enter `username/noon-quran` (or a hosted `release-manifest.json` URL) directly.

> **Important:** Always sign future APKs with the same `android/app/noon-release.keystore` so Android installs updates seamlessly in-place over existing versions.
