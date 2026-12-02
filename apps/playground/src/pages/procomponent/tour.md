---
name: Tour
desc: Tour 是漫游引导组件：用镂空遮罩高亮页面元素，按步骤顺序展示说明气泡，帮助用户快速了解界面，支持四向定位、自动翻转与命令式控制。
---

<route lang="yaml">
meta:
  layout: default
</route>

# Tour

Tour 用于分步引导：按 `steps` 顺序高亮页面中的目标元素，并在其旁边展示说明气泡。遮罩用一条 SVG 路径以 `fill-rule: evenodd` 在目标位置「挖洞」，气泡基于目标元素的视口坐标定位，滚动、窗口缩放或目标尺寸变化时实时更新。

与常见方案的分工：

| 方式 | 定位 | 适合场景 |
| --- | --- | --- |
| 手写浮层 | 手动测量、遮挡与翻转全部自己处理 | 一次性、目标固定的引导 |
| 现成引导库 | 引入外部依赖、按其约定配置 | 追求开箱即用、不介意额外依赖 |
| Tour | 配置式 steps + 自动翻转 / 视口夹取 + 命令式 API | 中后台分步漫游、需要受控显隐与编程式控制 |

本页描述仓库当前源码的行为。

## 特性

- **镂空遮罩**：SVG `evenodd` 挖洞，目标周围留 4px 内边距与 6px 圆角
- **实时定位**：监听滚动、窗口缩放与目标元素尺寸变化，气泡始终跟随目标
- **四向定位**：每步可设 `placement`，空间不足自动翻转到对侧，最终夹取在视口内
- **遮罩不误伤**：默认 `pointer-events: none`，不拦截页面交互；仅 `maskClosable` 为真时才拦截并支持点击关闭
- **目标可空**：`target` 返回 `null` 时气泡居中显示
- **自动滚动**：切换步骤时把目标滚动到可视区域（`scrollIntoView`）
- **键盘友好**：`Esc` 关闭（`closeable` 为真时）
- **命令式控制**：暴露 `start` / `next` / `prev` / `goTo` / `finish` / `close`
- **可主题化**：通过 `--pro-tour-*` CSS 变量覆盖颜色、阴影等
- **类型导出**：`TourProps`、`TourStep`、`TourPlacement`、`TourInstance`、`TourRect`

## 何时使用

- 首次进入后台时，引导用户认识菜单、工具栏与主数据区
- 新功能上线后，做一次聚焦式的功能说明
- 复杂表单 / 报表旁的分步提示，需要高亮具体控件

> Tour 面向**轻量引导**。需要富交互、可编辑的高亮（如允许在引导中直接操作页面并联动下一步）时，建议保持 `maskClosable` 为 `false`，由业务自行控制流程。

## 快速上手

### 安装

```script-tabs
@banmao/procomponent
```

### 按需引入

```vue
<script setup>
import { Tour } from '@banmao/procomponent'
</script>
```

### 全局注册

```ts
import { createApp } from 'vue'
import { TourPlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(TourPlugin).mount('#app')
```

### 基本使用

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Tour } from '@banmao/procomponent'

const open = ref(false)
const searchRef = ref<HTMLElement | null>(null)

const steps = [
  { title: '搜索', description: '输入关键词开始检索。', target: () => searchRef.value },
]
</script>

<template>
  <span ref="searchRef">搜索框</span>
  <button @click="open = true">开始引导</button>
  <Tour v-model:open="open" :steps="steps" />
</template>
```

每个步骤必须提供 `target`，返回要高亮的元素；`v-model:open` 双向绑定显隐。

## 基本漫游

点击「开始引导」后，遮罩会依次高亮「新建 / 筛选 / 数据区域」三处：

<Demo title="基本漫游" desc="三步引导，气泡默认在目标下方，切换时自动滚动到目标，最后一步按钮变为「完成」。" :raw="BaseRaw">
    <Base />
</Demo>

- `steps` 中每项的 `target` 是一个返回元素的函数，在打开或切换步骤时才解析
- 首步不显示「上一步」，末步主按钮变为「完成」，点击后触发 `finish`
- 关闭按钮、点击遮罩（`maskClosable`）、`Esc` 都会关闭并派发 `close`

## 定位与自动翻转

每步可指定 `placement`。当首选方向空间不足时，会翻转到对侧；仍放不下则选择可用空间最大的一侧，最后把气泡夹取在视口内：

<Demo title="四向定位" desc="分别尝试 top / right / bottom / left；靠近边缘时自动翻转。可切换「点击遮罩关闭」与「显示关闭按钮」。" :raw="PlacementRaw">
    <Placement />
</Demo>

定位规则：

1. 未设置 `placement` 时为自动模式，按 `bottom → top → right → left` 选择第一个放得下的方向
2. 指定了 `placement` 但空间不足时，优先翻转到对侧方向
3. 对侧也放不下时，选择空间最大的一侧
4. 最终坐标夹取在视口内，与屏幕边缘至少保留 8px

`gap` 控制气泡与目标的间距（默认 12px）。

## 遮罩与关闭

- **默认不拦截交互**：遮罩层 `pointer-events: none`，打开引导时页面仍可操作
- **`maskClosable`**：设为 `true` 时追加一层透明点击层，点击（含目标区域）即关闭；此模式下会拦截页面点击
- **`showMask`**：设为 `false` 可只保留气泡、不要遮罩
- **`maskColor`**：自定义遮罩颜色
- **`closeable`**：控制右上角关闭按钮，同时决定 `Esc` 能否关闭

> 需要「边引导边让用户操作页面」时，保持 `maskClosable` 为 `false`；需要「点击任意处退出」时再开启。

## 命令式控制

通过组件实例可以 `start` / `next` / `prev` / `finish`，并用 `change` 事件同步当前步骤：

<Demo title="命令式控制" desc="使用 ref 调用 start / next / prev / finish，右侧标签实时显示当前步骤。" :raw="ImperativeRaw">
    <Imperative />
</Demo>

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Tour } from '@banmao/procomponent'
import type { TourInstance } from '@banmao/procomponent'

const tourRef = ref<TourInstance | null>(null)
const open = ref(false)
</script>

<template>
  <Tour ref="tourRef" v-model:open="open" :steps="steps" />
  <button @click="tourRef?.start()">开始</button>
</template>
```

`start()` 会回到 `defaultActive` 指定的步骤并打开引导。

## API

### Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| open | 是否显示引导 | `boolean` | `false` |
| steps | 步骤列表 | `TourStep[]` | `[]` |
| defaultActive | 初始步骤下标 | `number` | `0` |
| maskClosable | 点击遮罩关闭（会拦截页面交互） | `boolean` | `false` |
| closeable | 显示关闭按钮并允许 Esc 关闭 | `boolean` | `true` |
| showMask | 是否显示遮罩 | `boolean` | `true` |
| maskColor | 遮罩颜色 | `string` | `'rgba(0, 0, 0, 0.5)'` |
| gap | 气泡与目标的间距（px） | `number` | `12` |
| zIndex | 层级，气泡在遮罩之上 | `number` | `2002` |
| scrollIntoView | 切换步骤时滚动目标到可视区 | `boolean` | `true` |

### TourStep

| 字段 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| title | 步骤标题 | `string` | — |
| description | 步骤描述，支持换行 | `string` | — |
| target | 返回高亮目标元素；返回 `null` 时气泡居中 | `() => HTMLElement \| null \| undefined` | 必填 |
| placement | 气泡相对目标的首选方向 | `'top' \| 'bottom' \| 'left' \| 'right'` | 自动 |

### Events

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| update:open | 显隐变化，配合 `v-model:open` | `(open: boolean)` |
| change | 步骤切换 | `(current: number)` |
| close | 关闭（关闭按钮 / 遮罩 / Esc） | `(current: number)` |
| finish | 最后一步点击「完成」 | — |

### Expose

| 方法 | 说明 |
| --- | --- |
| start | 从 `defaultActive` 重新开始并打开 |
| next | 前进一步；最后一步时等同于 `finish` |
| prev | 后退一步 |
| goTo(index) | 跳到指定步骤 |
| finish | 结束引导 |
| close | 关闭引导 |

### Slots

当前不提供插槽，步骤内容通过 `steps` 配置。

### 类型导出

```ts
import type {
  TourProps,
  TourStep,
  TourPlacement,
  TourInstance,
  TourRect,
} from '@banmao/procomponent'
```

## 常见问题

**目标元素还没渲染怎么办？**
`target()` 返回 `null` 时气泡会居中显示。请确保打开引导或切换步骤时目标元素已挂载；目标异步渲染完成后再设置 `open` 或调用 `start()`。

**气泡位置偏移或被裁剪？**
气泡使用 `position: fixed`。若某个祖先元素带有 `transform` / `filter` / `perspective` / `will-change`，会改变 fixed 的包含块导致偏移，把 `Tour` 放到更外层即可。

**打开引导后页面点不动？**
默认遮罩不拦截交互。若设置了 `maskClosable: true`，会追加透明点击层以接收「点击关闭」，此模式下会拦截页面点击；需要边引导边操作时请保持默认 `false`。

**和现成的引导库有什么区别？**
本组件是 `steps + target()` 的配置式漫游，零额外依赖（仅依赖 Vue 与 naive-ui），内置自动翻转、视口夹取与命令式 API；若团队已有惯用的引导库，也可以继续使用。

**深色模式下配色不对？**
气泡颜色可通过 CSS 变量覆盖：`--pro-tour-bg`、`--pro-tour-color`、`--pro-tour-body-color`、`--pro-tour-border`、`--pro-tour-shadow`、`--pro-tour-muted`。

**遮罩盖住了弹窗 / 抽屉？**
默认 `zIndex` 为 `2002`。若与较高层级的浮层冲突，可调大 `zIndex`，或把 `Tour` 放在更外层。

## 行为约定

- 渲染条件：`open` 为真且 `steps` 非空，否则不渲染任何内容
- 重新打开：每次 `open` 由假变真（或调用 `start`）都会回到 `defaultActive` 指定的步骤
- 遮罩：一条 SVG 路径，外圈整屏矩形 + 内圈圆角矩形，`fill-rule: evenodd` 形成镂空；目标为空时退化为整屏遮罩
- 定位：气泡 `position: fixed`，基于目标的 `getBoundingClientRect`（视口坐标）计算，监听滚动、窗口尺寸与目标尺寸变化
- 翻转与夹取：见「定位与自动翻转」
- 切换：当前步骤变化时重新解析目标，并在 `scrollIntoView` 为真时滚动到目标
- 关闭：`close` / `finish` 将内部显隐置为 `false`，并派发 `update:open(false)`
- 键盘：`Esc` 且 `closeable` 为真时关闭
- 清理：卸载时移除 `keydown` 监听
- SSR：依赖 `window` 与 DOM 测量，仅在客户端完成定位，服务端不产出遮罩位置
