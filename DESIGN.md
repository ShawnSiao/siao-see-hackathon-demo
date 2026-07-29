# SiaoSee Hackathon Demo 设计规范

> 将 SiaoSee 的 Windows 本地工作区完整映射到浏览器，让评委直接体验「交互事件生成自动镜头」这一核心能力。

## 1. Visual Theme & Atmosphere

**Style**：SiaoSee Dark Technical Workspace  
**Keywords**：本地优先、深色工作台、精确、克制、可解释、录制、时间线、青柠状态  
**Tone**：专业、安静、可信、可操作，不使用游戏化霓虹、夸张营销或通用 SaaS 落地页风格。  
**Feel**：像打开完整的 SiaoSee Windows 应用，而不是浏览一张产品宣传海报。

**Interaction Tier**：L2 流畅交互  
**Dependencies**：React、Lucide React、CSS 动画、IntersectionObserver；不引入 GSAP、Lenis 或 WebGL。

### 产品一致性基线

- 页面使用与 SiaoSee Desktop 一致的 `56px` 顶栏、`78px` 左侧导航和三栏编辑器。
- 色板、圆角、间距、字体和状态色直接继承 SiaoSee `0.2.0` Desktop 令牌。
- 主操作使用青柠绿，选中与信息状态使用浅蓝色。两种颜色不得互换职责。
- 赛事版只模拟操作和预览，不声称执行真实 Windows 录制、FFmpeg 渲染或 SiaoCut 交接。
- 浏览器状态只保存在当前页面内；刷新后恢复内置示例项目。

### 页面与状态

1. **项目**：介绍赛事体验版并打开内置示例项目。
2. **录制**：选择「单个窗口」或「整个显示器」，配置音频，运行短时模拟录制。
3. **编辑**：查看事件密度、自动镜头、画布、光标和视觉强调；可拖动播放头和镜头片段。
4. **导出**：模拟横屏或竖屏导出，显示进度与已完成状态。

### 三个核心展示时刻

1. 项目首页的取景框图标与标题入场，立即建立 SiaoSee 品牌识别。
2. 结束模拟录制后，事件密度条自动转化为镜头片段，并进入编辑器。
3. 编辑器播放时，预览画面依据镜头时间线执行平滑缩放和焦点移动。

### 一个细节设计

编辑器播放头经过点击事件时，时间线事件柱与预览中的点击波纹同时响应。该效果仅用于解释事件与画面之间的关系。

## 2. Color Palette & Roles

```css
:root {
  /* Backgrounds */
  --bg-app: #0d1014;
  --bg-rail: #11151a;
  --bg-panel: #161b21;
  --bg-panel-raised: #1c2229;
  --bg-control: #20272f;
  --bg-preview: #080a0d;
  --bg-error: #2c1d1d;

  /* Borders */
  --border-subtle: #29313a;
  --border-default: #35404b;
  --border-strong: #4a5662;

  /* Text */
  --text-primary: #f2f4f5;
  --text-secondary: #b5bec6;
  --text-muted: #8996a1;
  --text-on-accent: #18210f;

  /* Accent */
  --brand: #b6ee72;
  --brand-hover: #c8f68e;
  --brand-soft: rgba(182, 238, 114, 0.12);
  --see: #78c8ff;
  --see-soft: rgba(120, 200, 255, 0.13);
  --focus-ring: #8ec2ff;

  /* Semantic */
  --success: #4bc99b;
  --success-soft: rgba(75, 201, 155, 0.12);
  --warning: #eab85b;
  --warning-soft: rgba(234, 184, 91, 0.12);
  --danger: #ed7466;
  --danger-soft: rgba(237, 116, 102, 0.12);

  /* RGB variants */
  --bg-app-rgb: 13, 16, 20;
  --bg-panel-rgb: 22, 27, 33;
  --bg-control-rgb: 32, 39, 47;
  --brand-rgb: 182, 238, 114;
  --see-rgb: 120, 200, 255;
  --success-rgb: 75, 201, 155;
  --warning-rgb: 234, 184, 91;
  --danger-rgb: 237, 116, 102;
}
```

**Color Rules：**

- 所有颜色通过 CSS 变量引用，组件样式中不写硬编码十六进制颜色。
- `--brand` 只用于主要动作、当前播放头和最终确认。
- `--see` 只用于选中状态、信息状态、图标和镜头轨道。
- 错误、警告和成功状态必须同时使用文字与图标，不能只依靠颜色。
- 大面积背景保持中性深灰，青柠绿和浅蓝色只占可见面积的小部分。

## 3. Typography Rules

**Font Stack：**

```css
@import url("https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700&family=Roboto+Mono:wght@400;500;600&display=swap");

:root {
  --font-ui: "Segoe UI Variable", "Microsoft YaHei UI", "Noto Sans SC", sans-serif;
  --font-mono: "Cascadia Mono", "Roboto Mono", "Consolas", monospace;
}
```

| Role | Font | Size | Weight | Line Height | Letter Spacing |
|---|---|---:|---:|---:|---:|
| Project Hero H1 | `--font-ui` | `clamp(36px, 4vw, 58px)` | 700 | 1.08 | `-0.045em` |
| Page H1 | `--font-ui` | `28px` | 700 | 1.2 | `-0.025em` |
| Section H2 | `--font-ui` | `20px` | 650 | 1.3 | `-0.015em` |
| H3 / panel heading | `--font-ui` | `14px` | 650 | 1.4 | `0` |
| Body | `--font-ui` | `15px` | 400 | 1.75 | `0.02em` |
| Control | `--font-ui` | `12px` | 500 | 1.5 | `0` |
| Kicker / label | `--font-mono` | `11px` | 500 | 1.4 | `0.08em` |
| Timeline / code | `--font-mono` | `10px` | 400 | 1.4 | `0` |

**Typography Rules：**

- 中文正文不小于 `15px`，控制器标签可使用 `11px` 或 `12px`。
- 数值、时间、文件类型和版本使用等宽字体。
- 标题不使用衬线字体，不增加字面装饰。
- **NEVER use**：霞鹜文楷、手写字体、装饰性衬线字体、全大写长段落。

**Text Decoration：**

- Hero H1：不使用渐变文字，不使用文字投影。
- Section H2：不使用渐变或投影，通过层级和间距建立重点。
- Kicker：使用浅蓝色或弱文字色，并保持大写英文与等宽字体。
- 正文：不使用任何文字特效。

## 4. Component Stylings

### Buttons

```css
.ui-button {
  display: inline-flex;
  min-height: 36px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1px solid var(--border-default);
  border-radius: 8px;
  background: var(--bg-control);
  color: var(--text-primary);
  padding: 8px 12px;
  font-size: 12px;
  transition: background 140ms ease, border-color 140ms ease,
    color 140ms ease, transform 140ms ease;
}

.ui-button:hover:not(:disabled) {
  border-color: var(--border-strong);
  background: var(--bg-panel-raised);
}

.ui-button:active:not(:disabled) {
  transform: translateY(1px);
}

.ui-button:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.ui-button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.ui-button[data-variant="primary"] {
  border-color: var(--brand);
  background: var(--brand);
  color: var(--text-on-accent);
  font-weight: 700;
}

.ui-button[data-variant="primary"]:hover:not(:disabled) {
  border-color: var(--brand-hover);
  background: var(--brand-hover);
}

.ui-button[data-variant="ghost"] {
  border-color: transparent;
  background: transparent;
  color: var(--text-secondary);
}

.ui-button[data-variant="danger"] {
  border-color: var(--danger);
  background: var(--danger-soft);
  color: var(--danger);
}
```

### Panels and Cards

```css
.ui-panel {
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  background: var(--bg-panel);
}

.target-card {
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  background: var(--bg-panel);
  transition: border-color 160ms ease, background 160ms ease,
    transform 160ms ease;
}

.target-card:hover {
  border-color: var(--border-strong);
  transform: translateY(-1px);
}

.target-card:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.target-card[data-selected="true"] {
  border-color: var(--see);
  background: var(--see-soft);
}
```

### Navigation

```css
.topbar {
  height: 56px;
  border-bottom: 1px solid var(--border-subtle);
  background: rgba(var(--bg-app-rgb), 0.88);
}

.rail {
  width: 78px;
  border-right: 1px solid var(--border-subtle);
  background: var(--bg-rail);
}

.rail-button {
  min-height: 56px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--text-muted);
}

.rail-button:hover:not(:disabled) {
  color: var(--text-secondary);
}

.rail-button:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.rail-button.is-active {
  border-color: rgba(var(--see-rgb), 0.35);
  background: var(--see-soft);
  color: var(--see);
}

.rail-button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}
```

### Links

```css
.text-link {
  color: var(--see);
  text-decoration-color: transparent;
  text-underline-offset: 3px;
  transition: color 140ms ease, text-decoration-color 140ms ease;
}

.text-link:hover {
  color: var(--text-primary);
  text-decoration-color: currentColor;
}

.text-link:active {
  color: var(--brand);
}

.text-link:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}
```

### Status Badges

```css
.ui-status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: 999px;
  background: var(--bg-control);
  padding: 4px 8px;
  font-size: 12px;
}

.ui-status[data-tone="success"] {
  background: var(--success-soft);
  color: var(--success);
}

.ui-status[data-tone="warning"] {
  background: var(--warning-soft);
  color: var(--warning);
}

.ui-status[data-tone="danger"] {
  background: var(--danger-soft);
  color: var(--danger);
}

.ui-status[data-tone="info"] {
  background: var(--see-soft);
  color: var(--see);
}
```

### Segmented Controls

```css
.segmented {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border: 1px solid var(--border-default);
  border-radius: 7px;
  padding: 3px;
}

.segmented button {
  min-height: 32px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text-muted);
}

.segmented button:hover:not(:disabled) {
  color: var(--text-secondary);
}

.segmented button:active:not(:disabled) {
  background: var(--bg-panel-raised);
}

.segmented button:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 1px;
}

.segmented button[data-selected="true"] {
  background: var(--bg-control);
  color: var(--see);
}

.segmented button:disabled {
  opacity: 0.45;
}
```

### Timeline Clips

```css
.camera-clip {
  border: 1px solid rgba(var(--see-rgb), 0.35);
  border-radius: 5px;
  background: var(--see-soft);
  color: var(--see);
  cursor: grab;
}

.camera-clip:hover {
  border-color: var(--see);
}

.camera-clip:active {
  cursor: grabbing;
}

.camera-clip:focus-visible {
  outline: 2px solid var(--text-primary);
  outline-offset: 1px;
}

.camera-clip[data-selected="true"] {
  border-color: var(--brand);
  background: var(--brand-soft);
  color: var(--brand);
}
```

### Interactive Onboarding

新手引导使用「聚光区域 + 说明卡片」，不新增独立教学页面。高亮区域保持可操作，完成指定点击后自动进入下一步。

```css
.tour-spotlight {
  position: fixed;
  border: 2px solid var(--brand);
  border-radius: 10px;
  box-shadow: 0 0 0 9999px var(--tour-mask);
  pointer-events: none;
}

.tour-card {
  position: fixed;
  width: min(340px, calc(100vw - 32px));
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  background: var(--bg-panel);
  box-shadow: var(--shadow-dialog);
}
```

- 首次访问自动显示欢迎说明；关闭或完成后写入浏览器 `localStorage`。
- 顶栏保留「新手引导」按钮，允许随时重新开始。
- 每一步只介绍一个动作，正文不超过两句话。
- 指定目标必须保持可点击；说明卡不得遮挡目标。
- 步骤包含进度、功能标题、简要说明、当前动作提示和关闭按钮。
- 按 `Escape` 关闭引导，关闭后不改变当前产品状态。

## 5. Layout Principles

**Application Shell：**

- 顶栏：`56px`。
- 左侧导航：`78px`。
- 工作区：填满剩余视口，不依赖长页面滚动。
- 编辑器：命令栏 `54px`，主工作区最小高度 `360px`，时间线 `250px`。

**Container：**

- 常规页面最大宽度：`1240px`。
- 录制设置最大宽度：`980px`。
- 导出页面最大宽度：`1040px`。
- 水平安全边距：桌面端 `24px`，移动端 `16px`。

**Spacing Scale：**

- `--space-1: 4px`
- `--space-2: 8px`
- `--space-3: 12px`
- `--space-4: 16px`
- `--space-5: 20px`
- `--space-6: 24px`
- `--space-8: 32px`

**Editor Grid：**

```css
.editor-main {
  display: grid;
  grid-template-columns: 206px minmax(430px, 1fr) 240px;
  gap: 10px;
  min-height: 0;
  padding: 10px;
}
```

**General Grid：**

```css
.two-column-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
```

## 6. Depth & Elevation

| Level | Treatment | Use |
|---|---|---|
| Flat | 无阴影，仅使用边框 | 导航、时间线、普通面板 |
| Subtle | `0 6px 24px rgba(0, 0, 0, 0.18)` | 浮起卡片、快捷键帮助 |
| Elevated | `0 24px 80px rgba(0, 0, 0, 0.50)` | 对话框、录制控制条 |
| Dialog | `0 30px 90px rgba(0, 0, 0, 0.62)` | 阻塞确认与错误恢复 |

深度主要依靠边框、背景层级和少量阴影表达。普通卡片不得持续发光。

## 7. Animation & Interaction

**Motion Philosophy**：动画解释状态变化，不装饰无意义的滚动。  
**Tier**：L2。

### Dependencies

不加载第三方动画库。所有效果使用 CSS、`requestAnimationFrame` 和 IntersectionObserver。

### Hero H1 Animation

```css
@keyframes hero-enter {
  from {
    opacity: 0;
    transform: translateY(18px);
    clip-path: inset(0 0 100% 0);
  }
  to {
    opacity: 1;
    transform: translateY(0);
    clip-path: inset(0 0 0 0);
  }
}

.project-hero h1 {
  animation: hero-enter 560ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
```

### Section Heading Animation

```css
.stage-heading {
  opacity: 0;
  transform: translateY(12px);
}

.stage-heading.is-active {
  opacity: 1;
  transform: translateY(0);
  transition: opacity 420ms ease, transform 420ms cubic-bezier(0.16, 1, 0.3, 1);
}
```

### Body and Label Animation

```css
@keyframes status-resolve {
  0% { opacity: 0; transform: translateY(4px); }
  100% { opacity: 1; transform: translateY(0); }
}

.status-message[data-new="true"] {
  animation: status-resolve 260ms ease both;
}
```

### Element Interaction

- 按钮按下使用 `translateY(1px)`。
- 目标卡片选中时，边框和浅蓝色背景在 `160ms` 内过渡。
- 录制按钮启动后显示红色状态点和单次外扩波纹。
- 点击事件触发预览波纹，持续 `420ms`，不循环。

### Interactive Component

- 镜头片段可通过鼠标拖动位置。
- 镜头片段左右把手可调整持续时间。
- 播放头可通过点击时间线或方向键移动。
- `Space` 控制播放和暂停，`←`、`→` 移动播放头。
- 画布比例、背景和高亮状态在预览中即时生效。
- 新手引导通过真实控件点击推进，不使用自动演示代替操作。
- 引导目标改变页面阶段后，聚光区域跟随新目标重新定位。
- 窗口尺寸、页面滚动或内部时间线滚动变化时重新计算目标位置。

### Background Atmosphere

```css
@keyframes background-breathe {
  0%, 100% { background-position: 55% -20%; }
  50% { background-position: 48% -12%; }
}

body {
  background:
    radial-gradient(circle at 55% -20%, var(--bg-panel-raised) 0,
      var(--bg-rail) 38%, var(--bg-app) 72%);
  background-size: 120% 120%;
  animation: background-breathe 14s ease-in-out infinite;
}
```

### Stage Transitions

```css
@keyframes stage-enter {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.workspace-stage {
  animation: stage-enter 320ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
```

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
```

## 8. Do's and Don'ts

### Do

- 保持 Desktop 的顶栏、左侧导航、面板和时间线结构。
- 使用真实可操作状态解释产品能力。
- 将「赛事体验版」和「Windows 完整版」的边界持续显示在界面中。
- 使用内置、原创的示例素材和事件数据。
- 保持键盘可操作、可见焦点和语义化 ARIA 状态。
- 同时验证桌面端、平板端和移动端布局。
- 在状态变化后提供明确文字反馈。

### Don't

- ❌ 不把页面改成通用营销落地页或卡片堆叠式 SaaS 首页。
- ❌ 不使用与 Desktop 不一致的紫色、粉色或高饱和霓虹色。
- ❌ 不使用玻璃拟态覆盖大面积滚动区域。
- ❌ 不使用 WebGL、3D 模型、滚动劫持或自定义鼠标指针。
- ❌ 不声称浏览器执行了真实 Windows 录制或 MP4 导出。
- ❌ 不上传用户媒体、日志、完整路径或其他本地数据。
- ❌ 不添加登录、统计、广告、支付或云端存储。
- ❌ 不使用无法解释的随机镜头或 AI 生成结果。
- ❌ 不为追求动画数量破坏编辑器操作速度。
- ❌ 不复制 SiaoSee Desktop 的 Rust、Tauri 或 Worker 实现。
- ❌ 不通过外部字体失败阻止界面显示，必须提供系统字体回退。

## 9. Responsive Behavior

**Breakpoints：**

| Name | Width | Key Changes |
|---|---:|---|
| Wide Desktop | `>= 1440px` | 完整三栏编辑器，预览区优先扩展 |
| Desktop | `1024px–1439px` | `180px / 1fr / 220px` 编辑器 |
| Tablet | `700px–1023px` | 检查器移到预览下方，时间线保持横向滚动 |
| Mobile | `< 700px` | 顶栏保留；左侧导航变为底部导航；编辑器按「预览、镜头、检查器、时间线」顺序纵向排列 |

**Touch Targets**：最小 `44px × 44px`。  
**Collapsing Strategy**：不缩小文字硬挤。时间线和复杂控件允许局部横向滚动，主页面不得出现横向溢出。

**Onboarding：**

- 桌面端说明卡优先放在高亮目标的上方或下方，空间不足时自动换侧。
- 移动端说明卡默认位于底部导航上方；目标靠近页面底部时移至顶部，避免遮挡。
- 聚光区域按目标实际边界计算，不在移动端缩小目标。
- 提示卡行动按钮和关闭按钮保持至少 `44px` 触摸高度。

```css
@media (max-width: 1023px) {
  .editor-main {
    grid-template-columns: 180px minmax(360px, 1fr);
    overflow: auto;
  }

  .editor-main .inspector {
    grid-column: 1 / -1;
  }
}

@media (max-width: 699px) {
  .app-shell {
    grid-template: 56px minmax(0, 1fr) 64px / 1fr;
  }

  .rail {
    position: fixed;
    z-index: 20;
    right: 0;
    bottom: 0;
    left: 0;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    width: auto;
    height: 64px;
    border-top: 1px solid var(--border-subtle);
    border-right: 0;
  }

  .editor-view {
    display: block;
    height: auto;
    min-height: 0;
  }

  .editor-main {
    display: flex;
    flex-direction: column;
    overflow: visible;
  }

  .preview-stack {
    min-height: 360px;
    order: 1;
  }

  .scene-list {
    order: 2;
  }

  .inspector {
    order: 3;
  }

  .timeline {
    min-width: 720px;
  }

  .timeline-scroll {
    overflow-x: auto;
  }
}
```
