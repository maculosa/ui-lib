---
name: ProList
desc: ProList is a data-driven list component. Feed it with data or request, and it handles paging, loading and empty states while rows are rendered by renderItem or the #item slot.
---

<route lang="yaml">
meta:
  layout: default
</route>

# ProList

ProList bundles "data + pagination + loading / empty state + row rendering" into one component. In local mode, pass `data` and the component slices it by page. In remote mode, pass `request` and the component owns fetching, pagination and loading — the request signature matches [ProTable](/procomponent/ProTable)'s `request`.

How it differs from ProTable:

| Component | Positioning | Suitable for |
| --- | --- | --- |
| ProTable | Column-driven data table | Multi-field aligned layout, column settings, toolbar, sorting and filters |
| ProList | Row-driven data list | Message feeds, member lists, search results, card-style rows |

This page describes the current behavior of the repository source.

## Features

- **Two data modes**: local `data` (sliced by the component) or remote `request` (owning requests, pagination and loading)
- **Built-in pagination**: `pagination` takes Naive UI `NPagination` options plus `update:page` / `pageChange` events
- **Managed requests**: paging, page-size changes and `params` changes refetch automatically; stale responses are discarded
- **Row rendering**: `renderItem(item, index)` or the `#item` slot, falling back to the `title` / `name` / `label` field
- **Row key**: `rowKey` accepts a field name (default `'id'`) or a getter, falling back to the index
- **Appearance**: `bordered` container, `hoverable` rows, `split` dividers; title and right-side actions are slot-friendly
- **States**: `loading` mask, `emptyText` copy, and a fully customizable `#empty` state
- **Instance methods**: `reload`, `setData`, `setPagination`, `setLoading`
- **Type exports**: `ProListRequest`, `ProListRequestParams`, `ProListRequestResult`, `ProListRowKey`, `ProListItemRender`, `ProListInstance`

## When to use

- Showing a set of records with custom row content (avatar + title + description + status, etc.)
- The list needs pagination, loading and empty states, but not table columns and a toolbar
- List data comes from a remote API and you want the component to own request ordering and paging state
- Mobile or card-style layouts where each row is a standalone item

Use [ProTable](/procomponent/ProTable) when you need column alignment, column settings, sorting or filtering.

## Quick start

### Install

```script-tabs
@banmao/procomponent
```

### Import on demand

```vue
<script setup>
import { ProList } from '@banmao/procomponent'
</script>
```

### Global registration

```ts
import { createApp } from 'vue'
import { ProListPlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(ProListPlugin).mount('#app')
```

### Basic usage

```vue
<script setup lang="ts">
import { ProList } from '@banmao/procomponent'
import { ref } from 'vue'

const data = ref([
  { id: 1, title: 'Release published', desc: 'ProComponent 0.8.3 is on npm' },
  { id: 2, title: 'Approvals pending', desc: '2 purchase requests are waiting' },
])
</script>

<template>
  <ProList :data="data" title="Notifications">
    <template #item="{ item }">
      <div>{{ item.title }}</div>
      <div class="text-xs opacity-60">{{ item.desc }}</div>
    </template>
  </ProList>
</template>
```

Without `pagination`, the default is `{ page: 1, pageSize: 10 }` and the page count is derived from `data.length`. Pass `:pagination="false"` to disable paging.

## Data and pagination

### Local data

When `data` is provided and `pagination` is not `false`, the component slices the data by `page` / `pageSize`:

```vue
<ProList :data="rows" :pagination="{ page: 1, pageSize: 5 }" />
```

- `itemCount` precedence: `pagination.itemCount` > `data.length`
- Paging and page-size changes only update internal state and emit events; **`data` is never mutated**
- To keep pagination state in the parent, listen to `page-change` / `page-size-change` and update your own `pagination` object

### Request mode

With `request`, `data` is ignored and the component fetches data itself:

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

- Params: `{ ...params, current, pageSize }`, where `current` starts at 1
- Result: `{ data, total? }`; `total` drives the page count
- Triggers: initial mount, paging, page-size changes, `params` changes (back to page 1), and the instance `reload()`
- Stale responses from fast paging are discarded; only the latest request wins
- On failure: the error is logged to the console; if the app provides Naive UI `message` (e.g. via [NaiveProvider](/procomponent/naive-provider)), a "加载失败，请重试" toast is shown as well
- External `loading` is OR-ed with the request loading; either one shows the mask

### Pagination behavior

| Option | Description |
| --- | --- |
| `pagination: false` | Disables paging and renders all data |
| `pagination.page` / `pageSize` | Initial page and page size; internal state takes over afterwards |
| `pagination.itemCount` | Local mode falls back to `data.length`; request mode prefers the returned `total` |
| `page-size-change` | Resets the internal page back to 1 |

All other `pagination` fields (`showSizePicker`, `pageSizes`, `prefix`, etc.) are passed through to `NPagination` as-is.

## Rendering rows

Each row is rendered in this precedence:

1. `#item` slot with scope `{ item, index }`
2. `renderItem(item, index)` prop
3. Fallback: `title` / `name` / `label` for objects, string conversion for primitives

```vue
<ProList :data="rows">
  <template #item="{ item, index }">
    <span>{{ index + 1 }}. {{ item.title }}</span>
  </template>
</ProList>
```

Row keys come from `rowKey`: a field name (default `'id'`) or a `(item) => string | number` getter, falling back to the index.

## Title and actions

- `title` renders at the top-left of the list
- The `#header` slot replaces the whole title area
- The `#extra` slot renders on the right, typically for "create" / "refresh" actions

```vue
<ProList :data="rows" title="Members">
  <template #extra>
    <NButton size="small" type="primary">Invite</NButton>
  </template>
</ProList>
```

## Loading and empty state

- When `loading` is `true`, the content is wrapped in an `NSpin` mask; request loading and the external `loading` prop are merged
- When the data is empty and not loading, an empty state renders: `NEmpty` plus `emptyText` (default "暂无数据")
- The `#empty` slot fully replaces the empty state

## Instance methods

Access through a component ref:

```ts
import type { ProListInstance } from '@banmao/procomponent'

const listRef = ref<ProListInstance | null>(null)
listRef.value?.reload()
```

| Method | Description |
| --- | --- |
| `reload()` | Refetch in request mode; emits `loadData(current)` in local mode |
| `setData(data)` | Overrides the list data (also works in request mode until the next request) |
| `setPagination({ page, pageSize, itemCount })` | Overrides pagination state; triggers a request in request mode |
| `setLoading(loading)` | Overrides the internal loading state |

## Examples

### Basic usage

<Demo title="Local data + pagination"
desc="data drives the list and the component slices it by page; bordered / hoverable control the container and row hover, #extra adds an action button."
:raw="BasicRaw">

<Basic />

</Demo>

### Remote data

<Demo title="request-managed fetching and paging"
desc="request receives current / pageSize and returns { data, total }; paging and page-size changes refetch automatically, and the button calls the instance reload."
:raw="RequestRaw">

<Request />

</Demo>

### Custom rows and empty state

<Demo title="#item / #empty slots"
desc="#item renders rows with an index badge and tags; clearing the data shows a custom #empty state that can restore the data."
:raw="ItemSlotRaw">

<ItemSlot />

</Demo>

### Loading and empty data

<Demo title="loading / emptyText"
desc="Toggle the external loading mask and empty data; the empty state uses the emptyText copy, and pagination is disabled to render all rows."
:raw="StatesRaw">

<States />

</Demo>

## API

### Props

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| data | List data; ignored when request resolves | `any[]` | `[]` |
| request | List-level remote request | `ProListRequest` | `undefined` |
| params | Extra request params; changes refetch from page 1 | `Record<string, any>` | `undefined` |
| title | List title | `string` | `''` |
| loading | Loading state | `boolean` | `false` |
| pagination | Pagination options; `false` disables paging | `false \| PaginationProps` | `{ page: 1, pageSize: 10 }` |
| rowKey | Row key: field name or getter | `string \| ((item) => string \| number)` | `'id'` |
| renderItem | Custom row renderer; the `#item` slot also works | `(item, index) => any` | `undefined` |
| emptyText | Empty-state copy | `string` | `'暂无数据'` |
| bordered | Bordered container | `boolean` | `false` |
| hoverable | Row hover highlight | `boolean` | `false` |
| split | Dividers between rows | `boolean` | `true` |

### Events

| Event | Description | Payload |
| --- | --- | --- |
| `update:page` | Page changed | `(page: number) => void` |
| `update:pageSize` | Page size changed | `(pageSize: number) => void` |
| `pageChange` | Page changed | `(page: number) => void` |
| `pageSizeChange` | Page size changed | `(pageSize: number) => void` |
| `loadData` | Data needs loading: local paging, page-size change or `reload()` | `(page: number) => void` |

### Slots

| Slot | Description | Scope |
| --- | --- | --- |
| header | Replaces the title area | - |
| extra | Right-side actions next to the title | - |
| item | Custom row rendering | `{ item, index }` |
| empty | Custom empty state | - |

### Expose

| Name | Description |
| --- | --- |
| `reload()` | Reload data |
| `setData(data)` | Override list data |
| `setPagination(pagination)` | Set pagination state |
| `setLoading(loading)` | Set loading state |

### Type exports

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

## FAQ

**Why doesn't the list update when data changes?**
Local mode watches `data` deeply, so mutating items or replacing the array both update the list. In request mode `data` is ignored — the list only shows request results; use `setData()` for manual overrides.

**Why is there only one page?**
Local mode derives the page count from `data.length`. Request mode needs `total` in the result, or an explicit `itemCount` in `pagination`.

**Why are rows blank?**
Without the `#item` slot or `renderItem`, the component falls back to `title` / `name` / `label`; rows are blank when none of them exist. Provide a slot or `renderItem`.

**Can loading be used together with request?**
Yes. External `loading` and request loading are OR-ed; a finished request only clears the internal loading, leaving your prop untouched.

**What's the difference from ProTable?**
ProTable is column-driven, focused on aligned fields, column settings and a toolbar. ProList is row-driven, focused on custom row content and paged loading — good for feeds, member lists and card-style rows.

## Behavior notes

- Data source: with `request`, `data` is ignored and only request results render; otherwise a slice of `data` renders
- Pagination: `pagination=false` disables paging and renders everything; local mode defaults `itemCount` to `data.length`, request mode prefers `total`
- Paging: page changes sync internal state and emit events; page-size changes reset the page to 1
- Request ordering: each request carries an increasing sequence number; only the latest response writes data and loading, so stale pages never overwrite fresh ones
- Params: request receives `{ ...params, current, pageSize }`; deep changes in `params` refetch from page 1
- Loading: request loading, external `loading` and instance `setLoading` are OR-ed
- Empty state: rendered when data is empty and not loading; the `#empty` slot takes precedence over `emptyText`
- Row key: a getter's return value, otherwise `item[rowKey]`, otherwise the index
