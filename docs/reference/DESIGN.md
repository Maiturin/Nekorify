---
version: 0.3.0
name: Nekorify 设计系统
document_type: 设计系统
status: 草稿
project: Nekorify
language: zh-CN
supersedes: 0.2.0
related_documents:
    - PRODUCT-PRINCIPLES.md
    - NEKORIFY-SOFT-PRISM-GLASS.md
implementation_targets:
    - Tailwind CSS v4
    - shadcn/vue
    - Vue 3
    - Tauri
---

# Nekorify 设计系统

## 1. 文档职责

本文档定义 Nekorify 功能界面的视觉语言、Design Token 架构、组件样式契约与实现约束。

它负责回答：

- 产品界面应当呈现怎样的视觉层级；
- 颜色、排版、间距、圆角、边界、阴影与动效如何统一；
- Tailwind CSS 与 shadcn/vue 应如何消费 Design Token；
- 全局 Token、子系统 Token、局部组件 Token 与组件变体如何划分；
- Editor、Collaboration、App Shell、Publication 与 Discover 等系统如何保持一致但不过度耦合；
- 浅色、深色、桌面端、移动端和可访问性规则如何落地。

本文档不负责：

- 产品核心主张与功能取舍，见 `PRODUCT-PRINCIPLES.md`；
- Publication、Topic、Tag、Collection 等领域模型，见对应 `DOMAIN.md`；
- 品牌封面、Hero、空状态插画与 Soft Prism Glass，见 `NEKORIFY-SOFT-PRISM-GLASS.md`；
- 数据库、API、权限与状态机实现。

---

## 2. v0.3.0 变更摘要

相较 v0.2.0，本版本完成以下调整：

1. 将视觉主张从“鲜明的协作信号”调整为“精准的协作信号”。
2. 将 OKLCH 设为颜色 Token 的规范源格式，HEX 仅作为导出或兼容表示。
3. 正式引入 shadcn 兼容层，避免业务组件直接依赖 shadcn 的有限 Token 集。
4. 将 Token 架构扩展为：全局主题、层级语义、子系统、局部组件、变体与业务状态五类职责。
5. 明确 Sidebar 是 App Shell 子系统，不是普通业务组件的特殊待遇。
6. 明确 `chart-*` 只是可选的数据序列调色板；没有统一图表需求时不必启用。
7. 为 Editor、Collaboration、App Shell 建立子系统 Token 边界。
8. 为 Publication / Discover Card 建立局部 Token 和 CVA 变体边界，避免污染全局主题。
9. 明确 CSS Variables、Tailwind Utilities、CVA 与业务代码的职责分工。
10. 通过 alias 消除 `background = canvas = surface-base` 等重复赋值造成的漂移风险。

---

## 3. 视觉原则

Nekorify 的功能界面遵循三条相互独立的原则：

```text
安静的知识表面
精准的协作信号
发光的品牌图像
```

中文定义：

> **安静的知识表面，精准的协作信号，发光的品牌图像。**

### 3.1 安静的知识表面

文档、页面树、阅读区、表格、Database View 和普通工作界面应保持稳定、低色度、低噪声与内容优先。

具体要求：

- 内容通过排版、间距和表面层级建立结构；
- 普通卡片默认扁平，不永久悬浮；
- 主应用 Chrome 不借用封面色作为结构色；
- Royal Blue 是唯一结构性品牌强调色；
- 不通过大面积渐变、玻璃拟态或高饱和背景制造层级。

### 3.2 精准的协作信号

Presence、Cursor、Mention、Comment、Review 与冲突提示应在正确的对象、正确的位置和正确的时刻清晰出现。

协作信号应当：

- 可归因：明确对应具体成员；
- 有上下文：与光标、区块、评论或审核对象关联；
- 暂时性：离开相关上下文后降噪；
- 不与 Success、Warning、Destructive 等状态色混淆；
- 不持续压过正文与编辑任务。

### 3.3 发光的品牌图像

品牌封面、Hero、Campaign、Onboarding 和 Empty State 可以具有更高的色彩表现力，但不得将 Soft Prism Glass 扩散到普通应用组件。

核心边界：

> 不要让界面看起来像玻璃；要让品牌拥有发光感。

---

## 4. Token 架构

Nekorify 的 Token 系统分为七层：

```text
1. 原始 Token
        ↓
2. 主题语义 Token
        ↓
3. 层级与边界 Token
        ↓
4. 兼容别名
        ↓
5. 子系统 Token
        ↓
6. 组件作用域 Token
        ↓
7. 变体与业务状态
```

### 4.1 原始 Token

Primitive 表示原始物理值：色彩坐标、尺寸、时长、阴影等。

```text
blue-600
navy-900
spacing-4
radius-md
duration-fast
```

业务组件不得直接依赖 Primitive 色值，除非该值本身具有固定的品牌或物理含义。

### 4.2 主题语义 Token

主题语义 Token 描述稳定职责，而不是具体颜色：

```text
background / foreground
primary / primary-foreground
secondary / secondary-foreground
muted / muted-foreground
accent / accent-foreground
success / warning / destructive / info
```

浅色和深色主题只替换值，不改变 Token 名称。

错误：

```text
dark-primary
dark-card
```

正确：

```text
:root  --primary: ...
.dark  --primary: ...
```

### 4.3 层级与边界 Token

复杂知识工作界面不能只依赖 `primary / secondary / muted` 表达层级。

内容层级：

```text
content-primary
content-secondary
content-tertiary
content-disabled
```

表面层级：

```text
surface-base
surface-subtle
surface-raised
surface-floating
surface-overlay
```

边界层级：

```text
border-subtle
border-default
border-strong
divider
input
ring
```

层级优先通过：

```text
surface + content emphasis + boundary + elevation
```

共同表达，而不是为每个组件发明一个灰色。

### 4.4 兼容别名

shadcn/vue 使用一套精简的通用组件主题契约。Nekorify 保留这套契约，但将其映射到更完整的产品 Token：

```css
--background: var(--surface-base);
--foreground: var(--content-primary);
--card: var(--surface-raised);
--card-foreground: var(--content-primary);
--popover: var(--surface-floating);
--popover-foreground: var(--content-primary);
--border: var(--border-default);
```

Alias 的目的：

- 让 shadcn 组件开箱可用；
- 避免同一个值被重复维护；
- 保留 Nekorify 更精细的产品语义；
- 允许未来改变 Surface 层级而不修改组件代码。

### 4.5 子系统 Token

当一组组件构成长期存在、跨页面复用、可独立调整的视觉上下文时，可以建立子系统 Token。

当前允许的子系统：

```text
App Shell
Editor
Collaboration
Data Visualization（可选）
```

判断标准：

1. 跨多个页面长期存在；
2. 具有稳定的内部语义；
3. 多个值需要协同变化；
4. 需要整体换肤而不改组件结构；
5. 不依赖单一短期业务流程。

### 4.6 组件作用域 Token

Publication Card、Collection Card、Comment Thread 等业务组件可以拥有 Token，但应声明在组件作用域，而不是全部放入 `:root`。

```css
[data-slot='publication-card'] {
    --publication-card-surface: var(--surface-raised);
    --publication-card-border: var(--border-subtle);
    --publication-card-gap: 0.75rem;
    --publication-card-cover-ratio: 4 / 3;
    --publication-card-title-lines: 2;
}
```

局部 Token 适合描述可继承、可覆盖的视觉参数。

### 4.7 变体与业务状态

离散结构变体由 CVA 或同类 Variant 工具管理：

```text
density: compact / standard / spacious
kind: post / collection / topic
emphasis: default / featured
cover: none / landscape / portrait
```

业务状态由业务代码决定：

```text
是否 Featured
是否已收藏
是否为当前用户发布
是否展示推荐理由
是否进入跨组织 Plaza
```

Design Token 不负责决定当前业务状态。

---

## 5. 职责分工：Token、CSS Variables、Tailwind、CVA

```text
Design Token
定义稳定的颜色、尺寸、层级与视觉语义

CSS Variables
承载主题、Alias、子系统与局部可覆盖参数

Tailwind Utilities
把 Token 映射成可组合的原子类

CVA
声明组件离散变体应组合哪些 class

业务代码 / 状态机
决定当前选择哪个变体与状态
```

示例：

```ts
const publicationCardVariants = cva('group overflow-hidden rounded-lg border', {
    variants: {
        density: {
            compact: 'text-body-sm',
            standard: 'text-body-base',
            spacious: 'text-body-base',
        },
        emphasis: {
            default: 'border-border-subtle bg-surface-raised',
            featured: 'border-border-strong bg-surface-raised',
        },
    },
    defaultVariants: {
        density: 'standard',
        emphasis: 'default',
    },
});
```

CVA 不应存储主题色值，也不应替代业务状态机。

---

## 6. 颜色格式与 OKLCH

### 6.1 规范格式

Nekorify 以 OKLCH 作为颜色 Token 的规范源格式：

```css
oklch(L C H)
```

- `L`：感知明度；
- `C`：色度；
- `H`：色相角。

采用 OKLCH 的原因：

- 更适合构造感知上均匀的明度层级；
- 浅色与深色主题更容易保持视觉关系；
- 调整色度时更容易维持同一色相语义；
- 可表达超出传统 sRGB 的色彩；
- 与 Tailwind CSS v4 和 shadcn 当前默认主题格式一致。

HEX 仅用于：

- 与设计工具交换；
- 旧资源记录；
- 不支持 OKLCH 的外部系统；
- 人工对照。

### 6.2 浏览器与兼容策略

现代目标浏览器和较新 WebView 直接使用 OKLCH，不默认增加转译层。

仅在明确需要兼容旧 WebView 时，通过 PostCSS 生成 sRGB fallback，或使用 `@supports` 隔离覆盖。

Babel 不处理 CSS 颜色语法。

### 6.3 色域规则

- 所有核心应用 Token 必须在 sRGB 设备上得到可接受结果；
- 广色域颜色只能用于品牌图像与装饰性区域；
- 状态色、正文色、边界色不得依赖超出 sRGB 的差异才能辨认；
- 对比度校验应基于最终渲染色，而不是只比较 OKLCH 的 `L`。

---

## 7. Primitive Color Tokens

以下 OKLCH 值由 v0.2.0 的现有色彩转换并作为 v0.3.0 初始基线；正式实现前应进行视觉回归与对比度测试。

```css
:root {
    --blue-700: oklch(0.4882 0.2172 264.38);
    --blue-600: oklch(0.5461 0.2152 262.88);
    --blue-500: oklch(0.6231 0.188 259.81);
    --blue-100: oklch(0.9319 0.0316 255.59);
    --blue-50: oklch(0.9705 0.0142 254.6);

    --navy-950: oklch(0.1853 0.0437 262.63);
    --navy-900: oklch(0.1971 0.0482 266.03);
    --navy-850: oklch(0.2218 0.0475 265.03);
    --navy-800: oklch(0.224 0.0506 267.34);

    --slate-700: oklch(0.3717 0.0392 257.29);
    --slate-600: oklch(0.4455 0.0374 257.28);
    --slate-500: oklch(0.5544 0.0407 257.42);
    --slate-400: oklch(0.7107 0.0351 256.79);
    --slate-300: oklch(0.869 0.0198 252.89);
    --slate-200: oklch(0.9288 0.0126 255.51);
    --slate-100: oklch(0.9683 0.0069 247.9);

    --cool-paper-100: oklch(0.975 0.0062 255.47);
    --cool-paper-50: oklch(0.9842 0.0034 247.86);
    --white: oklch(1 0 0);

    --red-500: oklch(0.6368 0.2078 25.33);
    --red-50: oklch(0.9705 0.0129 17.38);
    --green-600: oklch(0.596 0.1274 163.23);
    --green-50: oklch(0.9793 0.0207 166.11);
    --amber-600: oklch(0.6658 0.1574 58.32);
    --amber-50: oklch(0.9869 0.0214 95.28);

    --presence-indigo: oklch(0.5854 0.2041 277.12);
    --presence-violet: oklch(0.6056 0.2189 292.72);
    --presence-fuchsia: oklch(0.5915 0.2569 322.9);
    --presence-pink: oklch(0.5916 0.218 0.58);
    --presence-sky: oklch(0.5876 0.1389 241.97);
    --presence-cyan: oklch(0.6089 0.1109 221.72);
    --presence-coral: oklch(0.7118 0.168 30.01);
}
```

---

## 8. 主题语义 Token

### 8.1 Light Theme

```css
:root {
    --surface-base: var(--cool-paper-50);
    --surface-subtle: var(--cool-paper-100);
    --surface-raised: var(--white);
    --surface-floating: var(--white);
    --surface-overlay: var(--white);

    --content-primary: var(--navy-900);
    --content-secondary: var(--slate-600);
    --content-tertiary: var(--slate-400);
    --content-disabled: var(--slate-300);

    --primary: var(--blue-600);
    --primary-foreground: var(--white);

    --secondary: var(--slate-100);
    --secondary-foreground: var(--navy-900);

    --muted: var(--slate-100);
    --muted-foreground: var(--slate-600);

    --accent: oklch(0.9619 0.0179 272.31);
    --accent-foreground: oklch(0.4244 0.1809 265.64);

    --destructive: var(--red-500);
    --destructive-foreground: var(--white);
    --success: var(--green-600);
    --success-foreground: var(--white);
    --warning: var(--amber-600);
    --warning-foreground: var(--white);
    --info: var(--blue-500);
    --info-foreground: var(--white);

    --border-subtle: oklch(0.1971 0.0482 266.03 / 6%);
    --border-default: oklch(0.1971 0.0482 266.03 / 10%);
    --border-strong: oklch(0.1971 0.0482 266.03 / 18%);
    --divider: oklch(0.1971 0.0482 266.03 / 8%);
    --input: oklch(0.1971 0.0482 266.03 / 12%);
    --ring: var(--blue-600);

    --selection: var(--blue-100);
    --selection-foreground: oklch(0.3791 0.1378 265.52);
    --overlay-backdrop: oklch(0.1853 0.0437 262.63 / 60%);

    --success-soft: var(--green-50);
    --success-soft-foreground: oklch(0.5081 0.1049 165.61);
    --warning-soft: var(--amber-50);
    --warning-soft-foreground: oklch(0.5553 0.1455 49);
    --destructive-soft: var(--red-50);
    --destructive-soft-foreground: oklch(0.5054 0.1905 27.52);
    --info-soft: var(--blue-50);
    --info-soft-foreground: var(--blue-700);
}
```

### 8.2 Dark Theme

深色主题使用 Navy 系统，不使用纯黑机械反相。

```css
.dark {
    --surface-base: var(--navy-950);
    --surface-subtle: oklch(0.2211 0.0479 263.63);
    --surface-raised: var(--navy-800);
    --surface-floating: oklch(0.2514 0.0501 265.03);
    --surface-overlay: oklch(0.2702 0.0524 261.98);

    --content-primary: var(--cool-paper-50);
    --content-secondary: oklch(0.7979 0.0288 258.37);
    --content-tertiary: oklch(0.6497 0.0399 259.78);
    --content-disabled: oklch(0.4871 0.0439 261.92);

    --primary: var(--blue-500);
    --primary-foreground: var(--white);

    --secondary: oklch(0.2883 0.0503 265.9);
    --secondary-foreground: var(--slate-200);
    --muted: oklch(0.2604 0.0471 267.49);
    --muted-foreground: var(--slate-400);
    --accent: oklch(0.343 0.066 253.05);
    --accent-foreground: var(--blue-100);

    --destructive: oklch(0.7106 0.1661 22.22);
    --destructive-foreground: oklch(0.2 0.04 25);
    --success: oklch(0.7729 0.1535 163.22);
    --success-foreground: oklch(0.22 0.05 160);
    --warning: oklch(0.8369 0.1644 84.43);
    --warning-foreground: oklch(0.22 0.04 80);
    --info: oklch(0.7137 0.1434 254.62);
    --info-foreground: oklch(0.22 0.04 255);

    --border-subtle: oklch(0.9288 0.0126 255.51 / 8%);
    --border-default: oklch(0.9288 0.0126 255.51 / 13%);
    --border-strong: oklch(0.9288 0.0126 255.51 / 23%);
    --divider: oklch(0.9288 0.0126 255.51 / 10%);
    --input: oklch(0.9288 0.0126 255.51 / 16%);
    --ring: oklch(0.7137 0.1434 254.62);

    --selection: oklch(0.343 0.066 253.05);
    --selection-foreground: var(--blue-100);
    --overlay-backdrop: oklch(0.1 0.03 260 / 72%);

    --success-soft: oklch(0.7729 0.1535 163.22 / 13%);
    --success-soft-foreground: oklch(0.8452 0.1299 164.98);
    --warning-soft: oklch(0.8369 0.1644 84.43 / 13%);
    --warning-soft-foreground: oklch(0.879 0.1534 91.61);
    --destructive-soft: oklch(0.7106 0.1661 22.22 / 13%);
    --destructive-soft-foreground: oklch(0.8077 0.1035 19.57);
    --info-soft: oklch(0.7137 0.1434 254.62 / 13%);
    --info-soft-foreground: oklch(0.8091 0.0956 251.81);
}
```

---

## 9. shadcn 兼容层

shadcn 的 Token 是通用组件互操作契约，不是 Nekorify 完整设计系统。

```css
:root,
.dark {
    --background: var(--surface-base);
    --foreground: var(--content-primary);

    --canvas: var(--surface-base);
    --canvas-foreground: var(--content-primary);

    --document: var(--surface-raised);
    --document-foreground: var(--content-primary);

    --card: var(--surface-raised);
    --card-foreground: var(--content-primary);

    --popover: var(--surface-floating);
    --popover-foreground: var(--content-primary);

    --border: var(--border-default);
}
```

保持以下 pair：

```text
background / foreground
card / card-foreground
popover / popover-foreground
primary / primary-foreground
secondary / secondary-foreground
muted / muted-foreground
accent / accent-foreground
destructive / destructive-foreground
```

Nekorify 额外保留：

```text
canvas-*
document-*
content-*
surface-*
border-subtle / default / strong
success / warning / info
presence-*
editor-*
```

---

## 10. Tailwind CSS v4 映射

```css
@import 'tailwindcss';

@custom-variant dark (&:is(.dark *));

@theme inline {
    --color-background: var(--background);
    --color-foreground: var(--foreground);
    --color-canvas: var(--canvas);
    --color-canvas-foreground: var(--canvas-foreground);
    --color-document: var(--document);
    --color-document-foreground: var(--document-foreground);
    --color-card: var(--card);
    --color-card-foreground: var(--card-foreground);
    --color-popover: var(--popover);
    --color-popover-foreground: var(--popover-foreground);

    --color-primary: var(--primary);
    --color-primary-foreground: var(--primary-foreground);
    --color-secondary: var(--secondary);
    --color-secondary-foreground: var(--secondary-foreground);
    --color-muted: var(--muted);
    --color-muted-foreground: var(--muted-foreground);
    --color-accent: var(--accent);
    --color-accent-foreground: var(--accent-foreground);

    --color-content-primary: var(--content-primary);
    --color-content-secondary: var(--content-secondary);
    --color-content-tertiary: var(--content-tertiary);
    --color-content-disabled: var(--content-disabled);

    --color-surface-base: var(--surface-base);
    --color-surface-subtle: var(--surface-subtle);
    --color-surface-raised: var(--surface-raised);
    --color-surface-floating: var(--surface-floating);
    --color-surface-overlay: var(--surface-overlay);

    --color-border: var(--border-default);
    --color-border-subtle: var(--border-subtle);
    --color-border-strong: var(--border-strong);
    --color-divider: var(--divider);
    --color-input: var(--input);
    --color-ring: var(--ring);

    --color-destructive: var(--destructive);
    --color-destructive-foreground: var(--destructive-foreground);
    --color-success: var(--success);
    --color-success-foreground: var(--success-foreground);
    --color-warning: var(--warning);
    --color-warning-foreground: var(--warning-foreground);
    --color-info: var(--info);
    --color-info-foreground: var(--info-foreground);

    --radius-sm: 4px;
    --radius-md: 8px;
    --radius-lg: 12px;
    --radius-xl: 16px;
    --radius-2xl: 24px;
    --radius-3xl: 32px;

    --font-sans: Inter, 'Noto Sans SC', system-ui, sans-serif;
    --font-mono: 'JetBrains Mono', 'SFMono-Regular', Consolas, monospace;
}
```

业务组件优先使用：

```text
bg-surface-raised
text-content-primary
border-border-subtle
focus-visible:ring-ring
```

避免：

```text
bg-blue-600
text-slate-500
border-slate-200
```

---

## 11. App Shell 子系统

Sidebar 被独立建模，是因为它构成长期存在、跨页面复用且可独立调整的 App Shell，而不是因为它比业务组件“更重要”。

```css
:root,
.dark {
    --sidebar: var(--surface-subtle);
    --sidebar-foreground: var(--content-secondary);
    --sidebar-primary: var(--primary);
    --sidebar-primary-foreground: var(--primary-foreground);
    --sidebar-accent: var(--accent);
    --sidebar-accent-foreground: var(--accent-foreground);
    --sidebar-border: var(--border-subtle);
    --sidebar-ring: var(--ring);

    --titlebar: var(--surface-subtle);
    --titlebar-foreground: var(--content-secondary);
    --titlebar-border: var(--border-subtle);

    --tabbar: var(--surface-subtle);
    --tabbar-border: var(--border-subtle);
}
```

基础尺寸：

```text
app-titlebar-height  48px
sidebar-width        240px
mobile-tabbar-height 64px
minimum-touch-target 44px
content-max-width    1280px
panel-gap            24px
```

这些尺寸是基础设施 Token，可在具体布局中覆盖，但不能由普通页面随意改变。

---

## 12. Editor 子系统

Editor 是 Nekorify 最重要的视觉子系统之一，应拥有独立 Token，而不是只复用 Card。

```css
:root,
.dark {
    --editor-canvas: var(--document);
    --editor-foreground: var(--document-foreground);
    --editor-muted-foreground: var(--content-secondary);
    --editor-selection: var(--selection);
    --editor-selection-foreground: var(--selection-foreground);
    --editor-comment-highlight: var(--info-soft);
    --editor-comment-anchor: var(--primary);
    --editor-code-background: var(--surface-subtle);
    --editor-quote-border: var(--border-strong);
    --editor-table-border: var(--border-default);
    --editor-block-hover: var(--accent);
    --editor-content-max-width: 760px;
}
```

编辑器排版：

| Token            | Size / line height | Weight |
| ---------------- | -----------------: | -----: |
| `editor-title`   |            40 / 48 |    700 |
| `editor-h1`      |            30 / 38 |    650 |
| `editor-h2`      |            24 / 32 |    650 |
| `editor-h3`      |            19 / 28 |    600 |
| `editor-body`    |            16 / 26 |    400 |
| `editor-caption` |            13 / 20 |    400 |
| `editor-quote`   |            17 / 28 |    400 |
| `editor-code`    |            13 / 21 |    400 |

编辑器区块节奏：

```text
paragraph → paragraph       8px
heading-1 before            32px
heading-1 after             12px
heading-2 before            28px
heading-2 after             8px
heading-3 before            24px
heading-3 after             8px
list item gap               4px
code block padding          16px
```

Editor Extension 不得自行引入任意字号、边距和颜色。

---

## 13. Collaboration 子系统

```css
:root,
.dark {
    --presence-selection-opacity: 22%;
    --presence-label-foreground: var(--white);
    --presence-cursor-width: 2px;
    --comment-marker: var(--primary);
    --comment-marker-hover: var(--accent);
    --mention-background: var(--info-soft);
    --mention-foreground: var(--info-soft-foreground);
    --remote-change-highlight-opacity: 16%;
}
```

Presence Palette 仅用于会话内归因：

```text
indigo / violet / fuchsia / pink / sky / cyan / coral
```

规则：

- 不使用成功绿、警告黄和错误红作为协作者身份色；
- 同屏协作者优先分配视觉距离较大的颜色；
- 颜色不作为用户永久身份；
- Presence 必须同时有名称、头像、位置或其他非颜色线索；
- 光标和选择区应在离开上下文后自动降噪。

---

## 14. Data Visualization 子系统

`chart-*` 不是 Nekorify 必备的全局 Token。

只有在产品形成统一的数据可视化需求时，才启用：

```css
--chart-1;
--chart-2;
--chart-3;
--chart-4;
--chart-5;
--chart-axis;
--chart-grid;
--chart-tooltip;
```

其中 `chart-1…5` 只表示数据系列调色板，不代表完整 Chart 组件样式。

图表必须额外满足：

- 不只依靠颜色区分系列；
- 深浅主题中保持相近的感知权重；
- 轴线与网格使用 Boundary Token；
- Tooltip 使用 Popover Token；
- 业务状态色不得自动充当系列颜色。

若当前没有图表业务，暂不在生产 CSS 中输出这些变量。

---

## 15. Publication / Discover 组件局部 Token

Publication Card 是重要业务组件，但它不构成全产品主题，因此使用局部 Token。

```css
[data-slot='publication-card'] {
    --publication-card-surface: var(--surface-raised);
    --publication-card-foreground: var(--content-primary);
    --publication-card-muted: var(--content-secondary);
    --publication-card-border: var(--border-subtle);
    --publication-card-radius: 12px;
    --publication-card-gap: 12px;
    --publication-card-padding: 16px;
    --publication-card-cover-ratio: 4 / 3;
    --publication-card-title-lines: 2;
    --publication-card-summary-lines: 3;
    --publication-card-shadow: none;
    --publication-card-hover-shadow: var(--shadow-subtle);
}

[data-slot='publication-card'][data-emphasis='featured'] {
    --publication-card-cover-ratio: 16 / 9;
    --publication-card-border: var(--border-strong);
    --publication-card-title-lines: 3;
}

[data-slot='publication-card'][data-density='compact'] {
    --publication-card-padding: 12px;
    --publication-card-gap: 8px;
    --publication-card-summary-lines: 2;
}
```

以下内容不是 Token，应由组件结构与业务逻辑处理：

- 是否跨列；
- 是否显示推荐理由；
- Contributor 超过数量后显示 `+N`；
- 是否可点赞、收藏、评论；
- Publication 的组织级或跨组织级公开范围；
- Topic、Tag、Collection 的业务关联。

### 15.1 Cover 比例

```text
Primary Cover       16:9
Standard Card       4:3
Masonry Portrait    3:4
Masonry Tall        4:5
Collection Cover    3:2
Organization Banner 3:1
```

封面可以有色彩表现力，但结构 UI 不从封面提取主题色。

---

## 16. Typography

字体栈：

```css
--font-sans: Inter, 'Noto Sans SC', system-ui, sans-serif;
--font-cjk: 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
--font-mono: 'JetBrains Mono', 'SFMono-Regular', Consolas, monospace;
```

UI Type Scale：

| Token        | Size / line | Weight | Use                   |
| ------------ | ----------: | -----: | --------------------- |
| `display-lg` |     57 / 64 |    700 | Marketing Hero        |
| `display-md` |     40 / 48 |    700 | Marketing Section     |
| `heading-1`  |     32 / 40 |    600 | Page Title            |
| `heading-2`  |     24 / 32 |    600 | Major Section         |
| `title-lg`   |     20 / 28 |    600 | Card / Panel Title    |
| `title-md`   |     16 / 24 |    600 | Dense Component Title |
| `body-base`  |     16 / 24 |    400 | Standard Body         |
| `body-sm`    |     14 / 20 |    400 | Dense UI              |
| `caption`    |     12 / 16 |    400 | Metadata              |
| `label`      |     14 / 20 |    600 | Controls              |
| `mono-base`  |     13 / 20 |    400 | Code / IDs            |

CJK 规则：

- 不机械套用 Latin 的负字距；
- 中文正文默认保持正常字距；
- 字重允许在不同平台进行光学校准；
- 长文阅读优先保证行高与列宽，不用加粗正文制造层级。

---

## 17. Spacing、Radius、Elevation 与 Motion

### 17.1 Spacing

采用 4px 基础网格，普通布局优先 8px 倍数：

```text
4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64 / 96 / 128px
```

### 17.2 Radius

```text
sm    4px
md    8px
lg    12px
xl    16px
2xl   24px
3xl   32px
full  9999px
```

应用 UI 主要使用 `md` 与 `lg`。Pill 仅用于 Badge、Avatar 和明确的胶囊控件。

### 17.3 Elevation

```css
--shadow-flat: none;
--shadow-subtle:
    0 1px 1px oklch(0.1971 0.0482 266.03 / 2.5%), 0 2px 6px oklch(0.1971 0.0482 266.03 / 3.5%);
--shadow-raised:
    0 1px 2px oklch(0.1971 0.0482 266.03 / 3.5%), 0 4px 12px oklch(0.1971 0.0482 266.03 / 5.5%),
    0 10px 24px oklch(0.1971 0.0482 266.03 / 3.5%);
--shadow-floating:
    0 2px 5px oklch(0.1971 0.0482 266.03 / 5%), 0 10px 28px oklch(0.1971 0.0482 266.03 / 10%),
    0 24px 56px oklch(0.1971 0.0482 266.03 / 5.5%);
--shadow-overlay:
    0 4px 12px oklch(0.1971 0.0482 266.03 / 8%), 0 24px 72px oklch(0.1971 0.0482 266.03 / 18%);
```

普通 Card 默认 `flat + border`；只有悬浮、拖拽、Popover 与 Dialog 使用更高 Elevation。

### 17.4 Motion

```text
duration-instant  100ms
duration-fast     160ms
duration-normal   240ms
duration-slow     360ms
```

```text
ease-standard   cubic-bezier(0.2, 0, 0, 1)
ease-enter      cubic-bezier(0.16, 1, 0.3, 1)
ease-exit       cubic-bezier(0.4, 0, 1, 1)
ease-emphasized cubic-bezier(0.16, 1, 0.3, 1)
```

所有动效必须支持 `prefers-reduced-motion`。

---

## 18. 组件契约原则

组件应该消费语义 Token：

```text
Button Primary
  background  primary
  foreground  primary-foreground
  radius      md
  height      40px
  typography  label

Input
  surface     document
  foreground  content-primary
  placeholder content-tertiary
  border      input
  focus       ring

Card
  surface     surface-raised
  foreground  content-primary
  border      border-default
  radius      lg
  shadow      flat
```

不要为每个组件把组合值重新注册成全局变量，例如：

```text
--button-primary-radius
--button-primary-padding
--button-primary-font-size
```

只有当该值需要被主题或父级上下文独立覆盖时，才值得成为 CSS Variable。

---

## 19. 可访问性

- 所有交互必须具备可见 `focus-visible`；
- 颜色不能成为唯一状态线索；
- Touch Target 不低于 44px；
- 文字与背景必须进行实际对比度测试；
- Presence 必须具有名称、位置或头像等非颜色信息；
- `content-tertiary` 不应用于关键正文；
- Disabled 状态仍需可读，且不可仅通过透明度表达；
- 动效需支持 Reduced Motion；
- Tooltip 不可承载完成任务所必需的唯一信息。

---

## 20. Token 命名与治理

### 20.1 命名格式

```text
全局语义：       --primary
层级语义：       --surface-raised
子系统语义：     --editor-selection
局部组件：       --publication-card-gap
物理量：         --duration-fast
```

禁止：

```text
--blue-button
--pretty-shadow
--dark-card
--special-gray
--homepage-card-border
```

### 20.2 新增 Token 的判断

新增前必须回答：

1. 它是否表达稳定语义，而不是当前页面偶然值？
2. 它是否会被多个组件或状态协同消费？
3. 它是否需要被主题、子系统或父级上下文覆盖？
4. 现有 Token 的组合是否已经可以表达？
5. 它应是全局、子系统还是局部组件 Token？
6. 它是否其实属于 CVA 变体或业务逻辑？

### 20.3 废弃策略

- Token 重命名必须保留一个小版本的 alias；
- 删除前先搜索 Tailwind Class、CSS Variable 和设计工具引用；
- 不允许长期保留无人消费的业务 Token；
- 破坏性变更必须记录在设计系统更新日志中。

---

## 21. 建议 / 避免

### 建议

- 使用 OKLCH 维护颜色源；
- 通过 Alias 对接 shadcn；
- 让业务组件消费语义 Token；
- 为 App Shell、Editor、Collaboration 建立子系统边界；
- 为复杂业务组件使用局部 Token；
- 用 CVA 表达离散变体；
- 用业务代码决定当前变体；
- 保持文档表面安静；
- 让协作信号精准、可归因、按需显现；
- 让封面承担 Discover 中的主要视觉表现力。

### 避免

- 不要把所有业务组件变量放进 `:root`；
- 不要因为 shadcn 有 `chart-*` 就强制引入图表 Token；
- 不要把 Sidebar 当成所有组件都应模仿的先例；
- 不要直接在业务代码中使用 `blue-600`；
- 不要建立 `dark-*` 语义 Token；
- 不要让 CVA 承担业务规则或状态机；
- 不要用 Presence 色表达成功、警告或错误；
- 不要给所有卡片永久阴影；
- 不要把 Soft Prism Glass 应用于普通组件背景；
- 不要通过封面动态色污染 App Shell。

---

## 22. 设计评审清单

### Token 架构

- [ ] 组件是否优先消费语义 Token？
- [ ] 是否通过 Alias 复用了现有值？
- [ ] 新变量是否放在正确层级？
- [ ] 该变量是否本应由 CVA 或业务代码处理？
- [ ] 是否避免了 `dark-*` 与具体颜色命名？

### 表面与层级

- [ ] App Canvas、Document 与 Floating Surface 是否可区分？
- [ ] 是否优先使用边界层级而不是增加阴影？
- [ ] 普通 Card 是否保持扁平？
- [ ] 内容是否仍是视觉中心？

### 协作

- [ ] 协作信号是否与具体对象和成员关联？
- [ ] 是否在不相关上下文中降噪？
- [ ] 是否避免与状态色冲突？
- [ ] 是否提供非颜色识别方式？

### Publication 与 Discover

- [ ] Card 是否复用局部 Token 与统一 Variant？
- [ ] Cover 是否承担视觉表达而非 App Chrome？
- [ ] Topic、Tag、Collection 等业务差异是否由领域模型和组件结构表达，而非颜色硬编码？
- [ ] 组织级与跨组织级公开是否使用明确文本或图标，而非仅靠色彩？

### 可访问性

- [ ] Focus Ring 是否始终清晰？
- [ ] 对比度是否通过实际测试？
- [ ] 状态是否具有文本、图标或结构线索？
- [ ] 动效是否支持 Reduced Motion？
- [ ] Touch Target 是否不低于 44px？

---

## 23. 推荐工程结构

```text
src/styles/
├─ tokens/
│  ├─ primitives.css
│  ├─ theme-light.css
│  ├─ theme-dark.css
│  ├─ shadcn-aliases.css
│  ├─ app-shell.css
│  ├─ editor.css
│  └─ collaboration.css
├─ components/
│  ├─ publication-card.css
│  ├─ collection-card.css
│  └─ comment-thread.css
├─ tailwind.css
└─ globals.css

src/components/
├─ ui/                  # shadcn/vue 基础组件
├─ shell/               # Sidebar / Titlebar / Tabbar
├─ editor/              # Editor 子系统
├─ collaboration/       # Presence / Comment / Mention
└─ publication/         # Publication / Discover 业务组件
```

原则：

- 基础 Token 与组件实现分离；
- 子系统 CSS 不进入不相关页面的运行时依赖；
- 业务组件可以引用全局和子系统 Token，但不得反向污染；
- Variant 定义与组件放在一起；
- Design Token 不应复制后端业务枚举。

---

## 24. 与 PRODUCT-PRINCIPLES 的关系

`PRODUCT-PRINCIPLES.md` 定义：

```text
Deep Model, Shallow UI
Source of Truth First
Create Once, Reuse Everywhere
Publishing Is a First-Class Workflow
Discover Is a Product Capability, Not a Layout
```

本文档将其转换为视觉和实现约束：

- Deep Model 不等于界面信息贫乏，而是复杂度按需显现；
- Source of Truth 通过 Provenance、Version 与发布状态组件清晰呈现；
- Reuse 通过统一 View、Card Preset 与组件变体保持一致；
- Publishing 使用独立的发布面板、版本与公开范围表达；
- Discover 复用 View Engine，但保留 Publication、Topic、Tag 与 Collection 的业务语义。

---

## 25. 最终原则

> 全局 Token 描述产品长期稳定的视觉语义；子系统 Token 描述长期存在的视觉上下文；局部 Token 描述组件可覆盖的视觉参数；CVA 描述离散变体；业务代码决定当前状态。

以及：

> **知识表面保持安静，协作信号精准显现，品牌图像在正确的位置发光。**

---

**Nekorify 设计系统 v0.3.0 结束**
