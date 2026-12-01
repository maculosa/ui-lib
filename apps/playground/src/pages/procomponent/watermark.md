---
name: Watermark
desc: Watermark 是水印组件：把文字渲染为 canvas 平铺图覆盖在内容上方，用于敏感页面的溯源与防截图外传，支持局部与全屏两种模式。
---

<route lang="yaml">
meta:
  layout: default
</route>

# Watermark

Watermark 在内容区域或整个视口上叠一层半透明文字水印，用于敏感页面的溯源与防截图外传。它把文字用 canvas 绘制成一张平铺底图，再作为覆盖层贴在内容上方：覆盖层 `pointer-events: none` 不拦截交互，并通过 `MutationObserver` 在覆盖层被移除或样式被篡改时自动重建。

与常见方案的分工：

| 方式 | 定位 | 适合场景 |
| --- | --- | --- |
| 纯 CSS 背景文字 | 静态背景 | 固定文案、无需旋转排布 |
| 自行绘制 canvas | 全手动 | 需要高度定制的图形水印 |
| Watermark | 文本水印开箱即用 | 局部 / 全屏文字水印、可配置样式、抗简单移除 |

本页描述仓库当前源码的行为。

## 特性

- **两种模式**：默认局部覆盖（包裹内容即可），`fullscreen` 开启后固定覆盖整个视口
- **可配置样式**：`text`、`color`、`fontSize`、`fontWeight`、`fontFamily`、`rotate`、`gap`、`zIndex` 均可调整
- **间距灵活**：`gap` 传单值表示水平 / 垂直同间距，传 `[水平, 垂直]` 可分别控制
- **高清渲染**：按 `devicePixelRatio` 放大 canvas，高分屏下文字清晰不糊
- **紧凑平铺**：按旋转后的文本包围盒计算瓦片尺寸，长文本不会撑出过大的纵向空白
- **抗移除**：覆盖层被删除或样式被改写时，`MutationObserver` 会自动重建
- **不拦截交互**：覆盖层 `pointer-events: none`，下方内容照常点击与选中
- **最小依赖**：仅用原生 canvas 与 DOM，不依赖第三方水印库
- **类型导出**：`WatermarkProps`、`WatermarkGap`

## 何时使用

- 后台 / 管理系统中展示订单、报表、客户资料等敏感信息页面
- 需要在截图外传时能够追溯到来源（水印通常带有用户名、邮箱或工号）
- 登录后的全局保护，或仅在某个卡片 / 报表局部覆盖

> 水印用于**溯源与威慑**，不能从根本上阻止截图或专业去除；对安全要求极高的场景需结合后端水印、隐写或访问审计。

## 快速上手

### 安装

```script-tabs
@banmao/procomponent
```

### 按需引入

```vue
<script setup>
import { Watermark } from '@banmao/procomponent'
</script>
```

### 全局注册

```ts
import { createApp } from 'vue'
import { WatermarkPlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(WatermarkPlugin).mount('#app')
```

### 基本使用

```vue
<script setup lang="ts">
import { Watermark } from '@banmao/procomponent'
</script>

<template>
  <Watermark text="banmao · 内部资料">
    <div class="report">受保护的内容</div>
  </Watermark>
</template>
```

把需要保护的内容放进默认插槽即可；不传 `text` 时按默认值 `watermark` 渲染。

## 局部水印

默认模式下覆盖层是 `position: absolute`，铺满 Watermark 容器，仅覆盖插槽内容区域：

<Demo title="局部水印" desc="包裹报表内容，文字以 -22° 倾斜平铺，间距 80×80，仅覆盖局部区域。" :raw="BaseRaw">
    <Base />
</Demo>

- 容器宽度为 100%，高度由插槽内容撑开
- 覆盖层绝对定位填满容器，超出容器高度时按需滚动由外层布局负责

## 全屏水印

开启 `fullscreen` 后覆盖层改为 `position: fixed` 并铺满视口，适合登录后台后的全局保护。下方开关可实时切换：

<Demo title="全屏水印" desc="切换 fullscreen：开启时水印铺满整个视口，关闭时恢复为局部覆盖。" :raw="FullscreenRaw">
    <Fullscreen />
</Demo>

> **全屏定位的限制**：`position: fixed` 会相对最近的「建立包含块」的祖先定位。若 Watermark 的某个祖先带有 `transform`、`filter`、`perspective` 或 `will-change`，覆盖层会相对该祖先而非视口定位，可能出现偏移或被裁剪。全屏场景建议把 Watermark 放在层级较高的位置，避免包裹在带变换动画的容器里。

## 定制水印

文字、颜色、字号、旋转角度与间距都可以实时调整：

<Demo title="实时定制" desc="拖动滑块调整字号、旋转角度与间距，使用取色器调整文字颜色，预览随参数实时更新。" :raw="CustomRaw">
    <Custom />
</Demo>

- `color` 支持任意 CSS 颜色，推荐用 `rgba` 控制透明度（默认 `rgba(0, 0, 0, 0.15)`）
- `rotate` 为角度值（deg），正值与负值方向相反
- `gap` 可传数组分别控制水平与垂直间距，例如 `:gap="[120, 60]"`

## 防篡改

组件会监听两件事并在异常时重建覆盖层：

- 覆盖层被从 DOM 中删除
- 覆盖层的 `style` 属性被改写

重建逻辑在重写样式时会先断开监听、写完再重新挂载，因此不会触发自我循环。该能力用于提高「手动删除水印节点」的门槛，但**不是**安全边界，不能替代真正的访问控制。

## API

### Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| text | 水印文本内容 | `string` | `'watermark'` |
| color | 文本颜色，可用 rgba 控制透明度 | `string` | `'rgba(0, 0, 0, 0.15)'` |
| fontSize | 文本字号（px） | `number` | `16` |
| fontWeight | 文本字重 | `number \| string` | `'normal'` |
| fontFamily | 文本字体 | `string` | `'sans-serif'` |
| gap | 水印间距（px），数组为 `[水平, 垂直]` | `number \| [number, number]` | `50` |
| rotate | 旋转角度（deg） | `number` | `-30` |
| fullscreen | 是否全屏固定覆盖 | `boolean` | `false` |
| zIndex | 覆盖层层级 | `number` | `9999` |

### Slots

| 插槽 | 说明 |
| --- | --- |
| default | 被水印覆盖的内容 |

### Events / Expose

不抛出事件，也不暴露实例方法。

### 类型导出

```ts
import type {
  WatermarkProps,
  WatermarkGap,
} from '@banmao/procomponent'
```

## 常见问题

**全屏水印位置不对或被裁剪？**
`fullscreen` 使用 `position: fixed`。若祖先元素带 `transform` / `filter` / `perspective` / `will-change`，会改变 fixed 的包含块，导致相对祖先定位。把 Watermark 移到更外层，或移除祖先的变换即可。

**水印挡住了按钮点击？**
覆盖层默认 `pointer-events: none`，不会拦截交互。若出现拦截，通常是给覆盖层额外加了样式，检查是否覆盖了 `pointer-events`。

**默认颜色太深 / 太浅？**
默认是半透明的 `rgba(0, 0, 0, 0.15)`。通过 `color` 传入带透明度的 `rgba` 调整，例如 `rgba(0, 0, 0, 0.06)`。

**能不能做多行文本水印？**
当前 `text` 按单行绘制，换行符 `\n` 不会生效。需要多行时可在业务侧预生成文本或分多行拼接后再传入（受 canvas `fillText` 单行限制）。

**水印能防止截图吗？**
不能从根本上阻止截图或专业去除，它提供的是溯源与威慑。对安全性要求高的场景请结合访问审计、后端水印等手段。

**和弹层 / 抽屉一起用层级冲突？**
默认 `zIndex: 9999`。若覆盖了 modal / drawer 等高层级内容，可调小 `zIndex`，或把弹层放到更高的层级。

## 行为约定

- 渲染：在容器内追加一个覆盖层 `div`，背景为 canvas 生成的文字平铺图
- 定位：`fullscreen` 为 `fixed`，否则为 `absolute`，均以 `inset: 0` 铺满
- 平铺：按旋转后的文本包围盒 + 间距计算单块瓦片尺寸，`background-size` 取瓦片尺寸
- 响应式：`text`、`color`、`fontSize`、`fontWeight`、`fontFamily`、`rotate`、`gap`、`fullscreen`、`zIndex` 变化时重新生成或更新覆盖层
- 空文本：`text` 为空字符串时不渲染覆盖层
- 防篡改：覆盖层被移除或 `style` 被改写时自动重建
- 清理：组件卸载时断开监听并移除覆盖层
- SSR：依赖 `document` 与 canvas，仅在客户端挂载后绘制
