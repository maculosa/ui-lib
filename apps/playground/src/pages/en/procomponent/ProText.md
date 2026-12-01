---
name: ProText
desc: ProText is a text display component built on NText, with optional multi-line ellipsis, a hover tooltip for the full content and one-click copy, while passing NText's text type through.
---

<route lang="yaml">
meta:
  layout: default
</route>

# ProText

ProText bundles "text display + ellipsis + copy" into one component: pass the content via `text`, turn on `ellipsis` for overflow truncation (hover to see the full content), turn on `copyable` to append a copy button, and use `type` to pass a text type through to NText. Ellipsis and copy can be enabled together — in ellipsis mode the copy button follows the truncated text.

How it compares with Naive UI:

| Component | Positioning | Best for |
| --- | --- | --- |
| NText | Plain text display | Text and type colors only |
| NEllipsis | Single / multi-line ellipsis | Ellipsis with a tooltip but no copy |
| ProText | Text display + ellipsis + copy | Table cells, detail fields and other truncate-or-copy cases |

This page describes the behavior of the current source in this repository.

## Features

- **Ellipsis**: with `ellipsis`, text is truncated at `lineClamp` lines and an ellipsis is appended; the hover tooltip only appears when the text is actually truncated
- **Copy**: `copyable` appends a copy button after the text; a check mark shows for 2.5 seconds after a successful copy
- **Combination**: when both are enabled, the copy button sits after the truncated text
- **Text type**: `type` is passed through to NText and works in both modes
- **Events**: `copy(text)` on success, `copy-error(error)` on failure
- **Accessibility**: the copy button has `role="button"`, `tabindex` and `aria-label`, and responds to Enter / Space
- **Attribute pass-through**: non-prop attributes such as `class`, `style` and `onClick` land on the root node, including in ellipsis mode
- **Adaptive ellipsis**: truncation is recalculated when the container width changes
- **Customizable**: copy button labels (`copyTooltip` / `copiedTooltip`) and colors (CSS variables) can be overridden
- **Type exports**: `ProTextProps`, `ProTextType`, `ProTextEmits`

## When to use

- Table cells, description items and similar text that needs "truncate + hover to read + one-click copy"
- The copied content equals the displayed content, and the copy button should stay on the same line
- You want to copy right after truncated text; ProTable's `copyable` column is rendered by ProText internally
- You need NText's semantic text types for coloring

For rich text (links, tags, multiple content pieces) use `NEllipsis` or compose components yourself.

## Quick start

### Install

```script-tabs
@banmao/procomponent
```

### Import on demand

```vue
<script setup>
import { ProText } from '@banmao/procomponent'
</script>
```

### Global registration

```ts
import { createApp } from 'vue'
import { ProTextPlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(ProTextPlugin).mount('#app')
```

### Basic usage

```vue
<script setup lang="ts">
import { ProText } from '@banmao/procomponent'
</script>

<template>
  <ProText text="BM-20261201-001" copyable />
</template>
```

Without `ellipsis` / `copyable`, ProText renders plain text, equivalent to NText; both are off by default.

## Ellipsis

With `ellipsis`, text longer than `lineClamp` lines is truncated and an ellipsis is appended:

```vue
<ProText :text="longText" ellipsis :line-clamp="2" />
```

- `lineClamp` defaults to `1`; numeric strings are converted (`"2"` equals `2`), invalid values fall back to `1`
- The hover tooltip only appears when the text is truncated; short text shows nothing
- The component watches its own size and recalculates truncation when the container width changes

### Combined with copy

Ellipsis and copy can be enabled together; the copy button follows the truncated text:

```vue
<ProText :text="longText" ellipsis copyable :line-clamp="2" />
```

## Copy

`copyable` appends a copy button after the text:

- The copied value is the full `text`, unaffected by ellipsis
- After a successful copy the button shows a green check mark for 2.5 seconds, then resets; clicking again restarts the timer
- No copy button is rendered when `text` is empty, and clicking does nothing
- Clicking the copy button stops propagation, so it won't trigger a clickable row or card

### Events

```vue
<ProText
  text="BM-20261201-001"
  copyable
  @copy="text => (lastCopied = text)"
  @copy-error="error => console.error(error)"
/>
```

### Labels and colors

- `copyTooltip` / `copiedTooltip` control the button's `title` and `aria-label`, defaulting to `复制` / `已复制`
- Icon colors are controlled by CSS variables, see [Style variables](#style-variables)

## Text type

`type` is passed through to NText. Options are `default`, `success`, `info`, `warning`, `error`, and it works in both modes:

```vue
<ProText text="Done" type="success" />
<ProText text="Done" type="success" ellipsis :line-clamp="2" />
```

## Examples

### Basic usage

<Demo title="Plain text and copyable" desc="The first line renders text only; the second enables copyable — click the icon on the right to copy the full content."
:raw="BasicRaw">

<Basic />

</Demo>

### Ellipsis and hover

<Demo title="lineClamp controls the line count" desc="The same text truncated at 1 / 2 / 3 lines; hover a truncated line to read the full content. The example container is limited to 420px."
:raw="EllipsisRaw">

<Ellipsis />

</Demo>

<Demo title="Copy event" desc="The copied content is available via @copy; the button toggles between the check mark and the copy icon."
:raw="CopyDemoRaw">

<CopyDemo />

</Demo>

<Demo title="Text type" desc="type is passed through to NText; all five types work in both ellipsis and plain modes."
:raw="TypeDemoRaw">

<TypeDemo />

</Demo>

## API

### Props

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| text | Text content used by both copy and ellipsis | `string` | `''` |
| copyable | Whether to render the copy button (not rendered when `text` is empty) | `boolean` | `false` |
| ellipsis | Whether to truncate overflowing text | `boolean` | `false` |
| lineClamp | Maximum lines; numeric strings are converted | `number \| string` | `1` |
| type | Text type passed through to NText | `'default' \| 'success' \| 'info' \| 'warning' \| 'error'` | `'default'` |
| copyTooltip | `title` / `aria-label` of the copy button | `string` | `'复制'` |
| copiedTooltip | `title` / `aria-label` after a successful copy | `string` | `'已复制'` |

### Events

| Event | Description | Payload |
| --- | --- | --- |
| copy | Fired after a successful copy | `text: string` |
| copy-error | Fired when copying fails | `error: unknown` |

### Slots / Expose

No slots or instance methods; content comes only from `text`. To add icons or buttons before / after the text, compose outside the component.

### Style variables

| Variable | Description | Default |
| --- | --- | --- |
| `--pro-text-copy-color` | Copy icon color | `#3b82f6` |
| `--pro-text-copy-hover-color` | Copy icon hover color | `#2563eb` |
| `--pro-text-copied-color` | Check mark color after copying | `#22c55e` |

### Type exports

```ts
import type {
  ProTextProps,
  ProTextType,
  ProTextEmits,
} from '@banmao/procomponent'
```

## FAQ

**`type` has no effect?**
The current source passes `type` through to NText. If it still does not work in production, make sure you are on a version that includes this changeset (older versions declared `type` but never forwarded it).

**No tooltip on hover?**
The tooltip only appears when the text is truncated. If it does not appear, the current width shows the full text; shrink the container or lower `lineClamp` to verify.

**The copy button is missing?**
It requires both `copyable` set to `true` and a non-empty `text`.

**What does the DOM look like in ellipsis mode?**
The root is `NText tag="div"` containing the clamp container and copy button; in plain mode the root is `NText` (span). Both modes put `class` / `style` on the root.

**Can I customize the copy button position or icon?**
No — the button always follows the text and uses the built-in copy / check icons. For other layouts use `useClipboard` from `@vueuse/core` and compose it yourself.

**How is it used inside ProTable?**
A column with `copyable: true` is rendered by ProText internally; ellipsis and line count are controlled by the table's `copyable` config, see [ProTable](/en/procomponent/ProTable).

## Behavior notes

- Rendering: plain mode renders `NText` plus an optional copy button; ellipsis mode renders `NText tag="div"` wrapping the clamp and tooltip
- Ellipsis: `lineClamp` is normalized to a positive integer; truncation recalculates when the text or container size changes
- Tooltip: enabled only when `clamp-change` reports truncated text; short text shows nothing
- Copy: empty text is ignored; state resets after 2.5 seconds; the timer is cleared on unmount
- Pass-through: non-prop attributes land on the root; `type` is forwarded to NText as a prop
- Interaction: the copy button responds to mouse clicks and Enter / Space, and stops click propagation
