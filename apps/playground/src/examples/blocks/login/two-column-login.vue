<script setup lang="ts">
import { NSpin } from 'naive-ui'
import { Login } from '@banmao/blocks'
import type { LoginProps } from '@banmao/blocks'
import { useDemoLogin } from './useDemoLogin'
import Logo from './logo.vue'

const loginProps: LoginProps = {
  layout: 'column',
  title: 'Login',
  subTitle: 'Login to your account',
  signUpUrl: '/signup',
  forgotUrl: '/forgot',
  bgImageUrl:
    'https://images.unsplash.com/photo-1745613184657-3c8dcd5f079a?q=80&w=5340&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  actions: [
    {
      name: 'Weixin',
      label: '微信登录',
      config: {
        appid: '123456',
        scope: 'snsapi_userinfo',
      },
    },
  ],
}

const { loading, pendingText, handleFinish, handleError, handleWechatFinish, handleDemoLink } =
  useDemoLogin()
</script>

<template>
  <div class="login-demo" @click.capture="handleDemoLink">
    <NSpin :show="loading" :description="pendingText" size="large">
      <Login
        v-bind="loginProps"
        imagePosition="left"
        @finish="handleFinish"
        @error="handleError"
        @wechat-finish="handleWechatFinish"
      >
        <template #logo>
          <Logo />
        </template>
      </Login>
    </NSpin>
  </div>
</template>

<style scoped>
.login-demo {
  min-height: 100svh;
}
</style>
