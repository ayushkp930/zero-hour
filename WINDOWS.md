# ZERO HOUR on Windows

The target is Windows x64 with the WebView2 runtime. The application starts maximized with a 1280 × 720 minimum client area. Use F11 or Settings to switch fullscreen. The version is 1.0.0. The identifier is com.aegisos.zerohour.

## Build on this machine

Install Node.js LTS, stable Rust for Windows MSVC and the WebView2 runtime on the build machine. If the Microsoft C++ toolchain is missing, install it once in PowerShell. Allow the installer to finish and restart Windows if requested.

```powershell
winget install --exact --id Microsoft.VisualStudio.2022.BuildTools --override "--wait --passive --norestart --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
```

From the extracted project directory in a fresh PowerShell window, run these two commands. The project includes the npm and Cargo locks and uses a project-local Tauri CLI.

```powershell
npm.cmd ci
$env:Path = "$HOME\.cargo\bin;$env:Path"; npm.cmd run build:windows
```

On a clean Windows machine also install Node LTS and Rust via rustup with the stable MSVC target before building. Run `npm.cmd run tauri -- info` for diagnostics. The first build requires internet access for dependencies and NSIS tools.

## Artifacts and verification

- The release executable is `src-tauri/target/release/zero-hour.exe`. It embeds the production web assets. It requires WebView2.
- The current-user NSIS installer is under `src-tauri/target/release/bundle/nsis/`. The installer includes the complete offline WebView2 x64 runtime.
- The build script checks the Windows PE signatures, the x64 application machine field and the 500,000,000-byte limit for each artifact. These are file checks. Test both launch paths on Windows before distribution.
- For a Steam depot stage the release executable and configure the launch entry for Windows x64. Ensure WebView2 is available on first launch. Run offline QA with sound, fullscreen, save persistence and the Steam overlay. Steamworks account configuration, signing, cloud saves and publishing remain separate.

## Play and saves

First Shift Guided Hints is optional and starts before the Night 1 timer. The four practice cards advance automatically until you interact. Select a card to jump directly to a topic. Start early with Esc. Alt+1 through Alt+6 select SIEM, SEC-Term, HashScan, Comms, NetMap and DarkNet. Ctrl+L clears the focused terminal while retaining command history. Esc closes Settings, the sign-out prompt, the shift brief or the focused alert inspector.

Settings, credits, endings, the highest unlocked night and the Endless best score persist per local WebView profile. Browser and installed game profiles are independent. Completing Night 1 unlocks Night 2, The Glasshouse Hearing. Signing out discards in-progress evidence.

See [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/), [Windows installers](https://v2.tauri.app/distribute/windows-installer/) and [Microsoft installer arguments](https://learn.microsoft.com/visualstudio/install/use-command-line-parameters-to-install-visual-studio).


