---
name: NaiveProvider
desc: NaiveProvider 把 Naive UI 的 ConfigProvider 与 message / notification / dialog / loading-bar / modal 五个 Provider 聚合为单层包裹，一次注入全局主题、语言与反馈组件上下文。
---

<route lang="yaml">
meta:
  layout: default
</route>

# NaiveProvider

NaiveProvider 用一个外层组件替代原先需要手写的多层 Provider 嵌套：最外层是 `NConfigProvider`，向内依次是 `NLoadingBarProvider`、`NMessageProvider`、`NNotificationProvider`、`NDialogProvider`、`NModalProvider`。包裹之后，子树里的组件就可以直接使用 `useMessage`、`useDialog`、`useNotification`、`useLoadingBar`。

与 Naive UI 自带方案的分工：

| 方式 | 定位 | 适合场景 |
| --- | --- | --- |
| 逐个手写 Provider | 手动嵌套 5 层 | 需要精确控制每一层的顺序或 props |
| `create` / 手动注册组件 | 全局注册组件 | 只想要组件，不需要 `useMessage` 等上下文 |
| NaiveProvider | 单层聚合 | 需要主题 + 反馈组件上下文的业务应用 |

本页描述仓库当前源码的行为。

## 特性

- **单层聚合**：一次包裹注入 ConfigProvider 与 5 个反馈 Provider，免去逐层嵌套
- **主题透传**：顶层 props 全部透传给 `NConfigProvider`，可直接使用 `theme`、`themeOverrides`、`locale`、`dateLocale`、`components`、`tag` 等
- **子 Provider 可配**：`message`、`notification`、`dialog`、`modal`、`loadingBar` 对象分别透传给对应的 Provider，用于设置 placement、max、teleport 容器等
- **全局样式**：`globalStyle` 开启后挂载 `NGlobalStyle`，把主题的背景色与文字色应用到 `body`
- **响应式插槽**：默认插槽在渲染期调用，内容变化会正常更新
- **不污染 DOM**：子 Provider 配置会被单独取出，不会作为属性落到底层元素
- **全局注册**：提供 `NaiveProviderPlugin`
- **类型导出**：`NaiveProviderProps`、`NaiveProviderChildProps`

## 何时使用

- 应用根节点，需要让子树直接使用 `useMessage` / `useDialog` / `useNotification` / `useLoadingBar`
- 希望在一处集中配置主题、语言，以及消息 / 通知 / 进度条的默认行为
- SSR 应用需要固定 `locale` / `dateLocale`
- 想在后台或控制台里统一更换主色与会话反馈样式

> 只需组件、不需要反馈上下文的场景，可以继续使用 Naive UI 的全局安装；NaiveProvider 的价值在于把「主题 + 反馈上下文」收敛到一层。

## 快速上手

### 安装

```script-tabs
@banmao/procomponent
```

### 按需引入

```vue
<script setup>
import { NaiveProvider } from '@banmao/procomponent'
</script>
```

### 全局注册

```ts
import { createApp } from 'vue'
import { NaiveProviderPlugin } from '@banmao/procomponent'
import App from './App.vue'

createApp(App).use(NaiveProviderPlugin).mount('#app')
```

### 基本使用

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

把应用根内容放进默认插槽即可。`useMessage` 等组合式函数必须在 NaiveProvider 的**子组件**中调用——它们通过 `provide` / `inject` 获取上下文，调用点需要在 Provider 之下。

## 基本使用

包裹后，子树中的任意组件都能拿到反馈上下文：

<Demo title="基本使用" desc="NaiveProvider 包裹内容后，子树即可使用 message / dialog / notification / loadingBar 上下文。" :raw="BasicRaw">
    <Basic />
</Demo>

> 如果直接在 NaiveProvider 所在的组件里调用 `useMessage`，拿到的是**外层**（更靠近根）的 Provider 上下文，而不是当前这一层。需要在当前 Provider 内使用时，把调用放进子组件。

## 主题与语言

顶层 props 直接透传给 `NConfigProvider`，因此 `theme`、`themeOverrides`、`locale`、`dateLocale` 等都可以在 NaiveProvider 上设置：

<Demo title="主题与语言" desc="切换暗色主题与中英文，主色覆盖与日期本地化都通过透传给 NConfigProvider 生效。" :raw="ThemeRaw">
    <Theme />
</Demo>

- `theme` 传 `darkTheme` 切换暗色，传 `null` 使用亮色
- `themeOverrides` 覆盖主色、圆角等设计变量
- `locale` / `dateLocale` 控制组件文案与日期组件的本地化

## 配置反馈组件

`message`、`notification`、`dialog`、`modal`、`loadingBar` 分别透传给对应的 Provider，用来设置默认行为：

<Demo title="配置反馈组件" desc="message 改为左下角、最多 2 条；notification 放到右上角；loadingBar 使用紫色进度条。" :raw="ProvidersRaw">
    <Providers />
</Demo>

常见可配置项：

- `message`：`placement`、`max`、`duration`、`closable`、`containerClass`、`containerStyle`、`to`
- `notification`：`placement`、`max`、`scrollable`、`keepAliveOnHover`、`containerClass`、`containerStyle`、`to`
- `loadingBar`：`to`、`containerClass`、`containerStyle`、`loadingBarStyle`
- `dialog` / `modal`：`to`（teleport 目标）

> 具体的取值与默认值以 Naive UI 对应 Provider 的文档为准；NaiveProvider 只是把配置原样透传。

## 全局样式

默认不会改写 `body` 的样式。若希望主题的背景色、文字色作用到整页（常见于后台整体换肤），开启 `globalStyle`：

```vue
<template>
  <NaiveProvider global-style>
    <RouterView />
  </NaiveProvider>
</template>
```

开启后会在 `NConfigProvider` 内挂载 `NGlobalStyle`。由于它直接作用于 `body`，在已有全局样式的站点里请确认不会与自身 CSS 冲突。

## API

### Props

顶层属性透传给 `NConfigProvider`，常用项如下（完整列表见 Naive UI ConfigProvider）：

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| theme | 主题对象，`null` 为亮色 | `Theme \| null` | `null` |
| themeOverrides | 主题变量覆盖 | `object` | - |
| locale | 组件语言包 | `Locale` | - |
| dateLocale | 日期组件语言包 | `DateLocale` | - |
| namespace | CSS 类名前缀 | `string` | `'n'` |
| tag | 根节点标签 | `string` | `'div'` |
| abstract | 是否不渲染根节点 | `boolean` | `false` |
| components | 覆写内部组件 | `object` | - |
| inlineThemeDisabled | 禁用内联主题变量 | `boolean` | `false` |

### NaiveProvider 自有属性

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| globalStyle | 是否挂载 `NGlobalStyle`，将主题应用到 body | `boolean` | `false` |
| message | 透传给 `NMessageProvider` 的配置 | `MessageProviderProps` | `{}` |
| notification | 透传给 `NNotificationProvider` 的配置 | `NotificationProviderProps` | `{}` |
| dialog | 透传给 `NDialogProvider` 的配置 | `DialogProviderProps` | `{}` |
| modal | 透传给 `NModalProvider` 的配置 | `ModalProviderProps` | `{}` |
| loadingBar | 透传给 `NLoadingBarProvider` 的配置 | `LoadingBarProviderProps` | `{}` |

### Slots

| 插槽 | 说明 |
| --- | --- |
| default | Provider 子树内容 |

### Events / Expose

不抛出事件，也不暴露实例方法。

### 类型导出

```ts
import type {
  NaiveProviderProps,
  NaiveProviderChildProps,
} from '@banmao/procomponent'
```

## 常见问题

**在 NaiveProvider 同一组件里调用 useMessage 报错或拿到错误上下文？**
`useMessage` 依赖 `inject`，调用点必须在 Provider 之下。把它移到 NaiveProvider 的子组件中即可；同层调用拿到的是外层 Provider。

**嵌套多个 NaiveProvider 会冲突吗？**
不会。每层都会提供自己的上下文，子树中的组合式函数取**最近一层** Provider。常见做法是应用根放一层，某个局部弹层再包一层并使用不同的消息容器。

**修改 message / notification 配置后没生效？**
确认配置对象传给了正确的属性（如 `:message="..."` 而不是给到 `NConfigProvider`），并注意这些是 Provider 级默认值，单条消息传参时仍可覆盖。

**globalStyle 打开后整页背景变了？**
`NGlobalStyle` 会把 `theme` / `themeOverrides` 的背景色与文字色写到 `body`，属于预期行为。若站点已有自己的全局样式，保持 `globalStyle` 关闭，或在主题里对齐颜色。

**能自定义消息挂载的容器吗？**
可以，通过 `message` / `notification` / `loadingBar` 的 `to` 指定选择器或元素；`dialog` / `modal` 同样支持 `to`。

## 行为约定

- 结构：`NConfigProvider` 最外层，向内依次 `LoadingBar` → `Message` → `Notification` → `Dialog` → `Modal`
- 插槽：默认插槽在渲染函数中调用，内容变化会触发更新
- 属性拆分：`globalStyle` 与五个子 Provider 配置从顶层 props 中取出，其余透传给 `NConfigProvider`
- `globalStyle`：仅当为 `true` 时挂载 `NGlobalStyle`
- SSR：Provider 自身无 DOM 依赖，可在服务端渲染；`to` 指定的目标需在客户端存在
