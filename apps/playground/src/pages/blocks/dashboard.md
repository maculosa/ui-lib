---
name: Dashboard
desc: Dashboard 是一个运营仪表盘区块示例，组合指标卡、datav 图表、ProTable 订单列表与动态列表，全部由异步 mock 数据驱动。
---

<route lang="yaml">
meta:
  layout: default
</route>

# Dashboard Blocks

Dashboard Blocks 提供一个可直接运行的运营仪表盘示例，把站点已有的指标卡、datav 图表与 ProTable 组合成一个完整的页面级区块。

## 何时使用

- 需要快速搭建后台首页或运营总览页
- 需要指标卡、趋势图与明细表格的组合骨架
- 需要可演示加载态、刷新、筛选与分页的异步数据页面

## 快速开始

<Demo title="运营仪表盘" url="/examples/blocks/dashboard/analytics" :raw="AnalyticsRaw">
    <Analytics />
</Demo>

## 功能说明

- 4 个指标卡展示营收、订单、访客与转化率，包含环比变化与迷你趋势条
- datav `Chart` 驱动营收趋势（柱线组合）与渠道构成（横向柱状图），主题跟随站点亮暗模式
- ProTable 托管订单列表的请求、搜索、分页与 loading，数据由异步 mock 接口返回
- 右侧热门商品与团队动态补充运营视角
- 顶部支持「近 7 天 / 近 30 天」切换、全量刷新与全局关键词搜索

## 加载与交互

首次进入会展示指标与图表的 skeleton；切换时间范围会重新拉取汇总数据，刷新按钮同时刷新汇总与订单表格。订单搜索、状态筛选、分页与每页条数切换都会重新发起请求，并通过请求序号避免快速操作时的竞态。

## 实现说明

示例在 playground 内组合 Naive UI 布局、`@banmao/datav` 的 `Chart` 与 `@banmao/procomponent` 的 `ProTable`，未新增或修改 packages 的公共 API。异步 mock 复用了站点现有的 `fetchDemoData` 工具，便于在真实项目中替换为实际接口。
