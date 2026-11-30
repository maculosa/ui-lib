---
name: ProTree
desc: ProTree wraps Naive UI Tree with a title, search, expand toolbar, loading and empty states plus a node action area, while rendering, checking, expanding and dragging stay on NTree.
---

<route lang="yaml">
meta:
  layout: default
</route>

# ProTree

ProTree bundles "title + search / toolbar + tree + loading / empty state + node actions" into one component. Node rendering, checking, expanding and dragging come from Naive UI `NTree`; ProTree composes the common layout and forwards the rest of the `NTree` props and events.

How it relates to `NTree`:

| Component | Positioning | Suitable for |
| --- | --- | --- |
| NTree | Low-level tree rendering | You only need the tree and build the surrounding layout yourself |
| ProTree | Tree container with layout | Admin menus, org charts, permission trees that need search, toolbar and empty states |

This page describes the current behavior of the repository source.

## Features

- **Field mapping**: `keyField` / `labelField` / `childrenField` match your data fields, defaulting to `key` / `label` / `children`
- **Search filter**: `searchable` renders an input, matching `labelField` case-insensitively and hiding non-matching nodes by default
- **Highlight**: the keyword is also passed to `NTree`'s `pattern`, so matches are highlighted
- **Expand toolbar**: `show-toolbar` provides expand-all / collapse-all buttons, replaceable via `#toolbar`
- **Node actions**: `nodeActions` or the `#node-actions` slot renders an action area on the right of each node, revealed on hover or focus
- **States**: `loading` mask, `emptyText` copy and a fully customizable `#empty` state
- **Controlled expansion**: `expandedKeys`, `defaultExpandedKeys` and `defaultExpandAll`
- **Instance methods**: `expandAll`, `collapseAll`, `search`, `clearSearch`, `getExpandedKeys`, `getPattern`, `scrollTo`, `getCheckedData`, `getIndeterminateData`
- **Passthrough**: checking, cascading, virtual scrolling, dragging and async loading props / events are forwarded to `NTree`
- **Type exports**: `ProTreeInstance`, `ProTreeFilter`, `ProTreeNodeActions`, `ProTreeNodeInfo`, `ProTreeKey`

## When to use

- Hierarchical data such as org charts, departments, menus or permissions that needs search and expand controls
- You need extra actions in the header, or per-node edit / delete entries
- You want loading and empty states instead of a bare `NTree`
- You need to programmatically expand, collapse, search or scroll to a node

Use Naive UI `NTree` directly when you only need the tree and fully own the surrounding layout.

## Quick start

### Install

```script-tabs
@banmao/procomponent
```

### Import on demand

```vue
<script setup>
import { ProTree } from '@banmao/procomponent'
</script>
```

### Global registration

```ts
import { createApp } from 'vue'
import { ProTreePlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(ProTreePlugin).mount('#app')
```

### Basic usage

```vue
<script setup lang="ts">
import { ProTree } from '@banmao/procomponent'
import type { TreeOption } from 'naive-ui'

const data: TreeOption[] = [
  {
    key: 'design',
    label: 'Design',
    children: [
      { key: 'design-ui', label: 'UI' },
      { key: 'design-ux', label: 'UX' },
    ],
  },
  { key: 'engineering', label: 'Engineering' },
]
</script>

<template>
  <ProTree
    :data="data"
    title="Organization"
    show-toolbar
    bordered
    :default-expanded-keys="['design']"
  />
</template>
```

Without `expandedKeys`, expansion state is managed internally. `show-toolbar` is off by default; enable it when you need expand-all / collapse-all buttons.

## Data and field mapping

`data` is a standard `TreeOption[]`. When your fields are not `key` / `label` / `children`, align them with the three props:

```vue
<script setup lang="ts">
const data = [
  { id: 'a', title: 'Group A', nodes: [{ id: 'a-1', title: 'Child A-1' }] },
]
</script>

<template>
  <ProTree :data="data" key-field="id" label-field="title" children-field="nodes" />
</template>
```

The mapping applies to search matching, key collection for expand-all and the default node text.

## Search and filtering

With `searchable`, the toolbar renders a search input:

- Default rule: the `labelField` value contains the keyword, case-insensitively
- Non-matching nodes are hidden by default and matches are highlighted; ancestors of matches expand automatically
- Clearing the input restores the expansion state from before the search
- `filter` replaces the default rule, with the signature `(pattern, option) => boolean`
- `#toolbar` replaces the right-side buttons, keeping the search input

```vue
<ProTree
  :data="data"
  searchable
  search-placeholder="Search departments or members"
  :filter="(pattern, option) => String(option.label).includes(pattern)"
/>
```

To only highlight matches and keep other nodes, forward `show-irrelevant-nodes`:

```vue
<ProTree :data="data" searchable show-irrelevant-nodes />
```

> `NTree`'s `showIrrelevantNodes` defaults to `true`. ProTree filters by default to match search expectations; passing `show-irrelevant-nodes` degrades to highlight-only.

You can also drive search from the instance:

```ts
treeRef.value?.search('design')
treeRef.value?.clearSearch()
```

## Expanding and collapsing

| Option | Description |
| --- | --- |
| `defaultExpandedKeys` | Initially expanded node keys |
| `defaultExpandAll` | Expand all nodes once the first data arrives |
| `expandedKeys` | Controlled expansion; changes sync into the component |
| `show-toolbar` | Renders expand-all / collapse-all buttons |
| `#toolbar` | Replaces the toolbar buttons |
| `expandAll()` / `collapseAll()` | Instance methods for programmatic control |

`defaultExpandAll` applies once when the first non-empty data arrives; once the user has expanded or collapsed manually, later data updates do not reset expansion. In controlled mode (`expandedKeys` provided), user actions, the toolbar and instance methods all emit `update:expandedKeys` for the parent to decide whether to write back.

Temporary expansion caused by filtering does not emit `update:expandedKeys`, keeping the parent's expansion state clean.

## Node customization and actions

### Custom node content

The `#default` slot replaces the node text with the scope `{ option, checked, selected }`:

```vue
<ProTree :data="data">
  <template #default="{ option }">
    <span class="font-medium">{{ option.label }}</span>
    <span class="ml-2 text-xs opacity-60">{{ option.count }} members</span>
  </template>
</ProTree>
```

Without the slot you can keep using `NTree`'s `render-label` prop; ProTree wraps it with the action area only when needed.

### Node actions

`nodeActions` or the `#node-actions` slot renders an action area on the right of each node, revealed on hover or focus:

```vue
<script setup lang="tsx">
import { NButton } from 'naive-ui'

function renderActions(option: any) {
  return (
    <NButton size="tiny" text type="primary" onClick={(event: MouseEvent) => {
      event.stopPropagation()
      edit(option)
    }}>
      Edit
    </NButton>
  )
}
</script>

<template>
  <ProTree :data="data" :node-actions="renderActions" block-line default-expand-all />
</template>
```

Clicks inside action buttons bubble to the node itself; call `event.stopPropagation()` to prevent selecting or expanding the node.

## Loading and empty states

- When `loading` is `true`, the tree is wrapped in `NSpin`
- When data is empty (or search has no results), an empty state renders: `NEmpty` plus `emptyText` (default "暂无数据")
- The `#empty` slot replaces the empty state content
- The empty state is hidden while loading to avoid flicker

## Forwarding to NTree

All props and events other than the declared ones are bound to the inner `NTree`:

- Check and select: `checkable`, `cascade`, `selectable`, `multiple`, `checked-keys`, `selected-keys`, `default-checked-keys`, `default-selected-keys`, `indeterminate-keys`, `check-strategy`, `allow-checking-not-loaded`
- Interaction and appearance: `block-line`, `show-line`, `indent`, `virtual-scroll`, `draggable`, `accordion`, `get-children`
- Rendering: `render-prefix`, `render-suffix`, `render-switcher-icon`, `render-label`
- Events: `update:selected-keys`, `update:checked-keys`, `update:indeterminate-keys`, `node-click`, `node-drop`, and more

`v-model:selected-keys` and `v-model:checked-keys` work out of the box:

```vue
<ProTree v-model:checked-keys="checkedKeys" :data="data" checkable cascade />
```

## Examples

### Basic usage

<Demo title="Title, toolbar and controlled selection"
desc="title / bordered / block-line control the layout, show-toolbar adds expand and collapse buttons, and v-model:selected-keys syncs the selected node."
:raw="BasicRaw">

<Basic />

</Demo>

### Search

<Demo title="searchable with default filtering"
desc="Typing filters by labelField and highlights matches while expanding their ancestors; clearing the input restores the previous expansion state."
:raw="SearchRaw">

<Search />

</Demo>

### Check and cascade

<Demo title="checkable / cascade"
desc="Checked keys are controlled through v-model:checked-keys, cascade links parents and children, and #extra shows the selected count with a clear button."
:raw="CheckableRaw">

<Checkable />

</Demo>

### Node actions

<Demo title="nodeActions on hover"
desc="nodeActions renders edit / delete buttons on the right of each node, revealed on hover; deleting updates the tree data live and action clicks must stop propagation."
:raw="NodeActionsRaw">

<NodeActions />

</Demo>

### Loading and empty state

<Demo title="loading / emptyText"
desc="The switch simulates the loading mask; clearing data shows the emptyText state, with a button to restore the data."
:raw="StatesRaw">

<States />

</Demo>

## API

### Props

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| data | Tree data | `TreeOption[]` | `[]` |
| title | Tree title | `string` | `''` |
| keyField | Node key field | `string` | `'key'` |
| labelField | Node label field | `string` | `'label'` |
| childrenField | Children field | `string` | `'children'` |
| searchable | Render the search input; filters and highlights | `boolean` | `false` |
| searchPlaceholder | Search input placeholder | `string` | `'搜索节点'` |
| showToolbar | Render expand-all / collapse-all buttons | `boolean` | `false` |
| loading | Loading state | `boolean` | `false` |
| emptyText | Empty state copy | `string` | `'暂无数据'` |
| bordered | Bordered container | `boolean` | `false` |
| pattern | Highlight / filter keyword; the input takes over when searchable | `string` | `undefined` |
| filter | Custom search matcher | `(pattern, option) => boolean` | labelField contains match |
| nodeActions | Custom node action area | `(option, info) => VNodeChild` | `undefined` |
| expandedKeys | Expanded node keys (controlled) | `(string \| number)[]` | `undefined` |
| defaultExpandedKeys | Initially expanded node keys | `(string \| number)[]` | `[]` |
| defaultExpandAll | Expand all once the first data arrives | `boolean` | `false` |

Other `NTree` props are forwarded; see [Forwarding to NTree](#forwarding-to-ntree).

### Events

| Event | Description | Callback |
| --- | --- | --- |
| `update:expandedKeys` | User expand / collapse, the toolbar or instance methods change expansion; temporary filter expansion does not fire | `(keys: (string \| number)[]) => void` |

Other `NTree` events (`update:selectedKeys`, `update:checkedKeys`, `nodeClick`, etc.) are forwarded to the inner `NTree`.

### Slots

| Slot | Description | Scope |
| --- | --- | --- |
| header | Replaces the title area | - |
| extra | Right-side actions next to the title | - |
| toolbar | Replaces the toolbar buttons (search input kept) | - |
| default | Custom node text | `{ option, checked, selected }` |
| node-actions | Custom node action area | `{ option, checked, selected }` |
| empty | Custom empty state | - |

### Expose

| Name | Description |
| --- | --- |
| `expandAll()` | Expand all nodes |
| `collapseAll()` | Collapse all nodes |
| `search(keyword)` | Set the search keyword |
| `clearSearch()` | Clear the keyword and restore expansion |
| `getExpandedKeys()` | Currently expanded keys |
| `getPattern()` | Current search / highlight keyword |
| `scrollTo(options)` | Scroll to a node (forwards `NTree.scrollTo`) |
| `getCheckedData()` | Current checked data |
| `getIndeterminateData()` | Current indeterminate data |

### Type exports

```ts
import type {
  ProTreeInstance,
  ProTreeFilter,
  ProTreeNodeActions,
  ProTreeNodeInfo,
  ProTreeKey,
} from '@banmao/procomponent'
```

## FAQ

**Why are non-matching nodes still visible after searching?**
ProTree hides non-matching nodes by default. If `show-irrelevant-nodes` is forwarded, the behavior degrades to highlight-only and non-matching nodes stay visible.

**Why does `default-expand-all` not expand async data?**
The component expands all once the first non-empty data arrives; if the data arrives after the user has already expanded or collapsed manually, it does not reset. Call `expandAll()` when you need to force it.

**Why do search or expand-all break after mapping custom fields?**
Search matching and key collection use `key-field` / `label-field` / `children-field`; make sure all three match your data structure.

**Why does clicking a node action also select the node?**
Action clicks bubble to the node content; call `event.stopPropagation()` in the handler.

**Why is expansion not controlled?**
Passing `expandedKeys` switches to controlled mode; with only `defaultExpandedKeys` / `defaultExpandAll`, the component owns the expansion state.

**How is ProTree different from NTree?**
ProTree adds a title, search filtering, an expand toolbar, loading / empty states and a node action area on top of NTree, and filters on search by default; the tree capabilities still come from and are forwarded to NTree.

## Behavior notes

- Search: matches `labelField` case-insensitively and hides non-matching nodes by default; `filter` replaces the matcher and `show-irrelevant-nodes` degrades to highlight-only
- Search expansion: ancestors of matches expand during search; clearing restores the previous expansion, and filter-driven expansion does not emit `update:expandedKeys`
- Expansion: with `expandedKeys` the prop wins; toolbar, instance methods and user actions all emit `update:expandedKeys`
- Expand all: `defaultExpandAll` applies once for the first non-empty data; `expandAll()` collects keys from every level using `keyField`
- Empty state: shown when data is empty or search has no results; `#empty` wins over `emptyText`; hidden while loading
- Node actions: `#node-actions` wins over `nodeActions`; the action area is revealed on hover / focus
- Forwarding: undeclared `NTree` props and events are bound to the inner `NTree` as-is
