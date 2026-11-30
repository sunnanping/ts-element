import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, ref, inject, provide, computed } from 'vue'

export type StepsDirection = 'horizontal' | 'vertical'
export type StepStatus = 'wait' | 'process' | 'finish' | 'error' | 'success'
export type StepAlignment = 'start' | 'center' | 'end'

export interface StepContext {
  status: import('vue').Ref<StepStatus>
  index: number
  totalSteps: number
}

/**
 * TSElement Step 组件
 */
export const stepProps = {
  title: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  icon: {
    type: [String, Object] as PropType<string | Record<string, unknown>>,
    default: '',
  },
  status: {
    type: String as PropType<StepStatus>,
    default: '',
  },
  active: {
    type: Boolean,
    default: true,
  },
}

export type StepProps = ExtractPropTypes<typeof stepProps>

export const Step = defineComponent({
  name: 'TsStep',
  props: stepProps,
  setup(props, { slots }) {
    const stepsCtx = inject<StepsContext | null>('ts-steps', null)
    const index = stepsCtx ? stepsCtx.addStep() : 0

    const status = computed<StepStatus>(() => {
      if (props.status) return props.status
      if (!stepsCtx) return 'process'
      const active = stepsCtx.props.active.value
      if (index < active) return stepsCtx.props.finishStatus.value || 'finish'
      if (index === active) return stepsCtx.props.processStatus.value || 'process'
      return 'wait'
    })

    provide('ts-step', { status, index, totalSteps: stepsCtx?.stepCount.value ?? 0 })

    stepsCtx?.registerStep()

    return () => {
      const ctx = stepsCtx
      const total = ctx?.stepCount.value ?? 1

      return h(
        'div',
        {
          class: [
            'ts-step',
            `ts-step--${status.value}`,
            {
              'ts-step--horizontal': ctx?.props.direction.value === 'horizontal',
              'ts-step--vertical': ctx?.props.direction.value === 'vertical',
              'ts-step--center': ctx?.props.center.value,
              'ts-step--simple': ctx?.props.simple.value,
            },
          ],
          style: ctx?.props.center.value
            ? { flexBasis: `${100 / total}%` }
            : undefined,
        },
        [
          h('div', { class: 'ts-step__head' }, [
            h('div', { class: 'ts-step__icon' }, [
              props.icon
                ? typeof props.icon === 'string'
                  ? h('i', { class: [props.icon] })
                  : h(props.icon as any)
                : h('span', { class: 'ts-step__index' }, `${index + 1}`),
            ]),
          ]),
          h('div', { class: 'ts-step__main' }, [
            h('div', { class: 'ts-step__title' }, slots.title?.() ?? props.title),
            props.description || slots.description
              ? h(
                  'div',
                  { class: 'ts-step__description' },
                  slots.description?.() ?? props.description
                )
              : null,
          ]),
          // 连接线
          h('div', { class: 'ts-step__line' }),
        ]
      )
    }
  },
})

/**
 * Steps 上下文
 */
export interface StepsContext {
  props: {
    active: import('vue').Ref<number>
    direction: import('vue').Ref<StepsDirection>
    processStatus: import('vue').Ref<StepStatus>
    finishStatus: import('vue').Ref<StepStatus>
    center: import('vue').Ref<boolean>
    simple: import('vue').Ref<boolean>
  }
  addStep: () => number
  registerStep: () => void
  stepCount: import('vue').Ref<number>
}

export const stepsProps = {
  active: {
    type: Number,
    default: 0,
  },
  direction: {
    type: String as PropType<StepsDirection>,
    default: 'horizontal',
  },
  processStatus: {
    type: String as PropType<StepStatus>,
    default: 'process',
  },
  finishStatus: {
    type: String as PropType<StepStatus>,
    default: 'finish',
  },
  center: {
    type: Boolean,
    default: false,
  },
  simple: {
    type: Boolean,
    default: false,
  },
}

export type StepsProps = ExtractPropTypes<typeof stepsProps>

/**
 * TSElement Steps 组件
 */
export const Steps = defineComponent({
  name: 'TsSteps',
  props: stepsProps,
  setup(props, { slots }) {
    const nextIndex = ref(0)
    const stepCount = ref(0)

    const ctx: StepsContext = {
      props: {
        active: { value: props.active } as any,
        direction: { value: props.direction } as any,
        processStatus: { value: props.processStatus } as any,
        finishStatus: { value: props.finishStatus } as any,
        center: { value: props.center } as any,
        simple: { value: props.simple } as any,
      },
      addStep: () => nextIndex.value++,
      registerStep: () => stepCount.value++,
      stepCount,
    }

    provide('ts-steps', ctx)

    return () =>
      h(
        'div',
        {
          class: [
            'ts-steps',
            `ts-steps--${props.direction}`,
            { 'ts-steps--simple': props.simple },
          ],
        },
        slots.default?.()
      )
  },
})

export function installSteps(app: App) {
  app.component(Steps.name!, Steps)
  app.component(Step.name!, Step)
}

export default Steps
