import { defineComponent, type PropType, type VNodeChild } from 'vue'

/** 渲染父级 columns 中定义的 JSX/渲染函数内容 */
export const VNodeRenderer = defineComponent({
  name: 'ProTableV2VNodeRenderer',
  props: {
    /** 待渲染的 VNode、文本或数字 */
    vnode: {
      type: [Object, String, Number, Array] as PropType<VNodeChild>,
      default: null,
    },
  },
  setup(props) {
    return () => props.vnode
  },
})
