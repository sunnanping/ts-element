import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { createElement, appendToBody, isClient } from '@ts-element-ui/utils'

export type TourPlacement = 'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'left' | 'left-start' | 'left-end' | 'right' | 'right-start' | 'right-end'

export interface TourStep {
  title?: string
  content?: string
  target?: HTMLElement | string | null
  placement?: TourPlacement
  maskCloseable?: boolean
  showClose?: boolean
  closeOnEsc?: boolean
}

export type TourStatus = 'idle' | 'running' | 'paused' | 'finished'

export const tourProps = {
  steps: {
    type: Array as PropType<TourStep[]>,
    default: () => [],
  },
  current: {
    type: Number,
    default: 0,
  },
  showMask: {
    type: Boolean,
    default: true,
  },
  duration: {
    type: Number,
    default: 300,
  },
  zIndex: {
    type: Number,
    default: 2000,
  },
}

export type TourProps = ExtractPropTypes<typeof tourProps>

export const tourEmits = {
  change: (current: number) => true,
  close: () => true,
  finish: () => true,
}

export type TourEmits = typeof tourEmits

interface TourState {
  visible: boolean
  current: number
}

const globalState = reactive<TourState>({
  visible: false,
  current: 0,
})

let globalSteps: TourStep[] = []
let globalZIndex = 2000
let globalShowMask = true
let globalDuration = 300
let listeners: Array<(v: TourState) => void> = []

function notify() {
  listeners.forEach(l => l(globalState))
}

/**
 * TSElement Tour 漫游引导 - 函数式调用 API
 */
export const Tour = defineComponent({
  name: 'TsTour',
  setup() {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }
    const state = ref<TourState>({ visible: false, current: 0 })

    // 订阅全局状态变化
    onMounted(() => {
      listeners.push(s => {
        state.value = { ...s }
      })
    })

    onBeforeUnmount(() => {
      listeners = listeners.filter(l => l !== listeners[listeners.length - 1])
    })

    return () => {
      if (!state.value.visible || globalSteps.length === 0) return null
      return h(TourInner, {
        steps: globalSteps,
        current: state.value.current,
        showMask: globalShowMask,
        duration: globalDuration,
        zIndex: globalZIndex,
      })
    }
  },
})

/**
 * Tour 内部渲染组件
 */
const TourInner = defineComponent({
  name: 'TsTourInner',
  props: {
    steps: { type: Array as PropType<TourStep[]>, required: true },
    current: { type: Number, required: true },
    showMask: { type: Boolean, default: true },
    duration: { type: Number, default: 300 },
    zIndex: { type: Number, default: 2000 },
  },
  emits: ['close', 'change', 'finish'],
  setup(props, { emit }) {
    const targetRect = ref({ top: 0, left: 0, width: 0, height: 0 })
    const bubblePos = ref<CSSProperties>({})

    const currentStep = computed(() => props.steps[props.current] ?? {})

    const findTarget = (target: TourStep['target']): HTMLElement | null => {
      if (!target) return null
      if (typeof target === 'string') {
        return document.querySelector(target) as HTMLElement | null
      }
      return target
    }

    const updatePosition = () => {
      const el = findTarget(currentStep.value.target)
      if (!el) {
        // 无 target 时居中显示
        targetRect.value = { top: window.innerHeight / 2 - 100, left: window.innerWidth / 2 - 150, width: 300, height: 200 }
      } else {
        const r = el.getBoundingClientRect()
        targetRect.value = { top: r.top, left: r.left, width: r.width, height: r.height }
      }
      computeBubblePosition()
    }

    const computeBubblePosition = () => {
      const { top, left, width, height } = targetRect.value
      const placement = currentStep.value.placement ?? 'bottom'
      const offset = 12

      let style: CSSProperties = {}
      switch (placement) {
        case 'top':
          style = { top: top - offset - 10, left: left + width / 2, transform: 'translate(-50%, -100%)' }
          break
        case 'top-start':
          style = { top: top - offset - 10, left: left, transform: 'translateY(-100%)' }
          break
        case 'top-end':
          style = { top: top - offset - 10, left: left + width, transform: 'translate(-100%, -100%)' }
          break
        case 'bottom':
          style = { top: top + height + offset, left: left + width / 2, transform: 'translate(-50%, 0)' }
          break
        case 'bottom-start':
          style = { top: top + height + offset, left: left }
          break
        case 'bottom-end':
          style = { top: top + height + offset, left: left + width, transform: 'translate(-100%, 0)' }
          break
        case 'left':
          style = { top: top + height / 2, left: left - offset - 10, transform: 'translate(-100%, -50%)' }
          break
        case 'right':
          style = { top: top + height / 2, left: left + width + offset, transform: 'translate(0, -50%)' }
          break
        default:
          style = { top: top + height + offset, left: left + width / 2, transform: 'translate(-50%, 0)' }
      }
      bubblePos.value = style
    }

    onMounted(() => {
      updatePosition()
      window.addEventListener('scroll', updatePosition, true)
      window.addEventListener('resize', updatePosition)
    })

    onBeforeUnmount(() => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    })

    watch(() => props.current, () => updatePosition())

    const handleMaskClick = () => {
      if (currentStep.value.maskCloseable !== false) {
        emit('close')
        globalState.visible = false
        notify()
      }
    }

    const handleClose = () => {
      emit('close')
      globalState.visible = false
      notify()
    }

    const handlePrev = () => {
      if (props.current > 0) {
        globalState.current = props.current - 1
        emit('change', globalState.current)
        notify()
      }
    }

    const handleNext = () => {
      if (props.current < props.steps.length - 1) {
        globalState.current = props.current + 1
        emit('change', globalState.current)
        notify()
      } else {
        emit('finish')
        globalState.visible = false
        notify()
      }
    }

    // ESC 关闭
    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && currentStep.value.closeOnEsc !== false) {
        handleClose()
      }
    }

    onMounted(() => {
      window.addEventListener('keydown', handleKeydown)
    })

    onBeforeUnmount(() => {
      window.removeEventListener('keydown', handleKeydown)
    })

    return () => {
      const z = props.zIndex
      const step = currentStep.value

      // Mask
      const mask = props.showMask
        ? h('div', {
            class: 'ts-tour__mask',
            style: {
              position: 'fixed',
              top: 0, left: 0, right: 0, bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              zIndex: z,
              transition: `opacity ${props.duration}ms`,
            },
            onClick: handleMaskClick,
          })
        : null

      // Highlight area
      const highlight = h('div', {
        class: 'ts-tour__highlight',
        style: {
          position: 'fixed',
          top: `${targetRect.value.top - 4}px`,
          left: `${targetRect.value.left - 4}px`,
          width: `${targetRect.value.width + 8}px`,
          height: `${targetRect.value.height + 8}px`,
          border: '2px solid #fff',
          borderRadius: '4px',
          boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)',
          pointerEvents: 'none',
          zIndex: z + 1,
          transition: `all ${props.duration}ms`,
        },
      })

      // Bubble
      const bubble = h('div', {
        class: 'ts-tour__bubble',
        style: {
          position: 'fixed',
          zIndex: z + 2,
          minWidth: '280px',
          maxWidth: '360px',
          backgroundColor: '#fff',
          borderRadius: '8px',
          padding: '16px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
          transition: `all ${props.duration}ms`,
          ...bubblePos.value,
        },
      }, [
        // Close button
        step.showClose !== false
          ? h('button', {
              class: 'ts-tour__close',
              style: {
                position: 'absolute',
                top: '8px',
                right: '8px',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                fontSize: '16px',
                color: '#999',
              },
              onClick: handleClose,
              innerHTML: '✕',
            })
          : null,
        // Title
        step.title
          ? h('div', {
              class: 'ts-tour__title',
              style: { fontSize: '16px', fontWeight: 600, marginBottom: '8px', paddingRight: '20px' },
            }, step.title)
          : null,
        // Content
        step.content
          ? h('div', {
              class: 'ts-tour__content',
              style: { fontSize: '14px', color: '#666', lineHeight: 1.6 },
            }, step.content)
          : null,
        // Footer buttons
        h('div', {
          class: 'ts-tour__footer',
          style: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '16px',
          },
        }, [
          // Progress
          h('span', {
            class: 'ts-tour__progress',
            style: { fontSize: '12px', color: '#999' },
          }, `${props.current + 1} / ${props.steps.length}`),
          // Buttons
          h('div', { style: { display: 'flex', gap: '8px' } }, [
            props.current > 0
              ? h('button', {
                  class: 'ts-tour__btn ts-tour__btn--prev',
                  style: {
                    padding: '6px 16px',
                    border: '1px solid #dcdfe6',
                    borderRadius: '4px',
                    background: '#fff',
                    cursor: 'pointer',
                    fontSize: '14px',
                  },
                  onClick: handlePrev,
                }, '上一步')
              : null,
            h('button', {
              class: 'ts-tour__btn ts-tour__btn--next',
              style: {
                padding: '6px 16px',
                border: 'none',
                borderRadius: '4px',
                background: '#409eff',
                color: '#fff',
                cursor: 'pointer',
                fontSize: '14px',
              },
              onClick: handleNext,
            }, props.current === props.steps.length - 1 ? '完成' : '下一步'),
          ]),
        ]),
      ])

      return h('div', { class: 'ts-tour', style: { position: 'fixed', inset: 0, zIndex: z } }, [mask, highlight, bubble])
    }
  },
})

// ============ 函数式 API ============

let containerEl: HTMLElement | null = null
let containerMounted = false

function ensureContainer() {
  if (!containerEl) {
    containerEl = createElement('div', 'ts-tour-wrapper')
    appendToBody(containerEl)
  }
  if (!containerMounted) {
    containerMounted = true
    import('vue').then(({ createApp }) => {
      const tempApp = createApp(Tour)
      tempApp.mount(containerEl!)
    })
  }
}

export interface TourOptions {
  steps: TourStep[]
  current?: number
  showMask?: boolean
  duration?: number
  zIndex?: number
}

export interface TourHandler {
  close: () => void
  next: () => void
  prev: () => void
  goto: (step: number) => void
}

/**
 * 打开漫游引导
 */
export function showTour(options: TourOptions): TourHandler {
  ensureContainer()

  globalSteps = options.steps
  globalState.current = options.current ?? 0
  globalShowMask = options.showMask ?? true
  globalDuration = options.duration ?? 300
  globalZIndex = options.zIndex ?? 2000
  globalState.visible = true
  notify()

  return {
    close: () => {
      globalState.visible = false
      notify()
    },
    next: () => {
      if (globalState.current < globalSteps.length - 1) {
        globalState.current++
        notify()
      } else {
        globalState.visible = false
        notify()
      }
    },
    prev: () => {
      if (globalState.current > 0) {
        globalState.current--
        notify()
      }
    },
    goto: (step: number) => {
      if (step >= 0 && step < globalSteps.length) {
        globalState.current = step
        notify()
      }
    },
  }
}

export function closeTour(): void {
  globalState.visible = false
  notify()
}

export function installTour(app: App) {
  app.component(Tour.name!, Tour)
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $tour: typeof showTour
  }
}

export default Tour
