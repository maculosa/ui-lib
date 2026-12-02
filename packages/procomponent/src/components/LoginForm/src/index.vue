<script setup lang="ts">
import { ProForm } from '@/components/ProForm';
import type { LoginFormProps, LoginFormSlots } from './types';
import LoginCard from './components/LoginCard.vue';
import { cn } from '@/utils';
import SignUpLink from './components/SignUpLink.vue';
import PrivacyPolicy from './components/PrivacyPolicy.vue'
import LoginImage from './components/LoginImage.vue';

defineOptions({
  name: 'LoginForm',
})

const slots = defineSlots<LoginFormSlots>()

const { schema = [], title, type = 'simple', description, class: cls, signUpUrl, bgImageUrl, imageReverse = false } = defineProps<LoginFormProps>()

const emit = defineEmits(['finish'])

const handleSubmit = (data: Record<string, any>) => {
  emit('finish', data)
}

</script>

<template>
  <div v-if="type === 'column'" :class="cn(
      'bm:grid bm:min-h-svh bm:lg:grid-cols-2'
    )">
    <div :class="cn(
      'bm:flex bm:flex-col bm:gap-4 bm:p-6 bm:md:p-10',
      'bm:bg-cover',
      {
        'bm:lg:order-2': imageReverse
      }
    )">
      <div v-if="slots.logo" class="bm:absolute bm:top-4 bm:left-4 bm:z-10">
        <slot name="logo"></slot>
      </div>
      <div class="bm:flex bm:flex-1 bm:items-center bm:justify-center">
        <div class="bm:w-full bm:max-w-xs">
          <slot v-if="slots.default"></slot>
          <LoginCard v-else :title="title" :description="description" shadow rounded>
            <ProForm :columns="schema" mode="login" @submit="handleSubmit" />
            <SignUpLink v-if="signUpUrl" :url="signUpUrl" />
          </LoginCard>
        </div>
      </div>
    </div>
    <div :class="cn('bm:relative bm:bg-gray-200 bm:hidden bm:lg:block!',
      {
        'bm:lg:order-1': imageReverse
      }
    )">
      <LoginImage :src="bgImageUrl || ''" />
    </div>
  </div>

  <div v-else :class="cn(
    'bm:relative bm:flex bm:min-h-svh bm:flex-col bm:items-center bm:justify-center bm:p-6 bm:md:p-10',
    'bm:bg-cover',
    cls
  )" :style="bgImageUrl && {
    backgroundImage: `url(${bgImageUrl})`,
  }">
    <div v-if="slots.logo" class="bm:absolute bm:top-4 bm:left-4 bm:z-10">
      <slot name="logo"></slot>
    </div>

    <div v-if="type === 'card'" class="bm:absolute bm:top-0 bm:w-full bm:h-full bm:z-0 bm:bg-gray-50/60 bm:dark:bg-gray-900/60 bm:backdrop-blur-[4px]"></div>

    <div v-if="type === 'card'" class="bm:w-full bm:max-w-sm bm:md:max-w-3xl bm:flex bm:justify-center bm:items-center">
      <div class="bm:flex bm:flex-col bm:gap-6">
        <div
          class="bm:grid bm:p-0 bm:md:grid-cols-2 bm:rounded-md bm:overflow-hidden bm:bg-zinc-50/60 bm:dark:bg-zinc-800/60 bm:backdrop-blur-md">
          <slot v-if="slots.default"></slot>
          <LoginCard v-else class="bm:bg-transparent" :title="title" :description="description">
            <ProForm :columns="schema" mode="login" @submit="handleSubmit" />
            <SignUpLink v-if="signUpUrl" :url="signUpUrl" />
          </LoginCard>
          <div class="bm:relative bm:hidden bm:bg-gray-100 bm:dark:bg-zinc-800 bm:md:block!">
            <LoginImage :src="bgImageUrl || ''" />
          </div>
        </div>
        <PrivacyPolicy v-if="serviceUrl || privacyUrl" :service="serviceUrl" :privacy="privacyUrl" />
      </div>
    </div>
    <template v-else>
      <slot v-if="slots.default"></slot>
      <LoginCard v-else :title="title" :description="description" shadow rounded>
        <ProForm :columns="schema" mode="login" @submit="handleSubmit" />
        <SignUpLink v-if="signUpUrl" :url="signUpUrl" />
      </LoginCard>
    </template>
  </div>

  <!-- <div v-else="type === 'simple'" :class="cn(
    'bm:relative bm:flex bm:h-screen bm:w-full bm:items-center bm:justify-center',
    'bm:bg-gradient-to-br bm:from-zinc-800 bm:from-[35%] bm:to-white bm:bg-cover',
    cls
  )" :style="bgImageUrl && {
    backgroundImage: `url(${bgImageUrl})`,
  }">
    <div v-if="slots.logo" class="bm:absolute bm:z-10 bm:top-4 bm:left-4">
      <slot name="logo"></slot>
    </div>

  </div> -->
</template>
