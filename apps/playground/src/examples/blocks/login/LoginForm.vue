<script setup lang="ts">
import {
  NForm,
  NFormItem,
  NInput,
  NButton,
  useMessage,
  type FormInst,
  type FormRules,
} from 'naive-ui'
import { reactive, ref } from 'vue'
import { t } from '@/locales'
import { DEMO_LOGIN_DELAY } from './useDemoLogin'

const formData = reactive({
  email: '',
  password: '',
})

const rules: FormRules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: ['blur', 'input'] },
    { type: 'email', message: '邮箱格式不正确', trigger: ['blur', 'input'] },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' },
  ],
}

const loginFormRef = ref<FormInst | null>(null)
const loading = ref(false)
const message = useMessage()

async function handleLogin() {
  if (loading.value || !loginFormRef.value) return
  try {
    await loginFormRef.value.validate()
  } catch {
    message.error(t('blocks.demoLoginInvalid'))
    return
  }
  loading.value = true
  await new Promise(resolve => setTimeout(resolve, DEMO_LOGIN_DELAY))
  loading.value = false
  message.success(t('blocks.demoLoginSuccess', { name: formData.email }))
}
</script>

<template>
  <NForm ref="loginFormRef" :model="formData" :rules="rules">
    <NFormItem label="邮箱" path="email">
      <NInput
        v-model:value="formData.email"
        placeholder="eho@banmao.cc"
        :disabled="loading"
        @keyup.enter="handleLogin"
      />
    </NFormItem>
    <NFormItem label="密码" path="password">
      <NInput
        v-model:value="formData.password"
        placeholder="请输入密码"
        type="password"
        :disabled="loading"
        @keyup.enter="handleLogin"
      />
    </NFormItem>
    <NFormItem>
      <NButton block type="primary" :loading="loading" :disabled="loading" @click="handleLogin">
        登录
      </NButton>
    </NFormItem>
  </NForm>
</template>
