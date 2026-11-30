---
name: ProTree
desc: ProTree 在 Naive UI Tree 之上补齐标题、搜索、展开工具栏、加载与空状态以及节点操作区，树渲染与勾选、展开、拖拽等底层能力仍由 NTree 提供。
---

<route lang="yaml">
meta:
  layout: default
</route>

# ProTree

ProTree 把「标题 + 搜索 / 工具栏 + 树渲染 + 加载 / 空状态 + 节点操作」收进一个组件。节点渲染、勾选、展开、拖拽等底层行为由 Naive UI `NTree` 提供，ProTree 负责组合常用布局，并把 `NTree` 的其余 props 与事件原样透传。

与 `NTree` 的分工：

| 组件 | 定位 | 适合场景 |
| --- | --- | --- |
| NTree | 底层树渲染 | 只需要树本体，自行拼装外部布局 |
| ProTree | 带布局的树容器 | 后台菜单、组织架构、权限树等需要搜索、工具栏与空状态的场景 |

本页描述仓库当前源码的行为。

## 特性

- **字段映射**：`keyField` / `labelField` / `childrenField` 对应业务数据字段，默认 `key` / `label` / `children`
- **搜索过滤**：`searchable` 渲染搜索框，默认按 `labelField` 做不区分大小写的包含匹配，并隐藏未命中节点
- **命中高亮**：搜索关键词同时作用于 `NTree` 的 `pattern`，命中文本高亮
- **展开工具栏**：`show-toolbar` 提供「展开全部 / 折叠全部」，`#toolbar` 可整体替换
- **节点操作**：`nodeActions` 或 `#node-actions` 渲染节点右侧操作区，悬停或聚焦节点时显示
- **状态**：`loading` 加载遮罩、`emptyText` 空数据文案、`#empty` 自定义空状态
- **展开受控**：`expandedKeys` 受控、`defaultExpandedKeys` / `defaultExpandAll` 非受控
- **实例方法**：`expandAll`、`collapseAll`、`search`、`clearSearch`、`getExpandedKeys`、`getPattern`、`scrollTo`、`getCheckedData`、`getIndeterminateData`
- **透传能力**：`NTree` 的勾选、级联、虚拟滚动、拖拽、异步加载等 props / 事件均透传
- **类型导出**：`ProTreeInstance`、`ProTreeFilter`、`ProTreeNodeActions`、`ProTreeNodeInfo`、`ProTreeKey`

## 何时使用

- 组织架构、部门、菜单、权限等层级数据，需要配合搜索和展开操作
- 需要在标题旁放置「新增」「刷新」等操作，或提供节点级编辑 / 删除入口
- 需要加载中、空数据等完整状态，而不是裸 `NTree`
- 需要在代码里程序化地展开、折叠、搜索或滚动到节点

只需要底层树渲染、且外部布局完全自定义时，直接使用 Naive UI `NTree` 即可。

## 快速上手

### 安装

```script-tabs
@banmao/procomponent
```

### 按需引入

```vue
<script setup>
import { ProTree } from '@banmao/procomponent'
</script>
```

### 全局注册

```ts
import { createApp } from 'vue'
import { ProTreePlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(ProTreePlugin).mount('#app')
```

### 基本使用

```vue
<script setup lang="ts">
import { ProTree } from '@banmao/procomponent'
import type { TreeOption } from 'naive-ui'

const data: TreeOption[] = [
  {
    key: 'design',
    label: '设计中心',
    children: [
      { key: 'design-ui', label: 'UI 设计' },
      { key: 'design-ux', label: '体验设计' },
    ],
  },
  { key: 'engineering', label: '研发中心' },
]
</script>

<template>
  <ProTree
    :data="data"
    title="组织结构"
    show-toolbar
    bordered
    :default-expanded-keys="['design']"
  />
</template>
```

未传 `expandedKeys` 时展开状态由组件内部维护；`show-toolbar` 默认关闭，需要「展开全部 / 折叠全部」按钮时再开启。

## 数据与字段映射

`data` 是标准 `TreeOption[]`。业务字段不是 `key` / `label` / `children` 时，用三个字段名 props 对齐：

```vue
<script setup lang="ts">
const data = [
  { id: 'a', title: '分组 A', nodes: [{ id: 'a-1', title: '子节点 A-1' }] },
]
</script>

<template>
  <ProTree :data="data" key-field="id" label-field="title" children-field="nodes" />
</template>
```

字段映射同时作用于搜索匹配、展开全部时的 key 收集以及默认节点文本渲染。

## 搜索与过滤

开启 `searchable` 后，工具栏区域渲染搜索框：

- 默认匹配规则：`labelField` 字段值包含关键词，不区分大小写
- 默认隐藏未命中节点，命中文本高亮；搜索期间自动展开命中的祖先节点
- 清空搜索框后，展开状态恢复到搜索前的样子
- `filter` 可替换默认匹配规则，签名 `(pattern, option) => boolean`
- `#toolbar` 可替换工具栏右侧按钮区域，搜索框仍保留

```vue
<ProTree
  :data="data"
  searchable
  search-placeholder="搜索部门或成员"
  :filter="(pattern, option) => String(option.label).includes(pattern)"
/>
```

如果只想高亮命中节点、保留其余节点，透传 `show-irrelevant-nodes`：

```vue
<ProTree :data="data" searchable show-irrelevant-nodes />
```

> `NTree` 的 `showIrrelevantNodes` 默认为 `true`；ProTree 为了符合搜索直觉，默认按「过滤」处理，只有显式传入 `show-irrelevant-nodes` 时才退化为仅高亮。

也可以通过实例控制搜索：

```ts
treeRef.value?.search('设计')
treeRef.value?.clearSearch()
```

## 展开与折叠

| 配置 | 说明 |
| --- | --- |
| `defaultExpandedKeys` | 初始展开的节点 key |
| `defaultExpandAll` | 首次拿到数据时展开全部节点 |
| `expandedKeys` | 受控展开；变化时同步到组件内部 |
| `show-toolbar` | 渲染「展开全部 / 折叠全部」按钮 |
| `#toolbar` | 替换工具栏按钮区域 |
| `expandAll()` / `collapseAll()` | 实例方法，程序化展开 / 折叠 |

`defaultExpandAll` 只在首次拿到非空数据时生效一次；用户手动展开 / 折叠过之后，数据更新不会重置展开状态。受控模式（传 `expandedKeys`）下，用户操作、工具栏与实例方法都会抛出 `update:expandedKeys`，由父组件决定是否回写。

搜索过滤引发的临时展开不会抛出 `update:expandedKeys`，避免污染父组件的展开状态。

## 节点自定义与操作

### 自定义节点内容

`#default` 插槽替换节点文本，作用域为 `{ option, checked, selected }`：

```vue
<ProTree :data="data">
  <template #default="{ option }">
    <span class="font-medium">{{ option.label }}</span>
    <span class="ml-2 text-xs opacity-60">{{ option.count }} 人</span>
  </template>
</ProTree>
```

未使用插槽时，也可以继续使用 `NTree` 的 `render-label` prop；ProTree 会在其外层按需包装节点操作区。

### 节点操作

`nodeActions` prop 或 `#node-actions` 插槽渲染节点右侧操作区，默认悬停 / 聚焦时显示：

```vue
<script setup lang="tsx">
import { NButton } from 'naive-ui'

function renderActions(option: any) {
  return (
    <NButton size="tiny" text type="primary" onClick={(event: MouseEvent) => {
      event.stopPropagation()
      edit(option)
    }}>
      编辑
    </NButton>
  )
}
</script>

<template>
  <ProTree :data="data" :node-actions="renderActions" block-line default-expand-all />
</template>
```

操作按钮内部点击会冒泡到节点本身，需要调用 `event.stopPropagation()` 阻止触发节点选中 / 展开。

## 加载与空状态

- `loading` 为 `true` 时，树内容外包 `NSpin` 显示加载遮罩
- 数据为空（或搜索无结果）时展示空状态：默认 `NEmpty` + `emptyText`（默认「暂无数据」）
- `#empty` 插槽整体替换空状态内容
- 加载中不展示空状态，避免闪烁

## 透传 NTree

除下列已声明的 props 外，其余属性与事件会绑定到内部 `NTree`：

- 勾选与选择：`checkable`、`cascade`、`selectable`、`multiple`、`checked-keys`、`selected-keys`、`default-checked-keys`、`default-selected-keys`、`indeterminate-keys`、`check-strategy`、`allow-checking-not-loaded`
- 交互与外观：`block-line`、`show-line`、`indent`、`virtual-scroll`、`draggable`、`accordion`、`get-children`
- 渲染：`render-prefix`、`render-suffix`、`render-switcher-icon`、`render-label`
- 事件：`update:selected-keys`、`update:checked-keys`、`update:indeterminate-keys`、`node-click`、`node-drop` 等

`v-model:selected-keys`、`v-model:checked-keys` 可以直接使用：

```vue
<ProTree v-model:checked-keys="checkedKeys" :data="data" checkable cascade />
```

## 示例

### 基础用法

<Demo title="标题、工具栏与受控选中"
desc="title / bordered / block-line 控制布局，show-toolbar 提供展开与折叠按钮，v-model:selected-keys 同步选中节点。"
:raw="BasicRaw">

<Basic />

</Demo>

### 搜索节点

<Demo title="searchable + 默认过滤"
desc="输入关键词后按 labelField 过滤并高亮命中文本，自动展开命中的祖先节点；清空搜索后恢复原展开状态。"
:raw="SearchRaw">

<Search />

</Demo>

### 勾选与级联

<Demo title="checkable / cascade"
desc="勾选状态通过 v-model:checked-keys 受控，cascade 让父子节点联动；#extra 展示已选数量并支持一键清空。"
:raw="CheckableRaw">

<Checkable />

</Demo>

### 节点操作

<Demo title="nodeActions 悬停操作"
desc="nodeActions 在节点右侧渲染编辑 / 删除按钮，默认悬停显示；删除会实时更新树数据，点击操作按钮需阻止冒泡。"
:raw="NodeActionsRaw">

<NodeActions />

</Demo>

### 加载与空数据

<Demo title="loading / emptyText"
desc="开关模拟加载遮罩；清空数据后展示 emptyText 空状态，可一键恢复数据。"
:raw="StatesRaw">

<States />

</Demo>

## API

### Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| data | 树数据 | `TreeOption[]` | `[]` |
| title | 树标题 | `string` | `''` |
| keyField | 节点 key 字段名 | `string` | `'key'` |
| labelField | 节点文本字段名 | `string` | `'label'` |
| childrenField | 子节点字段名 | `string` | `'children'` |
| searchable | 显示搜索框，按 filter 过滤并高亮 | `boolean` | `false` |
| searchPlaceholder | 搜索框占位文案 | `string` | `'搜索节点'` |
| showToolbar | 显示「展开全部 / 折叠全部」按钮 | `boolean` | `false` |
| loading | 加载状态 | `boolean` | `false` |
| emptyText | 空数据文案 | `string` | `'暂无数据'` |
| bordered | 带边框容器 | `boolean` | `false` |
| pattern | 高亮 / 过滤关键词；searchable 时由搜索框接管 | `string` | `undefined` |
| filter | 自定义搜索匹配规则 | `(pattern, option) => boolean` | 按 labelField 包含匹配 |
| nodeActions | 自定义节点操作区 | `(option, info) => VNodeChild` | `undefined` |
| expandedKeys | 展开的节点 key（受控） | `(string \| number)[]` | `undefined` |
| defaultExpandedKeys | 默认展开的节点 key | `(string \| number)[]` | `[]` |
| defaultExpandAll | 首次拿到数据时展开全部 | `boolean` | `false` |

其余 `NTree` props 透传，见[透传 NTree](#透传-ntree)。

### Events

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| `update:expandedKeys` | 用户展开 / 折叠、工具栏或实例方法改变展开状态；搜索过滤引起的临时展开不触发 | `(keys: (string \| number)[]) => void` |

其余 `NTree` 事件（`update:selectedKeys`、`update:checkedKeys`、`nodeClick` 等）透传到内部 `NTree`。

### Slots

| 插槽 | 说明 | 作用域 |
| --- | --- | --- |
| header | 替换标题区域 | - |
| extra | 标题右侧操作区 | - |
| toolbar | 替换工具栏按钮区域（搜索框保留） | - |
| default | 自定义节点文本 | `{ option, checked, selected }` |
| node-actions | 自定义节点操作区 | `{ option, checked, selected }` |
| empty | 自定义空状态 | - |

### Expose

| 名称 | 说明 |
| --- | --- |
| `expandAll()` | 展开全部节点 |
| `collapseAll()` | 折叠全部节点 |
| `search(keyword)` | 设置搜索关键词 |
| `clearSearch()` | 清空搜索关键词并恢复展开状态 |
| `getExpandedKeys()` | 当前展开的节点 key |
| `getPattern()` | 当前生效的搜索 / 高亮关键词 |
| `scrollTo(options)` | 滚动到指定节点（透传 `NTree.scrollTo`） |
| `getCheckedData()` | 当前勾选数据 |
| `getIndeterminateData()` | 当前半选数据 |

### 类型导出

```ts
import type {
  ProTreeInstance,
  ProTreeFilter,
  ProTreeNodeActions,
  ProTreeNodeInfo,
  ProTreeKey,
} from '@banmao/procomponent'
```

## 常见问题

**搜索后节点没有隐藏？**
ProTree 默认隐藏未命中节点。如果透传了 `show-irrelevant-nodes`，行为会退化为「仅高亮」，未命中节点仍然显示。

**异步数据下 `default-expand-all` 没展开？**
组件会在首次拿到非空数据时展开全部；如果数据在用户已经手动操作过展开状态之后才到达，则不会重置。需要强制展开时调用实例 `expandAll()`。

**自定义字段后搜索或展开全部失效？**
搜索匹配、key 收集都使用 `key-field` / `label-field` / `children-field`，请确认三个字段与实际数据结构一致。

**点击节点操作按钮会同时选中节点？**
操作按钮的点击会冒泡到节点内容，需要在处理函数里调用 `event.stopPropagation()`。

**为什么展开状态没有受控？**
传 `expandedKeys` 即为受控模式；仅传 `defaultExpandedKeys` / `defaultExpandAll` 时组件内部自主维护展开状态。

**ProTree 和 NTree 有什么区别？**
ProTree 在 NTree 外层补齐标题、搜索过滤、展开工具栏、加载 / 空状态与节点操作区，并默认开启搜索过滤；底层树能力仍由 NTree 提供并透传。

## 行为约定

- 搜索：默认按 `labelField` 包含匹配（不区分大小写）并隐藏未命中节点；`filter` 替换匹配规则，`show-irrelevant-nodes` 退化为仅高亮
- 搜索展开：搜索期间自动展开命中祖先；清空搜索后恢复搜索前的展开状态，过滤引起的临时展开不抛出 `update:expandedKeys`
- 展开：`expandedKeys` 受控时以 prop 为准；工具栏、实例方法与用户操作都会抛出 `update:expandedKeys`
- 全展开：`defaultExpandAll` 只在首次非空数据时生效；`expandAll()` 收集 `keyField` 下所有层级 key
- 空状态：数据为空或搜索无结果时展示；`#empty` 优先于 `emptyText`；加载中不展示空状态
- 节点操作：`#node-actions` 优先于 `nodeActions`；操作区默认悬停 / 聚焦显示
- 透传：未声明的 `NTree` props 与事件原样绑定到内部 `NTree`
