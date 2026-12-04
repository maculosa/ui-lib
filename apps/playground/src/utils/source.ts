const SCRIPT_CLOSE = '<' + '/script>'

/** Render a value as readable JavaScript with unquoted object keys. */
export function toJs(value: unknown): string {
  return JSON.stringify(value, null, 2).replace(/"([A-Za-z_$][\w$]*)":/g, '$1:')
}

interface DemoSourceOptions {
  component: string
  /** JavaScript declarations placed in <script setup>. */
  constants: string
  /** One line per prop inside the template. */
  props: string[]
}

export function buildDemoSource({ component, constants, props }: DemoSourceOptions): string {
  return `<script setup lang="ts">
import { ${component} } from '@banmao/datav'

${constants}
${SCRIPT_CLOSE}

<template>
  <${component}
${props.map(line => `    ${line}`).join('\n')}
  />
</template>`
}
