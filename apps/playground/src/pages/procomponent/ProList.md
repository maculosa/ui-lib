---
name: ProList
desc: ProList 是基于数据的列表组件：用 data 或 request 驱动，内置分页、加载与空状态，行内容通过 renderItem 或 #item 插槽自定义渲染。
---

<route lang="yaml">
meta:
  layout: default
</route>

# ProList

ProList 把「数据 + 分页 + 加载 / 空状态 + 行渲染」收进一个组件。本地模式直接传 `data`，组件按分页切片展示；远程模式传 `request`，由组件托管请求、分页与 loading，参数与返回值形态与 [ProTable](/procomponent/ProTable) 的 `request` 一致。

与 ProTable 的分工：

| 组件 | 定位 | 适合场景 |
| --- | --- | --- |
| ProTable | 列驱动的数据表格 | 多字段对齐展示、列设置、工具栏、排序筛选 |
| ProList | 行驱动的数据列表 | 消息流、成员列表、搜索结果、卡片式条目等自定义行内容 |

本页描述仓库当前源码的行为。

## 特性

- **两种数据模式**：`data` 本地数据（分页切片在组件内完成）或 `request` 远程数据（托管请求、分页与 loading）
- **内置分页**：`pagination` 直接使用 Naive UI `NPagination` 配置，新增 `update:page` / `pageChange` 等事件
- **request 托管**：翻页、切换每页条数、`params` 变化自动重新请求，过期响应自动丢弃
- **行渲染**：`renderItem(item, index)` 或 `#item` 插槽二选一，未提供时按 `title` / `name` / `label` 字段兜底
- **行 key**：`rowKey` 支持字段名（默认 `'id'`）或取值函数，取不到时回退到索引
- **外观**：`bordered` 容器边框、`hoverable` 行悬停、`split` 行分隔线，标题与右侧操作区可插槽替换
- **状态**：`loading` 遮罩、`emptyText` 空数据文案、`#empty` 自定义空状态
- **实例方法**：`reload`、`setData`、`setPagination`、`setLoading`
- **类型导出**：`ProListRequest`、`ProListRequestParams`、`ProListRequestResult`、`ProListRowKey`、`ProListItemRender`、`ProListInstance`

## 何时使用

- 用自定义行内容展示一组业务数据（头像 + 标题 + 描述 + 状态等组合）
- 列表需要分页、加载中与空数据状态，但不需要表格列配置与工具栏
- 列表数据来自远程接口，希望组件托管请求时序与分页状态
- 移动端或卡片式布局，一行一个条目的数据展示

需要按列对齐、列设置、排序筛选等表格能力时，请使用 [ProTable](/procomponent/ProTable)。

## 快速上手

### 安装

```script-tabs
@banmao/procomponent
```

### 按需引入

```vue
<script setup>
import { ProList } from '@banmao/procomponent'
</script>
```

### 全局注册

```ts
import { createApp } from 'vue'
import { ProListPlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(ProListPlugin).mount('#app')
```

### 基本使用

```vue
<script setup lang="ts">
import { ProList } from '@banmao/procomponent'
import { ref } from 'vue'

const data = ref([
  { id: 1, title: '版本发布完成', desc: 'ProComponent 0.8.3 已发布' },
  { id: 2, title: '审批待处理', desc: '有 2 条采购申请等待审批' },
])
</script>

<template>
  <ProList :data="data" title="通知">
    <template #item="{ item }">
      <div>{{ item.title }}</div>
      <div class="text-xs opacity-60">{{ item.desc }}</div>
    </template>
  </ProList>
</template>
```

未传 `pagination` 时默认 `{ page: 1, pageSize: 10 }`，并按 `data.length` 计算页数；不需要分页时传 `:pagination="false"`。

## 数据与分页

### 本地数据

传 `data` 且 `pagination` 不为 `false` 时，组件按 `page` / `pageSize` 对数据做前端切片：

```vue
<ProList :data="rows" :pagination="{ page: 1, pageSize: 5 }" />
```

- `itemCount` 取值顺序：`pagination.itemCount` > `data.length`
- 翻页与切换每页条数只更新内部状态并抛出事件，**不会修改 `data`**
- 需要把分页状态同步回父组件时，监听 `page-change` / `page-size-change` 更新自己持有的 `pagination` 对象

### request 模式

传入 `request` 后，`data` 不再生效，由组件发起请求并托管数据：

```ts
import type { ProListRequest } from '@banmao/procomponent'

const request: ProListRequest = async ({ current, pageSize }) => {
  const res = await api.list({ page: current, pageSize, ...extraParams })
  return { data: res.rows, total: res.total }
}
```

```vue
<ProList :request="request" :params="{ keyword: 'banmao' }" />
```

- 入参：`{ ...params, current, pageSize }`，`current` 从 1 开始
- 出参：`{ data, total? }`，`total` 用于计算分页页数
- 触发时机：首次挂载、翻页、切换每页条数、`params` 变化（回到第一页）；也可以调用实例 `reload()`
- 快速翻页时旧响应会被丢弃，只采用最后一次请求的结果
- 请求失败：控制台输出错误；应用提供 Naive UI `message`（如使用 [NaiveProvider](/procomponent/naive-provider)）时额外提示「加载失败，请重试」
- 外部 `loading` 与请求中的 loading 取或，二者都会显示遮罩

### 分页行为

| 配置 | 说明 |
| --- | --- |
| `pagination: false` | 关闭分页，展示全部数据 |
| `pagination.page` / `pageSize` | 初始化内部页码与每页条数；之后内部状态自主维护 |
| `pagination.itemCount` | 本地模式未提供时取 `data.length`；request 模式优先使用返回值 `total` |
| `page-size-change` | 每页条数变化时内部页码回到第 1 页 |

`pagination` 的其余字段（`showSizePicker`、`pageSizes`、`prefix` 等）原样透传给 `NPagination`。

## 渲染列表项

按优先级渲染每一行：

1. `#item` 插槽，作用域 `{ item, index }`
2. `renderItem(item, index)` 属性
3. 兜底：对象取 `title` / `name` / `label`，原始值直接转字符串

```vue
<ProList :data="rows">
  <template #item="{ item, index }">
    <span>{{ index + 1 }}. {{ item.title }}</span>
  </template>
</ProList>
```

行 key 由 `rowKey` 决定：字段名（默认 `'id'`）或 `(item) => string | number` 函数，取不到时回退到索引。

## 标题与操作区

- `title` 渲染在列表顶部左侧
- `#header` 插槽整体替换标题区域
- `#extra` 插槽渲染在标题右侧，常用于「新增」「刷新」等操作

```vue
<ProList :data="rows" title="成员">
  <template #extra>
    <NButton size="small" type="primary">邀请成员</NButton>
  </template>
</ProList>
```

## 加载与空状态

- `loading` 为 `true` 时，列表内容外包 `NSpin` 显示加载遮罩；request 模式下的请求 loading 与外部 `loading` 合并
- 数据为空且不在加载中时，展示空状态：默认 `NEmpty` + `emptyText`（默认「暂无数据」）
- `#empty` 插槽可以整体替换空状态内容

## 实例方法

通过组件 `ref` 获取：

```ts
import type { ProListInstance } from '@banmao/procomponent'

const listRef = ref<ProListInstance | null>(null)
listRef.value?.reload()
```

| 方法 | 说明 |
| --- | --- |
| `reload()` | 重新加载：request 模式重新请求；本地模式抛出 `loadData(current)` |
| `setData(data)` | 覆盖当前列表数据（request 模式同样生效，直到下次请求） |
| `setPagination({ page, pageSize, itemCount })` | 覆盖分页状态；request 模式会立即重新请求 |
| `setLoading(loading)` | 覆盖内部 loading 状态 |

## 示例

### 基础用法

<Demo title="本地数据 + 分页"
desc="data 直接驱动，组件内部按分页切片；bordered / hoverable 控制容器边框与行悬停，#extra 放置操作按钮。"
:raw="BasicRaw">

<Basic />

</Demo>

### 远程数据

<Demo title="request 托管请求与分页"
desc="request 接收 current / pageSize 并返回 { data, total }；翻页、切换每页条数自动重新请求，右侧按钮调用实例 reload 手动刷新。"
:raw="RequestRaw">

<Request />

</Demo>

### 自定义行与空状态

<Demo title="#item / #empty 插槽"
desc="用 #item 渲染带序号与标签的行内容；清空数据后展示 #empty 自定义空状态，并可在其中恢复数据。"
:raw="ItemSlotRaw">

<ItemSlot />

</Demo>

### 加载与空数据

<Demo title="loading / emptyText"
desc="开关切换外部 loading 遮罩与空数据；空状态使用 emptyText 文案，分页关闭时展示全部数据。"
:raw="StatesRaw">

<States />

</Demo>

## API

### Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| data | 列表数据；与 request 同时存在时以 request 结果为准 | `any[]` | `[]` |
| request | 列表级远程数据请求 | `ProListRequest` | `undefined` |
| params | request 的额外参数，变化时回到第一页重新加载 | `Record<string, any>` | `undefined` |
| title | 列表标题 | `string` | `''` |
| loading | 加载状态 | `boolean` | `false` |
| pagination | 分页配置，传 `false` 关闭分页 | `false \| PaginationProps` | `{ page: 1, pageSize: 10 }` |
| rowKey | 行 key：字段名或取值函数 | `string \| ((item) => string \| number)` | `'id'` |
| renderItem | 自定义渲染列表项，也可使用 `#item` 插槽 | `(item, index) => any` | `undefined` |
| emptyText | 空数据文案 | `string` | `'暂无数据'` |
| bordered | 带边框容器 | `boolean` | `false` |
| hoverable | 行悬停高亮 | `boolean` | `false` |
| split | 行之间显示分隔线 | `boolean` | `true` |

### Events

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| `update:page` | 页码变化 | `(page: number) => void` |
| `update:pageSize` | 每页条数变化 | `(pageSize: number) => void` |
| `pageChange` | 页码变化 | `(page: number) => void` |
| `pageSizeChange` | 每页条数变化 | `(pageSize: number) => void` |
| `loadData` | 需要加载数据：本地模式翻页 / 切换条数 / 调用 `reload()` 时触发 | `(page: number) => void` |

### Slots

| 插槽 | 说明 | 作用域 |
| --- | --- | --- |
| header | 替换标题区域 | - |
| extra | 标题右侧操作区 | - |
| item | 自定义列表项渲染 | `{ item, index }` |
| empty | 自定义空状态 | - |

### Expose

| 名称 | 说明 |
| --- | --- |
| `reload()` | 重新加载数据 |
| `setData(data)` | 覆盖列表数据 |
| `setPagination(pagination)` | 设置分页信息 |
| `setLoading(loading)` | 设置 loading 状态 |

### 类型导出

```ts
import type {
  ProListInstance,
  ProListItemRender,
  ProListRequest,
  ProListRequestParams,
  ProListRequestResult,
  ProListRowKey,
} from '@banmao/procomponent'
```

## 常见问题

**数据变化后列表没更新？**
本地模式监听 `data` 的深层变化，直接修改数组元素或整体替换 `data` 都会更新。request 模式下 `data` 不生效，列表只展示请求结果；需要手动改数据请使用实例 `setData()`。

**分页只有一页？**
本地模式的页数按 `data.length` 计算；request 模式需要返回值里带上 `total`，或在 `pagination` 中显式传 `itemCount`。

**行内容显示空白？**
未提供 `#item` 插槽或 `renderItem` 时，组件按 `title` / `name` / `label` 字段兜底，字段都不存在时该行为空。请提供插槽或 `renderItem`。

**request 模式能同时使用 loading 吗？**
可以。外部 `loading` 与请求中的 loading 取或；请求结束只关闭内部 loading，不影响外部传入的值。

**和 ProTable 有什么区别？**
ProTable 是列驱动的表格，侧重多字段对齐、列设置与工具栏；ProList 是行驱动的列表，侧重自定义行内容与分页加载，适合消息流、成员列表、卡片式条目等场景。

## 行为约定

- 数据源：传入 `request` 时忽略 `data`，列表只展示请求结果；否则展示 `data` 的切片
- 分页：`pagination=false` 关闭分页并展示全部数据；本地模式 `itemCount` 缺省为 `data.length`，request 模式优先使用 `total`
- 翻页：页码变化同步内部状态并抛出事件；每页条数变化后页码回到 1
- 请求时序：每次请求带递增序号，只有最后一次响应会写入数据与 loading，避免快速翻页时旧数据覆盖新数据
- 参数：`request` 入参为 `{ ...params, current, pageSize }`；`params` 深层变化时回到第一页重新请求
- 加载：request loading、外部 `loading`、实例 `setLoading` 三者取或
- 空状态：数据为空且不在加载中时渲染；`#empty` 插槽优先于 `emptyText`
- 行 key：`rowKey` 为函数时取其返回值，为字段名时取 `item[rowKey]`，均取不到时回退到索引
