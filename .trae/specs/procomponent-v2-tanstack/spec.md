# Procomponent v2（TanStack Table + Tailwind + shadcn-vue）- 需求规格

## Overview
- **Summary**: 在独立 `v2` 分支上复刻 `@banmao/procomponent`，以 TanStack Table 承担表格状态与排序模型、Tailwind CSS 承担样式、shadcn-vue/reka-ui 承担基础交互原语，并参考 P108 `admin-v2` 的 `DataTable` 实现。
- **Purpose**: 统一中后台表格、查询表单和工具栏的交互与视觉，减少对 Naive UI 表格体系的依赖，同时保留 P108 已使用的 ProTable 声明式 API。
- **Target Users**: 使用 `@banmao/procomponent` 的业务开发者，以及通过 playground、文档和示例验收组件的维护者。

## Goals
- 建立适合组件库发布的 v2 工程、主题 token、shadcn 基础组件和 Tailwind 样式入口。
- 优先交付可用于真实列表页的 ProTable 垂直切片：数据请求、查询、分页、排序、选择、列设置、列宽和工具栏。
- 保持现有 ProTable 主要 props、事件、插槽和实例方法兼容，降低 P108 页面迁移成本。
- 用 playground 示例、单元测试和构建/类型检查证明 v2 可独立使用和发布。
- 为后续 ProForm、ProLayout、ProTabs、Actions 等组件迁移建立可复用模式。

## Non-Goals
- 本轮不一次性重写 Procomponent 下全部 19 个组件，也不删除 v1 源码；其他组件按后续独立批次迁移。
- 不把 P108 的鉴权、路由、Pinia、请求客户端、区域接口、支付、加油站业务带入通用组件。
- 不改变 P108 应用的页面结构和业务接口。
- 不在本批次直接发布 npm 包、推送远程分支或创建 PR。
- 不要求 v2 与 Naive UI 的所有边角 props、主题变量和 DOM 结构完全一致。

## Background & Context
- 已从 `main` 创建并切换到本地 `v2` 分支；`main` 上未跟踪的 `.changeset/.DS_Store` 不属于本次改动。
- 当前包版本为 `0.9.1`，peer dependency 为 Vue 与 Naive UI；构建使用 Vite、JSX、`vite-plugin-lib-inject-css` 和声明文件生成。
- P108 `admin-v2` 已使用 Vue 3、`@tanstack/vue-table`、Tailwind CSS v4、reka-ui，并实现列显隐、排序、筛选、密度、全屏、自定义表头和列宽持久化，可作为交互参考。
- 现有 ProTable 已具备 request 数据托管、查询区容器宽度自适应、列顺序/隐藏/固定、声明顺序快照、选择行和实例方法。v2 不能只实现静态表格。
- `admin-v2` 的 DataTable API 与 ProTable 不同，因此只复用通用算法和交互，不整体替换 ProTable 的对外契约。

## Functional Requirements
- **FR-1 工程与主题**: 提供 v2 可构建、可类型检查的组件库入口；Tailwind/shadcn 样式在宿主应用中可预测地生效，不依赖业务项目的 `components.json` 或源码别名。
- **FR-2 基础组件**: 提供本批次所需的 Button、Input、Select、Checkbox、Popover、DropdownMenu、Dialog、Tooltip、Skeleton、Empty 等 shadcn 风格基础组件，源码归组件库所有。
- **FR-3 数据渲染**: 支持文本、数字、日期、枚举/标签、自定义单元格、索引列、操作列、空值、加载态、错误/空数据、边框/斑马纹/尺寸等常用展示能力。
- **FR-4 数据请求与分页**: 兼容静态 `data` 和 `request` 两种模式；request 模式管理 loading、data、pagination、刷新和参数变化；支持服务端与客户端分页/排序的明确配置。
- **FR-5 查询区**: 支持现有 `columns + search` 生成查询字段，至少覆盖 text、digit、select、date、dateRange、daterange、datetime、cascader 及自定义字段；支持搜索、重置、回填、折叠和容器实际宽度自适应。
- **FR-6 行选择**: 支持单选/多选、受控选中 key、跨页选择策略（默认仅当前页）、全选当前页、选中行数据快照及现有实例方法。
- **FR-7 列设置与列宽**: 支持列显示/隐藏、顺序调整、固定列、重置、声明顺序快照迁移；支持拖拽列宽、最小/最大宽度、双击恢复、按 `columnStorageKey` 持久化及多表 key 隔离。
- **FR-8 工具栏**: 支持标题、刷新、密度、全屏、列设置、排序/筛选入口、创建按钮及左侧/右侧/额外插槽；操作列 `action/actions` 不进入排序和筛选项。
- **FR-9 兼容性**: 保留现有 ProTable 的主要事件与实例 API，包括 `reload`、`setColumns`、`setSearch`、`setForm`、`setPagination`、`setTableData`、`setLoading`、`setSelectedRowKeys`、`setSelectedRows`、`setRowSelection`、`setColumnsState`。
- **FR-10 示例与文档**: 在 playground 提供可运行的基础、request、查询、选择、列设置/列宽、工具栏示例；记录与 v1 的已知差异和后续迁移顺序。

## Non-Functional Requirements
- **NFR-1 类型安全**: 列定义、request 返回值、分页、排序、选择和暴露方法具备 TypeScript 类型；不得用大面积 `any` 规避核心状态类型。
- **NFR-2 测试**: 为请求/分页、查询自适应、选择、列状态迁移、列宽持久化和关键兼容方法提供单元或组件测试；关键交互可在 playground 通过浏览器验证。
- **NFR-3 性能**: 使用 TanStack Table 的状态模型和计算缓存，避免每次渲染复制全部列；大数据量和横向滚动下不引入明显逐行深拷贝。
- **NFR-4 可维护性**: 将列转换、请求状态、选择、列偏好、查询网格和工具栏拆成职责单一的模块；单个实现文件避免重新膨胀为千行组件。
- **NFR-5 可访问性**: 按钮、输入、复选框、弹层和分页具备可访问名称、键盘操作和焦点状态；图标按钮提供 `aria-label` 或 Tooltip。
- **NFR-6 样式隔离与主题**: 使用统一的 CSS 变量和语义色；组件库类名与 Tailwind 生成方式不得要求宿主扫描 `node_modules` 才能获得基础样式。
- **NFR-7 发布兼容**: 构建产物包含 JS、类型声明和所需 CSS；外部化 Vue、TanStack、reka-ui、VueUse 等 peer/runtime 依赖，避免重复打包 Vue。

## Constraints
- **Technical**: Vue 3.5+、TypeScript、Vite 8、Tailwind CSS v4、`@tanstack/vue-table` v8、reka-ui/shadcn-vue；遵循仓库现有 pnpm workspace 和 changeset 发布方式。
- **Technical**: 当前仓库根 packageManager 为 pnpm 9，P108 使用 pnpm 10；不得仅为对齐版本而进行无关的锁文件升级。
- **Business**: 不引入 P108 专用请求响应结构、权限指令或业务文案作为默认行为。
- **Dependencies**: shadcn-vue 组件必须复制/落地到 ui-lib 内并改为库内别名；不能直接 import P108 应用源码。
- **Scope**: 本规格的“完成”指首批 ProTable 垂直切片及工程底座完成，不代表全部 Procomponent 已完成 v2 迁移。

## Assumptions
- “复刻 Procomponent”按组件分批实施，优先 ProTable；其余组件保留 v1 并在后续批次替换。
- 对外 API 以兼容现有 ProTable 为主；视觉和 DOM 允许按 shadcn 风格调整。
- v2 可以要求业务项目引入一次组件库样式；具体入口在实施时根据当前 `style.css` 和构建验证确定。
- 旧 ProTable 中依赖 Naive UI 原生透传的少数属性可列入差异清单，不作为本批次必须逐项兼容的范围。
- P108 验证可在后续单独进行，不在本批次修改 P108 的依赖或页面。

## Acceptance Criteria

### AC-1: v2 工程可独立构建
- **Type**: `rule`
- **Given**: 干净安装依赖后的 ui-lib workspace
- **When**: 执行 Procomponent 的类型检查、单元测试和生产构建
- **Then**: 命令成功，产物包含入口 JS、类型声明和可用 CSS，且 Vue 未被重复打入运行时包
- **Pass Condition**: 三项命令退出码均为 0；检查 dist 与构建配置有对应证据
- **Evidence**: 命令输出、构建产物清单、package exports 与 external 配置

### AC-2: ProTable 核心数据链路可用
- **Type**: `rule`
- **Given**: 静态数据列配置和返回 `{ list/data, total }` 的 request 示例
- **When**: 首次加载、查询、重置、翻页、改变 pageSize、刷新和修改 params
- **Then**: 数据、loading、总数和分页状态正确，请求参数与触发次数符合明确契约，无重复无限请求
- **Pass Condition**: 自动化测试覆盖并通过上述路径，playground request 示例可操作
- **Evidence**: Vitest 结果、请求参数断言、浏览器操作记录或截图

### AC-3: 查询区与现有列配置兼容
- **Type**: `rule`
- **Given**: 含 text、digit、select、date、daterange、cascader、hideInSearch 和自定义字段的 columns
- **When**: 渲染查询区、提交/重置、调用 setSearch/setForm，并改变容器宽度
- **Then**: 字段与值正确映射，隐藏字段不进入查询区，gridCols 显式配置优先，自动列数随容器宽度变化，搜索/重置事件保持兼容
- **Pass Condition**: 相关组件测试和容器尺寸测试通过，playground 示例无未实现字段错误
- **Evidence**: 测试断言、示例页面验证记录

### AC-4: 选择与实例 API 保持兼容
- **Type**: `rule`
- **Given**: 带 rowKey 和选择列的 ProTable
- **When**: 单选、全选当前页、清空、跨页加载，并调用全部现有实例方法
- **Then**: checkedRowKeys、selectedRows、rowSelectionState 与页面行为一致；setTableData/setPagination/setLoading/setColumns 等方法可调用且状态生效
- **Pass Condition**: 实例方法均有类型与运行时覆盖，未暴露方法缺失；选择测试通过
- **Evidence**: ProTableInstance 类型、组件测试和类型检查结果

### AC-5: 列偏好和列宽持久化可用
- **Type**: `rule`
- **Given**: 配置唯一 `columnStorageKey` 的两个表格，以及调整列顺序、隐藏、固定、列宽后的状态
- **When**: 刷新页面、恢复默认、修改代码中的列声明顺序，并让两个表格同时存在
- **Then**: 偏好按 key 隔离并恢复；声明顺序一致的旧缓存可跟随代码列顺序；列宽可拖拽、双击复位、持久化，重置可清除用户状态
- **Pass Condition**: 列状态迁移与列宽存储测试通过，浏览器刷新后行为可复现
- **Evidence**: localStorage 测试、列算法测试、playground 操作记录

### AC-6: 工具栏及基础交互完整
- **Type**: `rule`
- **Given**: 启用标题、刷新、密度、全屏、列设置、排序/筛选和创建操作的 ProTable
- **When**: 使用各工具栏控件及插槽，打开弹层并键盘操作
- **Then**: 控件状态与表格一致；action/actions 不参与排序/筛选；按钮有可访问名称，弹层有关闭和焦点行为，插槽可渲染
- **Pass Condition**: 组件测试覆盖核心状态，浏览器键盘/鼠标走查无阻断问题
- **Evidence**: 测试结果、可访问性走查记录、示例截图

### AC-7: 代码可维护且无业务耦合
- **Type**: `rubric`
- **Dimension**: 模块边界、类型安全和业务隔离
- **Scale**: 1-5
- **Anchors**: 1 = 大量复制粘贴和 any，请求/存储/业务逻辑混杂；3 = 已拆分主要模块但仍有明显重复或类型缺口；5 = 列、请求、选择、偏好、查询和 UI 职责清晰，核心类型完整，无 P108 业务接口耦合
- **Pass Threshold**: >= 4
- **Evidence**: 代码结构、类型检查、依赖清单和独立代码审查

### AC-8: 视觉与文档达到可验收状态
- **Type**: `rubric`
- **Dimension**: shadcn 视觉一致性、响应式和示例完整度
- **Scale**: 1-5
- **Anchors**: 1 = 仅能显示表格，样式错乱或示例缺失；3 = 主要功能可用但间距、密度、空/加载态和窄屏表现不一致；5 = 视觉统一、状态完整、playground 可覆盖主要场景，并明确 v1 差异与后续批次
- **Pass Threshold**: >= 4
- **Evidence**: playground 截图/浏览器验证、样式入口说明和差异清单

## Open Questions
- [ ] v2 是否继续复用 `@banmao/hooks` 的请求/高度逻辑，还是在 procomponent 内部保持独立？实施时以依赖最小和避免循环依赖为原则确定。
- [ ] 固定列采用 CSS sticky 还是 TanStack 列固定状态配合 sticky？首批需通过横向滚动验证后确定。
- [ ] 列宽持久化是否并入现有 `ColumnSettingState`，还是独立 storage key？为兼容旧列设置缓存，优先新增独立字段或独立 key，避免破坏 v1 状态。
- [ ] 后续 ProForm 等组件是逐步替换同名导出，还是增加 `v2` 子路径？本批次保留现有主入口行为，具体发布切换在全部组件迁移前另行确认。
