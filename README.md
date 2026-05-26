# Stopwatch Pro

A premium, futuristic stopwatch web application built with HTML5, CSS3, and vanilla JavaScript. Features accurate millisecond timing, lap tracking, session management, sound alerts, keyboard shortcuts, and multiple themes.

![Technologies](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

---

## Features

### Stopwatch
- Start, pause, resume, and reset
- Millisecond precision using `performance.now()` and `requestAnimationFrame`
- Display format: `HH:MM:SS:MS` (hundredths of a second)
- Animated progress ring
- Real-time statistics dashboard

### Lap Tracking
- Record unlimited lap times
- Auto lap numbering
- Fastest and slowest lap highlighting
- Scrollable lap history with animated cards
- Delete individual laps

### Session Management
- Save complete sessions to `localStorage`
- Session history with statistics (duration, laps, fastest, average)
- Load and delete sessions
- Export sessions as JSON
- Auto-save every 5 seconds

### Sound Alerts
- Start, pause, lap, countdown, and session-complete sounds
- Web Audio API (no external files required)
- Sound toggle and volume control

### Keyboard Shortcuts
| Key | Action |
|-----|--------|
| `Space` | Start / Pause |
| `R` | Reset |
| `L` | Record lap |
| `S` | Save session |
| `F` | Fullscreen |
| `?` | Show shortcuts |
| `Esc` | Close modals |

### Themes
- Dark (default)
- Light
- Neon
- Cyberpunk
- Sports

Theme preference is saved in `localStorage`.

### UI
- Glassmorphism design with neon glow effects
- Floating particle background
- Ripple button effects
- Fully responsive (mobile, tablet, desktop)
- Fullscreen mode

---

## Technologies Used

| Technology | Purpose |
|------------|---------|
| HTML5 | Semantic structure, dialogs, accessibility |
| CSS3 | Variables, Grid, Flexbox, animations, glassmorphism |
| Vanilla JavaScript (ES Modules) | Timer logic, storage, UI |

No frameworks or build tools required.

---

## How to Run in VS Code

### Step 1: Install Visual Studio Code

1. Download VS Code from [https://code.visualstudio.com/](https://code.visualstudio.com/)
2. Run the installer and follow the setup wizard
3. Launch VS Code

### Step 2: Open the Project Folder

1. Open VS Code
2. Go to **File → Open Folder**
3. Select the `Stopwatch app` project folder
4. Click **Select Folder**

### Step 3: Install Live Server Extension

1. Click the **Extensions** icon in the left sidebar (or press `Ctrl+Shift+X`)
2. Search for **Live Server**
3. Install **Live Server** by Ritwick Dey

### Step 4: Launch the App

1. In the Explorer panel, locate `index.html`
2. Right-click `index.html`
3. Click **Open with Live Server**
4. Your default browser opens the app at `http://127.0.0.1:5500` (port may vary)

### Alternative: Open Directly

Double-click `index.html` to open in a browser. ES modules require a local server for full functionality—use Live Server for best results.

---

## Folder Structure

```
Stopwatch app/
├── index.html              # Main HTML entry point
├── README.md               # Project documentation
├── css/
│   ├── style.css           # Base styles, layout, components
│   ├── themes.css          # Theme variants
│   └── responsive.css      # Media queries, mobile layout
├── js/
│   ├── app.js              # Main application orchestrator
│   ├── stopwatch.js        # High-precision timer logic
│   ├── laps.js             # Lap tracking and statistics
│   ├── sessions.js         # Session persistence (localStorage)
│   ├── sounds.js           # Web Audio sound effects
│   ├── themes.js           # Theme switching and persistence
│   └── keyboard.js         # Keyboard shortcut handler
└── assets/
    ├── sounds/             # Optional custom sound files
    └── images/             # Optional custom images
```

---

## Usage Guide

### Basic Stopwatch
1. Click **Start** or press `Space` to begin timing
2. Press `Space` again to pause; press once more to resume
3. Click **Reset** or press `R` to clear the timer and laps

### Recording Laps
1. Start the stopwatch
2. Click **Lap** or press `L` after each interval
3. Fastest and slowest laps are highlighted automatically

### Saving Sessions
1. Run your stopwatch session with optional laps
2. Click **Save** or press `S`
3. View saved sessions in the **Sessions** panel
4. Use **Load** to restore a session or **Delete** to remove it

### Settings
1. Click the gear icon in the header
2. Choose a theme, adjust sound volume, or enable countdown alerts
3. Set countdown minutes to receive a beep when that duration is reached

### Export
1. Click **Export** in the Sessions panel
2. Copy JSON to clipboard or download as a file

---

## Theme Customization

Themes are defined in `css/themes.css` using CSS custom properties. Each theme overrides variables such as:

```css
[data-theme="neon"] {
  --bg-primary: #050505;
  --color-primary: #00ff88;
  --color-accent: #00ffff;
}
```

To add a custom theme:
1. Add a new `[data-theme="your-theme"]` block in `themes.css`
2. Register the theme name in `js/themes.js` (`THEMES` array)
3. Add a theme button in `index.html` inside `#themeGrid`

---

## Session Storage

| Key | Description |
|-----|-------------|
| `stopwatch_pro_sessions` | Saved session history |
| `stopwatch_pro_autosave` | Current timer state (auto-save) |
| `stopwatch_pro_theme` | Active theme name |
| `stopwatch_pro_sound` | Sound enabled and volume |

Data is stored in the browser's `localStorage` and persists across sessions.

---

## Browser Compatibility

| Browser | Minimum Version |
|---------|-----------------|
| Chrome | 80+ |
| Firefox | 75+ |
| Safari | 14+ |
| Edge | 80+ |

Requires ES Modules, `localStorage`, `requestAnimationFrame`, and Web Audio API support.

---

## Troubleshooting

### Timer does not start
- Ensure JavaScript is enabled
- Use Live Server instead of opening `file://` directly
- Check the browser console for module loading errors

### Sounds not playing
- Click anywhere on the page first (browsers require user interaction for audio)
- Verify **Sound effects** is enabled in Settings
- Increase the volume slider

### Sessions not saving
- Check if `localStorage` is available (private browsing may block it)
- Clear site data if storage quota is exceeded

### Styles look broken
- Confirm all CSS files are in the `css/` folder
- Hard refresh with `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)

### Live Server not working
- Ensure the Live Server extension is installed and enabled
- Try **Live Server: Open with Live Server** from the Command Palette (`Ctrl+Shift+P`)

---

## Performance

- Timer updates use `requestAnimationFrame` for smooth, efficient rendering
- DOM updates are batched and only refresh when the display value changes
- Lap list uses targeted re-renders on add/delete
- Particle count reduces on smaller screens

---

## License

This project is open source and free to use for personal and educational purposes.
