<script setup lang="ts">
import BrandMark from '@/components/BrandMark/index.vue'
import { t } from '@/locales'
import { useDemoLinkGuard } from './useDemoRegister'

withDefaults(
  defineProps<{
    layout?: 'simple' | 'card' | 'column'
    bgImageUrl?: string
    imagePosition?: 'left' | 'right'
  }>(),
  {
    layout: 'simple',
    imagePosition: 'left',
  }
)

const { handleDemoLink } = useDemoLinkGuard()
</script>

<template>
  <div
    class="reg-demo"
    :class="[
      `is-${layout}`,
      { 'has-bg': !!bgImageUrl, 'is-image-right': imagePosition === 'right' },
    ]"
    :style="bgImageUrl ? { backgroundImage: `url(${bgImageUrl})` } : undefined"
    @click.capture="handleDemoLink"
  >
    <div class="reg-overlay" aria-hidden="true" />

    <div v-if="layout === 'simple'" class="reg-simple">
      <div class="reg-brand">
        <BrandMark :size="42" />
        <span>Banmao</span>
      </div>
      <div class="reg-panel">
        <slot />
      </div>
      <p class="reg-footnote bm-mono-label">BLOCKS · REGISTER · DEMO</p>
    </div>

    <div v-else-if="layout === 'card'" class="reg-card-stage">
      <div class="reg-card">
        <div class="reg-card-form">
          <div class="reg-panel is-flush">
            <slot />
          </div>
        </div>
        <div
          class="reg-card-media"
          :style="bgImageUrl ? { backgroundImage: `url(${bgImageUrl})` } : undefined"
        >
          <div class="reg-media-inner">
            <BrandMark :size="36" />
            <p class="reg-media-quote">{{ t('blocks.register.cardQuote') }}</p>
            <span class="reg-media-label bm-mono-label">BANMAO · BLOCKS</span>
          </div>
        </div>
      </div>
      <p class="reg-footnote bm-mono-label">BLOCKS · REGISTER · CARD</p>
    </div>

    <div v-else class="reg-column">
      <div class="reg-column-form">
        <div class="reg-brand">
          <BrandMark :size="42" />
          <span>Banmao</span>
        </div>
        <div class="reg-panel is-plain">
          <slot />
        </div>
      </div>
      <div
        class="reg-column-media"
        :style="bgImageUrl ? { backgroundImage: `url(${bgImageUrl})` } : undefined"
      >
        <div class="reg-media-overlay">
          <span class="reg-media-label bm-mono-label">BLOCKS · REGISTER</span>
          <p class="reg-media-quote">{{ t('blocks.register.columnQuote') }}</p>
          <div class="reg-media-stats">
            <div>
              <strong>12k+</strong>
              <span>{{ t('blocks.register.mediaStatTeams') }}</span>
            </div>
            <div>
              <strong>99.9%</strong>
              <span>{{ t('blocks.register.mediaStatUptime') }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.reg-demo {
  position: relative;
  min-height: 100svh;
  overflow: hidden;
  background-color: var(--color-background);
  background-position: center;
  background-size: cover;
  color: var(--color-foreground);
}

.reg-demo::before {
  position: absolute;
  inset: 0;
  content: '';
  background-image: radial-gradient(var(--bm-grid-line-strong) 1px, transparent 1px);
  background-size: 26px 26px;
  opacity: 0.7;
  pointer-events: none;
}

.reg-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.reg-demo.has-bg .reg-overlay {
  background: color-mix(in srgb, var(--color-background) 72%, transparent);
  backdrop-filter: blur(2px);
}

.reg-simple,
.reg-card-stage {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  min-height: 100svh;
  padding: 48px 24px;
}

.reg-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.reg-panel {
  box-sizing: border-box;
  width: min(420px, 100%);
  padding: 34px 34px 26px;
  border: 1px solid var(--color-divider);
  border-radius: 18px;
  background: var(--color-surface);
  box-shadow: 0 30px 80px -48px var(--color-shadow);
}

.reg-demo.has-bg .reg-panel {
  background: color-mix(in srgb, var(--color-surface) 88%, transparent);
  backdrop-filter: blur(14px);
}

.reg-panel.is-flush {
  width: 100%;
  padding: 20px 26px;
  border: none;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
}

.reg-panel.is-plain {
  width: min(400px, 100%);
  padding: 0;
  border: none;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
}

.reg-demo.has-bg .reg-panel.is-flush,
.reg-demo.has-bg .reg-panel.is-plain {
  background: transparent;
  backdrop-filter: none;
}

.reg-footnote {
  margin: 0;
  color: var(--color-foreground-tertiary);
}

.reg-card-stage {
  padding: 56px 32px;
}

.reg-card {
  display: flex;
  width: min(980px, 100%);
  overflow: hidden;
  border: 1px solid var(--color-divider);
  border-radius: 24px;
  background: var(--color-surface);
  box-shadow: 0 40px 110px -60px var(--color-shadow);
}

.reg-card-form {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-width: 0;
  padding: 18px;
}

.reg-card-media {
  position: relative;
  order: 1;
  flex: 0 0 360px;
  min-height: 600px;
  background-color: var(--color-background-tertiary);
  background-position: center;
  background-size: cover;
}

.reg-card-form {
  order: 2;
}

.is-image-right .reg-card-media {
  order: 2;
}

.is-image-right .reg-card-form {
  order: 1;
}

.reg-media-inner {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-start;
  gap: 16px;
  padding: 30px;
  background: linear-gradient(to top, rgb(20 19 16 / 82%), rgb(20 19 16 / 12%) 62%, transparent);
  color: #f7f4ea;
}

.reg-media-quote {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 24px;
  line-height: 1.45;
}

.reg-media-label {
  color: rgb(247 244 234 / 62%);
}

.reg-column {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  min-height: 100svh;
}

.reg-column-form {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
  order: 2;
  padding: 56px 40px;
  background: var(--color-background);
}

.reg-column-media {
  position: relative;
  order: 1;
  background-color: var(--color-background-tertiary);
  background-position: center;
  background-size: cover;
}

.is-image-right .reg-column-form {
  order: 1;
}

.is-image-right .reg-column-media {
  order: 2;
}

.reg-media-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 20px;
  padding: 52px;
  background: linear-gradient(
    to top,
    rgb(20 19 16 / 78%),
    rgb(20 19 16 / 18%) 58%,
    rgb(20 19 16 / 8%)
  );
  color: #f7f4ea;
}

.reg-media-overlay .reg-media-quote {
  max-width: 460px;
  font-size: 34px;
}

.reg-media-stats {
  display: flex;
  gap: 44px;
  padding-top: 20px;
  border-top: 1px solid rgb(247 244 234 / 22%);
}

.reg-media-stats div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.reg-media-stats strong {
  font-size: 24px;
  font-weight: 600;
}

.reg-media-stats span {
  font-size: 12px;
  color: rgb(247 244 234 / 62%);
}

@media (max-width: 1100px) {
  .reg-card-media {
    flex-basis: 300px;
  }

  .reg-column-form {
    padding: 48px 28px;
  }

  .reg-media-overlay {
    padding: 36px;
  }

  .reg-media-overlay .reg-media-quote {
    font-size: 28px;
  }
}

@media (max-width: 900px) {
  .reg-card-media,
  .reg-column-media {
    display: none;
  }

  .reg-card {
    width: min(480px, 100%);
  }

  .reg-column {
    grid-template-columns: 1fr;
  }

  .reg-column-form {
    min-height: 100svh;
    order: 1;
    padding: 40px 20px;
  }

  .reg-panel {
    padding: 28px 24px 22px;
  }
}
</style>
