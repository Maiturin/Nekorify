import path from 'node:path';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ mode }) => {
    const isNativeDevelopment = mode === 'native';
    const host = isNativeDevelopment ? process.env.TAURI_DEV_HOST : undefined;

    return {
        // Tauri 运行 Vite 时保留 Rust 编译器输出。
        clearScreen: false,
        plugins: [vue(), tailwindcss()],
        resolve: {
            alias: {
                '@': path.resolve(__dirname, './src'),
            },
        },
        server: {
            // 两种模式共用稳定地址，方便 Tauri 复用网页模式的开发服务器。
            port: 5173,
            strictPort: isNativeDevelopment,
            host: host || false,
            hmr: host
                ? {
                      protocol: 'ws',
                      host,
                      port: 1421,
                  }
                : undefined,
        },
    };
});
