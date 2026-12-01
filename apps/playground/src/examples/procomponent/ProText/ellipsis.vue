<script setup lang="ts">
import { ProText } from '@banmao/procomponent'

const text = '《且听风吟》是村上春树的第一部长篇小说，1979 年 6 月发表于《群像》杂志。小说以第一人称展开，讲述「我」在大学暑假回到故乡，与「鼠」和酒吧老板「杰」度过的一个夏天。'
</script>

<template>
  <div style="display: grid; gap: 12px; max-width: 420px;">
    <ProText :text="text" ellipsis copyable />
    <ProText :text="text" ellipsis copyable :line-clamp="2" />
    <ProText :text="text" ellipsis copyable :line-clamp="3" />
  </div>
</template>
