# ZERO HOUR | Architecture

## Local development

Use a current Node LTS and npm. Run `npm ci`, then `npm run dev`. Open the URL Vite prints in a WebGL 2 browser. A click or keypress unlocks the Tone.js graph. Press a letter during boot to hear audio without skipping. Space, Enter and Escape advance the cinematic, with a one-second lockout during boot. Settings can replay it. Settings and the Endless record persist in browser localStorage.

Run `npx tsc --noEmit` to check strict types and `npm run build` to check again and emit the static client in dist. Use `npm run preview` for the production bundle. Relative asset paths keep the bundle portable for the Tauri desktop shell.

## Scene ownership

React mounts one scene at a time. App owns the persistent header, UTC clock, simulated telemetry, audio unlock listeners and renderer. Each scene owns its own timers and returns effect cleanup. The Zustand transition checks the originating scene so an obsolete callback cannot advance a different scene.

| State | Exit |
| --- | --- |
| BIOS_BOOT | 4.6 s or skip after 1 s |
| INTRO_GLOBE | 7 s or skip |
| PANIC_CALL | 10 s including 600 ms of signal loss, or disconnect |
| OS_LOGIN | Select mode and complete a 1.65 s simulated scan |
| DESKTOP | Finish the shift, retry or sign out |

## Data boundaries

- useGameStore owns progression, mode, shift seconds, credits, unlocked endings, threat, interference and local preferences.
- useOSStore manages window stacking, minimization and notifications.
- useMissionStore records incidents and tracks outstanding alerts. A resolution updates score once. Negative points also count toward penalties.
- useNetworkStore holds simulated hosts, processes, firewall rules and camera feeds. The desktop has no access to the host OS. All incidents, login scans and operators are fictional.

## Desktop lifecycle

DesktopScene initializes a fresh network, mission and window layout on login. MissionEngine advances the six-hour hospital shift in 420 seconds. useShift holds elapsed time, action timestamps, ending and clue. Endless generates new triage cases every four seconds. Signing out clears session progress on the next login.

WindowFrame clamps geometry to the measured work area. Minimized windows stay mounted. Closing a window resets its local UI while network changes, chat choices and incident classifications remain in Zustand. The taskbar launches and restores apps. Use the title bar to move, double-click to maximize and drag the lower-right corner to resize.

## Night 1

The shift brief lists unlocked goals. Select an objective to raise its application. The critical path covers evidence collection, local threat intelligence, process containment, a perimeter or endpoint block, physical access control, network isolation and the secondary payload. The two change-ticket reviews are bonus classifications. Wrong clinical actions can end the shift immediately.

A successful handover awards 200 credits plus net score and remaining integrity, floored at zero. Mean response time uses elapsed play seconds from each threat goal’s release to completion. Only correctly dismissed traps without a corresponding harmful action count as avoided. Retry starts a fresh run with the current settings. See SCENARIOS.md for timing, authoring and reproducible Chrome checks.

The incident ring retains 240 recent events. Pause freezes the visible feed while the simulation runs. Classifications score once per event. The intel catalog covers three local fixtures. Unknown hashes have no detonation sample. No external lookup, real chat, physical access control or camera permission is used.

## Rendering and sound

Three.js rasterizes bundled Natural Earth land polygons from world-atlas once into a coastline mask. A sphere fragment shader samples it for continents, graticules and dots. A shared glow texture supplies the nodes and moving heads. Bézier paths use fixed geometry with partial draw ranges. The second pass reads the scene texture for split RGB samples, slice displacement, scanlines and a threat vignette. CSS adds scanlines and call distortion to DOM content. Rendering caps pixel ratio at 1.5. The desktop caches a quarter-resolution vignette between threat changes, with CSS pulse and full-resolution scanlines. The renderer, textures, target, geometries, materials, animation frame and resize listener are released on teardown.

Tone.js routes detuned bass voices through a threat-controlled filter. A fixed pool of oscillators and a gated noise source supply cues, including the transmission. A waveform analyser taps the master bus. The call uses typed dialogue without a recorded voice. Unmount unsubscribes and disposes the graph. Audio cannot play before the first user gesture.

## Acceptance checks

Run the timed sequence with and without audio. Verify the unsigned hook warning, moving targets, interrupted transmission, static and menu. Toggle sound and CRT, replay, skip, start each mode and sign out. Check resize, repeated mounts and GPU frame times on target hardware before release.


## Night 1 apps

Launch NetMap 3D, DarkNet Intel and Aegis Co-Pilot from the taskbar. With five or more open windows the inactive tabs collapse to labeled icons. The dock reserves space at the right of the work area and reflows on resize.

### NetMap 3D

Drag empty space to orbit, scroll to zoom and select a node directly or from the telemetry list. Reset camera restores the original framing. The topology renders seven facility nodes and an optional eighth decoy. The analyst console and HR printer are additional simulated hosts outside the diagram. Recovery and Physical separate the vault and server room. Office contains the HR workstation and printer. Other facility subnets have one mapped host each. Scope appears below the isolation action.

Network state supplies the map and terminal with the same active sessions. Open SSH sends a connection request to the existing virtual shell. Isolation suppresses simulated traffic. The HR workstation retains a response bridge for evidence and process control. Active malicious processes turn the node red. Motion flags the server room. The 3D renderer stops on minimize or document hide. Closing the app cancels the loop, releases controls, subscriptions, observers and GPU resources.

### DarkNet Intel

The address bar accepts market.onion, kronos.onion and annex.onion. The browser has a local history and never resolves or contacts these addresses. All account details, posts, parties and dialogue are fictional.

### Co-Pilot

A local rules engine reads unresolved alerts and host state. Choose a specific alert or follow the newest one. Commands are advisory and require manual entry in the simulator. Docking preserves the selected alert. The corruption flag starts false each shift. Choosing Whitelist IP in the IT Admin chat sets it true. In that state a subtle border glitch accompanies intermittent false-positive recommendations. Reassess cycles the assessment. Follow the raw evidence to avoid a classification penalty.



## Prism desktop and counter-ops

The palette registry supplies CSS custom properties and Three.js colors for CYBERPUNK_PRISM, DEUS_GOLD and CRIMSON_OVERDRIVE. Theme, quality and glow persist with the other preferences. Low removes expensive glass blur and reduces effects. The HUD samples simulated process load and session activity every 800 ms.

WireTrace derives a rolling 140-frame buffer from shift time, scenario state and optional decoy events. Pausing freezes the displayed buffer only. StrikeSuite and SEC-Term share a single timed operation in CounterOps.ts. Accepting the staging scope or completing Night 1 containment releases the inventory. Pinning a synthetic packet binds the selected frame number to the report. The key is a story item. No user credentials, network interfaces, external services or operating system commands participate.

The optional decoy adds a labeled node to NetMap. While deployed it halves periodic threat growth during deadlines. The Night 1 bonus awards 150 credits at handover. The staging mission ends on report generation and offers a local text download.

While NetMap is visible, the compositor pauses decorative background motion, parallax and backdrop filtering. If sustained frame rates drop below 54 FPS the WebGL canvas steps down in resolution. Node labels and controls retain native resolution. Switching graphics presets resets the scale.

## Release candidate checks

The Windows build procedure and output checks are in [WINDOWS.md](WINDOWS.md). The desktop host grants the main window two fullscreen permissions. The frontend has no native filesystem or shell permissions. The profile stores credits, unlocked nights and endings in aegis.profile.v1. The guide preference stays with the settings and the existing Endless record retains its own key.

After installing test dependencies with `npm install --prefix tests`, run `npm run build` and `node tests/production.cjs` from the project directory with Chrome installed. The test serves dist on a temporary loopback port with the configured content security policy. It plays the intro, exercises the guide and shortcuts, checks minimized frame counts, closes and reopens the map ten times, and samples the garbage-collected JS heap and Web Audio graph. The local server closes on completion. WebView2 integration still needs a native run.

Tone uses a shared master bus, three ambient oscillators, twelve gated triangle voices and a gated pink noise source. UI actions schedule gain and pitch changes on those existing voices. The desktop vignette wakes on state changes and resize. Closing NetMap disposes geometry, textures, materials, controls and renderer and releases the detached WebGL context. Rebuilding the topology on a retained canvas keeps its context for the next renderer.


