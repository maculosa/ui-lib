<script setup lang="ts">
import {
  NButton,
  NCheckbox,
  NForm,
  NFormItem,
  NFormItemGi,
  NGrid,
  NInput,
  useMessage,
  type FormInst,
  type FormRules,
} from 'naive-ui'
import { computed, reactive, ref } from 'vue'
import { t } from '@/locales'
import RegisterSuccess from './RegisterSuccess.vue'
import { useDemoRegister } from './useDemoRegister'

const message = useMessage()
const formRef = ref<FormInst | null>(null)
const form = reactive({
  name: '',
  company: '',
  email: '',
  password: '',
  agreement: false,
})

const { submitting, done, submittedName, register, reset } = useDemoRegister()

const rules = computed<FormRules>(() => ({
  name: [
    {
      required: true,
      message: t('blocks.register.workspaceNameRequired'),
      trigger: ['blur', 'input'],
    },
  ],
  company: [
    { required: true, message: t('blocks.register.companyRequired'), trigger: ['blur', 'input'] },
  ],
  email: [
    { required: true, message: t('blocks.register.emailRequired'), trigger: ['blur', 'input'] },
    { type: 'email', message: t('blocks.register.emailInvalid'), trigger: ['blur', 'input'] },
  ],
  password: [
    { required: true, message: t('blocks.register.passwordRequired'), trigger: ['blur', 'input'] },
    {
      pattern: /^(?=.*[A-Za-z])(?=.*\d).{8,24}$/,
      message: t('blocks.register.workspacePasswordPattern'),
      trigger: 'blur',
    },
  ],
  agreement: [
    {
      validator: (_rule, value) => value === true,
      message: t('blocks.register.agreementRequired'),
      trigger: 'change',
    },
  ],
}))

async function handleSubmit() {
  if (submitting.value || !formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    message.error(t('blocks.register.invalid'))
    return
  }
  await register({ name: form.name.trim(), email: form.email.trim() })
}

function handleReset() {
  reset()
  form.name = ''
  form.company = ''
  form.email = ''
  form.password = ''
  form.agreement = false
}
</script>

<template>
  <RegisterSuccess v-if="done" :name="submittedName" @reset="handleReset" />

  <div v-else class="slot-reg">
    <header class="slot-head">
      <span class="slot-badge bm-mono-label">TEAM · WORKSPACE</span>
      <h1>{{ t('blocks.register.workspaceTitle') }}</h1>
      <p>{{ t('blocks.register.workspaceSubtitle') }}</p>
    </header>

    <NForm
      ref="formRef"
      :model="form"
      :rules="rules"
      label-placement="top"
      :show-require-mark="false"
      @keyup.enter="handleSubmit"
    >
      <NGrid cols="1 s:2" responsive="screen" :x-gap="12">
        <NFormItemGi :label="t('blocks.register.workspaceNameLabel')" path="name">
          <NInput
            v-model:value="form.name"
            :placeholder="t('blocks.register.workspaceNamePlaceholder')"
            :disabled="submitting"
          />
        </NFormItemGi>
        <NFormItemGi :label="t('blocks.register.companyLabel')" path="company">
          <NInput
            v-model:value="form.company"
            :placeholder="t('blocks.register.companyPlaceholder')"
            :disabled="submitting"
          />
        </NFormItemGi>
      </NGrid>

      <NFormItem :label="t('blocks.register.emailLabel')" path="email">
        <NInput
          v-model:value="form.email"
          :placeholder="t('blocks.register.workspaceEmailPlaceholder')"
          :disabled="submitting"
        />
      </NFormItem>
      <NFormItem :label="t('blocks.register.passwordLabel')" path="password">
        <NInput
          v-model:value="form.password"
          type="password"
          show-password-on="click"
          :placeholder="t('blocks.register.workspacePasswordPlaceholder')"
          :disabled="submitting"
        />
      </NFormItem>

      <NFormItem path="agreement" class="slot-agreement">
        <NCheckbox v-model:checked="form.agreement" :disabled="submitting">
          {{ t('blocks.register.agreePrefix') }}
          <a href="/terms" @click.stop>{{ t('blocks.register.terms') }}</a>
          {{ t('blocks.register.agreeAnd') }}
          <a href="/privacy" @click.stop>{{ t('blocks.register.privacy') }}</a>
        </NCheckbox>
      </NFormItem>

      <NButton
        block
        size="large"
        type="primary"
        :loading="submitting"
        :disabled="submitting"
        @click="handleSubmit"
      >
        {{ submitting ? t('blocks.register.submitting') : t('blocks.register.workspaceSubmit') }}
      </NButton>
    </NForm>

    <p class="slot-hint">{{ t('blocks.register.demoHint') }}</p>
    <p class="slot-switch">
      {{ t('blocks.register.haveAccount') }}
      <a href="/signin">{{ t('blocks.register.signIn') }}</a>
    </p>
  </div>
</template>

<style scoped>
.slot-head {
  margin-bottom: 22px;
}

.slot-badge {
  display: inline-flex;
  padding: 4px 10px;
  border: 1px solid var(--color-divider);
  border-radius: 999px;
  color: var(--color-primary);
}

.slot-head h1 {
  margin: 14px 0 0;
  font-family: var(--font-serif);
  font-size: 30px;
  font-weight: 400;
  letter-spacing: 0.01em;
  color: var(--color-foreground);
}

.slot-head p {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--color-foreground-secondary);
}

.slot-reg :deep(.n-form-item-label) {
  font-size: 12.5px;
  color: var(--color-foreground-secondary);
}

.slot-agreement {
  margin-bottom: 20px;
}

.slot-agreement :deep(.n-checkbox__label) {
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--color-foreground-secondary);
}

.slot-reg a {
  color: var(--color-primary);
  font-weight: 600;
  text-decoration: none;
}

.slot-reg a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.slot-hint {
  margin: 14px 0 0;
  font-size: 11.5px;
  line-height: 1.6;
  text-align: center;
  color: var(--color-foreground-tertiary);
}

.slot-switch {
  margin: 14px 0 0;
  font-size: 13px;
  text-align: center;
  color: var(--color-foreground-secondary);
}
</style>
