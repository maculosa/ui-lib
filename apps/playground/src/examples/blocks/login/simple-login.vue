<script setup lang="ts">
import { NSpin } from 'naive-ui'
import { Login } from '@banmao/blocks'
import type { LoginProps } from '@banmao/blocks'
import { useDemoLogin } from './useDemoLogin'
import Logo from './logo.vue'

const loginProps: LoginProps = {
  layout: 'simple',
  title: 'Login',
  subTitle: 'Login to your account',
  signUpUrl: '/signup',
  forgotUrl: '/forgot',
}

const { loading, pendingText, handleFinish, handleError, handleWechatFinish, handleDemoLink } =
  useDemoLogin()
</script>

<template>
  <div class="login-demo" @click.capture="handleDemoLink">
    <NSpin :show="loading" :description="pendingText" size="large">
      <Login
        v-bind="loginProps"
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
