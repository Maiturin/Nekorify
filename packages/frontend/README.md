# @nekorify/frontend

Nekorify 的前端界面，基于 Vue 3 + Vite + Tailwind CSS。

## 技术栈

- **框架**: Vue 3 (Composition API)
- **状态管理**: Pinia
- **路由**: Vue Router
- **UI**: Tailwind CSS + reka-ui + Lucide Icons
- **构建工具**: Vite

## 目录结构

```
src/
├── components/      # 通用组件
│   └── ui/          # shadcn-vue UI 组件（禁止手动修改）
├── composables/     # 组合式函数
├── stores/          # Pinia 状态管理
├── view/            # 页面视图
├── router/          # 路由配置
├── App.vue          # 根组件
└── main.ts          # 入口文件
public/              # 静态资源
```

## 本地开发

```bash
# 安装依赖（在仓库根目录执行）
pnpm install

# 启动开发服务器
pnpm --filter @nekorify/frontend dev
```
