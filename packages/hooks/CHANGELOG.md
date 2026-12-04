# @banmao/hooks

## 0.0.9

### Patch Changes

- - fix(hooks): 补齐依赖声明、外部化与类型定义

## 0.0.8

### Patch Changes

- 261a471: refactor(useList): replace || with ?? for pagination config defaults …

## 0.0.7

### Patch Changes

- feat(useList): add pagination configuration support

## 0.0.6

### Patch Changes

- refactor(hooks): 优化 useAsyncData 类型定义和参数处理

  移除函数参数的多余类型约束，使类型更简洁
  添加 options 参数的可选标记并提供默认值处理

## 0.0.5

### Patch Changes

- chore(hooks): 移除 echarts 和 vue-echarts 依赖

  从 devDependencies 和 peerDependencies 中移除了 echarts 和 vue-echarts 相关依赖配置,
  清理了不再使用的图表组件依赖项。

## 0.0.4

### Patch Changes

- feat(hooks): add useTableHeight hooks

## 0.0.3

### Patch Changes

- feat: 新增 handleSortChange 函数
