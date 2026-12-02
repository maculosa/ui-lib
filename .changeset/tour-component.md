---
'@banmao/procomponent': minor
---

Tour 漫游引导组件：新增配置式 `steps`（`title` / `description` / `target` / `placement`），采用 SVG `evenodd` 镂空遮罩；气泡四向定位，空间不足时自动翻转并在视口内夹取。遮罩默认不拦截交互，`maskClosable` 可点击关闭，`closeable` 提供关闭按钮并支持 Esc；切换步骤时自动滚动目标（`scrollIntoView`）。暴露 `start` / `next` / `prev` / `goTo` / `finish` / `close` 命令式 API，并导出 `TourProps`、`TourStep`、`TourPlacement`、`TourInstance`、`TourRect` 类型。同步新增组件文档与示例。
