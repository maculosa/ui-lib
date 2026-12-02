<script setup lang="ts">
import { cn } from '@/utils';
import type { LoginCardProps } from '../types';

const { title, description, shadow, rounded, border, class: className } = defineProps<LoginCardProps>()

const baseStyles = [
    'backdrop-blur-4',
    'text-card-foreground',
    'bm:mx-auto',
    'bm:max-w-sm',
    'bm:bg-zinc-50/60',
    'bm:dark:bg-zinc-800/60',
    'bm:backdrop-blur-[2px]'
]
</script>

<template>
    <div :class="cn(
        baseStyles,
        {
            'bm:shadow-xl': shadow ?? false,
            'bm:rounded-xl': rounded ?? false,
            'bm:border': border ?? false
        },
        className
    )">
        <div :class="cn('bm:flex bm:flex-col bm:gap-y-1.5 bm:p-6')">
            <h3 class="bm:font-semibold bm:tracking-tight bm:text-2xl bm:dark:text-gray-100">
                {{ title }}
            </h3>
            <p v-if="description" class="bm:text-sm bm:dark:text-gray-300">
                {{ description }}
            </p>
        </div>
        <div class="bm:p-6 bm:pt-0" aria-live="polite">
            <slot />
        </div>
    </div>
</template>