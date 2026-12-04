---
title: Overview
desc: Blocks 是介于基础组件与完整页面之间的开箱即用区块，当前提供 Login、Register 与 Dashboard。
---

# Blocks 介绍

Blocks（区块）是介于基础组件与完整页面之间的页面级组合：它把布局、表单、校验和交互反馈一起打包，适合直接放进真实项目的路由中使用。当前 Blocks 基于 Naive UI、`@banmao/procomponent` 与 `@banmao/datav` 实现，并继承站点的主题与暗色模式。

## 当前区块

### Login 登录

提供 5 个可直接运行的登录页示例，覆盖三种布局（`simple` / `column` / `card`）与自定义表单插槽：

- 表单校验、登录提交与结果提示
- 记住密码、忘记密码、注册入口
- 第三方登录按钮（演示占位）
- 全幅背景、卡片分栏、双栏等视觉变体

在 [区块画廊](/blocks) 可以一次预览全部示例，交互细节与接入代码见 [Login 文档](/blocks/login)。

### Register 注册

提供 5 个可直接运行的注册页示例，布局与 Login 一一对应（`simple` / 背景图 / `card` / 插槽 / 双栏）：

- 昵称、邮箱、密码、确认密码与协议勾选校验
- 900ms 模拟异步提交，包含 loading、成功结果页与成功/错误 toast
- 使用 `error@banmao.cc` 作为邮箱可模拟服务端失败
- 登录、服务条款、隐私政策等入口按演示约定拦截并提示，不留死链

在 [区块画廊](/blocks) 预览全部变体，交互细节与接入代码见 [Register 文档](/blocks/register)。

### Dashboard 仪表盘

提供一个运营仪表盘示例，组合站点已有能力：

- 4 个指标卡（营收、订单、访客、转化率）与环比较上期趋势
- datav `Chart` 驱动营收趋势与渠道构成，主题跟随站点亮暗模式
- `ProTable` 托管订单列表的异步请求、搜索、分页与 loading
- 热门商品、团队动态，以及「近 7 天 / 近 30 天」切换和全量刷新
- 指标、图表与表格全部由异步 mock 数据驱动，首屏展示 skeleton

在 [区块画廊](/blocks) 预览示例，功能与交互说明见 [Dashboard 文档](/blocks/dashboard)。

## 使用方式

```bash
pnpm add @banmao/blocks
```

```vue
<script setup lang="ts">
import { Login } from '@banmao/blocks'

const handleFinish = (values: Record<string, string>) => {
  // 在这里调用真实的登录接口
  console.log(values)
}
</script>

<template>
  <Login title="Welcome back" sub-title="Login to your account" @finish="handleFinish" />
</template>
```

Login 由 `@banmao/blocks` 直接提供；Register 与 Dashboard 目前是 playground 内的页面级组合示例，复用 Naive UI、`@banmao/procomponent` 与 `@banmao/datav`，未新增 `@banmao/blocks` 的公共导出。接入业务项目时可以参考示例代码中的布局、校验、异步 mock 与 loading 处理。

## 设计原则

- 真实可交互：示例中的提交、跳转与反馈都可以直接操作，不留空按钮
- 主题一致：颜色、圆角与暗色模式跟随站点配置
- 响应式：窄屏下自动切换单栏布局
- 易于扩展：登录表单之外，注册页可通过插槽完全接管表单区域，仪表盘可替换为真实接口

<route lang="yaml">
meta:
  layout: default
</route>
