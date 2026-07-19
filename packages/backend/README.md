# @nekorify/backend

Nekorify 的后端服务，基于 NestJS + Fastify + Prisma。

## 技术栈

- **框架**: NestJS (Fastify 适配器)
- **数据库**: PostgreSQL + Prisma ORM
- **认证**: JWT (EC 算法) + HttpOnly Cookie
- **日志**: pino + nestjs-pino
- **API 文档**: Swagger / OpenAPI

## 目录结构

```
src/
├── common/          # 公共模块（异常、过滤器、拦截器、工具函数）
├── modules/         # 业务模块
├── config/          # 配置模块
├── constants/       # 常量定义
└── main.ts          # 入口文件
prisma/
├── schema.prisma    # 数据模型
└── migrations/      # 数据库迁移
test/                # 测试文件
```

## 本地开发

```bash
# 安装依赖（在仓库根目录执行）
pnpm install

# 启动本地开发服务器（热重载）
pnpm --filter @nekorify/backend start:local

# 数据库迁移
pnpm --filter @nekorify/backend db:migrate

# 运行测试
pnpm --filter @nekorify/backend test
```
