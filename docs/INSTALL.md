[← ZERO HOUR](../README.md) / Installation

# Install on Windows

**[Download ZERO.HOUR.Offline.Setup.exe](https://github.com/ayushkp930/zero-hour/releases/download/v1.0.0/ZERO.HOUR.Offline.Setup.exe)** · Version 1.0.0 · 297,083,804 bytes

Use a Windows 10 or 11 x64 PC with a keyboard, mouse and a WebGL 2 capable graphics driver. The game window has a minimum client size of 1280 × 720. Allow extra free space for temporary setup files and the runtime.

1. Sign in to GitHub with access to this repository. Go to [v1.0.0](https://github.com/ayushkp930/zero-hour/releases/tag/v1.0.0) and expand **Assets**.
2. Download the setup EXE. The source ZIP and tarball are for development.
3. Copy this one EXE to the destination PC. A USB drive works. The installer contains the game and Microsoft WebView2 x64 offline runtime.
4. Run the setup wizard under the Windows user who will play. Choose an install folder and finish the installation.
5. Open **ZERO HOUR** from Start. Click or press a key to enable audio, then select **Start Shift**.

You can play offline. GitHub access is only needed to retrieve the file from this private repository. Players do not need Node.js, Rust, a development server or a Steam account.

## Verify the file

This release is unsigned. Check the file origin and SHA-256 digest if Windows displays a publisher warning. Do not run a mismatched file.

From the download folder in PowerShell, run

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath ".\ZERO.HOUR.Offline.Setup.exe"
```

Expected value for v1.0.0

```text
8DF31F0659E58C88F5309DC306973EB67CF411240A553B1BA371ADA6564AB078
```

## Troubleshooting

| Symptom | What to try |
| --- | --- |
| GitHub returns 404 | Confirm the signed-in account has access to the private repository. |
| No sound | Click inside the game and check both the taskbar speaker and master volume. |
| Slow animation | Select Low graphics quality, lower glow and disable parallax. |
| Controls appear clipped | Try F11 or reduce Windows display scaling to provide more usable space. |
| Missing progress | Use the original Windows account. Browser and installed profiles are separate. |
| Map is difficult to select | Use the node dropdown and Reset camera. |
| Need to uninstall | Open Windows Settings → Apps → Installed apps → ZERO HOUR → Uninstall. |

The extracted game was launched on a PC with WebView2 already installed. The bundled runtime was verified against the Microsoft-signed download. Installation on a clean PC without WebView2 remains a separate test.

