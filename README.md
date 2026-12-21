# ZERO HOUR

A single-player incident response thriller for Windows x64. Work the night shift at St. Jude Metro Hospital, keep critical services running and uncover the truth behind a patient data leak. All traffic, terminals and evidence are simulated locally.

**[Download the Windows offline installer](https://github.com/ayushkp930/zero-hour/releases/tag/v1.0.0)**

Open the release and download the setup EXE under Assets. Run it and follow the prompts. The 297 MB installer includes the Microsoft WebView2 runtime. Playing requires no development tools or online account. The game installer is unsigned.

## Play

Start Night 1 with First Shift Guided Hints for a 30-second practice session. A successful handover unlocks Night 2, The Glasshouse Hearing. Endless triage and the Pen-Test exercise are available from the main menu.

| Shortcut | Action |
| --- | --- |
| Alt + 1–6 | Focus the first six apps in taskbar order |
| Ctrl + L | Clear the terminal |
| Esc | Close a panel or skip the guide |
| F11 | Toggle desktop fullscreen |

## Development

Use Node.js LTS and npm. Run the following commands from the repository root.

```sh
npm ci
npm run dev
```

Run `npm run build` for type checking and a production web build. See [Windows packaging](WINDOWS.md) for native builds, [architecture](ARCHITECTURE.md) for subsystem ownership and [scenarios](SCENARIOS.md) for mission authoring and test instructions.
