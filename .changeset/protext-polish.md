---
'@banmao/procomponent': minor
---

ProText 补齐与修复文本能力：`type` 现在会透传给 NText（此前只声明未生效），省略模式不再丢失 `class` / `style` 等属性；新增 `copy` / `copy-error` 事件、`copyTooltip` / `copiedTooltip` 文案属性，复制按钮支持键盘操作并在容器宽度变化后重新计算省略。
