<script setup lang="ts">
import RegisterForm from './RegisterForm.vue'
import RegisterShell from './RegisterShell.vue'
import { DEMO_BG_IMAGE } from './constants'
</script>

<template>
  <RegisterShell layout="card" :bg-image-url="DEMO_BG_IMAGE" image-position="left">
    <RegisterForm />
  </RegisterShell>
</template>
