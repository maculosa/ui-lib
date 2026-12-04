# @banmao/procomponent

## 0.1.0

### Minor Changes

- - feat(playground): 完善 Blocks 登录示例交互与画廊状态

### Patch Changes

- Updated dependencies
  - @banmao/draw@0.0.5

## 0.0.2

### Patch Changes

- d853512: 修复 Login 根节点被宿主 Tailwind 截断宽度的问题：组件内部类名全部加 `bm-login-` 前缀。
  - `.container` 与 Tailwind v4 的 `.container` 工具类同名，后者的断点 `max-width`（640/768/1024/1280/1536px）会让登录页在宽视口下右侧留白、居中内容偏移。根节点现为 `.bm-login-container`。
  - 一并重命名 `.card`、`.logo`、`.column*`、`.login-form`、`.title` 等内部类名为 `.bm-login-*`，并删除与 Tailwind 同名的 `.grid`、`.flex-1`、`.flex-col`、`.flex-center`、`.space-y-4`（其效果并入对应组件类）。
  - CSS 变量从 `:root` 收敛到 `.bm-login-container`，并统一加 `--bm-login-` 前缀（原 `--color-text`、`--bg-color`、`--login-shadow` 等不再污染全局）。
  - 视觉行为不变；如有宿主 CSS 覆盖了上述旧类名或旧变量，需同步改名。

## 0.0.1

### Patch Changes

- 9ec9d4a: 优化显示样式
- 94bfe5a: fix(login): 修改登录组件的 z-index 值以确保正确的层级显示
- 94a0a13: 优化暗色注册颜色显示
- d315864: fix(login): 修复 CSS 变量语法错误，确保颜色覆盖正常工作
- 979558e: 修复已知问题
- d77150c: 创建登录页 block
- a041cd5: 优化卡片模式的样式
- 18a45cf: fix(login): 动态调整卡片布局方向以适应图像位置，确保视觉一致性
- b3cce6c: 修复登录卡片内标题不支持亮色模式,改善文本可读性
- 68ed6f2: 支持 slot
- 9ec9d4a: 修复已知问题
- 8ab4d0b: fix(styles): 更新登录组件的 CSS 变量以使用 oklch 颜色模式，确保视觉一致性
- c3411f6: fix(login): 修改登录组件以根据图像位置动态调整元素顺序，确保布局一致性

## 0.0.1-alpha.12

### Patch Changes

- 修复登录卡片内标题不支持亮色模式,改善文本可读性

## 0.0.1-alpha.11

### Patch Changes

- fix(login): 动态调整卡片布局方向以适应图像位置，确保视觉一致性

## 0.0.1-alpha.10

### Patch Changes

- fix(login): 修改登录组件以根据图像位置动态调整元素顺序，确保布局一致性

## 0.0.1-alpha.9

### Patch Changes

- fix(styles): 更新登录组件的 CSS 变量以使用 oklch 颜色模式，确保视觉一致性

## 0.0.1-alpha.8

### Patch Changes

- fix(login): 修改登录组件的 z-index 值以确保正确的层级显示

## 0.0.1-alpha.7

### Patch Changes

- fix(login): 修复 CSS 变量语法错误，确保颜色覆盖正常工作

## 0.0.1-alpha.6

### Patch Changes

- 修复已知问题

## 0.0.1-alpha.5

### Patch Changes

- 优化卡片模式的样式

## 0.0.1-alpha.4

### Patch Changes

- 支持 slot

## 0.0.1-alpha.3

### Patch Changes

- 优化暗色注册颜色显示

## 0.0.1-alpha.2

### Patch Changes

- 优化显示样式

## 0.0.1-alpha.1

### Patch Changes

- 修复已知问题

## 0.0.1-alpha.0

### Patch Changes

- 创建登录页 block

## 0.7.15

### Patch Changes

- - fix(procomponents): 修复 NFormItemGi label 自定义显示
  - feat(procomponent): 【新增】ProForm 组件添加 reponsive 属性

## 0.7.14

### Patch Changes

- - feat(ProTable): 优化表格
  - fix: 修复在 tooltip 定义时，align 失效的问题
  - fix(Protable): 修复 ProTable 工具栏的新建按钮不显示的问题

## 0.7.13

### Patch Changes

- fixed to the some bugs with ProTable.

## 0.7.12

### Patch Changes

- 修复已知问题

# @banmao/procomponent

## 0.7.11

### Patch Changes

- optimize: 优化代码尺寸

## 0.7.10

### Patch Changes

- 修复列渲染失效的问题

## 0.7.9

### Patch Changes

- [ProTable] 新增 height 属性

## 0.7.8

### Patch Changes

- fix(ProTable): 修复表格 column.hideInForm 不生效的问题

## 0.7.7

### Patch Changes

- 1. feat: ProForm 添加搜索加载中动画
  2. feat(ProForm): 新增 searchText, submitText, resetText 属性

## 0.7.6

### Patch Changes

- 1. refactor: 添加废弃 prop 和 slot 的提示
  2. feat: 使用 search 属性替换 hideSearchbar 和 search-config
  3. fix: 修复 重置按钮无法重置为原始数据的问题
  4. fix: 修复 ProForm 初始值的问题
  5. fix: 修复 search 属性默认为 undefined, 新增 onQuery 属性方法, 搜索事件传递查询表单数据

## 0.7.5

### Patch Changes

- 修复 slots 警告

## 0.7.4

### Patch Changes

- 修复已知问题

## 0.7.3

### Patch Changes

- 1. [ProTable]: 优化默认不显示导出和添加按钮的功能

## 0.7.2

### Patch Changes

- fix: 修复 ProForm submit click preventdefault, compliant clipboardText

## 0.7.1

### Patch Changes

- update 0.7.1

## 0.7.0

### Minor Changes

- aa665d4: 重构 ProForm

### Patch Changes

- 修复已知问题
- ae82f76: 优化数字表单项默认显示 0 改为无默认值

## 0.7.0-beta.1

### Patch Changes

- 优化数字表单项默认显示 0 改为无默认值

## 0.7.0-beta.0

### Minor Changes

- 重构 ProForm

## 0.6.6

### Patch Changes

- queryfilter 组件

## 0.6.5

### Patch Changes

- 修复 QueryFilter 组件已知问题

## 0.6.4

### Patch Changes

- Protable 新增 statistics-card 插槽

## 0.6.3

### Patch Changes

- 修改 columnData 默认不显示表格列时,在列设置中也不显示

## 0.6.2

### Patch Changes

- 修复 Protable Column.type = index 搜索栏渲染问题

## 0.6.1

### Patch Changes

- - Protable:
    1. 内置导出和添加按钮
    2. 添加按钮支持 createButtonMode: button, modal, drawer 三种模式

## 0.6.0

### Minor Changes

- 新增 LinkDiagram 组件

## 0.5.0

### Minor Changes

- 添加 ProDescriptions, ProList

## 0.4.3

### Patch Changes

- feat: 新增 column.type = 'index' 来渲染序号

## 0.4.2

### Patch Changes

- fix: 修复 ModalForm,DrawerForm 组件无关闭的函数

## 0.4.1

### Patch Changes

- Watermark: 修复颜色不可控;新增旋转角度

## 0.4.0

### Minor Changes

- 新增水印功能

## 0.3.18

### Patch Changes

- fix(protable): 优化无值的单元格渲染"

## 0.3.17

### Patch Changes

- ProTable: 添加自定义渲染空单元格

## 0.3.16

### Patch Changes

- 新增表格列设置功能

## 0.3.15

### Patch Changes

- 添加 columnsetting

## 0.3.14

### Patch Changes

- fix(DrawerForm): 修复默认值无法回显的问题"

## 0.3.13

### Patch Changes

- feat(ProTable): 新增 hideSearchbar 属性, 用于隐藏搜索栏"

## 0.3.12

### Patch Changes

- 复制按钮问题

## 0.3.11

### Patch Changes

- 优化 ProText 组件

## 0.3.10

### Patch Changes

- 优化 ProText 组件的复制功能

## 0.3.9

### Patch Changes

- drawerForm 新增 default,trigger,footer 插槽

## 0.3.8

### Patch Changes

- fix(ProForm): 修改默认不显示表格中的 key=action,actions 和 type='selection'

## 0.3.7

### Patch Changes

- 1. ModalForm 添加 trigger button 插槽
  2. DrawerForm 添加 trigger button 插槽

## 0.3.6

### Patch Changes

- 新增 ProTable Component
- 新增 QueryFilter Component
- 新增 ProText Component
- 新增 ModalForm component
- 新增 DrawerForm Component
- 新增 ProForm Component
