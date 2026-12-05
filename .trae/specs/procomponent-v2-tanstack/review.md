# ProComponent v2 ProTable 垂直切片审查记录

## 审查范围

- 用户目标：在独立 `v2` 分支使用 TanStack Table、Tailwind CSS、shadcn-vue/reka-ui 复刻 ProTable，参考 P108 admin-v2，不修改 P108。
- 本批范围：工程底座、v2 基础组件、ProTableV2 垂直切片、playground、文档和 changeset；不包含 ProForm/ProLayout/ProTabs 等其他组件迁移。
- 审查产物：`packages/procomponent/src/v2/**`、`tests/v2-*.test.ts`、构建入口、示例和 README。
- 审查方式：R1/R2/R3 为不同上下文的只读独立代码审查；浏览器验证使用真实 Chromium 页面。实现者自测不作为最终独立通过依据。

## 检查点

- [x] AC-1：`@banmao/procomponent/v2` 与 `./v2/style.css` 可构建，v1 主入口和源码未改变。证据：多入口构建、external 检查、v1 目录无 diff。
- [x] AC-2：request 参数、响应归一化、竞态防护、分页、排序、params/searchModel 优先级和错误态有测试；浏览器验证查询、翻页和排序。
- [x] AC-3：查询字段过滤/排序、默认模型、空值清理、响应式网格、formRender/searchRender、提交/重置和外部模型同步有证据。复杂控件完整度作为已知差异，不宣称完全兼容。
- [x] AC-4：单选、全选、受控选择、跨页 prune/preserve 和实例选择方法有测试。
- [x] AC-5：列顺序/显隐/fixed、声明快照迁移、损坏缓存、key 隔离、列宽 min/max/双击复位/持久化有算法与组件测试；真实鼠标拖拽、刷新前存储和右侧固定列经浏览器验证。
- [x] AC-6：工具栏、全屏、密度、排序/筛选、创建事件、常用插槽及 Escape 焦点恢复有测试或浏览器证据；导入/导出/打印等未逐项实测，仅保留入口，不作为完整业务验收。
- [x] AC-7：主要 v1 props、事件、插槽和实例方法名称已对齐；真实 `InstanceType` 可调用 expose API，错误 props 类型被拒绝。完整 Naive UI 类型逐项等价不在本批结论内。
- [x] AC-8：库内相对路径、无 P108 耦合、无直接 Naive UI 依赖；类型检查、测试和构建通过。
- [x] AC-9：新增示例可访问且无 console error，README 与 changeset 已说明实验入口和差异。
- [x] AC-10：最终 `pnpm test` 通过 21 文件/263 项，`pnpm typecheck` 全 6 个 workspace 项目通过，Procomponent build、site build 与此前 `pnpm play:build` 成功。

## 发现与处置

| 轮次 | 发现 | 严重度 | 处置 |
|---|---|---|---|
| R1 | params 同名更新被旧查询值覆盖；表头 display 列不可排序；无 declaredOrder 的外部列顺序失效；ref 类型缺少 expose | P1 | 已物化为 I-1～I-4 并补回归 |
| R1 | 本地筛选页码越界；destructive-foreground token 缺失 | P2 | 已物化为 I-5/I-6 并修复 |
| R2 | defaultValue 覆盖受控模型/当前 params；reset 使用挂载时 params；宽泛类型断言削弱 props；部分 order 丢列 | P1/P2 | 已补 I-1/I-3/I-4 修复与测试 |
| 浏览器走查 | trigger 聚焦时 Escape 不关闭排序面板 | P2 | 已物化为 I-7，三个面板统一修复 |
| 证据核对 | 路由名 key 回退、多表警告和列宽边界缺少实现/证据 | P2 | 已物化为 I-8，并补 min/max、插槽、全选、自定义查询测试 |
| R3 | searchModel watcher 中 defaultValue 最后合并，仍覆盖外部模型 | P1 | 已修正合并顺序并补 controlled searchModel 测试 |

## 已知限制（非阻断，需后续批次处理）

1. 日期/日期范围、cascader/treeSelect 为轻量原生实现，复杂快捷面板、远程树和 Naive UI 专有 props 尚未完全对齐。
2. 列顺序设置使用上移/下移，不是 v1 的拖拽排序。
3. `preserveSelectedRowKeys` 保留 key，但跨页旧行的 `selectedRows` 不会伪造。
4. 未对所有基础浮层、暗色主题、移动端和全部工具栏业务入口做逐项目视觉/交互验收；不能据此宣称这些区域达到完整设计系统验收。
5. 本批仅迁移 ProTable，其他 ProComponent 仍由 v1 主入口提供。

## Review History

### R1 — fail

- 独立审查确认无 P0/打包阻断，但报告 4 个 P1 和 2 个 P2。
- 已返回 Implement，创建 I-1～I-6。

### R2 — fail

- 确认 accessor 排序、列状态和 expose 方向已修复，但发现查询优先级、reset、props 类型和部分 order 的剩余问题。
- 已返回 Implement，继续修复 I-1/I-3/I-4。

### R3 — fail

- 确认 params/reset、props/reload 和 missing 列未见阻断；发现 searchModel watcher 的最后一个覆盖顺序问题。
- 已修正并新增测试，进入最终复核。

### R4 — fail

- 发现 remote/itemCount 数据被二次切片、普通 interface 行类型不兼容、空查询值被同名 params 恢复三项问题。
- 已物化为 I-9 并补回归；R4 时仓库测试 21 文件/261 项、全 workspace typecheck 通过。

### R5 — pass

- 全新只读审查确认 I-9 三项修复成立，未发现新的可证实 P0/P1 数据或类型阻断；普通 interface 行内存类型检查 0 诊断。
- 审查员复核相关测试 25/25 通过、`pnpm run typecheck` 通过；全量测试与构建由实现者在最终交付前执行。
- 结论：本批 ProTableV2 垂直切片通过独立审查。已知限制继续保留，不视为完全兼容 v1 或完成全部 ProComponent 迁移。
