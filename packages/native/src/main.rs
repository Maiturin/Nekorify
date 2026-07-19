// 在 Windows 发布构建中禁止额外打开控制台窗口，请勿删除。
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    nekorify_native_lib::run();
}
