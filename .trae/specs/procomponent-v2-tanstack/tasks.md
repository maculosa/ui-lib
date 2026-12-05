# Procomponent v2（TanStack Table + Tailwind + shadcn-vue）- 实施计划

> 本计划对应规格中的“工程底座 + ProTable 垂直切片”。按依赖顺序逐项实施，每完成一项即运行该项目的相关测试；本批验收通过后停止，不自动开始其他组件的 v2 重写。

## Task 1: 建立 v2 依赖、别名与构建基线
- **Status**: `completed`
- **Completion Evidence**: `v2` 分支与锁文件已更新；`pnpm --filter @banmao/procomponent typecheck`、构建通过；检查 `dist/v2.js` 确认 Vue/TanStack/reka-ui/VueUse/CVA 均保留外部 import，`dist/v2.css` 独立产出。
- **Priority**: high
- **Depends On**: None
- **Description**:
  - 确认当前位于 `v2` 分支，保留 `.changeset/.DS_Store` 未跟踪现状，不纳入提交。
  - 为 `@banmao/procomponent` 增加 TanStack Vue Table、reka-ui、class-variance-authority、lucide 图标等本批所需依赖；按实际使用确定版本，避免无关升级。
  - 配置库内 `@/lib/utils` 等别名、Tailwind v4 扫描/前缀策略、shadcn 配置和 Vite external；确保 playground 可直接引用源码。
  - 先提供最小 v2 入口，不删除现有 v1 导出。
- **Acceptance Criteria Addressed**: AC-1、NFR-7
- **Test Requirements**:
  - `rule` TR-1.1: `pnpm install` 后 Procomponent 类型检查通过，依赖版本与 Vue 3.5 / Vite 8 / Tailwind 4 兼容；以命令和锁文件变更为证据。
  - `rule` TR-1.2: 生产构建 external 包含 `vue`、`@tanstack/vue-table`、`reka-ui` 等运行时依赖，产物未内联 Vue；以构建配置和产物检查为证据。
- **Notes**: 不提交 lockfile 之外的无关格式化；如 pnpm 9 无法解析现有 lockfile，先记录并采用最小可行方案。

## Task 2: 落地库内 shadcn 基础组件与主题 token
- **Status**: `completed`
- **Completion Evidence**: 14 类基础组件与 `bm-*` 主题已落地，`v2-ui.test.ts` 5 项通过，类型检查和构建通过。视觉自评 **4/5**：主要控件、语义色、焦点/禁用与密度统一，浏览器确认表格/按钮/输入/弹层可用；未逐一验收所有浮层、暗色和窄屏视觉，因此不给 5 分。
- **Priority**: high
- **Depends On**: Task 1
- **Description**:
  - 参考 `admin-v2/src/components/ui`，在 Procomponent 内建立本批所需基础组件，包括 Button、Input、Textarea、Select、Checkbox、RadioGroup、Popover、DropdownMenu、Dialog、Tooltip、Skeleton、Table、Empty 等。
  - 使用库内 `cn` 工具和语义 token；覆盖亮色/暗色或明确暗色策略，统一焦点、禁用、尺寸和加载状态。
  - 明确组件库 CSS 的入口、作用范围和 playground/业务应用引入方式，避免依赖宿主扫描 `node_modules`。
- **Acceptance Criteria Addressed**: AC-1、AC-6、AC-8
- **Test Requirements**:
  - `rule` TR-2.1: 所有新增基础组件可从库内路径正常导入，`vue-tsc` 无类型错误，Vitest 至少覆盖 Button、Input、Checkbox、Select 的核心渲染和事件。
  - `rubric` TR-2.2: 视觉一致性；scale 1-5；1 = 样式缺失或与 shadcn 规范明显冲突，3 = 主要控件统一但焦点/禁用/尺寸不完整，5 = 本批控件状态、间距、圆角和语义色统一；threshold >= 4；证据为 playground 截图与浏览器检查。

## Task 3: 建立 ProTable v2 类型与 TanStack 列适配层
- **Status**: `completed`
- **Completion Evidence**: 列适配支持稳定 key、render/renderCell、索引/选择/操作、隐藏、宽度和 fixed；浏览器验证空态、加载、自定义状态 render、表头排序及右侧固定操作列。模块边界自评 **4/5**：types/utils/composables/components 分离，核心无隐式 any；入口仍承担较多装配，未达 5 分。
- **Priority**: high
- **Depends On**: Task 2
- **Description**:
  - 定义/扩展 ProTable v2 的列、request、分页、排序、选择、工具栏和实例类型，保留现有 `ProTableColumn` 主要字段。
  - 将 ProTable 列声明转换为 TanStack columns，支持 key/title、width/minWidth/maxWidth、fixed、hideInTable、sorter、render、自定义单元格、索引与操作列。
  - 提供文本、数字、日期、标签/枚举和空值渲染；操作列固定右侧且不参与排序/筛选。
  - 建立表格主体、表头、表尾、空态、加载骨架和横向/纵向滚动结构。
- **Acceptance Criteria Addressed**: AC-3、AC-7、AC-8
- **Test Requirements**:
  - `rule` TR-3.1: 列转换测试覆盖自定义 render、索引/操作列、隐藏列、宽度与固定配置；核心 request/列状态不使用隐式 `any`。
  - `rule` TR-3.2: 使用静态数据渲染 playground 基础示例，表头、单元格、空值、加载和无数据状态可见且无控制台渲染错误。
  - `rubric` TR-3.3: 模块边界；scale 1-5；1 = 所有逻辑堆在入口，3 = 有列适配但与请求/存储耦合，5 = 类型、列转换和渲染职责独立且可测试；threshold >= 4；证据为目录结构和代码审查。

## Task 4: 实现 request 数据链路、分页与排序
- **Status**: `completed`
- **Completion Evidence**: `v2-data.test.ts` 2 项覆盖旧响应竞态和重置页码；`v2-protable.test.ts` 覆盖首载、查询、params 同名更新/移除、受控模型、page/pageSize、reload、错误态、静态筛选前排序和 setPagination/setTableData/setLoading。浏览器验证姓名/金额服务端排序、两页数据与 total。
- **Priority**: high
- **Depends On**: Task 3
- **Description**:
  - 兼容静态 `data` 与 `request`，统一 request 参数和响应归一化，优先支持现有 `{ list, total }`，并兼容 `{ data, total }` 等必要形式。
  - 实现首次加载、reload、params 监听、查询/重置、页码/pageSize、竞态保护、loading 和错误状态。
  - 明确服务端排序参数及 TanStack 内部排序的边界，避免 `sorter: true` 时重复本地排序和远程排序。
  - 实现分页信息、总数、页码跳跃和 pageSize 选项，保留 `setPagination`、`setTableData`、`setLoading`。
- **Acceptance Criteria Addressed**: AC-2、AC-4
- **Test Requirements**:
  - `rule` TR-4.1: 自动化测试覆盖首次请求、查询、重置、翻页、改 pageSize、reload、params 变化和旧请求晚返回的竞态；请求次数与参数断言通过。
  - `rule` TR-4.2: request 示例可完成完整分页流程，loading 与 total 正确，无重复无限请求；`setPagination/setTableData/setLoading` 调用后状态生效。

## Task 5: 实现行选择及兼容实例 API
- **Status**: `completed`
- **Completion Evidence**: 组件测试覆盖单行、当前页全选/取消、受控 keys、setSelectedRowKeys/setSelectedRows/setRowSelection、翻页 prune 与 preserveSelectedRowKeys；全部实例方法名存在，真实 `InstanceType` 类型断言及错误 props 的 `@ts-expect-error` 通过。
- **Priority**: high
- **Depends On**: Task 4
- **Description**:
  - 基于 TanStack row selection 实现多选、单选、全选当前页、取消选择和 rowKey 映射。
  - 默认仅保留当前数据页可解析的选中行；明确跨页 key 保留策略，避免 selectedRows 出现旧页错误数据。
  - 对齐 `checkedRowKeys`、`selectedRows`、`rowSelectionState` 及全部选择相关方法。
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `rule` TR-5.1: 组件测试覆盖单行选择、当前页全选、取消、清空、setSelectedRowKeys、setSelectedRows、setRowSelection 和翻页后行为。
  - `rule` TR-5.2: `ProTableInstance` 中现有方法均有实现和类型；通过类型检查及实例调用测试，无缺失方法。

## Task 6: 实现查询表单与容器宽度自适应
- **Status**: `completed`
- **Completion Evidence**: `v2-columns.test.ts` 覆盖字段 order/hideInSearch、默认模型、空值清理和 1/2/3/4/5/6 列断点；组件测试覆盖 formRender、提交/重置/回填、外部 searchModel 优先级、ResizeObserver 变化、显式 gridCols 优先和 disconnect。浏览器完成姓名查询、部门默认值和重置。复杂日期/级联控件仍为简化实现，已在 README 差异清单标明。
- **Priority**: high
- **Depends On**: Task 3
- **Description**:
  - 根据 columns 和 search 配置生成查询字段，复用或迁移现有 Field 渲染思路，但将 Naive UI 控件替换为本批 shadcn 控件。
  - 支持 text、digit、select、date、dateRange/daterange、datetime、cascader、radio/switch 及自定义字段的必要子集；隐藏字段、排序、默认值和 options/request 保持兼容。
  - 实现搜索、重置、展开/收起、showResetButton、setSearch/setForm 和 update:model 等事件。
  - 使用 `ResizeObserver` 监听表格容器，按现有断点计算 gridCols；显式 `search.gridCols` 优先，覆盖 2K/4K 宽度。
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `rule` TR-6.1: 字段生成测试覆盖支持类型、hideInSearch、order、默认值和自定义渲染；提交/重置/回填的值映射断言通过。
  - `rule` TR-6.2: 容器尺寸变化测试验证自动 gridCols 重新计算，且显式 gridCols 不被覆盖；卸载后监听器清理。
  - `rule` TR-6.3: playground 查询示例可完成输入、搜索、重置、折叠和回填，无未实现控件导致的运行时错误。

## Task 7: 实现列设置、声明顺序迁移与列宽持久化
- **Status**: `completed`
- **Completion Evidence**: 12 项列算法测试覆盖显隐/顺序/fixed、声明快照迁移、未知列、损坏缓存、reset 和 key 隔离；组件测试覆盖无 declaredOrder 的外部状态、部分 order、上移/下移、列宽持久化、双击复位及 min/max。真实鼠标拖拽使姓名列 142.5→189.7px；浏览器刷新前 storage 与右侧固定操作列已检查。同路由多表警告及卸载计数测试通过。
- **Priority**: high
- **Depends On**: Task 3
- **Description**:
  - 迁移列显隐、顺序、固定位置、重置和 `setColumnsState`；保留声明顺序快照及“缓存顺序与声明一致时跟随代码顺序”的规则。
  - 以唯一 `columnStorageKey` 隔离 localStorage；处理无效 JSON、未知列和旧缓存，避免异常导致表格不可用。
  - 基于 TanStack column sizing 实现拖拽列宽、min/max 约束、双击恢复和持久化；优先以独立存储字段兼容旧列设置。
  - 同路由未显式配置 key 时保留现有回退与多表冲突警告；固定列需通过横向滚动验证。
- **Acceptance Criteria Addressed**: AC-5、AC-7
- **Test Requirements**:
  - `rule` TR-7.1: 算法测试覆盖隐藏/排序/固定、声明顺序快照迁移、未知列、损坏缓存、reset 和两个 key 的隔离。
  - `rule` TR-7.2: 组件测试或可复现浏览器脚本验证列宽拖拽、min/max、双击恢复、刷新恢复和重置；storage 写入不污染旧 `ColumnSettingState`。
  - `rule` TR-7.3: 两个同路由表格未配置唯一 key 时出现开发警告，配置不同 key 后互不影响。

## Task 8: 实现工具栏、排序/筛选入口与常用插槽
- **Status**: `completed`
- **Completion Evidence**: 组件测试覆盖创建事件、toolbar/toolbar-extra 插槽、列设置、排序/筛选候选排除操作列；真实浏览器验证刷新、密度入口、全屏进出、排序/筛选/列设置 Escape 与焦点恢复、自定义刷新。交互自评 **4/5**：主链路与键盘可用，但未逐项验证导入/打印/导出及全部 Tooltip/暗色状态。
- **Priority**: medium
- **Depends On**: Task 4、Task 7
- **Description**:
  - 实现标题、创建按钮、刷新、密度、全屏、列设置、排序和筛选控件及 loading/禁用状态。
  - 保留 toolbar/toolbarConfig 合并规则和 tools、toolbar-actions、toolbar-extra、title 等常用插槽。
  - 排序/筛选候选列排除 action/actions；弹层支持键盘关闭、焦点恢复和可访问名称。
- **Acceptance Criteria Addressed**: AC-6
- **Test Requirements**:
  - `rule` TR-8.1: 组件测试覆盖刷新、密度切换、列显隐、排序/筛选状态和 action/actions 排除规则。
  - `rule` TR-8.2: 浏览器走查验证全屏、弹层键盘操作、Tooltip 名称及至少一个自定义工具栏插槽。
  - `rubric` TR-8.3: 交互完整性；scale 1-5；1 = 多数按钮无行为，3 = 主要按钮可用但状态/键盘不完整，5 = 状态一致、插槽有效、键盘与加载反馈完整；threshold >= 4；证据为测试和走查记录。

## Task 9: 补充 playground 示例、差异说明与 changeset
- **Status**: `completed`
- **Completion Evidence**: 新增 `/procomponent/ProTableV2` 示例与目录入口；README 说明 `./v2`、样式引入、实例 API 和已知差异；新增 minor changeset。`pnpm play:build` 成功，示例浏览器主链路无 console error。完整度自评 **4/5**：覆盖 request/查询/选择/列宽/工具栏/插槽，但仍是单页综合示例，复杂控件与暗色示例留待后续。
- **Priority**: medium
- **Depends On**: Task 5、Task 6、Task 8
- **Description**:
  - 增加或改造 v2 ProTable 示例导航：基础静态表格、request 分页、查询表单、行选择、列设置/列宽、工具栏/全屏。
  - 提供独立样式引入说明和 v1/v2 已知差异清单，明确本批未迁移的 ProForm 等组件。
  - 按仓库规范添加 changeset，说明 minor/major 的最终建议；不在本批发布。
- **Acceptance Criteria Addressed**: AC-8
- **Test Requirements**:
  - `rule` TR-9.1: `pnpm play:build` 成功，所有新增示例路由可打开且无 console error；文档中的样式引入和运行命令经过实际验证。
  - `rubric` TR-9.2: 示例与文档完整度；scale 1-5；1 = 无可运行示例，3 = 有示例但缺少关键场景或差异说明，5 = 示例覆盖本批能力、代码可读且差异/后续路径明确；threshold >= 4；证据为页面走查和文档内容。

## Task 10: 全量验证与独立审查准备
- **Status**: `completed`
- **Completion Evidence**: 最终 `pnpm test` 通过 21 文件/263 项；`pnpm typecheck` 全 6 个 workspace 项目通过；Procomponent build、site build 与此前 `pnpm play:build` 均成功。独立 R1～R4 发现的问题已物化为 I-1～I-9 并修复，R5 审查通过。交付质量自评 **4/5**：无已知 P0/P1 阻断、无 P108 耦合，v1 源码未改；扣分项是查询控件与少量边角 API 尚未完全对齐，视觉/暗色未全量走查。
- **Priority**: high
- **Depends On**: Task 9
- **Description**:
  - 运行 Procomponent 测试、类型检查、构建、workspace 相关测试及 playground 构建；检查格式化和无关文件改动。
  - 逐项核对 AC 与实例 API，记录命令、结果和未覆盖项；修复发现的问题。
  - 确认未修改 P108，未提交 `.changeset/.DS_Store`，未推送分支。
- **Acceptance Criteria Addressed**: AC-1 至 AC-8
- **Test Requirements**:
  - `rule` TR-10.1: `pnpm test`、`pnpm typecheck`、Procomponent build 和 playground build 均通过；若仓库原有失败，需用 main 基线或具体测试证明与本次无关。
  - `rule` TR-10.2: 所有 rule 型 AC 都有可定位的测试/命令/截图证据，所有 rubric 已完成自评并记录分数与理由。
  - `rubric` TR-10.3: 交付质量；scale 1-5；1 = 存在阻断的数据/样式问题或业务耦合，3 = 主链路可用但有明显维护/测试缺口，5 = 数据链路可靠、类型清晰、测试充分、无业务耦合且改动范围可控；threshold >= 4；证据为最终 diff、验证日志和独立审查结果。

## Issue I-1: 查询参数与默认值/受控模型优先级
- **Status**: `completed`
- **Priority**: high
- **Depends On**: Task 4、Task 6
- **Discovered By**: Review R1/R2/R3
- **Description**: 同名 `params` 曾被旧查询快照覆盖；`defaultValue` 曾覆盖受控 `searchModel` 和当前 params；重置曾使用挂载时 params 快照。
- **Acceptance Criteria Addressed**: AC-2、AC-3
- **Test Requirements**: `rule` TR-I-1.1: 回归覆盖 params 更新、移除、同名更新、当前 params 重置、defaultValue 与 searchModel 优先级；均已通过。
- **Completion Evidence**: `v2-protable.test.ts` 的 request 与 controlled searchModel 用例通过；当前顺序为 defaultValue < params < searchModel，用户输入保留至显式重置。

## Issue I-2: 表头排序不可触发
- **Status**: `completed`
- **Priority**: high
- **Depends On**: Task 3、Task 4
- **Discovered By**: Review R1
- **Description**: TanStack display 列没有 accessor，导致 `getCanSort()` 为 false。
- **Acceptance Criteria Addressed**: AC-2、AC-6
- **Test Requirements**: `rule` TR-I-2.1: 乱序本地数据首次点击应排序并在分页前生效；request 示例应发出对应 sorter。
- **Completion Evidence**: 改用 `helper.accessor`，保留 v1 render；本地排序测试通过，浏览器确认姓名/金额箭头和服务端数据更新。

## Issue I-3: 外部列状态顺序失效及部分 order 丢列
- **Status**: `completed`
- **Priority**: high
- **Depends On**: Task 7
- **Discovered By**: Review R1/R2
- **Description**: 无 `declaredOrder` 的 `setColumnsState` 被当成旧缓存；部分 order 会让未列出的列从设置面板消失。
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**: `rule` TR-I-3.1: 无声明快照的 order/hidden 立即生效，缺失列仍出现在面板。
- **Completion Evidence**: `applyState` 补齐当前 declaredOrder；面板追加 missing 列；两个回归用例通过。

## Issue I-4: 公开 ref 类型与 props 推导冲突
- **Status**: `completed`
- **Priority**: medium
- **Depends On**: Task 5
- **Discovered By**: Review R1/R2
- **Description**: 初版宽泛 `DefineComponent` 断言丢失 props 严格性；需要同时保留 expose 方法。
- **Acceptance Criteria Addressed**: AC-1、AC-7
- **Test Requirements**: `rule` TR-I-4.1: `InstanceType` 可调用 reload/setSearch，错误 columns 类型被拒绝。
- **Completion Evidence**: 改为原始组件实例与 `ProTableV2Instance` 交叉类型；类型检查、实例调用和 `@ts-expect-error` 均通过。

## Issue I-5: 本地工具栏筛选后停留在越界页码
- **Status**: `completed`
- **Priority**: medium
- **Depends On**: Task 4、Task 8
- **Discovered By**: Review R1
- **Description**: 本地筛选后未回到第一页，可能显示空表。
- **Acceptance Criteria Addressed**: AC-2、AC-6
- **Test Requirements**: `rule` TR-I-5.1: 本地筛选将 current 置为 1；request 模式仍 reset 并请求。
- **Completion Evidence**: `handleToolbarFilter` 已按模式处理，Procomponent 类型和组件测试通过。

## Issue I-6: destructive 前景色 token 缺失
- **Status**: `completed`
- **Priority**: medium
- **Depends On**: Task 2
- **Discovered By**: Review R1
- **Description**: Button/Badge 使用 `text-destructive-foreground`，但主题未定义该颜色。
- **Acceptance Criteria Addressed**: AC-1、AC-8
- **Test Requirements**: `rule` TR-I-6.1: 亮色/暗色均定义 `--bm-destructive-foreground` 并生成对应工具类。
- **Completion Evidence**: 已在 `@theme`、`.bm-v2`、`.dark` 补齐变量，构建成功。

## Issue I-7: 工具栏弹层 Escape 焦点位于触发按钮时不关闭
- **Status**: `completed`
- **Priority**: medium
- **Depends On**: Task 8
- **Discovered By**: 浏览器走查
- **Description**: 只在面板容器监听 keydown，焦点仍在 trigger 时事件不经过面板。
- **Acceptance Criteria Addressed**: AC-6
- **Test Requirements**: `rule` TR-I-7.1: 列设置/排序/筛选均可在 trigger 聚焦时按 Escape 关闭并恢复焦点。
- **Completion Evidence**: 三个 trigger 均接入统一处理；组件焦点测试和真实浏览器复测通过。

## Issue I-8: 同路由存储回退与多表警告缺失
- **Status**: `completed`
- **Priority**: medium
- **Depends On**: Task 7
- **Discovered By**: 任务证据核对
- **Description**: 初版只读取显式 key/id，未实现 v1 路由名回退和同路由多表警告。
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**: `rule` TR-I-8.1: 相同 `$route.name` 的两个未配置表格只警告一次，卸载时清理计数。
- **Completion Evidence**: 新增 `useColumnStorageKey`，测试通过；显式 key 仍优先，无路由时使用实例级随机 key。

## Issue I-9: remote 数据二次切片、普通 interface 行类型与 params 清空
- **Status**: `completed`
- **Priority**: high
- **Depends On**: Task 3、Task 4、Task 6
- **Discovered By**: Review R4
- **Description**: 非 request 模式忽略 remote/itemCount，导致服务端当前页被二次切片且总数错误；data prop 限定 Record 导致普通 interface 行不兼容；空查询值清理早于 params 合并，导致清空后同名 params 仍发送。
- **Acceptance Criteria Addressed**: AC-2、AC-3、AC-7
- **Test Requirements**: `rule` TR-I-9.1: interface 行可传入；remote+itemCount 原样显示当前页、total 正确且翻页 emit；清空 name 后 request 不含 name。
- **Completion Evidence**: 新增 2 个回归用例，23 项 ProTable 测试与 typecheck 通过；`isServerData` 统一控制筛选/排序/切片/total，查询模型空值优先于同名 params。
