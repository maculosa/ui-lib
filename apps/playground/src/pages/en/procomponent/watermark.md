---
name: Watermark
desc: "Watermark is a watermarking component that renders text into a tiled canvas image over content for attribution and screenshot deterrence, in local or fullscreen mode."
---

<route lang="yaml">
meta:
  layout: default
</route>

# Watermark

Watermark overlays a semi-transparent text watermark on a content area or the entire viewport, so sensitive pages can be traced and screenshots can be attributed. It draws the text into a tiled canvas image and places it as an overlay above the content: the overlay uses `pointer-events: none` so it never blocks interaction, and a `MutationObserver` rebuilds it whenever the overlay is removed or its styles are tampered with.

How it compares:

| Approach | Position | Best for |
| --- | --- | --- |
| Plain CSS background text | Static background | Fixed copy, no rotated layout |
| Hand-rolled canvas | Fully manual | Highly custom graphic watermarks |
| Watermark | Text watermark out of the box | Local / fullscreen text watermarks, configurable style, removal resistance |

This page describes the behavior of the current source in this repository.

## Features

- **Two modes**: local coverage by default (just wrap your content); `fullscreen` fixes the overlay to the whole viewport
- **Configurable style**: `text`, `color`, `fontSize`, `fontWeight`, `fontFamily`, `rotate`, `gap`, `zIndex`
- **Flexible spacing**: `gap` as a single number applies to both axes; `[horizontal, vertical]` controls each axis separately
- **Crisp rendering**: the canvas is scaled by `devicePixelRatio`, so text stays sharp on HiDPI screens
- **Tight tiling**: tile size is computed from the rotated text bounding box, so long text does not create huge vertical gaps
- **Removal resistance**: the overlay is rebuilt when deleted or when its styles are rewritten
- **Non-blocking**: the overlay is `pointer-events: none`, so content below stays clickable and selectable
- **Minimal deps**: only native canvas and DOM, no third-party watermark library
- **Type exports**: `WatermarkProps`, `WatermarkGap`

## When to use

- Admin / back-office pages showing orders, reports, or customer data
- Situations where leaked screenshots should be traceable (watermarks usually carry a username, email, or employee id)
- Global protection after sign-in, or coverage limited to a single card / report

> A watermark is for **attribution and deterrence**, not a hard block against screenshots or professional removal. High-security scenarios need backend watermarks, steganography, or access auditing as well.

## Quick start

### Install

```script-tabs
@banmao/procomponent
```

### Import on demand

```vue
<script setup>
import { Watermark } from '@banmao/procomponent'
</script>
```

### Register globally

```ts
import { createApp } from 'vue'
import { WatermarkPlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(WatermarkPlugin).mount('#app')
```

### Basic usage

```vue
<script setup lang="ts">
import { Watermark } from '@banmao/procomponent'
</script>

<template>
  <Watermark text="banmao · internal">
    <div class="report">Protected content</div>
  </Watermark>
</template>
```

Put the content to protect inside the default slot. Without `text` it renders the default value `watermark`.

## Local watermark

In the default mode the overlay is `position: absolute` and fills the Watermark container, covering only the slot content:

<Demo title="Local watermark" desc="Wraps report content; text is tiled at -22° with 80×80 spacing, covering only the local area." :raw="BaseRaw">
    <Base />
</Demo>

- The container is 100% wide and grows with the slot content
- The overlay is absolutely positioned to fill the container; overflow scrolling is handled by the outer layout

## Fullscreen watermark

With `fullscreen` enabled the overlay switches to `position: fixed` and fills the viewport, which suits global protection after signing in. Use the switch below to toggle it live:

<Demo title="Fullscreen watermark" desc="Toggle fullscreen: when on, the watermark fills the viewport; when off, it falls back to local coverage." :raw="FullscreenRaw">
    <Fullscreen />
</Demo>

> **Fullscreen positioning caveat**: `position: fixed` is positioned relative to the nearest ancestor that establishes a containing block. If an ancestor of Watermark has `transform`, `filter`, `perspective`, or `will-change`, the overlay is positioned relative to that ancestor instead of the viewport and may be offset or clipped. For fullscreen, place Watermark high in the tree and avoid wrapping it in an animated, transformed container.

## Customizing the watermark

Text, color, font size, rotation, and spacing can all be adjusted live:

<Demo title="Live customization" desc="Drag the sliders to change font size, rotation, and spacing, and use the color picker to change text color; the preview updates in real time." :raw="CustomRaw">
    <Custom />
</Demo>

- `color` accepts any CSS color; use `rgba` to control opacity (default `rgba(0, 0, 0, 0.15)`)
- `rotate` is in degrees (deg); positive and negative rotate in opposite directions
- `gap` accepts an array to control horizontal and vertical spacing separately, e.g. `:gap="[120, 60]"`

## Removal resistance

The component watches two things and rebuilds the overlay when they change:

- The overlay is removed from the DOM
- The overlay's `style` attribute is rewritten

Before rewriting styles it disconnects the observer and re-attaches afterwards, so it never triggers itself. This raises the bar for "delete the watermark node by hand", but it is **not** a security boundary and does not replace real access control.

## API

### Props

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| text | Watermark text | `string` | `'watermark'` |
| color | Text color; use rgba for opacity | `string` | `'rgba(0, 0, 0, 0.15)'` |
| fontSize | Font size (px) | `number` | `16` |
| fontWeight | Font weight | `number \| string` | `'normal'` |
| fontFamily | Font family | `string` | `'sans-serif'` |
| gap | Spacing (px); array is `[horizontal, vertical]` | `number \| [number, number]` | `50` |
| rotate | Rotation angle (deg) | `number` | `-30` |
| fullscreen | Fix the overlay to the whole viewport | `boolean` | `false` |
| zIndex | Overlay stacking level | `number` | `9999` |

### Slots

| Slot | Description |
| --- | --- |
| default | Content covered by the watermark |

### Events / Expose

No events are emitted and no instance methods are exposed.

### Type exports

```ts
import type {
  WatermarkProps,
  WatermarkGap,
} from '@banmao/procomponent'
```

## FAQ

**The fullscreen watermark is offset or clipped.**
`fullscreen` uses `position: fixed`. If an ancestor has `transform` / `filter` / `perspective` / `will-change`, it changes the fixed containing block and the overlay is positioned relative to that ancestor. Move Watermark higher in the tree or remove the ancestor's transform.

**The watermark blocks button clicks.**
The overlay is `pointer-events: none` by default and does not intercept interaction. If it does, extra styles likely overrode `pointer-events`; check for that.

**The default color is too dark / too light.**
The default is the semi-transparent `rgba(0, 0, 0, 0.15)`. Pass a `color` with different opacity, e.g. `rgba(0, 0, 0, 0.06)`.

**Can I make a multi-line watermark?**
`text` is drawn on a single line; newline `\n` has no effect. For multiple lines, pre-compose the text on the business side (limited by canvas `fillText` single-line rendering).

**Can a watermark prevent screenshots?**
Not fundamentally; it provides attribution and deterrence. For high-security needs combine it with access auditing, backend watermarks, and so on.

**Stacking conflicts with modals / drawers.**
The default `zIndex` is `9999`. If it covers modal / drawer content, lower `zIndex`, or raise the modal layer instead.

## Behavior contract

- Render: appends an overlay `div` inside the container, with a canvas-generated tiled text image as its background
- Positioning: `fixed` when `fullscreen`, otherwise `absolute`; both use `inset: 0`
- Tiling: tile size comes from the rotated text bounding box plus spacing; `background-size` follows the tile size
- Reactivity: regenerates or updates the overlay when `text`, `color`, `fontSize`, `fontWeight`, `fontFamily`, `rotate`, `gap`, `fullscreen`, or `zIndex` change
- Empty text: no overlay is rendered when `text` is an empty string
- Removal resistance: the overlay is rebuilt when removed or when its `style` is rewritten
- Cleanup: disconnects the observer and removes the overlay on unmount
- SSR: depends on `document` and canvas, so it only draws after client-side mount
