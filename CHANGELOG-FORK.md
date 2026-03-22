# Kap Fork — Changelog

Форк [wulkano/Kap](https://github.com/wulkano/Kap) з додатковою функціональністю.

**Репо:** https://github.com/SnijkoVladislav/Kap  
**Бранч:** `feature/screenshot`  
**Дата:** 2026-03-22

---

## Що додано

### 1. Screenshot capture (⌘⇧S)
**Файли:** `main/screenshot.ts`

- Глобальний хоткей для скріншотів (дефолт: `Command+Shift+S`)
- 3 режими: area selection, fullscreen, window capture
- Використовує macOS `screencapture` CLI
- Прапорець `-x` вимикає стандартний звук macOS (щоб не дублювався з нашим)
- Формат: PNG або JPG (налаштовується)
- Після скріншоту шлях копіюється в буфер обміну
- macOS нотифікація з можливістю відкрити файл у Finder

### 2. Quick Record — миттєвий запис екрану (⌘⇧R)
**Файли:** `main/quick-record.ts`

- Глобальний хоткей (дефолт: `Command+Shift+R`)
- Перше натискання — старт запису fullscreen
- Друге натискання — стоп, збереження MP4
- Запис зберігається одразу у фінальну папку БЕЗ відкриття редактора
- Використовує Aperture (ScreenCaptureKit) напряму, обходячи cropper flow
- Після зупинки шлях до файлу копіюється в буфер обміну

### 3. Єдина папка для captures (captureDir)
**Файли:** `main/common/settings.ts`

- Нова настройка `captureDir` — спільна папка для скріншотів і відео
- Дефолт: `~/Desktop`
- І скріншоти, і записи зберігаються в одне місце

### 4. Звукові нотифікації
**Файли:** `main/utils/sound.ts`

- Звук на початку capture: `Tink.aiff` (дефолт)
- Звук на кінці capture: `Hero.aiff` (дефолт)
- Налаштування: `soundNotification` (вкл/викл), `soundStart`, `soundEnd`
- Можна вказати шлях до будь-якого аудіо файлу
- Використовує macOS `afplay`

### 5. Tray menu
**Файли:** `main/menus/cog.ts`, `main/menus/utils.ts`

- Пункт "Take Screenshot" в контекстному меню іконки в menu bar

### 6. Preferences UI
**Файли:** `renderer/components/preferences/categories/general.js`, `renderer/containers/preferences.js`

- Налаштування скріншотів в існуючому вікні Preferences

---

## Нові настройки (electron-store)

| Ключ | Тип | Дефолт | Опис |
|------|-----|--------|------|
| `captureDir` | string | `~/Desktop` | Папка для скріншотів і відео |
| `screenshotFormat` | `png` \| `jpg` | `png` | Формат скріншотів |
| `screenshotMode` | `area` \| `fullscreen` \| `window` | `area` | Режим скріншотів |
| `soundNotification` | boolean | `true` | Звукові нотифікації |
| `soundStart` | string | `/System/Library/Sounds/Tink.aiff` | Звук на початку |
| `soundEnd` | string | `/System/Library/Sounds/Hero.aiff` | Звук на кінці |
| `shortcuts.triggerScreenshot` | string | `Command+Shift+S` | Хоткей скріншоту |
| `shortcuts.triggerQuickRecord` | string | `Command+Shift+R` | Хоткей запису |

---

## Збірка

```bash
source ~/.nvm/nvm.sh && nvm use 16
cd ~/Projects/kap-fork
yarn install --ignore-engines
yarn build
npx electron-builder --dir
cp -R dist/mac-arm64/Kap.app /Applications/Kap.app
```

**Вимоги:** Node 16, Yarn, Electron 13.6.9  
**Примітка:** Збірка без code signing — при першому запуску треба дозволити в System Settings → Privacy & Security.
