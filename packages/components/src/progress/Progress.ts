import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, computed } from 'vue'

export type ProgressType = 'line' | 'circle' | 'dashboard'
export type ProgressStatus = 'success' | 'exception' | 'warning' | ''

export const progressProps = {
  percentage: {
    type: Number,
    default: 0,
    validator: (v: number) => v >= 0 && v <= 100,
  },
  type: {
    type: String as PropType<ProgressType>,
    default: 'line',
  },
  status: {
    type: String as PropType<ProgressStatus>,
    default: '',
  },
  strokeWidth: {
    type: Number,
    default: 6,
  },
  textInside: {
    type: Boolean,
    default: false,
  },
  showText: {
    type: Boolean,
    default: true,
  },
  color: {
    type: [String, Array] as PropType<string | { color: string; percentage: number }[]>,
    default: '',
  },
  width: {
    type: Number,
    default: 126,
  },
  strokeLinecap: {
    type: String as PropType<'butt' | 'round' | 'square'>,
    default: 'round',
  },
}

export type ProgressProps = ExtractPropTypes<typeof progressProps>

/**
 * TSElement Progress 组件
 */
export const Progress = defineComponent({
  name: 'TsProgress',
  props: progressProps,
  setup(props) {
    const clamped = computed(() => Math.max(0, Math.min(100, props.percentage)))

    const status = computed<ProgressStatus>(() => {
      if (props.status) return props.status
      if (clamped.value >= 100) return 'success'
      return ''
    })

    const textColor = computed(() => {
      const map: Record<string, string> = {
        success: '#67C23A',
        exception: '#F56C6C',
        warning: '#E6A23C',
      }
      return map[status.value] || '#606266'
    })

    const barColor = computed(() => {
      if (props.color) return props.color
      const map: Record<string, string> = {
        success: '#67C23A',
        exception: '#F56C6C',
        warning: '#E6A23C',
      }
      return map[status.value] || '#409EFF'
    })

    // 圆/仪表盘路径
    const circlePath = computed(() => {
      const r = 50
      const c = 2 * Math.PI * r
      if (props.type === 'dashboard') {
        // 仪表盘：上半圆
        const strokeDashoffset = c - (clamped.value / 100) * c * 0.5
        return { r, c, offset: strokeDashoffset, rotate: 135, len: c * 0.75 }
      }
      const strokeDashoffset = c - (clamped.value / 100) * c
      return { r, c, offset: strokeDashoffset, rotate: -90, len: c }
    })

    return () => {
      const cls = [
        'ts-progress',
        `ts-progress--${props.type}`,
        {
          [`ts-progress--${status.value}`]: !!status.value,
          'ts-progress--text-inside': props.textInside,
        },
      ]

      if (props.type === 'line') {
        const barInner = h('div', {
          class: 'ts-progress-bar__inner',
          style: {
            width: `${clamped.value}%`,
            backgroundColor: typeof barColor.value === 'string' ? barColor.value : undefined,
            borderStyle: props.strokeLinecap === 'round' ? 'none' : undefined,
          } as CSSProperties,
        })

        const bar = h('div', {
          class: 'ts-progress-bar',
          style: { height: `${props.strokeWidth}px` },
        }, [barInner])

        const text = props.showText
          ? h(
              'div',
              {
                class: 'ts-progress-text',
                style: { color: textColor.value },
              },
              `${clamped.value}%`
            )
          : null

        return h('div', { class: cls }, [
          props.textInside
            ? h('div', { class: 'ts-progress-bar' }, [
                h('div', {
                  class: 'ts-progress-bar__inner',
                  style: {
                    width: `${clamped.value}%`,
                    backgroundColor: typeof barColor.value === 'string' ? barColor.value : undefined,
                    height: `${props.strokeWidth}px`,
                  },
                }, [props.showText ? h('span', { class: 'ts-progress-bar__innerText' }, `${clamped.value}%`) : null]),
              ])
            : bar,
          text,
        ])
      }

      // circle / dashboard
      const size = props.width
      const strokeWidth = props.strokeWidth
      const r = 50 - strokeWidth / 2
      const c = 2 * Math.PI * r
      const dashoffset = c - (clamped.value / 100) * c
      const rotate = props.type === 'dashboard' ? 135 : -90

      const circle = h('circle', {
        class: 'ts-progress-circle__path',
        cx: 50,
        cy: 50,
        r,
        strokeWidth,
        fill: 'none',
        strokeDasharray: c,
        strokeDashoffset: dashoffset,
        strokeLinecap: props.strokeLinecap,
        style: {
          stroke: typeof barColor.value === 'string' ? barColor.value : '#409EFF',
          transform: `rotate(${rotate}deg)`,
          transformOrigin: '50% 50%',
        },
      })

      const track = h('circle', {
        class: 'ts-progress-circle__track',
        cx: 50,
        cy: 50,
        r,
        strokeWidth,
        fill: 'none',
        strokeDasharray: props.type === 'dashboard' ? c * 0.75 : c,
        style: {
          transform: `rotate(${rotate}deg)`,
          transformOrigin: '50% 50%',
        },
      })

      const children: any[] = [track, circle]

      if (props.showText) {
        children.push(
          h(
            'span',
            {
              class: 'ts-progress-circle__text',
              style: { color: textColor.value },
            },
            `${clamped.value}%`
          )
        )
      }

      return h(
        'div',
        { class: cls, style: { width: `${size}px`, height: `${size}px` } as CSSProperties },
        [
          h(
            'svg',
            {
              class: 'ts-progress-circle',
              viewBox: '0 0 100 100',
              width: size,
              height: size,
            },
            children
          ),
        ]
      )
    }
  },
})

export function installProgress(app: App) {
  app.component(Progress.name!, Progress)
}

export default Progress
