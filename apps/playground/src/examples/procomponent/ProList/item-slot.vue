<script setup lang="ts">
import { ProList } from '@banmao/procomponent'
import { NBadge, NButton, NTag } from 'naive-ui'
import { computed, ref } from 'vue'

interface Notice {
  id: number
  title: string
  desc: string
  tag?: string
  tagType?: 'info' | 'warning'
}

const source: Notice[] = [
  { id: 1, title: '版本发布完成', desc: 'ProComponent 0.8.3 已发布到 npm', tag: '发布', tagType: 'info' },
  { id: 2, title: '审批待处理', desc: '有 2 条采购申请等待你审批', tag: '待办', tagType: 'warning' },
  { id: 3, title: '成员变更', desc: '林晓加入了「数据平台」项目组' },
  { id: 4, title: '周报已生成', desc: '本周团队周报已自动生成，可前往查看' },
]

const cleared = ref(false)
const data = computed(() => (cleared.value ? [] : source))
</script>

<template>
  <div>
    <div class="mb-3 flex justify-end">
      <NButton size="small" quaternary @click="cleared = !cleared">
        {{ cleared ? '恢复数据' : '清空数据' }}
      </NButton>
    </div>
    <ProList :data="data" :pagination="false" split>
      <template #item="{ item, index }">
        <div class="flex items-start gap-3">
          <NBadge :value="index + 1" type="info" />
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="font-medium">{{ item.title }}</span>
              <NTag v-if="item.tag" size="small" :type="item.tagType">
                {{ item.tag }}
              </NTag>
            </div>
            <p class="mt-1 text-xs opacity-60">
              {{ item.desc }}
            </p>
          </div>
        </div>
      </template>
      <template #empty>
        <div class="py-6 text-center">
          <p class="text-sm opacity-60">
            消息都处理完了
          </p>
          <NButton class="mt-3" size="small" tertiary @click="cleared = false">
            恢复数据
          </NButton>
        </div>
      </template>
    </ProList>
  </div>
</template>
