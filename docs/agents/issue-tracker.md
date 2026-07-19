# 本地 Markdown 问题跟踪器

本仓库的 Issue 与 PRD 均以 Markdown 文件形式存放在 `.scratch/` 中。

## 约定

- 每个功能使用一个目录：`.scratch/<feature-slug>/`
- PRD 文件为 `.scratch/<feature-slug>/PRD.md`
- 实现 Issue 文件为 `.scratch/<feature-slug>/issues/<NN>-<slug>.md`，从 `01` 编号
- 在 Issue 文件靠前位置通过 `Status:` 行记录分诊状态（角色字符串见 `triage-labels.md`）
- 评论与对话记录追加在文件末尾的 `## 评论` 标题下

## 当技能要求“发布到问题跟踪器”时

在 `.scratch/<feature-slug>/` 下新建文件；目录不存在时一并创建。

## 当技能要求“获取相关任务单”时

读取所引用路径中的文件。用户通常会直接提供路径或 Issue 编号。

## 路线导航操作

`/wayfinder` 使用此约定。完整规则见 `.scratch/<effort>/map.md` 与 `.scratch/<effort>/issues/NN-<slug>.md`：
状态行（`claimed`/`resolved`）、类型行（`research`/`prototype`/`grilling`/`task`）、阻塞元数据、前沿选择，以及通过追加 map 解决答案的流程。
