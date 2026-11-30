---
name: ProDescriptions
desc: ProDescriptions 是基于配置渲染的描述列表：传入 data 与 columns，组件按列生成 NDescriptionsItem，列支持跨列与自定义渲染，其余布局属性透传给 Naive UI Descriptions。
---

<route lang="yaml">
meta:
  layout: default
</route>

# ProDescriptions

ProDescriptions 把「字段配置 + 数据渲染」收进一个组件：传入 `data` 对象和 `columns` 列配置，每一列按 `key` 从 `data` 取值，生成一个 `NDescriptionsItem`；需要标签、标签颜色等内容时，用列上的 `render` 自定义。除 `data` / `columns` 外的属性原样透传给 Naive UI `NDescriptions`。

与 `NDescriptions` 的分工：

| 组件 | 定位 | 适合场景 |
| --- | --- | --- |
| NDescriptions | 底层描述列表 | 逐项手写 `NDescriptionsItem`，或需要完全自定义插槽布局 |
| ProDescriptions | 配置驱动的描述列表 | 字段固定、数据动态的详情展示，列配置可来自常量或接口 |

本页描述仓库当前源码的行为。

## 特性

- **配置渲染**：`columns[].key` 对应 `data` 字段，组件按顺序生成描述项，`title` 作为 label
- **取值兜底**：未提供 `render` 时直接渲染 `data[key]`，字段缺失时内容为空
- **空值占位**：未提供 `render` 且值为 `null` / `undefined` / 空字符串时展示 `emptyText`，默认 `-`
- **label 宽度**：`labelWidth` 统一 label 宽度（数字按 px 处理），并与已有 `labelStyle` 合并
- **自定义渲染**：`render(value)` 拿到字段值，返回任意 VNode / 文本，可放 `NTag`、链接、按钮等
- **跨列**：`columns[].span` 原样传给 `NDescriptionsItem`，在 `bordered` 与无边框布局下均可跨列
- **布局透传**：`title`、`column`（每行列数）、`labelPlacement`、`labelAlign`、`separator`、`size`、`bordered` 与 label / content 样式类均透传
- **类型导出**：`ProDescriptionsColumn`、`ProDescriptionsProps`

## 何时使用

- 详情页、抽屉或弹窗中的信息摘要，字段结构固定、值来自接口
- 列配置由常量、配置中心或后端下发，需要统一渲染规则
- 需要给部分字段加状态标签、链接、脱敏文本等自定义展示
- 想复用 `NDescriptions` 的布局能力，但不想逐项手写 `NDescriptionsItem`

需要完全自定义描述项顺序、插入自定义内容块，或使用 `header` / `extra` 等插槽时，请直接使用 Naive UI `NDescriptions`。

## 快速上手

### 安装

```script-tabs
@banmao/procomponent
```

### 按需引入

```vue
<script setup>
import { ProDescriptions } from '@banmao/procomponent'
</script>
```

### 全局注册

```ts
import { createApp } from 'vue'
import { ProDescriptionsPlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(ProDescriptionsPlugin).mount('#app')
```

### 基本使用

```vue
<script setup lang="ts">
import { ProDescriptions } from '@banmao/procomponent'
import type { ProDescriptionsColumn } from '@banmao/procomponent'

const data = {
  orderNo: 'BM-20261130-001',
  customer: '张三',
  address: '杭州市西湖区文三路 90 号',
}

const columns: ProDescriptionsColumn[] = [
  { title: '订单号', key: 'orderNo' },
  { title: '客户', key: 'customer' },
  { title: '收货地址', key: 'address', span: 2 },
]
</script>

<template>
  <ProDescriptions title="订单详情" :column="2" :columns="columns" :data="data" />
</template>
```

未传 `column` 时每行 3 列，`labelPlacement` 默认 `top`，`size` 默认 `medium`，与 `NDescriptions` 的默认值一致。

## 列配置

`columns` 是一个数组，每项对应一个描述项：

| 字段 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| title | 描述项标题（label） | `string` | - |
| key | 从 `data` 取值的字段名 | `string` | - |
| span | 跨列数，透传给 `NDescriptionsItem` | `number` | `1` |
| render | 自定义渲染，参数为 `data[key]` | `(value) => any` | `undefined` |

### 默认取值

未提供 `render` 时，组件直接渲染 `data[key]`。值为字符串或数字时原样输出；`null`、`undefined` 或空字符串显示 `emptyText`（默认 `-`）。

```ts
const columns = [
  { title: '订单号', key: 'orderNo' },
  { title: '金额', key: 'amount' },
]
```

### 自定义渲染

`render` 只接收**字段值**，不接收整行数据。需要整行内容时，在闭包里访问原始数据：

```tsx
import { NTag } from 'naive-ui'

const columns: ProDescriptionsColumn[] = [
  { title: '组件', key: 'name' },
  {
    title: '状态',
    key: 'status',
    render(value) {
      return <NTag size="small" type={value === 'online' ? 'success' : 'default'}>{value}</NTag>
    },
  },
]
```

`render` 返回 `undefined` 时该描述项内容为空，不会再回退到 `emptyText`。

### 跨列

`span` 控制描述项占用的列数，在有边框与无边框模式下都由 `NDescriptionsItem` 处理：

```vue
<ProDescriptions
  :column="2"
  :columns="[
    { title: '订单号', key: 'orderNo' },
    { title: '客户', key: 'customer' },
    { title: '收货地址', key: 'address', span: 2 },
  ]"
  :data="data"
/>
```

## 布局与透传

除 `data` 与 `columns` 外，其余属性原样传给 `NDescriptions`：

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| title | 描述列表标题 | `string` | `undefined` |
| column | 每行列数 | `number` | `3` |
| labelPlacement | label 位置 | `'top' \| 'left'` | `'top'` |
| labelAlign | label 对齐方式 | `'left' \| 'right'` | `'left'` |
| separator | label 与内容之间的分隔符 | `string` | `':'` |
| size | 尺寸 | `'small' \| 'medium' \| 'large'` | `'medium'` |
| bordered | 是否显示边框 | `boolean` | `false` |
| labelClass / labelStyle | label 的类名 / 样式 | `string \| object` | `undefined` |
| contentClass / contentStyle | 内容的类名 / 样式 | `string \| object` | `undefined` |

`class`、`style` 等非 prop 属性会落到内部 `NDescriptions` 根元素上。

### label 宽度与空值占位

- `labelWidth` 接收 `number | string`，数字按 px 处理；实现上合并进 `labelStyle`，因此 `labelStyle` 里的 `width` 会被覆盖
- 仅在 `labelPlacement="left"` 时建议设置 `labelWidth`，`top` 布局下宽度作用于整行 label
- `emptyText` 只作用于未提供 `render` 的列；`render` 返回什么就渲染什么

```vue
<ProDescriptions
  :column="2"
  label-placement="left"
  :label-width="96"
  empty-text="暂无"
  :columns="columns"
  :data="data"
/>
```

> `columns` 已被组件用于列配置。`NDescriptions` 自带的数字型 `columns` 属性不可用，列数请使用 `column`。

## 状态与插槽

ProDescriptions 本身不提供额外状态，也不转发插槽：

- 没有 `loading`、空数据状态与实例方法（`NDescriptions` 本身也不提供这些能力）
- `NDescriptions` 的 `header` / `extra` 等具名插槽不会转发，需要时直接使用 `NDescriptions`
- 需要加载遮罩时，可在外部包一层 `NSpin`；需要空状态时，用 `v-if` 切换 `NEmpty`

## 示例

### 基础用法

<Demo title="data + columns 配置渲染"
desc="columns 的 key 对应 data 字段，title 作为 label；每行两列，labelWidth 对齐左侧标签，收货地址通过 span 跨两列，缺失的备注展示 emptyText 占位。"
:raw="BasicRaw">

<Basic />

</Demo>

### 自定义渲染

<Demo title="render 返回 VNode"
desc="状态字段用 NTag 渲染为标签，主页字段用文本按钮渲染为链接；render 只接收字段值。"
:raw="RenderRaw">

<Render />

</Demo>

### 布局透传

<Demo title="column / bordered / labelPlacement"
desc="第一个示例为带边框、三列、label 右对齐；第二个为 label 顶部并自定义分隔符，均为 NDescriptions 布局属性的透传。"
:raw="LayoutRaw">

<Layout />

</Demo>

## API

### Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| data | 描述数据源，key 与 `columns[].key` 对应 | `Record<string, any>` | `{}` |
| columns | 列配置，见下方 Column | `ProDescriptionsColumn[]` | `[]` |
| emptyText | 空值占位文案，仅作用于未提供 `render` 的列 | `string` | `'-'` |
| labelWidth | label 宽度，数字按 px 处理，合并进 `labelStyle` | `number \| string` | `undefined` |

其余属性（`title`、`column`、`labelPlacement`、`labelAlign`、`separator`、`size`、`bordered` 等）透传给 `NDescriptions`，见[布局与透传](#布局与透传)。

### Column

| 字段 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| title | 描述项标题（label） | `string` | - |
| key | 从 `data` 取值的字段名 | `string` | - |
| span | 跨列数 | `number` | `1` |
| render | 自定义渲染，参数为 `data[key]` | `(value) => any` | `undefined` |

### Events / Slots / Expose

ProDescriptions 不声明事件与插槽，也没有对外实例方法。

### 类型导出

```ts
import type {
  ProDescriptionsColumn,
  ProDescriptionsProps,
} from '@banmao/procomponent'
```

## 常见问题

**`columns` 和 `column` 有什么区别？**
`columns` 是列配置数组（本组件的核心输入），`column` 是每行列数（透传给 `NDescriptions`）。不要向 `columns` 传数字，否则会渲染异常。

**`render` 里拿不到整行数据？**
`render` 的签名是 `(value) => any`，只接收当前字段值。需要整行时在列定义外持有数据引用，或用闭包访问：

```ts
const data = { name: '张三', status: 'online' }
const columns = [
  { title: '状态', key: 'status', render: value => `${data.name}: ${value}` },
]
```

需要完整行对象参与渲染时，直接使用 `NDescriptions` 自行组织 `NDescriptionsItem`。

**传了 `loading` 没有效果？**
ProDescriptions 没有 `loading` 属性，`NDescriptions` 也不支持加载态。请在外部使用 `NSpin` 包裹，或用 `v-if` 控制展示内容。

**想在标题右侧放操作按钮？**
ProDescriptions 不转发 `header` / `extra` 插槽。可以改用 `NDescriptions`，或在组件上方自行放一个标题栏。

**某个字段没有显示？**
未提供 `render` 时，组件渲染 `data[key]`；值为 `null`、`undefined` 或空字符串时展示 `emptyText`（默认 `-`），不再是空白。请确认 `columns[].key` 与 `data` 的字段名一致；想彻底留空可以传 `empty-text=""`。

## 行为约定

- 渲染：遍历 `columns`，为每项生成一个 `NDescriptionsItem`，`label` 取 `title`，`span` 取 `span`
- 取值：存在 `render` 时以 `render(data[key])` 的返回值为内容；否则渲染 `data[key]`，值为 `null` / `undefined` / 空字符串时使用 `emptyText`
- label 宽度：`labelWidth` 合并进 `labelStyle`，数字按 px 处理，`labelStyle.width` 会被覆盖
- 透传：除 `data` / `columns` 外的 props 原样传给 `NDescriptions`；`columns` 被占用，列数使用 `column`
- 响应式：`data`、`columns` 变化时描述项随之更新；替换整个数组或对象即可
- 状态与插槽：不提供加载 / 空状态与实例方法，也不转发插槽
