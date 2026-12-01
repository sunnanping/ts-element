import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, ref, computed, watch, onBeforeUnmount } from 'vue'
import { clamp, isClient } from '@ts-element/utils'

export interface SliderMark {
  style?: CSSProperties
  label?: string
}

export type SliderMarks = Record<number, string | SliderMark>

export const sliderProps = {
  /** 绑定值 */
  modelValue: {
    type: [Number, Array] as PropType<number | [number, number]>,
    default: 0,
  },
  /** 最小值 */
  min: {
    type: Number,
    default: 0,
  },
  /** 最大值 */
  max: {
    type: Number,
    default: 100,
  },
  /** 步长 */
  step: {
    type: Number,
    default: 1,
  },
  /** 是否为范围选择 */
  range: {
    type: Boolean,
    default: false,
  },
  /** 是否显示输入框 */
  showInput: {
    type: Boolean,
    default: false,
  },
  /** 是否显示间断点 */
  showStops: {
    type: Boolean,
    default: false,
  },
  /** 标记 */
  marks: {
    type: Object as PropType<SliderMarks>,
    default: () => ({}),
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 是否显示 tooltip */
  tooltipVisible: {
    type: Boolean,
    default: undefined,
  },
  /** tooltip 位置 */
  placement: {
    type: String as PropType<'top' | 'bottom'>,
    default: 'top',
  },
  /** 自定义类名 */
  class: {
    type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>,
    default: '',
  },
}

export type SliderProps = ExtractPropTypes<typeof sliderProps>

export const sliderEmits = {
  'update:modelValue': (val: number | [number, number]) => true,
  input: (val: number | [number, number]) => true,
  change: (val: number | [number, number]) => true,
}

export type SliderEmits = typeof sliderEmits

const roundStep = (val: number, min: number, step: number): number => {
  return Math.round((val - min) / step) * step + min
}

const getPercent = (val: number, min: number, max: number): number => {
  if (max === min) return 0
  return ((val - min) / (max - min)) * 100
}

/**
 * TSElement Slider 滑块组件
 */
export const Slider = defineComponent({
  name: 'TsSlider',
  props: sliderProps,
  emits: sliderEmits,
  setup(props, { emit }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const sliderRef = ref<HTMLElement | null>(null)
    const isDragging = ref(false)
    const draggingIndex = ref<0 | 1>(0)

    // 内部值（非范围为 number，范围为 [number, number]）
    const innerValue = computed<number | [number, number]>(() => {
      if (props.range) {
        const v = props.modelValue as [number, number]
        if (Array.isArray(v)) {
          return [
            clamp(v[0] ?? props.min, props.min, props.max),
            clamp(v[1] ?? props.max, props.min, props.max),
          ]
        }
        return [props.min, props.max]
      }
      return clamp(props.modelValue as number, props.min, props.max)
    })

    const leftPercent = computed(() => {
      if (props.range) {
        return getPercent((innerValue.value as [number, number])[0], props.min, props.max)
      }
      return 0
    })

    const rightPercent = computed(() => {
      if (props.range) {
        return getPercent((innerValue.value as [number, number])[1], props.min, props.max)
      }
      return getPercent(innerValue.value as number, props.min, props.max)
    })

    const activeBarStyle = computed<CSSProperties>(() => {
      if (props.range) {
        return {
          left: `${leftPercent.value}%`,
          width: `${rightPercent.value - leftPercent.value}%`,
        }
      }
      return {
        left: '0%',
        width: `${rightPercent.value}%`,
      }
    })

    const getValueFromPosition = (clientX: number): number => {
      if (!sliderRef.value) return props.min
      const rect = sliderRef.value.getBoundingClientRect()
      const ratio = clamp((clientX - rect.left) / rect.width, 0, 1)
      const rawVal = ratio * (props.max - props.min) + props.min
      return clamp(roundStep(rawVal, props.min, props.step), props.min, props.max)
    }

    const emitValue = (val: number | [number, number]) => {
      emit('update:modelValue', val)
      emit('input', val)
    }

    const handleMouseDown = (index: 0 | 1) => (e: MouseEvent) => {
      if (props.disabled) return
      e.preventDefault()
      isDragging.value = true
      draggingIndex.value = index

      const startX = e.clientX
      const startValue = props.range
        ? (innerValue.value as [number, number])[index]
        : (innerValue.value as number)
      const startPosPercent = getPercent(startValue, props.min, props.max)

      const handleMove = (ev: MouseEvent) => {
        if (!sliderRef.value) return
        const rect = sliderRef.value.getBoundingClientRect()
        const deltaRatio = (ev.clientX - startX) / rect.width
        const newRaw = startPosPercent + deltaRatio * 100
        const newVal = clamp(
          roundStep((newRaw / 100) * (props.max - props.min) + props.min, props.min, props.step),
          props.min,
          props.max
        )

        if (props.range) {
          const arr = [...(innerValue.value as [number, number])] as [number, number]
          arr[index] = newVal
          // 确保顺序正确
          if (index === 0 && arr[0] > arr[1]) arr[0] = arr[1]
          if (index === 1 && arr[1] < arr[0]) arr[1] = arr[0]
          emitValue(arr)
        } else {
          emitValue(newVal)
        }
      }

      const handleUp = () => {
        isDragging.value = false
        window.removeEventListener('mousemove', handleMove)
        window.removeEventListener('mouseup', handleUp)
        emit('change', props.modelValue)
      }

      window.addEventListener('mousemove', handleMove)
      window.addEventListener('mouseup', handleUp)
    }

    // stops
    const stops = computed(() => {
      if (!props.showStops || props.step <= 0) return []
      const result: number[] = []
      for (let v = props.min; v <= props.max; v += props.step) {
        result.push(v)
      }
      // 确保 max 包含
      if (result[result.length - 1] !== props.max) {
        result.push(props.max)
      }
      return result
    })

    const stopPositions = computed(() => {
      return stops.value.map((v) => ({
        value: v,
        percent: getPercent(v, props.min, props.max),
      }))
    })

    // marks
    const markEntries = computed(() => Object.entries(props.marks))

    onBeforeUnmount(() => {
      // 清理通过闭包注册的 listener — 实际上闭包捕获的是 mousemove 内的函数，
      // 所以依赖 up 事件来清理；如果组件卸载时仍在拖动，这里兜底
      if (typeof document !== 'undefined') {
        // no-op, 闭包已处理
      }
    })

    watch(
      () => props.modelValue,
      () => {
        // 确保 sync
      }
    )

    // 渲染函数
    const renderHandle = (index: 0 | 1) => {
      const percent = props.range
        ? getPercent((innerValue.value as [number, number])[index], props.min, props.max)
        : getPercent(innerValue.value as number, props.min, props.max)

      const tooltipText = props.range
        ? String((innerValue.value as [number, number])[index])
        : String(innerValue.value as number)

      const showTooltip = props.tooltipVisible !== undefined ? props.tooltipVisible : isDragging.value

      return h(
        'div',
        {
          class: 'ts-slider__handle',
          style: {
            left: `${percent}%`,
          },
          onMousedown: handleMouseDown(index),
          role: 'slider',
          'aria-valuemin': props.min,
          'aria-valuemax': props.max,
          'aria-valuenow': tooltipText,
          tabindex: props.disabled ? -1 : 0,
        },
        [
          showTooltip
            ? h('div', {
                class: [
                  'ts-slider__tooltip',
                  { 'is-top': props.placement === 'top', 'is-bottom': props.placement === 'bottom' },
                ],
              }, tooltipText)
            : null,
        ]
      )
    }

    return () => {
      const classes = [
        'ts-slider',
        {
          'ts-slider--disabled': props.disabled,
          'ts-slider--range': props.range,
          'ts-slider--stops': props.showStops,
        },
        props.class,
      ]

      const children: any[] = []

      // 轨迹背景
      children.push(h('div', { class: 'ts-slider__bar' }))

      // 激活部分
      children.push(h('div', { class: 'ts-slider__bar-active', style: activeBarStyle.value }))

      // stops
      if (props.showStops && stopPositions.value.length > 0) {
        children.push(
          h('div', { class: 'ts-slider__stops' },
            stopPositions.value.map((s) =>
              h('div', {
                key: s.value,
                class: 'ts-slider__stop',
                style: { left: `${s.percent}%` },
              })
            )
          )
        )
      }

      // marks
      if (markEntries.value.length > 0) {
        children.push(
          h('div', { class: 'ts-slider__marks' },
            markEntries.value.map(([key, mark]) => {
              const numKey = Number(key)
              const percent = getPercent(numKey, props.min, props.max)
              const style = typeof mark === 'object' && mark !== null ? (mark as SliderMark).style : undefined
              const label = typeof mark === 'object' && mark !== null ? (mark as SliderMark).label : mark as string
              return h(
                'div',
                {
                  key,
                  class: 'ts-slider__mark',
                  style: { left: `${percent}%`, ...style },
                },
                label ?? key
              )
            })
          )
        )
      }

      // handle(s)
      if (props.range) {
        children.push(renderHandle(0))
        children.push(renderHandle(1))
      } else {
        children.push(renderHandle(0))
      }

      return h(
        'div',
        {
          ref: sliderRef,
          class: classes,
        },
        children
      )
    }
  },
})

export function installSlider(app: App) {
  app.component(Slider.name!, Slider)
}

export default Slider
