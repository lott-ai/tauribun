use std::path::PathBuf;
use tauri::Manager;
use tauri_plugin_log::{Target, TargetKind};

/// Get the log directory path (~/.tauribun/)
fn get_log_dir() -> PathBuf {
    dirs::home_dir()
        .expect("Failed to get home directory")
        .join(".tauribun")
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // Build the log plugin first so it can capture logs from other plugins
    let log_plugin = {
        let mut builder = tauri_plugin_log::Builder::default().level(log::LevelFilter::Info);

        if cfg!(debug_assertions) {
            // In development, log to stdout
            builder = builder.target(Target::new(TargetKind::Stdout));
        } else {
            // In production, log to ~/.tauribun/tauri.log
            let log_dir = get_log_dir();
            std::fs::create_dir_all(&log_dir).expect("Failed to create log directory");
            builder = builder.target(Target::new(TargetKind::Folder {
                path: log_dir,
                file_name: Some("tauri".into()),
            }));
        }

        builder.build()
    };

    tauri::Builder::default()
        .plugin(log_plugin) // Register log plugin first
        .plugin(tauri_plugin_window_state::Builder::new().build())
        .plugin(tauri_plugin_tauribun::init())
        .setup(|app| {
            log::info!("Tauribun application started");

            if cfg!(debug_assertions) {
                // Open devtools in debug builds
                if let Some(window) = app.get_webview_window("main") {
                    window.open_devtools();
                }
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
