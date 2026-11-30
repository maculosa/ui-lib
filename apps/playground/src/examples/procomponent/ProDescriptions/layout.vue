<script setup lang="ts">
import { ProDescriptions, type ProDescriptionsColumn } from '@banmao/procomponent'

const data = {
  task: 'ProDescriptions 文档补全',
  module: 'ProComponent',
  assignee: 'banmao',
  priority: '高',
  progress: '100%',
  remark: '补充中英文文档与交互示例，覆盖基础用法、自定义渲染与布局透传。',
}

const columns: ProDescriptionsColumn[] = [
  { title: '任务', key: 'task' },
  { title: '所属模块', key: 'module' },
  { title: '负责人', key: 'assignee' },
  { title: '优先级', key: 'priority' },
  { title: '进度', key: 'progress' },
  { title: '备注', key: 'remark', span: 3 },
]
</script>

<template>
  <div class="space-y-8">
    <ProDescriptions
      title="bordered + 三列 + label 右对齐"
      :column="3"
      size="small"
      bordered
      label-placement="left"
      label-align="right"
      :columns="columns"
      :data="data"
    />
    <ProDescriptions
      title="label 顶部 + 自定义分隔符"
      :column="2"
      label-placement="top"
      separator="："
      :columns="columns"
      :data="data"
    />
  </div>
</template>
