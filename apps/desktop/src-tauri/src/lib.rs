use serde::Serialize;
use std::env;
use std::fs::{self, OpenOptions};
use std::io::{BufRead, BufReader};
#[cfg(unix)]
use std::os::unix::fs::{OpenOptionsExt, PermissionsExt};
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Mutex;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem, Submenu};
use tauri::{AppHandle, Manager, RunEvent, Runtime, State};

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

#[derive(Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
struct StartupStatus {
    url: Option<String>,
    error: Option<String>,
    log_path: Option<String>,
}

#[derive(Default)]
struct DesktopState {
    status: Mutex<StartupStatus>,
    child: Mutex<Option<Child>>,
    generation: AtomicU64,
}

#[tauri::command]
fn bridge_status(state: State<'_, DesktopState>) -> StartupStatus {
    state
        .status
        .lock()
        .map(|status| status.clone())
        .unwrap_or_else(|_| StartupStatus {
            error: Some("桌面启动状态不可用。".into()),
            ..StartupStatus::default()
        })
}

#[tauri::command]
fn restart_bridge(app: AppHandle) -> Result<(), String> {
    stop_bridge(&app);
    if let Some(state) = app.try_state::<DesktopState>() {
        if let Ok(mut status) = state.status.lock() {
            *status = StartupStatus::default();
        }
    }
    let result = start_bridge(&app);
    if let Err(error) = &result {
        set_startup_status(
            &app,
            StartupStatus {
                error: Some(error.clone()),
                log_path: user_home()
                    .ok()
                    .map(|home| app_log_path(&home).display().to_string()),
                ..StartupStatus::default()
            },
        );
    }
    result
}

fn user_home() -> Result<PathBuf, String> {
    env::var_os("USERPROFILE")
        .or_else(|| env::var_os("HOME"))
        .map(PathBuf::from)
        .ok_or_else(|| "无法找到当前用户目录。".to_string())
}

fn user_data_dir(home: &Path) -> PathBuf {
    if cfg!(target_os = "macos") {
        home.join("Library")
            .join("Application Support")
            .join("SagerNote")
    } else {
        home.join(".sagernote")
    }
}

fn development_data_dir(home: &Path) -> PathBuf {
    if cfg!(target_os = "macos") {
        home.join("Library")
            .join("Application Support")
            .join("SagerNote Development")
    } else {
        home.join(".sagernote-development")
    }
}

fn app_log_path(home: &Path) -> PathBuf {
    if cfg!(debug_assertions) {
        if let Some(path) = env::var_os("SAGERNOTE_LOG_PATH") {
            return PathBuf::from(path);
        }
        return development_data_dir(home).join("desktop-app.log");
    }
    if cfg!(target_os = "macos") {
        home.join("Library")
            .join("Logs")
            .join("SagerNote")
            .join("desktop-app.log")
    } else {
        user_data_dir(home).join("windows-app.log")
    }
}

fn create_private_directory(path: &Path) -> Result<(), String> {
    fs::create_dir_all(path).map_err(|error| format!("无法创建本机资料目录：{error}"))?;
    #[cfg(unix)]
    fs::set_permissions(path, fs::Permissions::from_mode(0o700))
        .map_err(|error| format!("无法限制本机资料目录权限：{error}"))?;
    Ok(())
}

fn resource_root(app: &AppHandle) -> Result<PathBuf, String> {
    if cfg!(debug_assertions) {
        if let Some(root) = env::var_os("SAGERNOTE_RESOURCE_ROOT") {
            return Ok(PathBuf::from(root));
        }
    }
    app.path()
        .resource_dir()
        .map(|directory| directory.join("resources"))
        .map_err(|error| format!("无法找到应用资源目录：{error}"))
}

fn node_runtime(root: &Path) -> Result<PathBuf, String> {
    let bundled = root
        .join("runtime")
        .join(if cfg!(windows) { "node.exe" } else { "node" });
    if bundled.is_file() {
        return Ok(bundled);
    }
    if cfg!(debug_assertions) {
        if let Some(runtime) = env::var_os("SAGER_NODE_BINARY") {
            return Ok(PathBuf::from(runtime));
        }
    }
    Err(format!(
        "找不到随应用打包的 Node 运行时：{}",
        bundled.display()
    ))
}

fn set_startup_status(app: &AppHandle, status: StartupStatus) {
    if let Some(state) = app.try_state::<DesktopState>() {
        if let Ok(mut current) = state.status.lock() {
            *current = status;
        }
    }
}

fn set_reader_status(app: &AppHandle, generation: u64, status: StartupStatus) {
    if let Some(state) = app.try_state::<DesktopState>() {
        if state.generation.load(Ordering::SeqCst) == generation {
            if let Ok(mut current) = state.status.lock() {
                *current = status;
            }
        }
    }
}

fn start_bridge(app: &AppHandle) -> Result<(), String> {
    let root = resource_root(app)?;
    let script = root.join("prototype").join("bridge").join("bridge.cjs");
    if !script.is_file() {
        let error = format!("找不到本机桥接程序：{}", script.display());
        set_startup_status(
            app,
            StartupStatus {
                error: Some(error.clone()),
                ..StartupStatus::default()
            },
        );
        return Err(error);
    }

    let home = user_home()?;
    let data_dir = user_data_dir(&home);
    let database = if cfg!(debug_assertions) {
        env::var_os("SAGERNOTE_DB_PATH")
            .map(PathBuf::from)
            .unwrap_or_else(|| development_data_dir(&home).join("canvas.sqlite"))
    } else {
        data_dir.join("canvas.sqlite")
    };
    if let Some(parent) = database.parent() {
        create_private_directory(parent)?;
    }
    let log_path = app_log_path(&home);
    if let Some(parent) = log_path.parent() {
        create_private_directory(parent)?;
    }
    let mut log_options = OpenOptions::new();
    log_options.create(true).append(true);
    #[cfg(unix)]
    log_options.mode(0o600);
    let log_file = log_options
        .open(&log_path)
        .map_err(|error| format!("无法打开启动日志：{error}"))?;
    #[cfg(unix)]
    fs::set_permissions(&log_path, fs::Permissions::from_mode(0o600))
        .map_err(|error| format!("无法限制启动日志权限：{error}"))?;
    let stderr = log_file
        .try_clone()
        .map(Stdio::from)
        .unwrap_or_else(|_| Stdio::null());
    let runtime = node_runtime(&root)?;

    let mut command = Command::new(&runtime);
    command
        .arg(&script)
        .arg("serve")
        .arg("--db")
        .arg(&database)
        .arg("--port")
        .arg("0")
        .current_dir(&root)
        .env("SAGER_DESKTOP", "1")
        .env(
            "SAGER_DESKTOP_PLATFORM",
            if cfg!(target_os = "macos") {
                "macos"
            } else {
                "windows"
            },
        )
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(stderr);
    #[cfg(windows)]
    command.creation_flags(CREATE_NO_WINDOW);

    let mut child = command.spawn().map_err(|error| {
        let message = format!("无法启动 Node 运行时 {}：{error}", runtime.display());
        set_startup_status(
            app,
            StartupStatus {
                error: Some(message.clone()),
                log_path: Some(log_path.display().to_string()),
                ..StartupStatus::default()
            },
        );
        message
    })?;
    let stdout = child
        .stdout
        .take()
        .ok_or_else(|| "无法读取本机服务启动状态。".to_string())?;
    if let Some(state) = app.try_state::<DesktopState>() {
        if let Ok(mut managed) = state.child.lock() {
            *managed = Some(child);
        }
        let generation = state
            .generation
            .fetch_add(1, Ordering::SeqCst)
            .wrapping_add(1);
        if let Ok(mut status) = state.status.lock() {
            *status = StartupStatus {
                log_path: Some(log_path.display().to_string()),
                ..StartupStatus::default()
            };
        }

        let handle = app.clone();
        let log_display = log_path.display().to_string();
        std::thread::spawn(move || {
            let mut reader = BufReader::new(stdout);
            let mut line = String::new();
            let ready = match reader.read_line(&mut line) {
                Ok(_) => line.trim().strip_prefix("SagerNote ").map(str::to_owned),
                Err(error) => {
                    set_reader_status(
                        &handle,
                        generation,
                        StartupStatus {
                            error: Some(format!("读取本机服务状态失败：{error}")),
                            log_path: Some(log_display.clone()),
                            ..StartupStatus::default()
                        },
                    );
                    None
                }
            };
            let valid_url =
                ready.filter(|url| url.starts_with("http://127.0.0.1:") && url.ends_with('/'));
            if let Some(url) = valid_url {
                set_reader_status(
                    &handle,
                    generation,
                    StartupStatus {
                        url: Some(url),
                        log_path: Some(log_display.clone()),
                        ..StartupStatus::default()
                    },
                );
            } else if line.trim().is_empty() {
                set_reader_status(
                    &handle,
                    generation,
                    StartupStatus {
                        error: Some("本机服务启动后立即退出。请检查运行日志。".into()),
                        log_path: Some(log_display.clone()),
                        ..StartupStatus::default()
                    },
                );
            } else {
                set_reader_status(
                    &handle,
                    generation,
                    StartupStatus {
                        error: Some("本机服务返回了无法识别的地址。".into()),
                        log_path: Some(log_display.clone()),
                        ..StartupStatus::default()
                    },
                );
            }

            loop {
                line.clear();
                match reader.read_line(&mut line) {
                    Ok(0) | Err(_) => break,
                    Ok(_) => {}
                }
            }
            if let Some(state) = handle.try_state::<DesktopState>() {
                if state.generation.load(Ordering::SeqCst) == generation {
                    let _ = state.status.lock().map(|mut status| {
                        status.url = None;
                        status.error = Some("本机资料服务已停止。检查日志后重试连接。".into());
                        status.log_path = Some(log_display);
                    });
                }
            }
        });
    }
    Ok(())
}

fn stop_bridge(app: &AppHandle) {
    if let Some(state) = app.try_state::<DesktopState>() {
        state.generation.fetch_add(1, Ordering::SeqCst);
        if let Ok(mut child_slot) = state.child.lock() {
            if let Some(mut child) = child_slot.take() {
                let _ = child.kill();
                let _ = child.wait();
            }
        }
    }
}

fn build_menu<R: Runtime>(app: &AppHandle<R>) -> tauri::Result<Menu<R>> {
    let new = MenuItem::with_id(app, "new", "新建…", true, Some("CmdOrCtrl+N"))?;
    let save = MenuItem::with_id(app, "save", "保存当前笔记", true, Some("CmdOrCtrl+S"))?;
    let backup = MenuItem::with_id(app, "backup", "备份与恢复…", true, None::<&str>)?;
    let settings = MenuItem::with_id(app, "settings", "设置…", true, None::<&str>)?;
    let quit = PredefinedMenuItem::quit(app, Some("退出 SagerNote"))?;
    let close_window = PredefinedMenuItem::close_window(app, Some("关闭窗口"))?;
    let file = if cfg!(target_os = "macos") {
        let separator = PredefinedMenuItem::separator(app)?;
        Submenu::with_items(
            app,
            "文件",
            true,
            &[&new, &save, &backup, &settings, &separator, &close_window],
        )?
    } else {
        let separator = PredefinedMenuItem::separator(app)?;
        Submenu::with_items(
            app,
            "文件",
            true,
            &[&new, &save, &backup, &settings, &separator, &quit],
        )?
    };

    let search = MenuItem::with_id(app, "search", "搜索画板和资料…", true, Some("CmdOrCtrl+K"))?;
    let board = MenuItem::with_id(app, "board", "画板", true, None::<&str>)?;
    let library = MenuItem::with_id(app, "library", "资料库", true, None::<&str>)?;
    let view = if cfg!(target_os = "macos") {
        let fullscreen = PredefinedMenuItem::fullscreen(app, Some("进入全屏"))?;
        Submenu::with_items(
            app,
            "视图",
            true,
            &[
                &search,
                &PredefinedMenuItem::separator(app)?,
                &board,
                &library,
                &PredefinedMenuItem::separator(app)?,
                &fullscreen,
            ],
        )?
    } else {
        Submenu::with_items(
            app,
            "视图",
            true,
            &[
                &search,
                &PredefinedMenuItem::separator(app)?,
                &board,
                &library,
            ],
        )?
    };

    let connect = MenuItem::with_id(app, "connect-agent", "连接 Agent…", true, None::<&str>)?;
    let agent = Submenu::with_items(app, "Agent", true, &[&connect])?;
    if cfg!(target_os = "macos") {
        let application = Submenu::with_items(
            app,
            "SagerNote",
            true,
            &[
                &PredefinedMenuItem::about(app, Some("关于 SagerNote"), None)?,
                &PredefinedMenuItem::separator(app)?,
                &PredefinedMenuItem::services(app, Some("服务"))?,
                &PredefinedMenuItem::separator(app)?,
                &PredefinedMenuItem::hide(app, Some("隐藏 SagerNote"))?,
                &PredefinedMenuItem::hide_others(app, Some("隐藏其他"))?,
                &PredefinedMenuItem::show_all(app, Some("显示全部"))?,
                &PredefinedMenuItem::separator(app)?,
                &quit,
            ],
        )?;
        let edit = Submenu::with_items(
            app,
            "编辑",
            true,
            &[
                &PredefinedMenuItem::undo(app, Some("撤销"))?,
                &PredefinedMenuItem::redo(app, Some("重做"))?,
                &PredefinedMenuItem::separator(app)?,
                &PredefinedMenuItem::cut(app, Some("剪切"))?,
                &PredefinedMenuItem::copy(app, Some("拷贝"))?,
                &PredefinedMenuItem::paste(app, Some("粘贴"))?,
                &PredefinedMenuItem::select_all(app, Some("全选"))?,
            ],
        )?;
        let window = Submenu::with_items(
            app,
            "窗口",
            true,
            &[
                &PredefinedMenuItem::minimize(app, Some("最小化"))?,
                &PredefinedMenuItem::maximize(app, Some("缩放"))?,
                &PredefinedMenuItem::separator(app)?,
                &close_window,
            ],
        )?;
        Menu::with_items(app, &[&application, &file, &edit, &view, &agent, &window])
    } else {
        Menu::with_items(app, &[&file, &view, &agent])
    }
}

fn dispatch_menu_action(app: &AppHandle, id: &str) {
    let allowed = [
        "new",
        "save",
        "backup",
        "settings",
        "search",
        "board",
        "library",
        "connect-agent",
    ];
    if !allowed.contains(&id) {
        return;
    }
    if let Some(window) = app.get_webview_window("main") {
        if let Ok(action) = serde_json::to_string(id) {
            let script = format!("window.dispatchEvent(new CustomEvent('sagernote:desktop-action',{{detail:{action}}}));");
            let _ = window.eval(&script);
        }
    }
}

pub fn run(context: tauri::Context<tauri::Wry>) {
    let app = tauri::Builder::default()
        .manage(DesktopState::default())
        .invoke_handler(tauri::generate_handler![bridge_status, restart_bridge])
        .menu(|app| build_menu(app))
        .on_menu_event(|app, event| dispatch_menu_action(app, event.id().as_ref()))
        .setup(|app| {
            if let Err(error) = start_bridge(app.handle()) {
                eprintln!("{error}");
                set_startup_status(
                    app.handle(),
                    StartupStatus {
                        error: Some(error),
                        log_path: user_home()
                            .ok()
                            .map(|home| app_log_path(&home).display().to_string()),
                        ..StartupStatus::default()
                    },
                );
            }
            Ok(())
        })
        .build(context)
        .expect("SagerNote desktop startup failed");

    app.run(|handle, event| {
        if matches!(event, RunEvent::Exit) {
            stop_bridge(handle);
        }
    });
}

#[cfg(test)]
mod tests {
    #[cfg(unix)]
    use super::create_private_directory;
    use super::{development_data_dir, user_data_dir};
    #[cfg(unix)]
    use std::os::unix::fs::PermissionsExt;
    use std::path::Path;

    #[test]
    fn stores_data_in_the_platform_user_directory() {
        let home = Path::new("test-home");
        if cfg!(target_os = "macos") {
            assert_eq!(
                user_data_dir(home),
                home.join("Library/Application Support/SagerNote")
            );
            assert_eq!(
                development_data_dir(home),
                home.join("Library/Application Support/SagerNote Development")
            );
        } else {
            assert_eq!(user_data_dir(home), home.join(".sagernote"));
            assert_eq!(
                development_data_dir(home),
                home.join(".sagernote-development")
            );
        }
    }

    #[cfg(unix)]
    #[test]
    fn restricts_desktop_data_directories_to_the_current_user() {
        let target = std::env::temp_dir().join(format!(
            "sagernote-private-dir-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .expect("system time should be after the Unix epoch")
                .as_nanos()
        ));
        create_private_directory(&target).expect("temporary directory should be created privately");
        let mode = std::fs::metadata(&target)
            .expect("temporary directory should be readable")
            .permissions()
            .mode()
            & 0o777;
        assert_eq!(mode, 0o700);
        std::fs::remove_dir(&target).expect("temporary test directory should be empty");
    }
}
