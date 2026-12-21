<div align="center">

# ZERO HOUR
**A real-time incident response thriller**

Windows x64 &nbsp; • &nbsp; Single player &nbsp; • &nbsp; Offline &nbsp; • &nbsp; Version 1.0.0

[**Download Windows setup · 297 MB**](https://github.com/ayushkp930/zero-hour/releases/download/v1.0.0/ZERO.HOUR.Offline.Setup.exe) &nbsp; · &nbsp; [Install](docs/INSTALL.md) &nbsp; · &nbsp; [How to play](docs/PLAY.md) &nbsp; · &nbsp; [Hinglish guide](docs/HINGLISH.md)

</div>

![One minute of ZERO HOUR gameplay, from the encrypted call to an emergency lockdown](docs/media/zero-hour.gif)

*60 seconds of in-game footage. Time cuts bring events from different parts of the shift together.* [View stills](docs/GALLERY.md)

## The midnight call

> They’re already inside our network.

The previous analyst goes silent. At St. Jude Metro Hospital, the firewall is logging failed sign-ins, HR has launched an unfamiliar process, and someone claiming to be from IT wants you to make an exception. An ICU monitor goes red. Stopping the wrong service could cost patients their alarm system.

You have until 06:00 to hand over a functioning hospital. The shift clock moves faster than the clock on your wall.

| Play mode | What you do |
| --- | --- |
| **Night 1 · The Ransomware Breach** | Trace a file from an alert to a live process. Contain the infection and keep the server room secure. About seven minutes. |
| **Night 2 · The Glasshouse Hearing** | Find the original vault ledger and decide what evidence to share. Unlocks after Night 1. Up to five minutes. |
| **Endless** | Classify a continuing stream of incidents. Correct decisions earn 10 points. Mistakes cost 15. Beat your saved record. |
| **Pen-Test** | Review an authorized staging environment, pin an evidence receipt and export a vulnerability report. |

[Read the case files and optional ending spoilers](docs/STORY.md)

## Start your first shift

1. Download the **setup EXE** from [Releases](https://github.com/ayushkp930/zero-hour/releases/tag/v1.0.0). Run it on a Windows 10 or 11 x64 PC. WebView2 is bundled for offline installation.
2. Launch **ZERO HOUR**. Turn on **First Shift Guided Hints** before selecting **Start Shift**. The 30-second practice takes place before the shift clock begins.
3. Open **Shift brief**, then select a task to bring its app forward. Read the evidence before classifying an alert.
4. Keep an eye on both the deadline and facility integrity. A clean handover unlocks the next night. The optional counter-ops case can earn an S-rank.

The installer is unsigned. [Verify the download](docs/INSTALL.md#verify-the-file) before running it. While this repository is private, GitHub requires sign-in and repository access to download a release.

## Inside AEGIS-OS

| Investigate | Contain |
| --- | --- |
| [![SIEM alert details](docs/media/inspector.jpg)](docs/media/inspector.jpg) | [![Three-dimensional network map](docs/media/topology.jpg)](docs/media/topology.jpg) |
| **SIEM Sentinel** connects alerts to process trees, command lines and file fingerprints. | **NetMap 3D** shows connections and active infections. Review the subnet before isolating it. |
| [![Malware analysis results](docs/media/hashscan.jpg)](docs/media/hashscan.jpg) | [![Physical access control and encrypted chat](docs/media/cctv.jpg)](docs/media/cctv.jpg) |
| **HashScan** checks file fingerprints and runs samples in a simulated sandbox. | **Comms & CCTV** combines team messages, live camera activity and biometric door controls. |

Five more tools complete the desktop. **SEC-Term** works against each simulated host. **DarkNet Intel** carries story clues. **Aegis Co-Pilot** gives advice that can become unreliable. **WireTrace** lets you inspect packet contents. **StrikeSuite** links evidence, decoys and recovery tasks.

- Drag, resize, minimize and maximize windows. Use **Alt+1–6** for the first six apps, **Ctrl+L** to clear SEC-Term, **Esc** to close panels and **F11** for desktop fullscreen.
- Switch between Cyberpunk Prism, Deus Gold and Crimson Overdrive. Adjust glow, graphics quality, CRT lines, parallax and procedural audio.
- Credits, campaign unlocks, endings, preferences and the Endless record are saved locally. Signing out discards an unfinished shift.
- Commands and packet data stay inside the fictional game world. No real infrastructure or credentials are required.

## Project guide

| For players | For developers |
| --- | --- |
| [Installation and troubleshooting](docs/INSTALL.md) | [Windows build and packaging](WINDOWS.md) |
| [Controls, nine apps and first shift](docs/PLAY.md) | [Architecture and resource ownership](ARCHITECTURE.md) |
| [Story and endings](docs/STORY.md) | [Mission authoring and browser tests](SCENARIOS.md) |
| [Screenshot gallery](docs/GALLERY.md) | [Development roadmap](ROADMAP.md) |

### Run from source

Use Node.js LTS and npm in the repository root.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Run `npm run build` for the production client. On a configured Windows machine, `npm run build:windows` produces the Tauri executable and NSIS offline installer.

Built with React, TypeScript, Vite, Tailwind CSS, Zustand, Lucide, Three.js, GLSL, Tone.js and Tauri v2. [Technology and asset credits](docs/CREDITS.md).

