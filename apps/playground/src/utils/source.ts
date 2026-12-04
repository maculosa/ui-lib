const SCRIPT_CLOSE = '<' + '/script>'

/** Render a value as readable JavaScript with unquoted object keys. */
export function toJs(value: unknown): string {
  return JSON.stringify(value, null, 2).replace(/"([A-Za-z_$][\w$]*)":/g, '$1:')
}

interface DemoSourceOptions {
  component: string
  /** Extra import statements placed after the component import. */
  imports?: string[]
  /** JavaScript declarations placed in <script setup>. */
  constants: string
  /** One line per prop inside the template. */
  props: string[]
  /** Markup lines rendered before the component, e.g. a loading skeleton. */
  before?: string[]
}

export function buildDemoSource({
  component,
  imports = [],
  constants,
  props,
  before = [],
}: DemoSourceOptions): string {
  const importLines = [`import { ${component} } from '@banmao/datav'`, ...imports].join('\n')
  const templateLines = [
    ...before.map(line => `  ${line}`),
    `  <${component}`,
    ...props.map(line => `    ${line}`),
    '  />',
  ].join('\n')

  return `<script setup lang="ts">
${importLines}

${constants}
${SCRIPT_CLOSE}

<template>
${templateLines}
</template>`
}
