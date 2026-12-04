---
title: Overview
desc: Blocks 是介于基础组件与完整页面之间的开箱即用区块，当前提供 Login 登录区块。
---

# Blocks 介绍

Blocks（区块）是介于基础组件与完整页面之间的页面级组合：它把布局、表单、校验和交互反馈一起打包，适合直接放进真实项目的路由中使用。当前 Blocks 基于 Naive UI 与 `@banmao/blocks` 实现，并继承站点的主题与暗色模式。

## 当前区块

### Login 登录

提供 5 个可直接运行的登录页示例，覆盖三种布局（`simple` / `column` / `card`）与自定义表单插槽：

- 表单校验、登录提交与结果提示
- 记住密码、忘记密码、注册入口
- 第三方登录按钮（演示占位）
- 全幅背景、卡片分栏、双栏等视觉变体

在 [区块画廊](/blocks) 可以一次预览全部示例，交互细节与接入代码见 [Login 文档](/blocks/login)。

### Register 注册（规划中）

将包含表单校验、协议勾选与邮箱验证流程。

### Dashboard 仪表盘（规划中）

将包含指标卡、图表与列表的组合骨架。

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

## 设计原则

- 真实可交互：示例中的提交、跳转与反馈都可以直接操作，不留空按钮
- 主题一致：颜色、圆角与暗色模式跟随站点配置
- 响应式：窄屏下自动切换单栏布局
- 易于扩展：默认表单之外，可通过默认插槽完全接管表单区域

<route lang="yaml">
meta:
  layout: default
</route>
