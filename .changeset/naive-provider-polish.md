---
'@banmao/procomponent': minor
---

NaiveProvider 完善：新增 `message` / `notification` / `dialog` / `modal` / `loadingBar` 属性，分别透传给对应的 Naive UI Provider；新增 `globalStyle` 用于挂载 `NGlobalStyle`；默认插槽改为在渲染期调用，内容变化可正常更新；顶层 props 仍透传给 `NConfigProvider`，并导出 `NaiveProviderProps`、`NaiveProviderChildProps` 类型。
