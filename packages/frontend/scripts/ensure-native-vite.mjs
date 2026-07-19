import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import net from 'node:net';

const port = 5173;
const loopbackHosts = ['127.0.0.1', '::1'];
const originFor = (host) => `http://${host.includes(':') ? `[${host}]` : host}:${port}`;
const projectDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const viteBinary = resolve(projectDirectory, 'node_modules/vite/bin/vite.js');

const isPortOpen = (host) =>
    new Promise((resolvePort) => {
        const socket = net.createConnection({ host, port });

        socket.once('connect', () => {
            socket.destroy();
            resolvePort(true);
        });
        socket.once('error', () => resolvePort(false));
        socket.setTimeout(1_000, () => {
            socket.destroy();
            resolvePort(false);
        });
    });

const isViteServer = async (origin) => {
    const response = await fetch(`${origin}/@vite/client`, {
        signal: AbortSignal.timeout(1_000),
    });
    const client = await response.text();

    return response.ok && client.includes('import');
};

const activeHost = (
    await Promise.all(
        loopbackHosts.map(async (host) => ((await isPortOpen(host)) ? host : undefined))
    )
).find(Boolean);

if (activeHost) {
    const origin = originFor(activeHost);

    if (!(await isViteServer(origin))) {
        throw new Error(`端口 ${port} 已被非 Vite 服务占用；请停止该服务后再启动原生端开发。`);
    }

    console.log(`[native] 正在复用 ${origin} 的 Vite 开发服务器。`);
} else {
    console.log('[native] 正在启动 http://localhost:5173 的 Vite 开发服务器。');

    const vite = spawn(process.execPath, [viteBinary, '--mode', 'native'], {
        cwd: projectDirectory,
        env: process.env,
        stdio: 'inherit',
    });

    for (const signal of ['SIGINT', 'SIGTERM']) {
        process.on(signal, () => vite.kill(signal));
    }

    vite.on('exit', (code) => {
        process.exitCode = code ?? 1;
    });
}
