<script setup lang="ts">
import RegisterShell from './RegisterShell.vue'
import SlotRegisterForm from './SlotRegisterForm.vue'
import { DEMO_BG_IMAGE } from './constants'
</script>

<template>
  <RegisterShell layout="column" :bg-image-url="DEMO_BG_IMAGE" image-position="left">
    <SlotRegisterForm />
  </RegisterShell>
</template>
