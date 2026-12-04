---
name: Dashboard
desc: Dashboard is an operations dashboard block that combines metric cards, datav charts, a ProTable order list and an activity feed, all driven by async mock data.
---

<route lang="yaml">
meta:
  layout: default
</route>

# Dashboard Blocks

Dashboard Blocks provide a runnable operations dashboard example that combines the site's metric cards, datav charts and ProTable into a complete page-level block.

## When to use

- When you need to build an admin home or operations overview page quickly
- When you need a composition of metric cards, trend charts and a detail table
- When you need an async data page that demonstrates loading states, refresh, filtering and pagination

## Quick start

<Demo title="Operations dashboard" url="/examples/blocks/dashboard/analytics" :raw="AnalyticsRaw">
    <Analytics />
</Demo>

## What it includes

- Four metric cards for revenue, orders, visitors and conversion, with period-over-period deltas and mini trend bars
- datav `Chart` powers the revenue trend (bar + line) and channel mix (horizontal bars), following the site's light and dark themes
- ProTable manages the order list request, search, pagination and loading, backed by an async mock API
- Top products and team activity on the right complete the operations view
- The header supports a 7-day / 30-day range switch, a full refresh and a global keyword search

## Loading and interactions

The first visit shows skeletons for metrics and charts. Switching the range refetches the summary, and the refresh button reloads both the summary and the order table. Order search, status filtering, pagination and page-size changes all trigger new requests, with request sequencing to avoid races during rapid interactions.

## Implementation notes

The example composes Naive UI layout, `Chart` from `@banmao/datav` and `ProTable` from `@banmao/procomponent` inside the playground, without adding or changing any public package APIs. The async mock reuses the site's existing `fetchDemoData` helper, so it can be swapped for a real API in an application.
