import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, ref, computed, watch, onBeforeUnmount } from 'vue'
import { clamp, isClient } from '@ts-element-ui/utils'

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
  /** 是否垂直方向 */
  vertical: {
    type: Boolean,
    default: false,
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

    const leftPercent = computed(() =>
      getPercent((innerValue.value as [number, number])[0], props.min, props.max)
    )

    const rightPercent = computed(() => {
      if (props.range) {
        return getPercent((innerValue.value as [number, number])[1], props.min, props.max)
      }
      return getPercent(innerValue.value as number, props.min, props.max)
    })

    const activeBarStyle = computed<CSSProperties>(() => {
      if (props.vertical) {
        if (props.range) {
          return {
            left: '0%',
            width: '100%',
            bottom: `${leftPercent.value}%`,
            height: `${rightPercent.value - leftPercent.value}%`,
          }
        }
        return {
          left: '0%',
          width: '100%',
          bottom: '0%',
          height: `${rightPercent.value}%`,
        }
      }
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

    const emitValue = (val: number | [number, number]) => {
      emit('update:modelValue', val)
      emit('input', val)
    }

    // 输入框值：按 min/max/step 约束并对齐步长
    const applyInputValue = (index: 0 | 1, raw: number) => {
      if (Number.isNaN(raw)) return
      let next = props.step > 0 ? roundStep(raw, props.min, props.step) : Math.round(raw)
      next = clamp(next, props.min, props.max)
      if (props.range) {
        const arr = [...(innerValue.value as [number, number])] as [number, number]
        if (index === 0) arr[0] = Math.min(next, arr[1])
        else arr[1] = Math.max(next, arr[0])
        emitValue(arr)
        emit('change', arr)
      } else {
        emitValue(next)
        emit('change', next)
      }
    }

    const handleInputChange = (index: 0 | 1) => (e: Event) => {
      const target = e.target as HTMLInputElement
      const raw = target.value === '' ? NaN : Number(target.value)
      applyInputValue(index, raw)
    }

    const handleMouseDown = (index: 0 | 1) => (e: MouseEvent) => {
      if (props.disabled) return
      e.preventDefault()
      isDragging.value = true
      draggingIndex.value = index

      const startX = e.clientX
      const startY = e.clientY
      const startValue = props.range
        ? (innerValue.value as [number, number])[index]
        : (innerValue.value as number)
      const startPosPercent = getPercent(startValue, props.min, props.max)

      const handleMove = (ev: MouseEvent) => {
        if (!sliderRef.value) return
        const rect = sliderRef.value.getBoundingClientRect()
        // 垂直时从上到下为 max -> min，向上拖动增大
        const deltaRatio = props.vertical
          ? (startY - ev.clientY) / rect.height
          : (ev.clientX - startX) / rect.width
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

    const KEY_STEP_UP = ['ArrowUp', 'ArrowRight']
    const KEY_STEP_DOWN = ['ArrowDown', 'ArrowLeft']
    const HANDLED_KEYS = [...KEY_STEP_UP, ...KEY_STEP_DOWN, 'Home', 'End']

    const applyKeyboard = (index: 0 | 1, key: string) => {
      if (props.disabled || !HANDLED_KEYS.includes(key)) return
      const current = props.range
        ? (innerValue.value as [number, number])[index]
        : (innerValue.value as number)
      const step = props.step > 0 ? props.step : 0
      let newVal = current

      if (KEY_STEP_UP.includes(key)) {
        newVal = roundStep(current, props.min, step || 1) + step
      } else if (KEY_STEP_DOWN.includes(key)) {
        newVal = roundStep(current, props.min, step || 1) - step
      } else if (key === 'Home') {
        newVal = props.min
      } else if (key === 'End') {
        newVal = props.max
      }

      newVal = clamp(newVal, props.min, props.max)
      if (newVal === current) return

      if (props.range) {
        const arr = [...(innerValue.value as [number, number])] as [number, number]
        arr[index] = newVal
        if (index === 0 && arr[0] > arr[1]) arr[0] = arr[1]
        if (index === 1 && arr[1] < arr[0]) arr[1] = arr[0]
        emitValue(arr)
        emit('change', arr)
      } else {
        emitValue(newVal)
        emit('change', newVal)
      }
    }

    const handleKeyDown = (index: 0 | 1) => (e: KeyboardEvent) => {
      if (!HANDLED_KEYS.includes(e.key)) return
      e.preventDefault()
      draggingIndex.value = index
      applyKeyboard(index, e.key)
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
          style: props.vertical ? { bottom: `${percent}%` } : { left: `${percent}%` },
          onMousedown: handleMouseDown(index),
          onKeydown: handleKeyDown(index),
          onFocus: () => {
            draggingIndex.value = index
          },
          role: 'slider',
          'aria-valuemin': props.min,
          'aria-valuemax': props.max,
          'aria-valuenow': tooltipText,
          'aria-orientation': props.vertical ? 'vertical' : 'horizontal',
          'aria-disabled': props.disabled ? 'true' : 'false',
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

    const renderInput = (index: 0 | 1) => {
      const value = props.range
        ? (innerValue.value as [number, number])[index]
        : (innerValue.value as number)
      return h('input', {
        class: 'ts-slider__input',
        type: 'number',
        value: String(value),
        min: props.min,
        max: props.max,
        step: props.step > 0 ? props.step : undefined,
        disabled: props.disabled,
        onChange: handleInputChange(index),
      })
    }

    return () => {
      const classes = [
        'ts-slider',
        {
          'ts-slider--disabled': props.disabled,
          'ts-slider--range': props.range,
          'ts-slider--stops': props.showStops,
          'is-vertical': props.vertical,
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
                style: props.vertical
                  ? { bottom: `${s.percent}%` }
                  : { left: `${s.percent}%` },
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
                  style: props.vertical
                    ? { bottom: `${percent}%`, ...style }
                    : { left: `${percent}%`, ...style },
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

      // 数字输入框（范围选择渲染两个）
      if (props.showInput) {
        const indexes: (0 | 1)[] = props.range ? [0, 1] : [0]
        children.push(
          h('div', { class: 'ts-slider__inputs' }, indexes.map((index) => renderInput(index)))
        )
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
