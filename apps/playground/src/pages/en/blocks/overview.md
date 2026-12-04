---
title: Overview
desc: Blocks are ready-to-use page-level compositions. Login is available today.
---

# Blocks introduction

Blocks sit between basic components and complete pages. Each block bundles layout, forms, validation and interaction feedback into a page-level composition that can be dropped straight into an application's router. Blocks are built on Naive UI and `@banmao/blocks`, and inherit the site's theme and dark mode.

## Available blocks

### Login

Five runnable login page examples cover three layouts (`simple` / `column` / `card`) and a custom form slot:

- Form validation, submit and result feedback
- Remember me, forgot password and sign-up entries
- Third-party login button (demo placeholder)
- Full-bleed background, split card and two-column variants

Preview every example in the [block gallery](/blocks), and see interaction details plus integration code in the [Login docs](/blocks/login).

### Register (planned)

Will include form validation, a terms checkbox and an email verification flow.

### Dashboard (planned)

Will include a skeleton combining metric cards, charts and lists.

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

## Design principles

- Real interactions: submit, navigation and feedback in the examples all respond, with no dead buttons
- Consistent theming: colors, radii and dark mode follow the site configuration
- Responsive: layouts collapse to a single column on narrow screens
- Extensible: beyond the default form, the default slot can take over the entire form area

<route lang="yaml">
meta:
  layout: default
</route>
