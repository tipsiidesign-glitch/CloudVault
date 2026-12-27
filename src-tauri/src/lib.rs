use std::sync::Mutex;
use tauri::{Manager, RunEvent, State};

mod virtual_drive;

use virtual_drive::manager::{LocalDriveStatus, MountManager};

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct SystemInfo {
    operating_system: String,
    architecture: String,
    app_version: String,
}

#[tauri::command]
fn get_system_info() -> SystemInfo {
    SystemInfo {
        operating_system: std::env::consts::OS.to_string(),
        architecture: std::env::consts::ARCH.to_string(),
        app_version: env!("CARGO_PKG_VERSION").to_string(),
    }
}

#[tauri::command]
fn get_local_drive_status(
    manager: State<'_, Mutex<MountManager>>,
) -> Result<LocalDriveStatus, String> {
    manager
        .lock()
        .map_err(|_| "The virtual-drive state lock is unavailable.".to_string())?
        .status()
}

#[tauri::command]
fn mount_local_drive(
    manager: State<'_, Mutex<MountManager>>,
    drive_letter: String,
) -> Result<LocalDriveStatus, String> {
    manager
        .lock()
        .map_err(|_| "The virtual-drive state lock is unavailable.".to_string())?
        .mount_local_drive(&drive_letter)
}

#[tauri::command]
fn unmount_local_drive(
    manager: State<'_, Mutex<MountManager>>,
) -> Result<LocalDriveStatus, String> {
    manager
        .lock()
        .map_err(|_| "The virtual-drive state lock is unavailable.".to_string())?
        .unmount_local_drive()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .manage(Mutex::new(MountManager::default()))
        .invoke_handler(tauri::generate_handler![
            get_system_info,
            get_local_drive_status,
            mount_local_drive,
            unmount_local_drive
        ])
        .build(tauri::generate_context!())
        .expect("could not build CloudVault");

    app.run(|app_handle, event| {
        if let RunEvent::Exit = event {
            let manager = app_handle.state::<Mutex<MountManager>>();
            if let Ok(mut manager) = manager.lock() {
                manager.unmount_on_exit();
            };
        }
    });
}
