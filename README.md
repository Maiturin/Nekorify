# Nekorify

Nekorify 是一个以 Vue 3 前端与 NestJS 后端组成的 pnpm 工作区项目。

## 技术栈

| 层级     | 技术                                   |
| -------- | -------------------------------------- |
| 前端     | Vue 3 + Vite + Tailwind CSS            |
| 后端     | NestJS + Fastify + Prisma              |
| 本地依赖 | PostgreSQL + Valkey + RustFS + Casdoor |

## 项目结构

```
├── packages/
│   ├── backend/          # NestJS 后端服务
│   ├── frontend/         # Vue 3 前端
│   └── native/           # Tauri 原生应用壳
├── .github/
│   └── workflows/        # CI/CD 流水线
├── pnpm-workspace.yaml   # 工作区配置
└── package.json          # 根包配置
```

## 快速开始

```bash
# 激活项目指定的 Node.js 版本（Windows NVM）
nvm use 22.20.0

# 安装依赖
pnpm install

# 复制本地环境模板，并启动本地依赖
Copy-Item packages/backend/secrets/env/.env.example.local packages/backend/secrets/env/.env.development.local
docker compose --env-file packages/backend/secrets/env/.env.development.local -f packages/backend/docker-compose.yml up -d

# 分别启动后端和前端（两个终端）
pnpm dev:backend
pnpm dev:frontend
```

## Tauri 原生端

原生应用壳位于 `packages/native/`，复用同一套 Vue 前端。开发和打包命令如下：

```bash
# 仅启动网页 Vite 开发服务器（http://localhost:5173）
pnpm dev:web

# 启动 Tauri 原生窗口；若网页 Vite 已在 5173 运行则复用它
pnpm dev:native

# 构建 Windows 安装包
pnpm build:native
```

根目录的虚拟 Cargo 工作区包含 `packages/native`，因此可直接在根目录执行 `cargo c`。VS Code 的 Rust Analyzer 已链接到 `packages/native/Cargo.toml`。

## 开发约定

- 包管理：仅使用 `pnpm`
- 提交规范：[Conventional Commits](https://www.conventionalcommits.org/zh-hans/)
- 代码风格：ESLint + Prettier，保存时自动格式化
- Git 钩子：pre-commit 自动执行 lint-staged，pre-push 自动运行测试

## 许可证

[AGPL-3.0](LICENSE)
