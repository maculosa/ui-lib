---
name: ProDescriptions
desc: ProDescriptions is a config-driven descriptions list. Pass data and columns, and it renders one NDescriptionsItem per column, with column spanning and custom rendering; every other layout prop is passed through to Naive UI Descriptions.
---

<route lang="yaml">
meta:
  layout: default
</route>

# ProDescriptions

ProDescriptions bundles "field config + data rendering" into one component: pass a `data` object and a `columns` array, and each column reads its `key` from `data` and renders an `NDescriptionsItem`. Use a column's `render` when the value needs a tag, link, masked text, or other custom content. All props other than `data` / `columns` are passed through to Naive UI `NDescriptions`.

How it differs from `NDescriptions`:

| Component | Positioning | Best for |
| --- | --- | --- |
| NDescriptions | Low-level descriptions list | Hand-writing `NDescriptionsItem`s, or fully custom slot layouts |
| ProDescriptions | Config-driven descriptions list | Detail views with fixed fields and dynamic data, where column config comes from constants or an API |

This page describes the behavior of the current source in this repository.

## Features

- **Config rendering**: `columns[].key` maps to a `data` field; items render in order with `title` as the label
- **Value fallback**: without `render`, the component renders `data[key]` directly; missing fields render as empty
- **Custom rendering**: `render(value)` receives the field value and may return any VNode or text, such as an `NTag`, link or button
- **Column spanning**: `columns[].span` is passed to `NDescriptionsItem` and works with or without borders
- **Layout pass-through**: `title`, `column` (items per row), `labelPlacement`, `labelAlign`, `separator`, `size`, `bordered` and label / content style classes are all passed through
- **Type exports**: `ProDescriptionsColumn`, `ProDescriptionsProps`

## When to use

- Information summaries in detail pages, drawers or modals where the field structure is fixed and values come from an API
- Column config is provided by constants, a config service or the backend, and rendering rules should be consistent
- Some fields need status tags, links, masked text or other custom presentation
- You want `NDescriptions`' layout power without hand-writing every `NDescriptionsItem`

For fully custom item order, inserted content blocks, or slots like `header` / `extra`, use Naive UI `NDescriptions` directly.

## Quick start

### Install

```script-tabs
@banmao/procomponent
```

### Import on demand

```vue
<script setup>
import { ProDescriptions } from '@banmao/procomponent'
</script>
```

### Register globally

```ts
import { createApp } from 'vue'
import { ProDescriptionsPlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(ProDescriptionsPlugin).mount('#app')
```

### Basic usage

```vue
<script setup lang="ts">
import { ProDescriptions } from '@banmao/procomponent'
import type { ProDescriptionsColumn } from '@banmao/procomponent'

const data = {
  orderNo: 'BM-20261130-001',
  customer: 'Zhang San',
  address: 'No. 90 Wensan Road, Xihu District, Hangzhou',
}

const columns: ProDescriptionsColumn[] = [
  { title: 'Order No.', key: 'orderNo' },
  { title: 'Customer', key: 'customer' },
  { title: 'Shipping Address', key: 'address', span: 2 },
]
</script>

<template>
  <ProDescriptions title="Order Detail" :column="2" :columns="columns" :data="data" />
</template>
```

Without `column`, each row shows 3 items; `labelPlacement` defaults to `top` and `size` to `medium`, matching `NDescriptions` defaults.

## Column config

`columns` is an array where each entry maps to one descriptions item:

| Field | Description | Type | Default |
| --- | --- | --- | --- |
| title | Item title (label) | `string` | - |
| key | Field name to read from `data` | `string` | - |
| span | Columns to span, passed to `NDescriptionsItem` | `number` | `1` |
| render | Custom renderer, receives `data[key]` | `(value) => any` | `undefined` |

### Default value

Without `render`, the component renders `data[key]` directly. Strings and numbers are output as-is; `undefined` / `null` render as empty.

```ts
const columns = [
  { title: 'Order No.', key: 'orderNo' },
  { title: 'Amount', key: 'amount' },
]
```

### Custom rendering

`render` receives the **field value only**, not the whole row. To use other fields, reference the data in a closure:

```tsx
import { NTag } from 'naive-ui'

const columns: ProDescriptionsColumn[] = [
  { title: 'Component', key: 'name' },
  {
    title: 'Status',
    key: 'status',
    render(value) {
      return <NTag size="small" type={value === 'online' ? 'success' : 'default'}>{value}</NTag>
    },
  },
]
```

If `render` returns `undefined`, the item content is empty. Strings, numbers and VNodes are all valid return values.

### Column spanning

`span` controls how many columns an item occupies. `NDescriptionsItem` handles it in both bordered and borderless modes:

```vue
<ProDescriptions
  :column="2"
  :columns="[
    { title: 'Order No.', key: 'orderNo' },
    { title: 'Customer', key: 'customer' },
    { title: 'Shipping Address', key: 'address', span: 2 },
  ]"
  :data="data"
/>
```

## Layout and pass-through

All props other than `data` and `columns` are passed to `NDescriptions` as-is:

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| title | Descriptions title | `string` | `undefined` |
| column | Items per row | `number` | `3` |
| labelPlacement | Label position | `'top' \| 'left'` | `'top'` |
| labelAlign | Label alignment | `'left' \| 'right'` | `'left'` |
| separator | Separator between label and content | `string` | `':'` |
| size | Size | `'small' \| 'medium' \| 'large'` | `'medium'` |
| bordered | Whether to show borders | `boolean` | `false` |
| labelClass / labelStyle | Class / style for labels | `string \| object` | `undefined` |
| contentClass / contentStyle | Class / style for content | `string \| object` | `undefined` |

Non-prop attributes such as `class` and `style` fall through to the inner `NDescriptions` root element.

> `columns` is reserved for the column config. `NDescriptions`' numeric `columns` prop is not usable; use `column` for the item count per row.

## States and slots

ProDescriptions provides no extra states and does not forward slots:

- No `loading`, empty state or instance methods — `NDescriptions` has none either
- Named slots such as `header` / `extra` are not forwarded; use `NDescriptions` directly when you need them
- Wrap it in `NSpin` for a loading mask, or switch to `NEmpty` with `v-if` for an empty state

## Examples

### Basic usage

<Demo title="data + columns config rendering"
desc="Each column's key maps to a data field and title becomes the label. Two items per row; the address spans two columns via span."
:raw="BasicRaw">

<Basic />

</Demo>

### Custom rendering

<Demo title="render returns VNode"
desc="The status field renders as an NTag and the homepage field as a text-button link. render only receives the field value."
:raw="RenderRaw">

<Render />

</Demo>

### Layout pass-through

<Demo title="column / bordered / labelPlacement"
desc="The first example is bordered with three columns and right-aligned labels; the second places labels on top and uses a custom separator. Both come from NDescriptions layout props."
:raw="LayoutRaw">

<Layout />

</Demo>

## API

### Props

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| data | Description data source; keys map to `columns[].key` | `Record<string, any>` | `{}` |
| columns | Column config, see Column below | `ProDescriptionsColumn[]` | `[]` |

Other props (`title`, `column`, `labelPlacement`, `labelAlign`, `separator`, `size`, `bordered`, etc.) are passed to `NDescriptions`; see [Layout and pass-through](#layout-and-pass-through).

### Column

| Field | Description | Type | Default |
| --- | --- | --- | --- |
| title | Item title (label) | `string` | - |
| key | Field name to read from `data` | `string` | - |
| span | Columns to span | `number` | `1` |
| render | Custom renderer, receives `data[key]` | `(value) => any` | `undefined` |

### Events / Slots / Expose

ProDescriptions declares no events, no slots and no public instance methods.

### Type exports

```ts
import type {
  ProDescriptionsColumn,
  ProDescriptionsProps,
} from '@banmao/procomponent'
```

## FAQ

**What is the difference between `columns` and `column`?**
`columns` is the column config array (the component's core input); `column` is the item count per row (passed to `NDescriptions`). Never pass a number to `columns`, or rendering will break.

**Why can't `render` access the whole row?**
`render` has the signature `(value) => any` and only receives the current field value. Keep a reference to the data and access it in a closure:

```ts
const data = { name: 'Zhang San', status: 'online' }
const columns = [
  { title: 'Status', key: 'status', render: value => `${data.name}: ${value}` },
]
```

For rendering that needs the full row object, use `NDescriptions` and compose `NDescriptionsItem`s yourself.

**I passed `loading` but nothing happens.**
ProDescriptions has no `loading` prop, and `NDescriptions` supports no loading state either. Wrap it in `NSpin`, or control content with `v-if`.

**How do I put action buttons next to the title?**
ProDescriptions does not forward the `header` / `extra` slots. Use `NDescriptions` instead, or place your own title bar above the component.

**A field is not showing.**
Without `render`, the component renders `data[key]`. Make sure `columns[].key` matches the field name in `data` and the value is not `undefined` / `null`.

## Behavior

- Rendering: iterate `columns` and create one `NDescriptionsItem` per entry; `label` comes from `title`, `span` from `span`
- Value: with `render`, content is `render(data[key])`'s return value; otherwise `data[key]` is rendered directly
- Pass-through: all props except `data` / `columns` go to `NDescriptions`; `columns` is reserved, so use `column` for the row count
- Reactivity: items update when `data` or `columns` changes; replace the whole object or array to trigger updates
- States and slots: no loading / empty state or instance methods, and no slot forwarding
