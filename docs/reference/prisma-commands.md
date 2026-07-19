# Prisma CLI 命令参考

> **来源**：本地安装 Prisma 7.8.0 的 `--help` 输出 + [Prisma CLI Reference](https://www.prisma.io/docs/orm/reference/prisma-cli-reference)
>
> 每个命令的选项和示例均以 `prisma <command> --help` 实际输出为准。

---

## 命令总览

来自 `prisma --help`：

| 命令        | 说明                                |
| ----------- | ----------------------------------- |
| `init`      | 初始化 Prisma 项目                  |
| `bootstrap` | 引导 Prisma Postgres 项目           |
| `dev`       | 启动本地 Prisma Postgres 开发服务器 |
| `generate`  | 生成 artifact（如 Prisma Client）   |
| `db`        | 管理数据库 schema 和生命周期        |
| `migrate`   | 管理数据库迁移                      |
| `studio`    | 浏览器数据管理界面                  |
| `validate`  | 校验 Prisma schema                  |
| `format`    | 格式化 Prisma schema                |
| `version`   | 输出版本信息                        |
| `debug`     | 输出调试信息                        |
| `platform`  | Prisma Data Platform 命令           |
| `postgres`  | 管理 Prisma Postgres 数据库         |
| `mcp`       | 启动 MCP 服务器供 AI 工具使用       |

本文档聚焦日常使用频率最高的命令。`bootstrap`、`dev`、`platform`、`postgres`、`mcp` 属于 Prisma Postgres 云服务生态，仅在下表中列出概要。

---

## 通用命令

### `prisma init`

```
prisma init
prisma init --datasource-provider postgresql
prisma init --db                        # 托管 Prisma Postgres
prisma init --url "postgresql://..."     # 自定义连接串
prisma init --with-model                 # 包含示例 model
```

选项：`--db`、`--datasource-provider`、`--generator-provider`、`--preview-feature`、`--output`、`--url`、`--with-model`

### `prisma generate`

```
prisma generate
prisma generate --watch                  # 监听 schema 变化
prisma generate --sql                    # 生成 typed SQL 模块
prisma generate --generator client1 --generator client2
prisma generate --no-hints               # 隐藏提示
prisma generate --require-models         # 无 model 时报错
```

选项：`--config`、`--schema`、`--sql`、`--watch`、`--generator`、`--no-hints`、`--require-models`

### `prisma version`

```
prisma version
prisma version --json
```

### `prisma format`

```
prisma format
prisma format --schema=./schema.prisma
```

### `prisma validate`

```
prisma validate
prisma validate --schema=./schema.prisma
```

---

## 数据库命令

### `prisma db pull`

从数据库反向生成 schema（introspection）。

```
prisma db pull
prisma db pull --force                  # 覆盖已有 schema
prisma db pull --print                  # 打印到 stdout
prisma db pull --composite-type-depth=2 # MongoDB 嵌入深度
```

选项：`--config`、`--schema`、`--url`、`--force`、`--print`、`--composite-type-depth`、`--schemas`、`--local-d1`

### `prisma db push`

将 schema 直接推到数据库，**不产生迁移文件**。

```
prisma db push
prisma db push --skip-generate
prisma db push --accept-data-loss
prisma db push --force-reset            # 危险：清空数据库
```

选项：`--config`、`--skip-generate`、`--accept-data-loss`、`--force-reset`

### `prisma db seed`

执行 `package.json` 中 `prisma.seed` 指向的脚本。

```
prisma db seed
prisma db seed -- --arg1 value1         # 传递自定义参数
```

选项：`--config`

配置方式：

```json
{ "prisma": { "seed": "tsx prisma/seed.ts" } }
```

### `prisma db execute`

执行任意 SQL 文件，不受迁移系统管理。

```
prisma db execute --file ./script.sql
echo 'TRUNCATE TABLE dev;' | prisma db execute --stdin
```

选项：`--config`、`--file`（与 `--stdin` 互斥）

### `prisma studio`

浏览器数据管理界面。

```
prisma studio
prisma studio --port 5555
prisma studio --browser none
prisma studio --url "postgresql://user:pass@localhost:5432/db"
```

选项：`-p, --port`、`-b, --browser`、`--config`、`--url`

---

## 迁移命令

### `prisma migrate dev`

创建并应用迁移文件。**仅开发环境**。

```
prisma migrate dev
prisma migrate dev --name add_users
prisma migrate dev --create-only        # 只生成文件，不应用
prisma migrate dev --schema=./schema.prisma
```

选项：`--config`、`--schema`、`--url`、`-n, --name`、`--create-only`

**工作流程**：对比 schema 与迁移历史 → 生成 SQL → shadow 试跑 → 应用 → seed → generate

### `prisma migrate deploy`

**生产环境**专用。不对比 schema、不生成迁移，仅执行未应用迁移。

```
prisma migrate deploy
prisma migrate deploy --schema=./schema.prisma
```

选项：`--config`、`--schema`

|           | `migrate dev` | `migrate deploy` |
| --------- | ------------- | ---------------- |
| 生成迁移  | Yes           | No               |
| shadow db | 需要          | 不需要           |
| 自动 seed | Yes           | No               |
| 使用场景  | 开发          | 生产/CI          |

### `prisma migrate diff`

比较两端差异，输出 SQL，**不执行**。

#### 两端来源（来自 `prisma migrate diff --help`）

| 参数                       | 说明                                |
| -------------------------- | ----------------------------------- |
| `--from-schema <path>`     | schema 文件内的 datamodel           |
| `--to-schema <path>`       | schema 文件内的 datamodel           |
| `--from-migrations <path>` | 迁移目录                            |
| `--to-migrations <path>`   | 迁移目录                            |
| `--from-config-datasource` | 使用 config 文件中的 datasource URL |
| `--to-config-datasource`   | 使用 config 文件中的 datasource URL |
| `--from-empty`             | 空白 datamodel                      |
| `--to-empty`               | 空白 datamodel                      |

**注意**：Prisma 7.x 移除了 `--*-schema-datamodel` 和 `--*-datasource`，改为 `--*-schema` 和 `--*-config-datasource`。没有 `--from-url` 或 `--to-url` 参数。

输出控制：`--script`、`--exit-code`、`-o, --output`

#### 示例（来自 `--help`）

```
# config 中的 datasource → schema 文件
prisma migrate diff \
  --from-config-datasource \
  --to-schema=next_datamodel.prisma \
  --script

pnpm prisma migrate diff --from-config-datasource --to-schema=prisma/schema.prisma --script

# schema 文件 → config 中的 datasource
prisma migrate diff \
  --from-schema=next_datamodel.prisma \
  --to-config-datasource \
  --script

# 迁移目录 → config 中的 datasource（检测生产线热修复）
prisma migrate diff \
  --from-migrations ./migrations \
  --to-config-datasource \
  --script

# 通过管道送入 db execute 执行
prisma migrate diff \
  --from-[...] --to-[...] --script \
  | prisma db execute --stdin --url="$DATABASE_URL"

# 检测差异（有差异返回 exit code 2）
prisma migrate diff \
  --exit-code \
  --from-[...] --to-[...]
```

### `prisma migrate resolve`

手动标记迁移状态，**不执行 SQL**。

```
prisma migrate resolve --applied 20260530135042
prisma migrate resolve --rolled-back 20260530135042
```

选项：`--config`、`--schema`、`--applied`、`--rolled-back`

### `prisma migrate status`

查看迁移状态。

```
prisma migrate status
prisma migrate status --schema=./schema.prisma
```

选项：`--config`、`--schema`

### `prisma migrate reset`

清空数据库并重新应用所有迁移。

```
prisma migrate reset
prisma migrate reset --force            # 跳过确认
```

选项：`--config`、`--schema`、`-f, --force`

---

## 7.x 新增命令简要

| 命令        | 说明                              |
| ----------- | --------------------------------- |
| `bootstrap` | 引导 Prisma Postgres 项目         |
| `dev`       | 启动本地 Prisma Postgres 开发实例 |
| `debug`     | 输出 Prisma 调试信息              |
| `platform`  | Prisma Data Platform 相关操作     |
| `postgres`  | 管理云托管 PostgreSQL 数据库      |
| `mcp`       | 启动 MCP 服务器供 AI 编程工具使用 |

---

## 诊断流程

### `current transaction is aborted`

迁移中第一条语句失败（对象已存在），事务中止。

```
# 查残留
psql -c "SELECT typname FROM pg_type WHERE typtype = 'e';"

# 清理
echo 'DROP TYPE IF EXISTS "BucketType" CASCADE;' | prisma db execute --stdin

# 标记
prisma migrate resolve --applied 20260530135042
```

### db push 后切回 migrate dev

```
prisma migrate status
prisma migrate resolve --applied 20260510093204
prisma migrate resolve --applied 20260427163133
prisma migrate dev --name new_changes
```

### 检测数据库漂移

```
prisma migrate diff \
  --from-migrations prisma/migrations \
  --to-config-datasource \
  --script
# 有输出 → 存在 drift
```

---

## 命令速查表

| 命令              | 分类      | 生成迁移 | 变更数据库 | 生产可用 |
| ----------------- | --------- | -------- | ---------- | -------- |
| `init`            | 通用      | -        | -          | -        |
| `generate`        | 通用      | -        | -          | 是       |
| `version`         | 通用      | -        | -          | 是       |
| `format`          | 通用      | -        | -          | -        |
| `validate`        | 通用      | -        | -          | 是       |
| `studio`          | 数据库    | -        | -          | -        |
| `db pull`         | 数据库    | -        | -          | -        |
| `db push`         | 数据库    | -        | 是         | 否       |
| `db execute`      | 数据库    | -        | 是         | 是       |
| `db seed`         | 数据库    | -        | 是         | 是       |
| `migrate dev`     | 迁移      | 是       | 是         | 否       |
| `migrate deploy`  | 迁移      | -        | 是         | **是**   |
| `migrate diff`    | 迁移      | -        | -          | 是       |
| `migrate resolve` | 迁移      | -        | 是*        | 是       |
| `migrate status`  | 迁移      | -        | -          | 是       |
| `migrate reset`   | 迁移      | -        | 是         | 否       |
| `bootstrap`       | Postgres  | -        | -          | -        |
| `dev`             | Postgres  | -        | -          | -        |
| `debug`           | 通用      | -        | -          | 是       |
| `platform`        | 平台      | -        | -          | -        |
| `postgres`        | Postgres  | -        | -          | -        |
| `mcp`             | AI        | -        | -          | -        |

> *仅写 `_prisma_migrations` 表
