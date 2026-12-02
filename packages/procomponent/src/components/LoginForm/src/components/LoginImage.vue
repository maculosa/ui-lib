<script setup lang="ts">
defineOptions({
    name: 'LoginImage'
})

interface Props {
    /** 需要展示的图片地址 */
    src: string
}

const props = defineProps<Props>()
</script>

<template>
    <img :src="props.src" :alt="`登录界面背景图 - ${props.src}}`" loading="lazy"
        class="bm:absolute bm:inset-0 bm:h-full bm:w-full bm:object-cover bm:dark:brightness-[0.6] bm:dark:grayscale-[0.4]" />
</template>
