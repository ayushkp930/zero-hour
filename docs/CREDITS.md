[← ZERO HOUR](../README.md) / Credits

# Technology and assets

ZERO HOUR is maintained by [ayushkp930](https://github.com/ayushkp930). The story, organizations, simulated incidents and game evidence are fictional.

| Area | Components |
| --- | --- |
| Desktop client | React, TypeScript, Vite, Zustand, Tailwind CSS, Lucide |
| Rendering | Three.js, custom GLSL shaders, Canvas and WebGL 2 |
| Globe | Natural Earth land polygons distributed through world-atlas, converted with topojson-client |
| Sound | Tone.js and Web Audio. Ambient drones and interface effects are generated during play. |
| Typography | IBM Plex Mono and Rajdhani, bundled through Fontsource |
| Mission validation | Zod |
| Windows release | Rust, Tauri v2, NSIS and Microsoft Edge WebView2 |
| Browser testing | Playwright Core with Chrome |
| Media | Game captures from the browser client. The 60-second GIF was encoded with FFmpeg. |

Dependency versions are pinned in [package-lock.json](../package-lock.json) and [Cargo.lock](../src-tauri/Cargo.lock). Third-party components retain their respective licenses. No third-party game footage is used.

