import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed } from 'vue'

export type RateSize = 'large' | 'default' | 'small'

export const rateProps = {
  modelValue: {
    type: Number,
    default: 0,
  },
  count: {
    type: Number,
    default: 5,
  },
  allowHalf: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String as PropType<RateSize>,
    default: 'default',
  },
  color: {
    type: String,
    default: '',
  },
  voidColor: {
    type: String,
    default: '',
  },
  disabledVoidColor: {
    type: String,
    default: '',
  },
  texts: {
    type: Array as PropType<string[]>,
    default: () => [],
  },
  showText: {
    type: Boolean,
    default: false,
  },
  showScore: {
    type: Boolean,
    default: false,
  },
  scoreTemplate: {
    type: String,
    default: '{value}',
  },
}

export type RateProps = ExtractPropTypes<typeof rateProps>

export const rateEmits = {
  'update:modelValue': (value: number) => true,
  change: (value: number) => true,
}
export type RateEmits = typeof rateEmits

/** 星星 SVG path */
const STAR_PATH = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'

/**
 * TSElement Rate 组件
 */
export const Rate = defineComponent({
  name: 'TsRate',
  props: rateProps,
  emits: rateEmits,
  setup(props, { emit }) {
    const hoverIndex = ref(-1) // 悬停的星星 index (1-based)
    const hoverPercent = ref(0) // 悬停的百分比 0~1

    const disabledOrReadonly = computed(() => props.disabled || props.readonly)

    const displayValue = computed(() => {
      if (hoverIndex.value >= 0) {
        if (hoverPercent.value > 0) {
          return hoverIndex.value + hoverPercent.value - 1
        }
        return hoverIndex.value
      }
      return props.modelValue
    })

    const getStarColor = (full: boolean) => {
      if (full) {
        if (props.disabled || props.readonly) {
          return props.disabledVoidColor || props.color || '#f7ba2a'
        }
        return props.color || '#f7ba2a'
      }
      if (props.disabled || props.readonly) {
        return props.disabledVoidColor || props.voidColor || '#c0c4cc'
      }
      return props.voidColor || '#c0c4cc'
    }

    const getStarSize = () => {
      const map: Record<RateSize, number> = { large: 24, default: 20, small: 16 }
      return map[props.size] || 20
    }

    const handleMouseMove = (index: number, e: MouseEvent) => {
      if (disabledOrReadonly.value) return
      const target = e.currentTarget as HTMLElement
      const rect = target.getBoundingClientRect()
      const offsetX = e.clientX - rect.left
      const percent = props.allowHalf && offsetX < rect.width / 2 ? 0.5 : 1
      hoverIndex.value = index
      hoverPercent.value = percent
    }

    const handleMouseLeave = () => {
      hoverIndex.value = -1
      hoverPercent.value = 0
    }

    const handleClick = (index: number) => {
      if (disabledOrReadonly.value) return
      const percent = hoverPercent.value || 1
      let nextValue: number
      if (props.allowHalf && percent === 0.5) {
        nextValue = index - 0.5
      } else {
        nextValue = index
      }
      emit('update:modelValue', nextValue)
      emit('change', nextValue)
    }

    return () => {
      const size = getStarSize()
      const stars: any[] = []

      for (let i = 1; i <= props.count; i++) {
        // 计算这颗星的填充比例
        let fillPercent = 0
        const val = displayValue.value
        if (val >= i) {
          fillPercent = 1
        } else if (val > i - 1) {
          fillPercent = val - (i - 1)
        }

        const isFull = fillPercent === 1
        const isHalf = fillPercent > 0 && fillPercent < 1

        const baseColor = getStarColor(false)
        const activeColor = getStarColor(true)

        const starChildren: any[] = []

        if (isHalf) {
          // 半星：两层叠加
          starChildren.push(
            // 底层：空心星
            h('svg', {
              class: 'ts-rate__star-bg',
              width: size,
              height: size,
              viewBox: '0 0 24 24',
              fill: baseColor,
            }, [
              h('path', { d: STAR_PATH }),
            ]),
            // 上层：半宽填充星
            h('div', {
              class: 'ts-rate__star-half',
              style: {
                width: `${fillPercent * 100}%`,
                overflow: 'hidden',
                position: 'absolute',
                left: 0,
                top: 0,
              },
            }, [
              h('svg', {
                width: size,
                height: size,
                viewBox: '0 0 24 24',
                fill: activeColor,
                style: { display: 'block', minWidth: size * props.count },
              }, [
                h('path', { d: STAR_PATH }),
              ]),
            ])
          )
        } else {
          starChildren.push(
            h('svg', {
              width: size,
              height: size,
              viewBox: '0 0 24 24',
              fill: isFull ? activeColor : baseColor,
            }, [
              h('path', { d: STAR_PATH }),
            ])
          )
        }

        stars.push(
          h(
            'span',
            {
              key: i,
              class: [
                'ts-rate__star',
                {
                  'ts-rate__star--full': isFull,
                  'ts-rate__star--half': isHalf,
                  'is-hover': hoverIndex.value === i,
                },
              ],
              style: {
                position: 'relative',
                display: 'inline-block',
                cursor: disabledOrReadonly.value ? 'default' : 'pointer',
              },
              onMousemove: (e: MouseEvent) => handleMouseMove(i, e),
              onMouseleave: handleMouseLeave,
              onClick: () => handleClick(i),
            },
            starChildren
          )
        )
      }

      // 文字 / 分数
      let textNode = null
      if (props.showText || props.showScore) {
        let text = ''
        if (props.showText && props.texts.length > 0) {
          const idx = Math.min(Math.floor(displayValue.value), props.texts.length - 1)
          text = props.texts[Math.max(0, idx)] || ''
        }
        if (props.showScore) {
          text = props.scoreTemplate.replace(/\{value\}/g, String(displayValue.value))
        }
        textNode = h('span', { class: 'ts-rate__text' }, text)
      }

      return h(
        'div',
        {
          class: [
            'ts-rate',
            `ts-rate--${props.size}`,
            {
              'ts-rate--disabled': props.disabled,
              'ts-rate--readonly': props.readonly,
            },
          ],
          role: 'slider',
          'aria-valuemin': 0,
          'aria-valuemax': props.count,
          'aria-valuenow': displayValue.value,
        },
        [...stars, textNode]
      )
    }
  },
})

export function installRate(app: App) {
  app.component(Rate.name!, Rate)
}

export default Rate
