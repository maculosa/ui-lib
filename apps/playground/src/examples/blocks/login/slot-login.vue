<script setup lang="ts">
import { Login } from '@banmao/blocks'
import type { LoginProps } from '@banmao/blocks'
import { useDemoLogin } from './useDemoLogin'
import Logo from './logo.vue'
import LoginForm from './LoginForm.vue'

const loginProps: LoginProps = {
  layout: 'column',
  title: 'Login',
  subTitle: 'Login to your account',
  signUpUrl: '/signup',
  forgotUrl: '/forgot',
  bgImageUrl:
    'https://images.unsplash.com/photo-1745613184657-3c8dcd5f079a?q=80&w=5340&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  imagePosition: 'left',
}

const { handleDemoLink } = useDemoLogin()
</script>

<template>
  <div class="login-demo" @click.capture="handleDemoLink">
    <Login v-bind="loginProps">
      <template #logo>
        <Logo />
      </template>
      <LoginForm />
    </Login>
  </div>
</template>

<style scoped>
.login-demo {
  min-height: 100svh;
}
</style>
