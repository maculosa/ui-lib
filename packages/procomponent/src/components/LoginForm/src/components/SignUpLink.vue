<script setup lang="ts">
import type { SignUpLinkProps } from '../types';

defineOptions({
  name: 'SignUpLink',
})

const { url } = defineProps<SignUpLinkProps>()
</script>

<template>
  <div class="bm:mt-4 bm:text-center bm:text-sm bm:dark:text-gray-300">
    还没有账号？
    <a class="bm:underline bm:text-blue-500" :href="url">立即注册</a>
  </div>
</template>
