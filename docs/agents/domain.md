# 领域文档

工程技能探索代码库时，应按下述方式使用本仓库的领域文档。

## 探索前先阅读

- 仓库根目录的 **`CONTEXT-MAP.md`**：它指向各上下文的 `CONTEXT.md`，按当前主题阅读相关文件。
- **`docs/adr/`**：阅读涉及当前工作范围的 ADR；同时检查 `packages/<context>/docs/adr/` 中的上下文专属决策。

若这些文件不存在，**静默继续**：不要提示缺失，也不要预先建议创建。仅当术语或决策实际需要落定时，`/domain-modeling`（由 `/grill-with-docs` 与 `/improve-codebase-architecture` 调用）才按需创建它们。

## 文件结构

本仓库采用多上下文布局（根目录的 `CONTEXT-MAP.md`）：

```
/
├── CONTEXT-MAP.md
├── docs/adr/                              ← 系统级决策
├── docs/agents/                           ← 代理技能配置
├── packages/
│   ├── backend/
│   │   ├── CONTEXT.md
│   │   └── docs/adr/                      ← 后端专属决策
│   └── frontend/
│       ├── CONTEXT.md
│       └── docs/adr/                      ← 前端专属决策
```

## 使用术语表中的词汇

输出中出现领域概念时（例如 Issue 标题、重构建议、假设、测试名称），使用 `CONTEXT.md` 定义的术语；不要改用术语表明确避免的同义词。

## 标记 ADR 冲突

若输出与既有 ADR 冲突，必须明确指出：

> _与 ADR-XXXX 冲突，但因……值得重新讨论。_
