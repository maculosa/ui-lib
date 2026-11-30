import { NDescriptions, NDescriptionsItem } from 'naive-ui'
import type { CSSProperties } from 'vue'
import { computed, defineComponent } from 'vue'
import { proDescriptionsProps } from './types'

function isEmptyValue(value: unknown) {
  return value === null || value === undefined || value === ''
}

export default defineComponent({
  name: 'ProDescriptions',
  props: proDescriptionsProps,
  setup(props) {
    const descriptionsPassThrough = computed(() => {
      const { data, columns, emptyText, labelWidth, ...rest } = props
      if (labelWidth === undefined) {
        return rest
      }

      const width = typeof labelWidth === 'number' ? `${labelWidth}px` : labelWidth
      const { labelStyle, ...others } = rest
      if (!labelStyle) {
        return { ...others, labelStyle: { width } }
      }
      if (typeof labelStyle === 'string') {
        return { ...others, labelStyle: `${labelStyle.trim().replace(/;?$/, ';')}width:${width}` }
      }
      return { ...others, labelStyle: { ...(labelStyle as CSSProperties), width } }
    })

    const renderValue = (value: unknown) => (isEmptyValue(value) ? props.emptyText : value)

    return () => (
      <NDescriptions {...descriptionsPassThrough.value}>
        {props.columns.map((item) => {
          if (item && item.render) {
            return (
              <NDescriptionsItem
                key={item.key}
                label={item.title}
                span={item.span}
              >
                {item.render(props.data[item.key])}
              </NDescriptionsItem>
            )
          }
          else {
            return (
              <NDescriptionsItem
                key={item.key}
                label={item.title}
                span={item.span}
              >
                {renderValue(props.data[item.key])}
              </NDescriptionsItem>
            )
          }
        })}
      </NDescriptions>
    )
  },
})
