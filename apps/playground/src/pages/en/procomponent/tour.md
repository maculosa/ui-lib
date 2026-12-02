---
name: Tour
desc: "Tour is a guided-tour component: it highlights page elements through a cut-out mask and walks the user through steps with a tooltip, supporting four-way placement, automatic flipping and imperative control."
---

<route lang="yaml">
meta:
  layout: default
</route>

# Tour

Tour walks users through the page step by step: for each entry in `steps` it highlights a target element and shows a tooltip beside it. The mask is a single SVG path using `fill-rule: evenodd` to punch a hole over the target, and the tooltip is positioned from the target's viewport coordinates, updating live on scroll, resize, or changes to the target's size.

How it compares:

| Approach | Position | Best for |
| --- | --- | --- |
| Hand-rolled overlay | Manual measuring, masking and flipping | One-off walkthroughs on fixed targets |
| Ready-made tour library | External dependency with its own conventions | Want it out of the box and fine with an extra dependency |
| Tour | Config-driven steps + auto flip / viewport clamping + imperative API | Admin walkthroughs needing controlled visibility and programmatic control |

This page describes the behavior of the current source in this repository.

## Features

- **Cut-out mask**: an SVG `evenodd` hole with 4px padding and 6px rounded corners around the target
- **Live positioning**: listens to scroll, window resize and target size changes, so the tooltip always follows the target
- **Four-way placement**: each step can set `placement`; when space runs out it flips to the opposite side and finally clamps into the viewport
- **Non-intrusive mask**: `pointer-events: none` by default so the page stays interactive; only when `maskClosable` is true does it intercept clicks and close on click
- **Nullable target**: when `target` returns `null` the tooltip is centered
- **Auto scroll**: scrolls the target into view on step change (`scrollIntoView`)
- **Keyboard friendly**: `Esc` closes when `closeable` is true
- **Imperative control**: exposes `start` / `next` / `prev` / `goTo` / `finish` / `close`
- **Themeable**: override colors, shadows and more via `--pro-tour-*` CSS variables
- **Type exports**: `TourProps`, `TourStep`, `TourPlacement`, `TourInstance`, `TourRect`

## When to use

- Onboarding into an admin console: point out the menu, toolbar and main data area
- A focused walkthrough right after a feature ships
- Step-by-step hints beside a complex form / report that need a specific control highlighted

> Tour targets **lightweight guidance**. For rich, editable highlights (letting the user operate the page during the tour and chaining the next step), keep `maskClosable` at `false` and drive the flow from your own code.

## Quick start

### Install

```script-tabs
@banmao/procomponent
```

### Import on demand

```vue
<script setup>
import { Tour } from '@banmao/procomponent'
</script>
```

### Register globally

```ts
import { createApp } from 'vue'
import { TourPlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(TourPlugin).mount('#app')
```

### Basic usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Tour } from '@banmao/procomponent'

const open = ref(false)
const searchRef = ref<HTMLElement | null>(null)

const steps = [
  { title: 'Search', description: 'Type a keyword to start searching.', target: () => searchRef.value },
]
</script>

<template>
  <span ref="searchRef">Search box</span>
  <button @click="open = true">Start tour</button>
  <Tour v-model:open="open" :steps="steps" />
</template>
```

Every step must provide `target`, which returns the element to highlight. `v-model:open` two-way binds visibility.

## Basic walkthrough

Clicking "Start tour" highlights three areas in turn: create / filter / data region:

<Demo title="Basic walkthrough" desc="A three-step tour; the tooltip sits below the target by default, scrolls the target into view on change, and the last step button becomes Finish." :raw="BaseRaw">
    <Base />
</Demo>

- Each step's `target` is a function returning an element, resolved when the tour opens or the step changes
- The first step hides "Back"; the last step's primary button becomes "Finish" and emits `finish`
- The close button, clicking the mask (`maskClosable`) and `Esc` all close the tour and emit `close`

## Placement and auto-flip

Each step can set `placement`. When the preferred side lacks space it flips to the opposite side; if that still does not fit it picks the side with the most space, and finally clamps the tooltip into the viewport:

<Demo title="Four-way placement" desc="Tries top / right / bottom / left; near an edge it flips automatically. Toggle “close on mask click” and “show close button”." :raw="PlacementRaw">
    <Placement />
</Demo>

Positioning rules:

1. With no `placement`, auto mode picks the first fitting side in the order `bottom → top → right → left`
2. With a `placement` that does not fit, it flips to the opposite side first
3. If the opposite side does not fit either, it picks the side with the most space
4. The final coordinates are clamped inside the viewport with at least 8px from each edge

`gap` controls the spacing between the tooltip and the target (default 12px).

## Mask and closing

- **Non-blocking by default**: the mask is `pointer-events: none`, so the page remains interactive while the tour is open
- **`maskClosable`**: when `true`, an extra transparent click layer is added so any click (including on the target) closes the tour; this mode blocks page clicks
- **`showMask`**: set to `false` to keep only the tooltip without a mask
- **`maskColor`**: customize the mask color
- **`closeable`**: controls the top-right close button and whether `Esc` can close

> To let users operate the page during guidance, keep `maskClosable` at `false`; enable it only when "click anywhere to exit" is desired.

## Imperative control

Through the component instance you can call `start` / `next` / `prev` / `finish`, and sync the current step via the `change` event:

<Demo title="Imperative control" desc="Use a ref to call start / next / prev / finish; the tag on the right shows the current step in real time." :raw="ImperativeRaw">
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
  <button @click="tourRef?.start()">Start</button>
</template>
```

`start()` returns to the step set by `defaultActive` and opens the tour.

## API

### Props

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| open | Whether the tour is visible | `boolean` | `false` |
| steps | Step list | `TourStep[]` | `[]` |
| defaultActive | Initial step index | `number` | `0` |
| maskClosable | Close on mask click (blocks page interaction) | `boolean` | `false` |
| closeable | Show close button and allow Esc to close | `boolean` | `true` |
| showMask | Whether to show the mask | `boolean` | `true` |
| maskColor | Mask color | `string` | `'rgba(0, 0, 0, 0.5)'` |
| gap | Spacing between tooltip and target (px) | `number` | `12` |
| zIndex | Stacking level; tooltip sits above the mask | `number` | `2002` |
| scrollIntoView | Scroll the target into view on step change | `boolean` | `true` |

### TourStep

| Field | Description | Type | Default |
| --- | --- | --- | --- |
| title | Step title | `string` | — |
| description | Step description, supports line breaks | `string` | — |
| target | Returns the element to highlight; `null` centers the tooltip | `() => HTMLElement \| null \| undefined` | required |
| placement | Preferred side relative to the target | `'top' \| 'bottom' \| 'left' \| 'right'` | auto |

### Events

| Event | Description | Payload |
| --- | --- | --- |
| update:open | Visibility change, for `v-model:open` | `(open: boolean)` |
| change | Step changed | `(current: number)` |
| close | Closed (close button / mask / Esc) | `(current: number)` |
| finish | Finish clicked on the last step | — |

### Expose

| Method | Description |
| --- | --- |
| start | Restart from `defaultActive` and open |
| next | Go to the next step; equals `finish` on the last step |
| prev | Go to the previous step |
| goTo(index) | Jump to a specific step |
| finish | Finish the tour |
| close | Close the tour |

### Slots

No slots are provided; step content comes from the `steps` config.

### Type exports

```ts
import type {
  TourProps,
  TourStep,
  TourPlacement,
  TourInstance,
  TourRect,
} from '@banmao/procomponent'
```

## FAQ

**The target is not rendered yet.**
When `target()` returns `null` the tooltip is centered. Make sure the target is mounted when the tour opens or the step changes; if it renders asynchronously, set `open` or call `start()` after it is ready.

**The tooltip is offset or clipped.**
The tooltip uses `position: fixed`. If an ancestor has `transform` / `filter` / `perspective` / `will-change`, it changes the fixed containing block and causes an offset. Move `Tour` higher in the tree.

**The page cannot be clicked while the tour is open.**
The mask does not intercept interaction by default. If you set `maskClosable: true`, a transparent click layer is added to receive "click to close", which blocks page clicks; keep it `false` to operate the page during guidance.

**How is this different from a ready-made tour library?**
This component is a config-driven `steps + target()` tour with no extra dependencies (only Vue and naive-ui), with built-in auto-flip, viewport clamping and an imperative API; if your team already uses a tour library you like, you can keep using it.

**Colors look wrong in dark mode.**
Override the tooltip colors with CSS variables: `--pro-tour-bg`, `--pro-tour-color`, `--pro-tour-body-color`, `--pro-tour-border`, `--pro-tour-shadow`, `--pro-tour-muted`.

**The mask covers a modal / drawer.**
The default `zIndex` is `2002`. If it conflicts with higher overlays, raise `zIndex` or place `Tour` higher in the tree.

## Behavior contract

- Render condition: renders only when `open` is true and `steps` is non-empty
- Reopening: whenever `open` turns true (or `start` is called), the tour returns to the step set by `defaultActive`
- Mask: a single SVG path — a full-screen outer rectangle plus a rounded inner rectangle, with `fill-rule: evenodd` forming the hole; a null target degrades to a full-screen mask
- Positioning: the tooltip is `position: fixed`, computed from the target's `getBoundingClientRect` (viewport coords), listening to scroll, window size and target size changes
- Flip and clamp: see "Placement and auto-flip"
- Step change: re-resolves the target and, when `scrollIntoView` is true, scrolls to it
- Closing: `close` / `finish` set internal visibility to `false` and emit `update:open(false)`
- Keyboard: closes on `Esc` when `closeable` is true
- Cleanup: removes the `keydown` listener on unmount
- SSR: relies on `window` and DOM measurement; positioning only happens on the client, and the server does not produce mask geometry
