import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, computed, h } from 'vue'

export type ButtonType = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
export type ButtonSize = 'large' | 'default' | 'small'

export const buttonProps = {
  /** 按钮类型 */
  type: {
    type: String as PropType<ButtonType>,
    default: 'default',
  },
  /** 按钮尺寸 */
  size: {
    type: String as PropType<ButtonSize>,
    default: 'default',
  },
  /** 是否朴素按钮 */
  plain: {
    type: Boolean,
    default: false,
  },
  /** 是否圆角按钮 */
  round: {
    type: Boolean,
    default: false,
  },
  /** 是否圆形按钮 */
  circle: {
    type: Boolean,
    default: false,
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 是否加载中 */
  loading: {
    type: Boolean,
    default: false,
  },
  /** 图标（SVG 组件名或字符串） */
  icon: {
    type: [String, Object] as PropType<string | Record<string, unknown>>,
    default: '',
  },
  /** 自定义类名 */
  class: {
    type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>,
    default: '',
  },
  /** 自定义样式 */
  style: {
    type: [String, Array, Object] as PropType<string | string[] | CSSProperties>,
    default: '',
  },
  /** 原生 type 属性 */
  nativeType: {
    type: String as PropType<'button' | 'submit' | 'reset'>,
    default: 'button',
  },
  /** 是否文字按钮（无背景与边框） */
  text: {
    type: Boolean,
    default: false,
  },
}

export type ButtonProps = ExtractPropTypes<typeof buttonProps>

export const buttonEmits = {
  click: (event: MouseEvent) => true,
}

export type ButtonEmits = typeof buttonEmits

/**
 * TSElement Button 组件
 * 全量兼容 Element Plus Button API
 */
export const Button = defineComponent({
  name: 'TsButton',
  props: buttonProps,
  emits: buttonEmits,
  setup(props, { emit, slots, attrs }) {
    const classes = computed(() => [
      'ts-btn',
      {
        [`ts-btn--${props.type}`]: props.type !== 'default',
        [`ts-btn--${props.size}`]: props.size !== 'default',
        'ts-btn--plain': props.plain,
        'ts-btn--round': props.round,
        'ts-btn--circle': props.circle,
        'ts-btn--text': props.text,
        'ts-btn--disabled': props.disabled,
        'ts-btn--loading': props.loading,
      },
      props.class,
    ])

    const handleClick = (e: MouseEvent) => {
      if (props.disabled || props.loading) return
      emit('click', e)
    }

    return () => {
      const children = []

      // Loading 图标
      if (props.loading) {
        children.push(
          h('i', { class: ['ts-icon', 'ts-btn__icon', 'ts-icon-loading'] }, [
            h('svg', {
              viewBox: '0 0 1024 1024',
              width: '1em',
              height: '1em',
              fill: 'currentColor',
            }, [
              h('path', {
                d: 'M512 64a32 32 0 0 1 32 32v192a32 32 0 0 1-64 0V96a32 32 0 0 1 32-32z m0 640a32 32 0 0 1 32 32v192a32 32 0 0 1-64 0V736a32 32 0 0 1 32-32z m448-352a32 32 0 0 1-32 32H736a32 32 0 0 1 0-64h192a32 32 0 0 1 32 32z m-640 0a32 32 0 0 1-32 32H96a32 32 0 0 1 0-64h192a32 32 0 0 1 32 32z m112-288a32 32 0 0 1 44 12.4l96 166.3a32 32 0 1 1-56 32.2l-96-166.3A32 32 0 0 1 432 64z m256 448a32 32 0 0 1 44 12.4l96 166.3a32 32 0 1 1-56 32.2l-96-166.3A32 32 0 0 1 688 512z m32-320a32 32 0 0 1-12-44l96-166.3a32 32 0 1 1 56 32.2L732 180A32 32 0 0 1 720 192z m-448 448a32 32 0 0 1-12-44l96-166.3a32 32 0 1 1 56 32.2L284 628A32 32 0 0 1 272 640z',
                fill: 'currentColor',
              }),
            ]),
          ])
        )
      } else if (props.icon) {
        children.push(h('i', { class: ['ts-icon', 'ts-btn__icon', props.icon] }))
      }

      // 插槽内容
      if (slots.default) {
        children.push(h('span', null, slots.default()))
      }

      return h(
        'button',
        {
          ...attrs,
          type: props.nativeType,
          class: classes.value,
          style: props.style,
          disabled: props.disabled || props.loading,
          onClick: handleClick,
        },
        children
      )
    }
  },
})

/**
 * 注册按钮到 Vue App
 */
export function installButton(app: App) {
  app.component(Button.name!, Button)
}

export default Button
