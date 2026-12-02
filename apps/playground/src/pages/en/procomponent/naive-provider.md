---
name: NaiveProvider
desc: NaiveProvider wraps Naive UI's ConfigProvider together with the message / notification / dialog / loading-bar / modal providers in a single layer, injecting global theme, locale and feedback context in one place.
---

<route lang="yaml">
meta:
  layout: default
</route>

# NaiveProvider

NaiveProvider replaces the multi-layer provider nesting you would otherwise write by hand: the outermost is `NConfigProvider`, then `NLoadingBarProvider`, `NMessageProvider`, `NNotificationProvider`, `NDialogProvider` and `NModalProvider`. Once wrapped, any component in the subtree can use `useMessage`, `useDialog`, `useNotification` and `useLoadingBar` directly.

How it compares with Naive UI's building blocks:

| Approach | Positioning | Fits |
| --- | --- | --- |
| Hand-written providers | Nest 5 layers manually | Need precise control over layer order or props |
| `create` / global component install | Register components globally | Want components only, no `useMessage` context |
| NaiveProvider | Single-layer aggregate | Apps that need theme + feedback context |

This page describes the current source behavior in this repository.

## Features

- **Single-layer aggregate**: inject ConfigProvider plus 5 feedback providers in one wrap
- **Config passthrough**: top-level props are forwarded to `NConfigProvider`, so `theme`, `themeOverrides`, `locale`, `dateLocale`, `components`, `tag` and more just work
- **Configurable sub-providers**: `message`, `notification`, `dialog`, `modal` and `loadingBar` objects are forwarded to their providers for placement, max, teleport target and more
- **Global style**: enabling `globalStyle` mounts `NGlobalStyle`, applying the theme background and text colors to `body`
- **Reactive slot**: the default slot is called during render, so content changes update correctly
- **No DOM leakage**: sub-provider config is extracted and never lands on the root element as an attribute
- **Global registration**: ships a `NaiveProviderPlugin`
- **Type exports**: `NaiveProviderProps`, `NaiveProviderChildProps`

## When to use

- At the app root, where the subtree needs `useMessage` / `useDialog` / `useNotification` / `useLoadingBar`
- To configure theme, locale and message / notification / loading-bar defaults in one place
- SSR apps that need a fixed `locale` / `dateLocale`
- Admin consoles that want a unified primary color and feedback styling

> If you only need components and not the feedback context, Naive UI's global install is enough. NaiveProvider's value is collapsing "theme + feedback context" into one layer.

## Quick start

### Install

```script-tabs
@banmao/procomponent
```

### Import on demand

```vue
<script setup>
import { NaiveProvider } from '@banmao/procomponent'
</script>
```

### Register globally

```ts
import { createApp } from 'vue'
import { NaiveProviderPlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(NaiveProviderPlugin).mount('#app')
```

### Basic usage

```vue
<script setup lang="ts">
import { NaiveProvider } from '@banmao/procomponent'
</script>

<template>
  <NaiveProvider>
    <RouterView />
  </NaiveProvider>
</template>
```

Put your root content in the default slot. Composables like `useMessage` must be called in a **child component** of NaiveProvider — they resolve context through `provide` / `inject`, so the call site must sit below the provider.

## Basic usage

After wrapping, any component in the subtree can access the feedback context:

<Demo title="Basic usage" desc="Once wrapped by NaiveProvider, the subtree can use message / dialog / notification / loadingBar context." :raw="BasicRaw">
    <Basic />
</Demo>

> Calling `useMessage` in the same component that renders NaiveProvider resolves the **outer** provider (closer to the root), not this one. To use the current provider, put the call in a child component.

## Theme and locale

Top-level props are forwarded directly to `NConfigProvider`, so `theme`, `themeOverrides`, `locale`, `dateLocale` and more can be set on NaiveProvider:

<Demo title="Theme and locale" desc="Toggle dark theme and zh/en; the primary-color override and date localization both flow through to NConfigProvider." :raw="ThemeRaw">
    <Theme />
</Demo>

- `theme` takes `darkTheme` for dark mode, or `null` for light
- `themeOverrides` overrides design tokens such as primary color and radius
- `locale` / `dateLocale` control component copy and date localization

## Configuring feedback providers

`message`, `notification`, `dialog`, `modal` and `loadingBar` are forwarded to their providers to set defaults:

<Demo title="Configuring feedback providers" desc="message moves to bottom-left with max 2; notification goes top-right; loadingBar uses a purple bar." :raw="ProvidersRaw">
    <Providers />
</Demo>

Common options:

- `message`: `placement`, `max`, `duration`, `closable`, `containerClass`, `containerStyle`, `to`
- `notification`: `placement`, `max`, `scrollable`, `keepAliveOnHover`, `containerClass`, `containerStyle`, `to`
- `loadingBar`: `to`, `containerClass`, `containerStyle`, `loadingBarStyle`
- `dialog` / `modal`: `to` (teleport target)

> For exact values and defaults, see the Naive UI provider docs; NaiveProvider forwards the config as-is.

## Global style

By default `body` styles are left untouched. To apply the theme's background and text colors to the whole page (common for full-skin admin consoles), enable `globalStyle`:

```vue
<template>
  <NaiveProvider global-style>
    <RouterView />
  </NaiveProvider>
</template>
```

When enabled, `NGlobalStyle` is mounted inside `NConfigProvider`. Because it targets `body` directly, make sure it does not conflict with your own global CSS.

## API

### Props

Top-level props are forwarded to `NConfigProvider`. Common ones below (see Naive UI ConfigProvider for the full list):

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| theme | Theme object; `null` for light | `Theme \| null` | `null` |
| themeOverrides | Theme token overrides | `object` | - |
| locale | Component locale | `Locale` | - |
| dateLocale | Date component locale | `DateLocale` | - |
| namespace | CSS class prefix | `string` | `'n'` |
| tag | Root element tag | `string` | `'div'` |
| abstract | Render without a root element | `boolean` | `false` |
| components | Override internal components | `object` | - |
| inlineThemeDisabled | Disable inline theme vars | `boolean` | `false` |

### NaiveProvider-specific props

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| globalStyle | Mount `NGlobalStyle` to apply the theme to body | `boolean` | `false` |
| message | Config forwarded to `NMessageProvider` | `MessageProviderProps` | `{}` |
| notification | Config forwarded to `NNotificationProvider` | `NotificationProviderProps` | `{}` |
| dialog | Config forwarded to `NDialogProvider` | `DialogProviderProps` | `{}` |
| modal | Config forwarded to `NModalProvider` | `ModalProviderProps` | `{}` |
| loadingBar | Config forwarded to `NLoadingBarProvider` | `LoadingBarProviderProps` | `{}` |

### Slots

| Slot | Description |
| --- | --- |
| default | Content of the provider subtree |

### Events / Expose

No events are emitted and no instance methods are exposed.

### Type exports

```ts
import type {
  NaiveProviderProps,
  NaiveProviderChildProps,
} from '@banmao/procomponent'
```

## FAQ

**Calling useMessage in the same component as NaiveProvider fails or resolves the wrong context?**
`useMessage` relies on `inject`, so the call site must sit below the provider. Move it into a child component of NaiveProvider; a same-level call resolves the outer provider.

**Do nested NaiveProviders conflict?**
No. Each layer provides its own context, and composables resolve the **nearest** provider. A common pattern is one provider at the app root and another around a local overlay that needs a different message container.

**My message / notification config has no effect?**
Make sure it is passed to the right prop (e.g. `:message="..."` rather than to `NConfigProvider`). These are provider-level defaults; per-call options still override them.

**globalStyle changes the whole page background?**
`NGlobalStyle` writes the theme background and text colors to `body`; that is expected. If your site already has global styles, keep `globalStyle` off or align the theme colors.

**Can I customize where messages mount?**
Yes. Use the `to` option on `message` / `notification` / `loadingBar`; `dialog` / `modal` also accept `to`.

## Behavior notes

- Structure: `NConfigProvider` outermost, then `LoadingBar` → `Message` → `Notification` → `Dialog` → `Modal`
- Slot: the default slot is called in the render function, so content changes trigger updates
- Prop split: `globalStyle` and the five sub-provider configs are extracted; the rest is forwarded to `NConfigProvider`
- `globalStyle`: mounts `NGlobalStyle` only when `true`
- SSR: the provider has no DOM dependency and renders on the server; `to` targets must exist on the client
