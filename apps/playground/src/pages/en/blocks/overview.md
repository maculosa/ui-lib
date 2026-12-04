---
title: Overview
desc: Blocks are ready-to-use page-level compositions between basic components and complete pages. Login, Register and Dashboard are available today.
---

# Blocks introduction

Blocks sit between basic components and complete pages. Each block bundles layout, forms, validation and interaction feedback into a page-level composition that can be dropped straight into an application's router. Blocks are built on Naive UI, `@banmao/procomponent` and `@banmao/datav`, and inherit the site's theme and dark mode.

## Available blocks

### Login

Five runnable login page examples cover three layouts (`simple` / `column` / `card`) and a custom form slot:

- Form validation, submit and result feedback
- Remember me, forgot password and sign-up entries
- Third-party login button (demo placeholder)
- Full-bleed background, split card and two-column variants

Preview every example in the [block gallery](/blocks), and see interaction details plus integration code in the [Login docs](/blocks/login).

### Register

Five runnable registration page examples mirror the Login layouts (`simple` / background / `card` / slot / two-column):

- Name, email, password, password confirmation and terms checkbox validation
- A 900 ms simulated async submit with loading, a success result view and success/error toasts
- Use `error@banmao.cc` as the email to simulate a server failure
- Sign-in, Terms of Service and Privacy Policy entries are intercepted with a demo notice, so there are no dead links

Preview every variant in the [block gallery](/blocks), and see interaction details plus integration code in the [Register docs](/blocks/register).

### Dashboard

A runnable operations dashboard that composes existing site capabilities:

- Four metric cards (revenue, orders, visitors, conversion) with period-over-period trends
- datav `Chart` powers the revenue trend and channel mix, following the site's light and dark themes
- `ProTable` manages the order list request, search, pagination and loading
- Top products, team activity, a 7-day / 30-day switch and a full refresh
- Metrics, charts and tables are all driven by async mock data, with skeletons on first load

Preview the example in the [block gallery](/blocks), and see the feature and interaction notes in the [Dashboard docs](/blocks/dashboard).

## Usage

```bash
pnpm add @banmao/blocks
```

```vue
<script setup lang="ts">
import { Login } from '@banmao/blocks'

const handleFinish = (values: Record<string, string>) => {
  // Call your real login API here
  console.log(values)
}
</script>

<template>
  <Login title="Welcome back" sub-title="Login to your account" @finish="handleFinish" />
</template>
```

Login is provided directly by `@banmao/blocks`; Register and Dashboard are currently page-level compositions inside the playground that reuse Naive UI, `@banmao/procomponent` and `@banmao/datav`, without new public exports from `@banmao/blocks`. When integrating into an application, reference the layout, validation, async mock and loading handling in the examples.

## Design principles

- Real interactions: submit, navigation and feedback in the examples all respond, with no dead buttons
- Consistent theming: colors, radii and dark mode follow the site configuration
- Responsive: layouts collapse to a single column on narrow screens
- Extensible: beyond the login form, the registration form can be fully replaced through a slot, and the dashboard can be wired to real APIs

<route lang="yaml">
meta:
  layout: default
</route>
