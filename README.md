# CloudVault

CloudVault is a React and TypeScript desktop interface for managing cloud storage. The existing Vite application remains usable in a browser. The Windows desktop shell uses Tauri 2 and a Rust backend for native commands.

## Architecture

- `src/` contains the React UI, page routing, shared state, styling, and current demo services.
- `src-tauri/` contains the Tauri 2 application, Rust commands, Windows installer settings, and desktop capabilities.
- `vite.config.ts` and `src-tauri/tauri.conf.json` connect Vite's development server on port 3000 with the Tauri window; production bundles use Vite's `dist/` output.
- The Settings page calls the Rust `get_system_info` command through Tauri IPC. Browser mode shows that this information is available in the desktop application.

Phase 2.1 adds only the desktop foundation and system-information command. Cloud authentication, transfers, filesystem access, rclone, WinFsp, and drive mounting remain out of scope; existing mock UI behavior is retained.

## Windows prerequisites

- Node.js and npm
- Rust's stable MSVC toolchain
- Microsoft C++ Build Tools (Desktop development with C++)
- Microsoft Windows 10/11 SDK
- WebView2 Runtime (normally present on supported Windows installations)

Keep the checkout at `D:\CloudVault`. `.npmrc` sets npm's cache to `D:\CloudVault\.npm-cache`; the Tauri wrapper sets the Cargo registry/cache to `D:\CloudVault\.cargo-home`; the Rust target directory is `D:\CloudVault\target`; and the frontend output is `D:\CloudVault\dist`. `node_modules` is in the checkout.

Node.js, Git, the Rust toolchain installed by rustup, and Visual Studio/Windows SDK are Windows-managed tools currently installed under `C:\Program Files\nodejs`, `C:\Program Files\Git`, `C:\Users\ajjan\.rustup`, `C:\Users\ajjan\.cargo\bin`, and `C:\Program Files`. Their installation locations are controlled by those tools and are not project files. The Tauri commands set `CARGO_HOME` to D for project-specific downloaded crates and build cache.

## Setup and development

Run these commands from `D:\CloudVault`:

```powershell
npm install
npm run dev
```

The browser app is served at `http://localhost:3000`. To open the native window:

```powershell
npm run tauri:dev
```

## Production builds

```powershell
npm run build
npm run tauri:build
```

The Tauri build creates a Windows NSIS installer under `D:\CloudVault\target\release\bundle\nsis`.

## Native IPC

`src-tauri/src/lib.rs` registers `get_system_info`, which returns the operating system, architecture, and Rust package version. `src/components/settings/NativeSystemInfo.tsx` calls it with `invoke` from `@tauri-apps/api/core`, displays the returned values, and shows IPC errors in the Settings page.

## Validation record

Validation results from the Phase 2.1 Windows environment:

- `npm install` — passed; installed the project and Tauri packages with no reported vulnerabilities.
- `npm run build` — passed; Vite produced the production frontend. Vite reports the existing app bundle exceeds its 500 kB advisory threshold.
- `npm run lint` — passed (`tsc --noEmit`).
- `cargo check --manifest-path src-tauri\Cargo.toml` — passed for `x86_64-pc-windows-msvc`.
- `npm run tauri:dev` — passed; the Vite server and Windows CloudVault window launched.
- IPC smoke check — passed in the desktop Settings page; Rust returned `windows`, `x86_64`, and `0.1.2-phase1` through `get_system_info`.
- `npm run tauri:build` — passed; produced `target\release\bundle\nsis\CloudVault_0.1.2-phase1_x64-setup.exe` (1.99 MiB).
