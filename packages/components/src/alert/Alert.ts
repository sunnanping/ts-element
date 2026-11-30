import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed } from 'vue'

export type AlertType = 'success' | 'warning' | 'info' | 'error'

export const alertProps = {
  /** 标题 */
  title: {
    type: String,
    default: '',
  },
  /** 类型 */
  type: {
    type: String as PropType<AlertType>,
    default: 'info',
  },
  /** 是否可关闭 */
  closable: {
    type: Boolean,
    default: true,
  },
  /** 关闭按钮自定义文本 */
  closeText: {
    type: String,
    default: '',
  },
  /** 是否显示图标 */
  showIcon: {
    type: Boolean,
    default: false,
  },
  /** 文字是否居中 */
  center: {
    type: Boolean,
    default: false,
  },
  /** 描述（显示在标题下方） */
  description: {
    type: String,
    default: '',
  },
  /** 是否作为页面顶部横幅 */
  banner: {
    type: Boolean,
    default: false,
  },
  /** 自定义类名 */
  class: {
    type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>,
    default: '',
  },
}

export type AlertProps = ExtractPropTypes<typeof alertProps>

export const alertEmits = {
  close: () => true,
}

export type AlertEmits = typeof alertEmits

/**
 * TSElement Alert 提示组件
 */
export const Alert = defineComponent({
  name: 'TsAlert',
  props: alertProps,
  emits: alertEmits,
  setup(props, { emit, slots }) {
    const isVisible = ref(true)

    const handleClose = () => {
      isVisible.value = false
      emit('close')
    }

    const classes = computed(() => [
      'ts-alert',
      `ts-alert--${props.type}`,
      {
        'ts-alert--closable': props.closable,
        'ts-alert--show-icon': props.showIcon,
        'ts-alert--center': props.center,
        'ts-alert--banner': props.banner,
        'ts-alert--with-description': !!props.description || !!slots.default,
      },
      props.class,
    ])

    return () => {
      if (!isVisible.value) return null

      const children: any[] = []

      // 图标
      if (props.showIcon) {
        children.push(
          h('i', {
            class: ['ts-alert__icon', `ts-alert__icon--${props.type}`],
          })
        )
      }

      // 主内容区域
      const contentChildren: any[] = []

      // 标题（含 description）
      const titleChildren: any[] = []
      const titleSlot = slots.title?.()
      const titleContent = titleSlot ?? (props.title ? props.title : null)
      if (titleContent !== null) {
        titleChildren.push(h('span', { class: 'ts-alert__title' }, titleContent))
      }

      // 描述
      if (props.description || slots.default) {
        if (titleChildren.length > 0) {
          contentChildren.push(h('div', { class: 'ts-alert__content' }, titleChildren))
        }
        contentChildren.push(
          h('div', { class: 'ts-alert__description' },
            slots.default?.() ?? props.description
          )
        )
      } else {
        contentChildren.push(...titleChildren)
      }

      children.push(
        h('div', { class: 'ts-alert__main' }, contentChildren)
      )

      // 关闭按钮
      if (props.closable) {
        children.push(
          h('button', {
            class: 'ts-alert__close',
            onClick: handleClose,
            'aria-label': '关闭',
          }, props.closeText || '×')
        )
      }

      return h(
        'div',
        {
          class: classes.value,
          role: 'alert',
        },
        children
      )
    }
  },
})

export function installAlert(app: App) {
  app.component(Alert.name!, Alert)
}

export default Alert
