# CloudVault

CloudVault is a React and TypeScript desktop interface for managing cloud storage. The existing Vite application remains usable in a browser. The Windows desktop shell uses Tauri 2 and a Rust backend for native commands.

## Architecture

- `src/` contains the React UI, page routing, shared state, styling, and current demo services.
- `src-tauri/` contains the Tauri 2 application, Rust commands, Windows installer settings, and desktop capabilities.
- `vite.config.ts` and `src-tauri/tauri.conf.json` connect Vite's development server on port 3000 with the Tauri window; production bundles use Vite's `dist/` output.
- The Settings page calls the Rust `get_system_info` command through Tauri IPC. Browser mode shows that this information is available in the desktop application.

The native desktop foundation uses Tauri IPC for Rust commands. Existing simulated cloud-provider profiles remain part of the UI; the local WinFsp drive is a separate, real Windows filesystem backed only by a fixed directory in this checkout.

## Windows prerequisites

- Node.js and npm
- Rust's stable MSVC toolchain
- Microsoft C++ Build Tools (Desktop development with C++)
- Microsoft Windows 10/11 SDK
- WebView2 Runtime (normally present on supported Windows installations)
- WinFsp 2.x runtime for mounting a drive (this checkout was inspected with WinFsp 2.2)
- `libclang.dll` for the `winfsp-sys` bindgen build step. Keep a portable copy under `D:\CloudVault\.tools\libclang`; no machine-wide LLVM install is required.

Keep the checkout at `D:\CloudVault`. `.npmrc` sets npm's cache to `D:\CloudVault\.npm-cache`; the Tauri wrapper sets the Cargo registry/cache to `D:\CloudVault\.cargo-home`; the Rust target directory is `D:\CloudVault\target`; and the frontend output is `D:\CloudVault\dist`. `node_modules` is in the checkout.

Node.js, Git, the Rust toolchain installed by rustup, Visual Studio/Windows SDK, WebView2, and WinFsp are Windows-managed tools that may remain installed under C:. Their installation locations are controlled by those tools and are not project files. The Tauri wrapper sets `CARGO_HOME` to D for project-specific downloaded crates and build cache. Rustup itself remains under the user profile on C: because it is managed by rustup.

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

## Local virtual drive (Phase 2.2)

The Tauri Rust backend owns a single `FileSystemHost<LocalFilesystem, CoarseGuard>` in application state. It mounts on request and unmounts on explicit Unmount or Tauri's final Exit event. There is no separate host process, Windows service, named pipe, Launcher registration, registry write, elevation helper, or mount persistence across application launches. Reopen CloudVault and mount again.

The default letter is `Z:` and `D:` is reserved for backing storage. Data lives under `D:\CloudVault\data\virtual-drive`, created at first mount and preserved after unmount. The frontend gets mount state and free letters from the Rust manager. The filesystem supports basic directory listing, file creation/read/write, directory creation, rename, deletion, metadata, and volume information. It rejects traversal, alternate data streams, reserved Windows names, and reparse points. Cloud-provider profiles and cloud authentication/synchronization are not connected.

The backend loads the installed WinFsp runtime from the existing installation and uses the current CloudVault user's process token. It does not request elevation or change WinFsp machine settings. Mount failures are returned to the UI as errors; CloudVault does not elevate.

### Runtime verification

The user reports installing the latest NSIS build at `D:\CloudVault-Installed` and manually verifying the native My Cloud Drives UI, Mount, File Explorer visibility, file operations, Unmount, backing-data persistence after unmount, automatic unmount on application close, and remount after reopening. These are user-reported runtime results; they were not independently repeated during the command-line validation below. Persistence through application uninstall has not been tested.

For the bindgen prerequisite, download the Windows x64 native libclang runtime NuGet package into `.tools\libclang`, extract `runtimes/win-x64/native/libclang.dll`, then set `$env:LIBCLANG_PATH` to that extracted directory for Cargo commands. The crate's bindgen step also needs the local WinFsp headers bundled by `winfsp-sys`; no project source or generated artifact is stored outside D:.

Troubleshooting:

- If mount reports that a letter is already in use, choose an available letter or unmount the existing CloudVault drive first.
- If WinFsp cannot be loaded, verify the WinFsp 2.x runtime is installed and restart the app.
- If Cargo reports that it cannot find `libclang`, set `LIBCLANG_PATH` to the D: project-local directory containing `libclang.dll`.
- The current filesystem does not implement cloud synchronization, security descriptor editing, named streams, extended attributes, or reparse points. Filesystem data is local only.

## Native IPC

`src-tauri/src/lib.rs` registers `get_system_info`, which returns the operating system, architecture, and Rust package version. `src/components/settings/NativeSystemInfo.tsx` calls it with `invoke` from `@tauri-apps/api/core`, displays the returned values, and shows IPC errors in the Settings page.

## Validation record

Phase 2.2 changes remain uncommitted. Validation on the simplified in-process implementation:

- `npm install` — passed before the architecture change; npm reported three lifecycle scripts not covered by its current allow-scripts policy.
- `npm run lint` — passed (`tsc --noEmit`).
- `npm run build` — passed; Vite reported the existing 814 kB minified JavaScript chunk warning.
- `cargo fmt --manifest-path src-tauri\\Cargo.toml --check` — passed.
- `cargo check --manifest-path src-tauri\\Cargo.toml` — passed.
- `cargo test --manifest-path src-tauri\\Cargo.toml` — passed: 3 unit tests, 0 failed. The linker emitted a delay-load warning for WinFsp.
- `npm run tauri:dev` — previously launched CloudVault successfully.
- User-reported runtime verification — the latest installer was installed at `D:\CloudVault-Installed`; the user confirmed My Cloud Drives UI, mount and File Explorer visibility, file operations, unmount, data persistence after unmount, automatic unmount on close, and remount after reopening.
- `npm run tauri:build` — passed and produced the x64 NSIS installer at `D:\CloudVault\target\release\bundle\nsis\CloudVault_0.1.2-phase1_x64-setup.exe` (2.01 MiB), containing the release executable and Vite production assets built from this checkout.
- Installer upgrade and uninstall data preservation have not been runtime tested.
- No elevation, service, registry write, or Windows system setting change was made.
