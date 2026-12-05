# @banmao/procomponent

基于 Naive UI 封装的高级组件库，旨在帮助开发者快速搭建企业级中后台应用。

## 特性

- 🚀 开箱即用的高级组件
- 💪 基于 Naive UI，享受其完善的基础组件能力
- 📦 支持按需加载，减小打包体积
- 🎨 继承 Naive UI 的主题系统

## 安装

```bash
# 安装 naive-ui
pnpm add naive-ui

# 安装 @banmao/procomponent
pnpm add @banmao/procomponent
```

## 使用

```ts
import { createApp } from 'vue'
import { 
  ProLayout,
  ProTable,
  ProForm,
  DrawerForm,
  ModalForm
} from '@banmao/procomponent'

const app = createApp()

// 注册需要使用的组件
app.use(ProLayout)
app.use(ProTable)
app.use(ProForm)
app.use(DrawerForm)
app.use(ModalForm)
```

## v2 实验入口（ProTable）

v2 使用 TanStack Table、Tailwind CSS 和 shadcn-vue/reka-ui，与 v1 的 Naive UI 实现共存。当前仅交付 ProTable 垂直切片，其他组件仍从主入口使用 v1。

```ts
import { ProTableV2 } from '@banmao/procomponent/v2'
import '@banmao/procomponent/v2/style.css'
```

```vue
<ProTableV2
  row-key="id"
  :columns="columns"
  :request="request"
  :search="{ gridCols: 3 }"
  :toolbar="{ refresh: true, density: true, columnSetting: true, fullscreen: true }"
  :pagination="{ pageSize: 10 }"
  column-storage-key="user-list"
/>
```

request 参数保持 v1 约定：`{ ...params, ...searchModel, current, pageSize }`，响应支持 `{ data, total }` 或 `{ list, total }`。实例通过 ref 暴露 `reload`、`setSearch`、`setForm`、`setColumns`、`setPagination`、`setTableData`、`setLoading`、选择及列设置方法。

已知差异：

- 查询区的日期、级联控件当前为轻量原生实现；复杂远程树、日期时间范围快捷面板尚未完全对齐 v1。
- 列顺序调整使用面板中的上移/下移按钮，未提供 v1 的拖拽排序。
- 跨页选择默认只保留当前数据页可解析的行；开启 `preserveSelectedRowKeys` 可保留 key，但不会伪造旧页的 selectedRows。
- v2 使用独立 `bm-*` 主题变量和 `bm:` Tailwind 前缀；可在 `.bm-v2` 或 `.bm-v2-portal` 上覆盖。
- 主入口与 v1 的样式、行为不变；后续组件的 v2 迁移和导出方式将分批确定。

## 组件列表

- DrawerForm - 抽屉表单组件
- ModalForm - 弹窗表单组件
- ProForm - 表单组件
- ProLayout - 布局组件
- ProTable - 表格组件
- ProText - 文本组件
- ProDescriptions - 描述列表组件
- ProList - 列表组件
- Tour - 漫游式引导组件
- Watermark - 水印组件

## 文档

访问 [ProComponent 文档](https://procomponent.banmao.cc/) 了解更多使用细节。

## License

[MIT](./LICENSE)