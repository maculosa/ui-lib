import { NButton, NTooltip } from 'naive-ui'
import { defineComponent } from 'vue'
import BmIconRefresh from '~icons/bm-icon/refresh'

export default defineComponent({
  name: 'RefreshButton',
  props: {
    label: {
      type: String,
      default: '刷新',
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['click'],
  setup(props, { emit }) {
    const handleClick = () => {
      emit('click')
    }

    return () => (
      <NTooltip trigger="hover">
        {{
          trigger: () => (
            <NButton size="small" quaternary onClick={handleClick}>
              <BmIconRefresh
                class={['bm:mr-[4px] bm:max-sm:mr-0 bm:text-[16px]', { 'bm:animate-spin': props.loading }]}
              />
            </NButton>
          ),
          default: () => props.label,
        }}
      </NTooltip>
    )
  },
})
