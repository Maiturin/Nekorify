---
title: "Nekorify MVP 产品需求文档"
document_type: "PRD"
version: "0.1.0"
status: "ready-for-agent"
project: "Nekorify"
language: "zh-CN"
feature_slug: "nekorify-mvp"
---

# Nekorify MVP 产品需求文档

Status: ready-for-agent

## Problem Statement

社团、团队和小型组织的知识通常在协作过程中产生：项目方案、培训资料、复盘、活动手册和技术经验会先以草稿和实时讨论的形式存在。现有文档工具能够支持编辑，但往往不能同时解决以下连续问题：

- 组织如何以明确的权限边界沉淀可协作维护的源文档；
- 多位成员如何可靠地在同一文档中实时编辑，而不将只读成员误当作可写成员；
- 内部协作文档如何被整理成稳定、可追溯、可版本化的发布内容；
- 已发布内容如何在组织内被发现，并在明确授权后跨组织流动；
- 读者如何复用公开知识，而不因此取得源文档、草稿、内部评论或 Space 的访问权。

当前仓库已经提供 Vue 3、NestJS、PostgreSQL/Prisma、Valkey KVS、RustFS S3 兼容对象存储、用户认证、Tauri 原生壳、应用侧栏和多标签页等基础设施，但尚未实现 Organization、Space、Document、实时协作、Publication 或 Discover 领域。若直接按完整愿景实现多层权限、用户自定义 Database、推荐系统、离线优先客户端和插件运行时，会在首个可验证闭环出现前耗尽工程投入。

本 MVP 要验证的产品假设是：组织成员是否愿意以 Nekorify 创建和协作维护知识；组织是否愿意将其中一部分内容发布为独立副本；其他成员和其他组织的成员是否能够在清晰边界下发现并复用这些副本。

## Solution

交付一个 Web-first 的端到端知识协作与发布闭环：

```text
登录
  → 进入 Organization
  → 在 Space 中创建并组织 Document
  → 两名成员实时协作编辑
  → 将一个 Document 版本发布为独立 Publication
  → 在组织 Discover 或跨组织 Plaza 发现并阅读 Publication
  → 复制 Publication 内容到有编辑权限的 Space，形成新的 Document
```

MVP 的用户可见概念保持为四层：

```text
Organization
└─ Space
   └─ Document（同时是页面树节点和协作源内容）

Document revision
└─ Publication
   └─ Publication Version（独立、不可变的公开副本）
```

其中，Space 是协作与默认权限边界；Document 是实时协作的源内容；Publication 是从 Document 版本生成的独立发布对象；Publication Version 是读者实际访问的冻结副本。Publication 保留来源信息，但绝不反向授予源 Space 或源 Document 的访问权。

MVP 仅支持两级发布范围：

| 发布范围 | 可阅读者 | 发现入口 |
| --- | --- | --- |
| `organization` | 当前 Organization 的已认证成员 | 当前 Organization 的 Discover |
| `platform` | 同一 Nekorify 平台的已认证用户 | Plaza |

`platform` 表示跨组织公开，不等同于匿名互联网公开；匿名 Public Portal 不属于本 MVP。

MVP 的成功标准是：在同一部署中准备两个 Organization 和至少三名用户后，能够稳定完成下面的闭环，并通过自动化端到端验证：

1. Owner 创建 Organization 与 Space，并将一名成员设为 Editor、另一名成员设为 Viewer。
2. Editor 创建有层级的 Document，并用基础块编辑器编辑和保存内容。
3. 两名 Editor 在同一 Document 中看到对方的实时变更和 Presence；Viewer 可以阅读但不能写入。
4. Editor 将当前 Document 发布为 `organization` Publication；组织内读者在 Discover 中看见并阅读冻结副本。
5. Editor 更新源 Document 后，已发布版本不变化；再次发布后生成新的 Publication Version。
6. 有发布权限的成员将 Publication 发布为 `platform`；另一 Organization 的已认证成员可在 Plaza 阅读，却不能打开源 Space 或源 Document。
7. 读者能按 Topic、Tag、最新发布时间检索公开内容，并将允许复制的 Publication 复制为自己有权限 Space 中的新 Document。

### MVP 信息架构

遵守“深层模型，浅层界面”原则。默认桌面和 Web 端只保留一个持久侧栏和当前内容区：

```text
Search
Home
Discover
Inbox

Spaces（扁平列表；展开当前 Space 的 Document 树）
```

- Document 编辑器默认只显示 Document 树与编辑面；Comments、Details、History 和 Publish 是按需打开的动作面板或页面，不是永久第三栏。
- Discover 是面向公开 Publication 的产品入口；其首版以列表或瀑布流承载查询结果，但瀑布流不是独立业务模型。
- Plaza 是 Discover 内清晰可辨的跨组织上下文，不是“当前组织内容 + 所有组织”的普通筛选器。

## User Stories

1. 作为新用户，我希望能注册、登录并保持已认证状态，以便进入 Nekorify 的组织协作环境。
2. 作为 Organization Owner，我希望创建一个 Organization，以便为成员、Space 和公开内容建立治理边界。
3. 作为 Organization Owner，我希望将已注册用户加入 Organization，以便他们能够参与组织内协作和 Discover。
4. 作为 Organization Owner，我希望创建 Space 并设置其名称和说明，以便为一个团队、项目或知识主题建立受控协作区。
5. 作为 Organization Owner，我希望为 Space 指定 Manager、Editor 和 Viewer，以便成员获得符合职责的默认能力。
6. 作为 Space Manager，我希望在当前 Space 中创建 Document，以便开始沉淀知识。
7. 作为 Editor，我希望在 Document 树中创建子 Document、展开或收起节点，并调整同级顺序，以便用自然层级组织知识。
8. 作为 Editor，我希望编辑标题、段落、标题块、无序/有序列表、任务列表、引用、代码块和链接，以便表达常见的知识内容而无需切换工具。
9. 作为 Editor，我希望刷新页面或重新打开 Document 后仍能看到已保存内容，以便确信知识已经被持久化。
10. 作为 Editor，我希望打开同一 Document 时自动加入协作会话，以便无需手动开启“协作模式”。
11. 作为同时编辑同一 Document 的成员，我希望看到其他编辑者的实时文本变更和在线 Presence，以便避免重复或冲突的工作。
12. 作为 Viewer，我希望阅读被授权 Space 中的 Document，但没有编辑控件且写入会被服务器拒绝，以便权限既清晰又可靠。
13. 作为暂时断线的 Editor，我希望恢复连接后与服务器状态重新同步，以便不会因普通网络中断丢失已确认的协作内容。
14. 作为 Editor，我希望从当前 Document 发起发布，并预览即将被复制的内容和元数据，以便区分内部草稿与公开文章。
15. 作为具备发布能力的成员，我希望为 Publication 设置标题、摘要、封面引用、Tag 和发布范围，以便让读者理解和发现内容。
16. 作为发布者，我希望将当前 Document 的确定版本发布为独立 Publication Version，以便源 Document 后续继续协作时不会静默改变读者已经看到的文章。
17. 作为发布者，我希望在源 Document 更新后明确看到“可重新发布”的状态，并主动生成新版本，以便控制公开内容何时更新。
18. 作为发布者，我希望能够查看 Publication 的来源 Document、来源 Organization、发布者、贡献者和版本号，以便维护内容可信度。
19. 作为 Organization 成员，我希望在当前 Organization 的 Discover 中按最新发布时间浏览 `organization` 范围的 Publication，以便发现本组织已经发布的资源。
20. 作为 Organization 成员，我希望按 Organization Topic、自由 Tag 与关键词过滤或搜索 Discover，以便快速定位所需资源。
21. 作为 Organization Owner，我希望维护少量正式的 Organization Topic，以便组织内分类可理解、可长期治理。
22. 作为平台运营者，我希望维护少量正式的 Global Topic，以便跨组织内容使用稳定、可共享的公共分类。
23. 作为发布者，我希望自由添加 Tag，以便描述正式 Topic 无需覆盖的技术、场景和长尾细节。
24. 作为发布者，我希望将跨组织 Publication 关联到已有 Global Topic，而不是将组织内部 Topic 自动复制到平台，以便避免平台分类命名空间被内部术语污染。
25. 作为另一 Organization 的已认证成员，我希望在 Plaza 中浏览 `platform` Publication，以便发现其他组织明确公开的知识。
26. 作为 Plaza 读者，我希望阅读跨组织 Publication 的内容、作者、贡献者、来源 Organization 和发布版本，以便判断内容是否可信和适用。
27. 作为 Plaza 读者，我希望无法通过来源信息打开不属于我的源 Space 或源 Document，以便跨组织发布不会泄露内部协作区。
28. 作为拥有目标 Space 编辑权的读者，我希望将可复用 Publication 复制为该 Space 中的新 Document，以便在保留来源信息的前提下继续编辑和本地化知识。
29. 作为复制内容的 Editor，我希望新 Document 与原 Publication 保留“复制自”来源关系，而不与原文档保持隐式双向同步，以便后续修改责任清晰。
30. 作为 Organization Owner，我希望归档已发布 Publication，使其不再出现在 Discover 或 Plaza，但不影响源 Document，以便安全撤回过时公开内容。
31. 作为使用键盘和辅助技术的成员，我希望能够通过可见焦点、语义标签和键盘操作完成主要流程，以便协作和发布能力不依赖鼠标。
32. 作为自托管部署者，我希望 MVP 在单个应用部署中可运行，以便先验证产品闭环而不必运营多集群协作和推荐基础设施。

## Implementation Decisions

### 范围和领域模型

- MVP 使用 `Organization → Space → Document` 作为协作域的唯一持久层级；不引入 `Workspace`、独立 `Page` 包装对象或多层 Space。用户界面的“页面”即一个 Document 树节点。
- Organization 是成员和组织级 Discover 的边界。Space 是协作、默认权限与 Document 树的边界。Document 是可协作的源内容。
- MVP 的直接成员关系最小化为：Organization `owner` / `member`，以及 Space `manager` / `editor` / `viewer`。Organization Owner 对本 Organization 中的 Space 管理具有最高能力；Space Manager 管理当前 Space 的成员和 Document 树；Editor 可创建和编辑 Document；Viewer 只读。
- 权限判定必须由服务器用于 HTTP、WebSocket 建连、协作 update、发布、Discover、Plaza、复制和归档。前端仅依据服务器返回的能力隐藏或禁用入口，不能成为安全边界。
- MVP 不实现页面级例外 ACL、群组、显式 deny、分享链接、组织级自定义 ReBAC 或多跳关系表达式。未来可以在 Space 权限投影之上增加它们，但首版不暴露复杂策略语言。

### Document 与协作

- 采用 Tiptap/ProseMirror 作为编辑器，Yjs `Y.Doc` 作为协作状态权威来源；不能将客户端编辑器 JSON 直接当作实时协作的权威数据。
- Editor schema v1 只包含标题、段落、Heading、Bullet List、Ordered List、Task List、Blockquote、Code Block、Link 和 Hard Break。图片、附件、嵌入、Database Block、用户自定义块和任意 HTML 不进入 MVP。
- 所有新 Document 从创建时就具备 Yjs 协作状态，不先实现普通 JSON 编辑后再迁移协作模型。
- 协作服务使用独立的 WebSocket 运行单元，首版以单实例房间为目标。服务必须在接收 update 前验证身份、Document 所属关系、`document.edit` 能力、协议版本和单条 update 大小。
- 协作持久化分为 update log、二进制 snapshot 与用于读取/搜索/发布的 materialized content。客户端收到服务端确认后才将本地 update 视为已确认；断线重连通过状态同步恢复。
- Awareness/Presence 只传递临时协作状态，不持久化为 Document 内容。Viewer 可以加入只读会话以接收状态和远程更新，但服务端必须拒绝其 update。
- MVP 不包含 inline comment、mention、审核批注、冲突可视化、协作历史 UI 或跨实例 room owner；这些建立在可用协作基线之上后再加入。

### Publication、版本与权限边界

- Publication 是独立发布对象；Publication Version 是从一个 Document 的已确认 materialized revision 生成的不可变内容和元数据快照。
- Publication 必须记录逻辑来源关系、来源 Organization、来源 Space、来源 Document、发布者、贡献者、创建时间、当前版本和生命周期状态；读取该信息不等同于获得源资源访问权。
- Publication Version 必须冻结正文、标题、摘要、封面引用、Tag、Topic 关联、贡献者、发布范围与发布时间。源 Document 变化后，不得自动修改现有 Publication Version。
- 重新发布创建新的 Publication Version 并把 Publication 的当前版本切换到新版本；旧版本保留用于审计和稳定引用。MVP 的读者默认阅读当前版本，不提供读者版历史浏览和回滚界面。
- 生命周期最小化为 `published` 与 `archived`；创建发布表单时可以存在发布前草稿，但不实现多人审核、变更请求或复杂审批流。
- `organization` Publication 只对当前 Organization 成员可读，并进入该 Organization 的 Discover。`platform` Publication 对平台内已认证用户可读，并进入 Plaza。两种范围都独立于源 Space 读权限。
- 仅拥有 Space Manager 或由 Organization Owner 授予的发布能力的成员可以创建或重新发布 Publication；发布到 `platform` 需要更高的 Organization Owner 能力。MVP 通过固定能力映射实现，不引入完整策略编排器。
- Publication 复制功能创建目标 Space 中的新 Document，保存来源 Publication Version 关系，但不创建隐式同步、共同编辑或反向更新。

### Discover、Plaza、Topic 与 Tag

- Discover 是 Publication 的系统拥有查询面，而不是用户可配置的 Database。MVP 可以共享查询、筛选、排序与卡片渲染代码，但不交付通用 Database、公式、关系、用户自定义视图或任意数据集构建器。
- Organization Discover 的候选集合仅包括当前 Organization 的 `organization` Publication；Plaza 的候选集合仅包括状态为 `published` 的 `platform` Publication。
- MVP 排序是确定性的：默认按当前 Publication Version 的发布时间倒序。可提供关键词、Topic 和 Tag 筛选。没有“为你推荐”、热度模型、行为画像、关注关系、点赞排序或机器学习推荐。
- Organization Topic 和 Global Topic 是两个独立命名空间。Organization Owner 管理 Organization Topic；平台运营者管理 Global Topic。跨组织发布者从现有 Global Topic 选择，组织内部 Topic 不自动迁移、复制或创建 Global Topic。
- Tag 是自由创建的、规范化存储的发布元数据；保留展示名称和规范化名称以降低大小写、空格和 Unicode 带来的明显重复。Tag 不自动成为 Topic、订阅页或平台治理对象。
- Collection、Topic 订阅、Topic 别名/合并/停用工作流、编辑精选、热门榜和跨组织组织主页均不进入 MVP。
- 搜索首版使用 PostgreSQL Full Text Search 或等效的数据库全文检索，仅搜索公开 Publication 的标题、摘要、正文 materialized plain text 和 Tag；不实现语义搜索、向量检索、附件搜索或全局私有 Document 搜索。

### 应用界面与设计系统

- 前端继续使用 Vue 3、Vite、Tailwind CSS v4、shadcn-vue/reka-ui 和既有 Tab 基础设施。Tauri 原生壳复用同一 Web 前端，但 MVP 的验收以浏览器端为准。
- UI 遵循 `DESIGN.md v0.3.0` 的 Token 体系和“安静的知识表面、精准的协作信号、发光的品牌图像”三域职责；可在封面和空状态使用 Soft Prism Glass 品牌图像，但不能把玻璃材质扩散到编辑器、导航、表单或高密度控件。
- 应用壳遵循单一持久侧栏与当前内容区。Document Tree 是当前 Space 在侧栏中的内联层级；右侧内容面板只由 Comments、Details、History 或 Publish 等显式动作临时打开。
- 全局主题 Token 采用 OKLCH 和 shadcn 兼容别名；App Shell、Editor、Collaboration 使用各自稳定子系统 Token；Publication Card 使用组件作用域 Token；CVA 或等价变体机制负责离散组件变体，不把业务布局规则提升为全局 CSS 变量。
- MVP 必须实现 Light Theme。Dark Theme 只在既有基础设施不增加额外功能成本时保持不破坏；完整暗色视觉验收不阻塞首个 MVP 闭环。

### 服务、数据与接口

- 后端继续使用 NestJS、Fastify、Prisma 与 PostgreSQL；PostgreSQL 是 Organization、Space、Document、协作持久化、Publication、Topic、Tag、权限关系与文件元数据的唯一权威状态。现有 JWT 用户认证作为 MVP 身份基础。外部身份提供方和 Casbin/Casdoor 的完整接入不阻塞首版，但新领域能力必须通过清晰的身份与授权服务边界调用，避免把当前 JWT 细节扩散到业务模块。
- Valkey 是 MVP 的 KVS 与缓存后端，通过既有 Keyv 适配层使用。它只缓存可重建的短生命周期数据，例如 Discover 查询结果和计算后的能力查询；缓存失效或 Valkey 重启不得丢失 Document、协作 update、发布版本或权限事实。单实例协作不以 Valkey 保存 Yjs 权威状态，也不要求 Pub/Sub、Stream 或分布式 room ownership。
- RustFS 是 MVP 的 S3 兼容对象存储。Publication 封面支持以预签名上传写入 RustFS，并在 PostgreSQL 中保存文件元数据与 Publication Version 引用；读取封面前必须按 Publication 范围进行授权。`platform` 不等于匿名公开，因此不得因平台级发布而将原始对象设为无需鉴权的公共下载。
- 需要新增 Organization、Organization Member、Space、Space Member、Document Tree、协作 update/snapshot、Publication、Publication Version、Organization Topic、Global Topic、Tag 及其关联关系。现有仅包含用户与文件的 schema 不能承载 MVP，需要通过可回放迁移建立新模型。
- 所有读写接口应使用资源标识符、当前用户上下文和明确能力校验；发布、归档、复制与协作 update 是命令；Document、Discover、Plaza、Topic 和 Publication Reader 是查询面。
- 发布和重新发布必须在事务边界内确保 Publication、Version 和来源关系一致。生成 materialized content、全文搜索索引和非阻塞清理可以经由后台任务异步处理，但读者不能看到半完成的 `published` Version。
- MVP 只支持 Publication 封面图片的受控上传与读取，不支持编辑器图片、任意附件、病毒扫描、全局内容寻址存储或大型媒体处理。上传 MIME 类型、文件大小和对象归属必须在服务端验证；过期 staging 对象需要可恢复的清理策略。

### 交付顺序

1. 建立共享领域类型、数据库迁移、Organization/Space/Document 授权能力与基础 API。
2. 交付单用户 Document Tree、Tiptap schema v1、持久化和浏览器端编辑流程。
3. 交付单实例协作服务、Yjs 同步、Presence、update/snapshot、只读拒绝和断线恢复。
4. 交付 Publication/Publication Version、两级发布范围、重新发布、归档与来源显示。
5. 交付 Organization Discover、Plaza、Topic/Tag、全文检索和复制到 Space。
6. 以完整端到端闭环、无障碍基础和错误/加载状态作为发布门槛。

## Testing Decisions

- 测试只验证外部可观察行为、权限结果和持久化效果；不对 Vue 组件内部实现、Yjs 私有结构、Prisma 查询细节或具体 CSS class 编写断言。
- 当前仓库已有 Vitest、Nest 测试模块和 Supertest 的 HTTP 端到端测试；MVP 继续以这些作为服务端测试基线。新模块优先沿用现有的认证测试、服务单元测试和 Fastify/Nest 端到端测试模式。
- MVP 的主验证缝是一个端到端“知识发布闭环”测试套件：通过真实 HTTP API、真实协作 WebSocket 协议和两个独立认证用户驱动行为，而不是通过直接写数据库构造最终状态。
- 主闭环测试至少覆盖：创建两个 Organization；创建 Space 和成员角色；Editor 创建/编辑 Document；Viewer 读取但写入失败；两个 Editor 同步同一 Document；断线重连后恢复；发布 `organization` Version；Discover 可见；源 Document 修改不改变旧 Version；重新发布生成新 Version；发布 `platform` Version；另一 Organization 用户在 Plaza 可读但不能读取源 Document；复制 Publication 生成新 Document 并保留来源。
- 授权服务需要单元测试直接角色矩阵：Owner、Manager、Editor、Viewer 对 Space、Document、Publication 和复制操作的允许/拒绝结果。所有拒绝路径同时在 HTTP 和 WebSocket 层验证。
- Publication 服务需要单元和集成测试：快照冻结、版本递增、当前版本切换、归档排除查询、来源链接不授予源文档权限、Topic 命名空间隔离和 Tag 规范化。
- Discover/Plaza 查询需要集成测试：范围隔离、默认时间排序、Topic/Tag/关键词筛选、已归档内容排除、跨组织平台内容可见性和不泄露源资源。
- KVS 测试必须证明 Valkey 缓存缺失、过期或被清空后，权限和 Discover 查询会回退到 PostgreSQL 的权威结果；不得因缓存命中错误而扩大阅读或写入权限。
- RustFS 集成测试必须覆盖封面预签名上传、完成绑定、可见性校验和归档后拒绝读取；测试只验证授权后对象可访问，不把对象 key 当成公开 API 契约。
- 编辑器至少新增一条浏览器级 smoke test：用户通过实际 UI 创建 Document、编辑、发布并在 Discover 阅读。该测试只覆盖关键路径，不取代服务端的双客户端协作测试。
- 所有新 API、WebSocket 消息和持久化 schema 都需要版本字段或兼容测试。Editor schema v1、协作协议 v1 和 Publication snapshot 格式在 MVP 发布前冻结。
- 测试数据必须使用隔离的数据库和对象存储命名空间；不得依赖开发环境中的真实用户或手工配置。

## Out of Scope

- 匿名互联网 Public Portal、SEO 页面、外部分享链接和无需登录的文章阅读。
- Workspace 层级、独立 Page 实体、页面级 ACL、群组、显式 deny、复杂 ReBAC、ABAC 策略编辑器、权限继承可视化和完整 Casbin/Casdoor 迁移。
- 多实例协作房间、跨节点 room owner、协作流量分片、Kafka、Redis Stream 重放、多区域部署和完整可观测性平台。
- Inline comment、Mention、审核流、审批人、修订请求、活动收件箱、通知、文档版本历史 UI、发布版本回滚 UI。
- 图片、附件、媒体、嵌入、表格/Database Block、用户自定义视图、Formula、Relation、Rollup 和通用低代码 Database Builder。
- Collection、Topic 订阅、Topic 别名/合并/停用、热门榜、编辑精选、关注关系、点赞、评论、阅读统计、推荐算法、向量/语义搜索和 RAG。
- 原生端特有离线能力、SQLite/IndexedDB 离线 update 队列、移动端信息架构、推送通知、自动更新和系统小组件。
- Agent Runtime、AI 自动写入、插件沙盒、不可信用户代码执行和任意第三方嵌入。
- 数据导入导出、全文附件检索、全局 CAS 去重、病毒扫描和大型媒体处理。
- 完整 Dark Theme 审美验收、营销站、Logo 重设计和 Soft Prism Glass 资源批量生成。

## Further Notes

### 范围确认记录

- 已于 PRD 评审中确认：`platform` Publication 与 Plaza 属于首个 MVP。范围严格限定为平台内已认证用户可读、确定性时间排序与受治理的 Global Topic；匿名 Public Portal、推荐算法与发布审核流继续排除在 MVP 外。
- 已于 PRD 评审中确认：MVP 沿用现有 JWT 登录，只实现 Organization/Space 的固定角色能力；Casdoor/Casbin 完整接入维持为后续适配工作，不阻塞 MVP 闭环。
- 已于 PRD 评审中确认：RustFS 在 MVP 中仅承载 Publication 封面图片；编辑器图片、任意附件和媒体处理继续排除在 MVP 外。

### 文档与设计依据

- 产品方向和对象边界以 `PRODUCT-PRINCIPLES.md` 为准：创建、组织、协作、发布、发现、复用构成完整闭环。
- 功能界面遵循 `DESIGN.md v0.3.0`；品牌封面、Hero 和空状态插画遵循 `NEKORIFY-SOFT-PRISM-GLASS.md`。二者不取代本 PRD 的产品范围。
- 现有设计稿可用于建立组件和布局参考，但不得把早期“多侧栏、多永久上下文面板”的概念稿照搬为 MVP 信息架构。
- `prisma-commands.md` 仅作为 Prisma 运维与迁移命令参考；MVP 的 schema 演进必须通过审查过的迁移而不是以 `db push` 替代历史。

### 当前仓库基线与迁移约束

- 当前系统已有用户认证、用户资料、Valkey KVS、RustFS S3 兼容对象存储、前端 App Shell/Sidebar/TabBar 和 Tauri 壳；这些应优先复用。
- 当前持久化模型不含 Organization、Space、Document、协作和发布领域，因此 MVP 是新领域垂直切片，不是对已有“帖子”模型的小改动。
- 新字段、枚举、事件和协议必须采用明确版本，不得把尚未冻结的完整产品模型一次性写入数据库。

### 后续需以 ADR 固化的技术决策

在实施第一个功能 Issue 前，应以 ADR 确认下列不改变 MVP 用户范围、但会影响实现的技术决策：

1. 现有本地 JWT 身份流与未来 Casdoor/Casbin 适配的迁移边界。
2. 协作 WebSocket 消息 envelope、ACK 语义、snapshot 触发规则和最大 update 大小。
3. Publication Version 的正文 materialized 格式、来源删除/归档后的保留策略和复制来源字段。
4. 跨组织 `platform` 内容的初始 Global Topic 维护入口与平台运营者身份来源。
5. PostgreSQL 全文检索的语言配置、索引更新时机和跨组织搜索过滤顺序。

### 完成定义

本 PRD 不以“页面看起来像设计稿”作为完成标准。只有当主闭环能在自动化测试和本地浏览器中稳定完成，且无权用户无法通过 HTTP、WebSocket、Discover、Plaza 或来源链接获取未授权源内容时，MVP 才可标记为完成。

---

**Nekorify MVP PRD v0.1.0 结束**
