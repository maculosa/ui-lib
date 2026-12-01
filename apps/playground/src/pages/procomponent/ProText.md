---
name: ProText
desc: ProText 是文本展示组件：基于 NText 渲染文字，按需开启多行省略、悬停查看完整内容与一键复制，并透传 NText 的文本类型。
---

<route lang="yaml">
meta:
  layout: default
</route>

# ProText

ProText 把「文本展示 + 省略 + 复制」收进一个组件：`text` 传入内容，`ellipsis` 开启溢出省略（悬停查看完整内容），`copyable` 在文本后追加复制按钮，`type` 透传给 NText 控制颜色。省略与复制可以同时开启，省略模式下复制按钮跟随截断文本显示。

与 Naive UI 的分工：

| 组件 | 定位 | 适合场景 |
| --- | --- | --- |
| NText | 纯文本展示 | 只需要文字与类型颜色 |
| NEllipsis | 单 / 多行省略 | 需要省略与悬停提示，但不需要复制 |
| ProText | 文本展示 + 省略 + 复制 | 表格单元格、详情字段等需要截断或复制的场景 |

本页描述仓库当前源码的行为。

## 特性

- **省略**：`ellipsis` 开启后按 `lineClamp` 截断，追加省略号；只有文本真正被截断时才出现悬停气泡
- **复制**：`copyable` 在文本后追加复制按钮，复制成功后 2.5 秒内显示对勾
- **组合**：省略与复制同时开启时，复制按钮位于截断文本之后
- **文本类型**：`type` 透传给 NText，省略与非省略模式下都生效
- **事件**：复制成功抛 `copy(text)`，失败抛 `copy-error(error)`
- **可访问**：复制按钮带 `role="button"`、`tabindex` 与 `aria-label`，支持 Enter / Space 触发
- **属性透传**：`class`、`style`、`onClick` 等非 prop 属性落到根节点，省略模式下同样保留
- **自适应省略**：容器宽度变化后重新计算截断
- **可定制**：复制按钮文案（`copyTooltip` / `copiedTooltip`）与配色（CSS 变量）可覆盖
- **类型导出**：`ProTextProps`、`ProTextType`、`ProTextEmits`

## 何时使用

- 表格单元格、描述项等需要「超长截断 + 悬停查看 + 一键复制」的文本
- 复制内容与展示内容一致，且希望复制按钮与文本处于同一行
- 希望截断文本后直接复制；ProTable 的 `copyable` 列即由内部 ProText 渲染
- 需要按 NText 的语义类型给文本上色

需要富文本（链接、标签、多段内容拼接）时，直接使用 `NEllipsis` 或自行组合组件。

## 快速上手

### 安装

```script-tabs
@banmao/procomponent
```

### 按需引入

```vue
<script setup>
import { ProText } from '@banmao/procomponent'
</script>
```

### 全局注册

```ts
import { createApp } from 'vue'
import { ProTextPlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(ProTextPlugin).mount('#app')
```

### 基本使用

```vue
<script setup lang="ts">
import { ProText } from '@banmao/procomponent'
</script>

<template>
  <ProText text="BM-20261201-001" copyable />
</template>
```

不传 `ellipsis` / `copyable` 时只渲染纯文本，等价于 NText；两者默认都关闭。

## 省略

`ellipsis` 打开后，文本超过 `lineClamp` 行会被截断并追加省略号：

```vue
<ProText :text="longText" ellipsis :line-clamp="2" />
```

- `lineClamp` 默认 `1`；数字字符串会被转换为数字（`"2"` 等价于 `2`），非法值回退为 `1`
- 悬停气泡只在文本被截断时出现，短文本不会弹出
- 组件监听自身尺寸变化，容器宽度改变后会重新计算截断，无需手动触发

### 与复制组合

省略与复制可以同时开启，复制按钮会跟在截断文本之后：

```vue
<ProText :text="longText" ellipsis copyable :line-clamp="2" />
```

## 复制

`copyable` 在文本后追加复制按钮：

- 复制内容取 `text` 的完整值，不受省略影响
- 复制成功后按钮在 2.5 秒内显示绿色对勾，随后恢复；连续点击会重置计时
- `text` 为空时不渲染复制按钮，点击也不会触发复制
- 点击复制按钮会阻止冒泡，放在可点击的行 / 卡片里不会误触父级点击

### 事件

```vue
<ProText
  text="BM-20261201-001"
  copyable
  @copy="text => (lastCopied = text)"
  @copy-error="error => console.error(error)"
/>
```

### 文案与配色

- `copyTooltip` / `copiedTooltip` 控制复制按钮的 `title` 与 `aria-label`，默认 `复制` / `已复制`
- 图标颜色由 CSS 变量控制，见[样式变量](#样式变量)

## 文本类型

`type` 透传给 NText，可选 `default`、`success`、`info`、`warning`、`error`，两种模式下一致生效：

```vue
<ProText text="已完成" type="success" />
<ProText text="已完成" type="success" ellipsis :line-clamp="2" />
```

## 示例

### 基本用法

<Demo title="纯文本与可复制" desc="第一行只渲染文本；第二行开启 copyable，点击右侧图标复制完整内容。"
:raw="BasicRaw">

<Basic />

</Demo>

### 省略与悬停

<Demo title="lineClamp 控制行数" desc="同一段文本分别按 1 / 2 / 3 行截断，悬停被截断的文本可查看完整内容；示例容器宽度限制为 420px。"
:raw="EllipsisRaw">

<Ellipsis />

</Demo>

<Demo title="复制事件" desc="复制成功后通过 @copy 拿到内容，按钮在对勾与复制图标之间切换。"
:raw="CopyDemoRaw">

<CopyDemo />

</Demo>

<Demo title="文本类型" desc="type 透传给 NText，五种类型在省略与非省略模式下都生效。"
:raw="TypeDemoRaw">

<TypeDemo />

</Demo>

## API

### Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| text | 文本内容，复制与省略都基于它 | `string` | `''` |
| copyable | 是否展示复制按钮（`text` 为空时不渲染） | `boolean` | `false` |
| ellipsis | 是否省略溢出文本 | `boolean` | `false` |
| lineClamp | 最大行数，数字字符串会被转换 | `number \| string` | `1` |
| type | 文本类型，透传给 NText | `'default' \| 'success' \| 'info' \| 'warning' \| 'error'` | `'default'` |
| copyTooltip | 复制按钮的 title / aria-label | `string` | `'复制'` |
| copiedTooltip | 复制成功后的 title / aria-label | `string` | `'已复制'` |

### Events

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| copy | 复制成功后触发 | `text: string` |
| copy-error | 复制失败时触发 | `error: unknown` |

### Slots / Expose

不提供插槽与实例方法，内容只来自 `text`。需要在文本前 / 后插入图标或按钮时，请在外层自行组织。

### 样式变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--pro-text-copy-color` | 复制图标颜色 | `#3b82f6` |
| `--pro-text-copy-hover-color` | 复制图标悬停颜色 | `#2563eb` |
| `--pro-text-copied-color` | 复制成功对勾颜色 | `#22c55e` |

### 类型导出

```ts
import type {
  ProTextProps,
  ProTextType,
  ProTextEmits,
} from '@banmao/procomponent'
```

## 常见问题

**`type` 没有效果？**
当前源码会把 `type` 透传给 NText。若线上仍无效果，请确认使用的是包含本次 changeset 的版本（旧版本只声明了 `type` 但没有传递）。

**悬停没有出现气泡？**
气泡只在文本被截断时出现。未出现说明当前宽度足够展示完整文本；可以缩小容器宽度或调小 `lineClamp` 验证。

**复制按钮不出现？**
需要同时满足 `copyable` 为 `true` 且 `text` 非空字符串。

**省略模式的 DOM 结构是什么？**
根节点是 `NText tag="div"`，内部是 clamp 容器与复制按钮；非省略模式根节点是 `NText`（span）。两种模式都会把 `class` / `style` 落到根节点。

**能自定义复制按钮的位置或图标吗？**
不能，按钮固定在文本之后，图标为内置的复制 / 对勾。需要其他布局时，请用 `@vueuse/core` 的 `useClipboard` 自行组装。

**在 ProTable 里怎么用？**
列配置 `copyable: true` 即由内部 ProText 渲染，省略与行数由表格的 `copyable` 配置接管，参见 [ProTable](/procomponent/ProTable)。

## 行为约定

- 渲染：非省略模式渲染 `NText` + 可选复制按钮；省略模式渲染 `NText tag="div"` 包裹 clamp 与气泡
- 省略：`lineClamp` 归一化为正整数；文本或容器尺寸变化时重新截断
- 气泡：仅在 `clamp-change` 报告已截断时启用，短文本不弹
- 复制：空文本直接忽略；成功后 2.5 秒恢复；组件卸载时清理计时器
- 透传：非 prop 属性落到根节点；`type` 作为 prop 透传给 NText
- 交互：复制按钮支持鼠标点击与 Enter / Space，点击会阻止冒泡
