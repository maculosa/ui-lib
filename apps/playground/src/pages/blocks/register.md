---
name: Register
desc: Register 是一组注册页面区块示例，覆盖简单、背景图、卡片、插槽与双栏布局，内置表单校验、协议确认与异步提交反馈。
---

<route lang="yaml">
meta:
  layout: default
</route>

# Register Blocks

Register Blocks 提供 5 个可直接运行的注册页示例，布局与 Login Blocks 一一对应。每个示例都包含完整的表单校验、协议确认、模拟异步提交，以及成功与错误 toast 反馈。

## 何时使用

- 需要快速搭建注册页或团队开户页
- 需要表单校验、协议确认与提交结果反馈
- 希望注册页与登录页保持同一套品牌视觉和布局语言

## 快速开始

<Demo title="简单注册页" url="/examples/blocks/register/simple-register" :raw="SimpleRegisterRaw">
    <SimpleRegister />
</Demo>

<Demo title="带背景的注册页" url="/examples/blocks/register/simple-bg-register" :raw="SimpleBgRegisterRaw">
    <SimpleBgRegister />
</Demo>

<Demo title="卡片注册页" url="/examples/blocks/register/card-register" :raw="CardRegisterRaw">
    <CardRegister />
</Demo>

<Demo title="自定义表单插槽" url="/examples/blocks/register/slot-register" :raw="SlotRegisterRaw">
    <SlotRegister />
</Demo>

<Demo title="双栏注册页" url="/examples/blocks/register/two-column-register" :raw="TwoColumnRegisterRaw">
    <TwoColumnRegister />
</Demo>

## 交互说明

- 昵称、邮箱、密码、确认密码与协议勾选均参与校验，提交前会展示行内错误
- 提交使用 900ms 的模拟异步请求，按钮进入 loading 状态，成功后展示结果页与 toast
- 使用 `error@banmao.cc` 作为邮箱可以模拟服务端失败，查看错误 toast
- 「服务条款」「隐私政策」「直接登录」等链接按现有演示约定拦截并提示，不会跳到死链

## 实现说明

示例在 playground 内由 Naive UI 与共享布局组件组合实现，复用站点主题与响应式规则，未新增 `@banmao/blocks` 的公共 API。需要接入业务项目时，可以直接参考示例中的表单校验、提交状态与布局结构。
