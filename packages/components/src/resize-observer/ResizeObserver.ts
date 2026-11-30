import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, onMounted, onBeforeUnmount, watch } from 'vue'

/** DOM ResizeObserver 构造函数类型（避免与同名组件冲突） */
type DOMRO = typeof globalThis extends { ResizeObserver: infer R } ? R : never

export const resizeObserverProps = {
  /** 尺寸变化回调 */
  onResize: {
    type: Function as PropType<(entry: ResizeObserverEntry) => void>,
    required: true,
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** ResizeObserver options */
  box: {
    type: String as PropType<'border-box' | 'content-box' | 'device-pixel-content-box'>,
    default: 'content-box',
  },
}

export type ResizeObserverProps = ExtractPropTypes<typeof resizeObserverProps>

/**
 * TSElement ResizeObserver 组件
 * Element Plus resize 指令对应组件版，封装 ResizeObserver
 */
const TsResizeObserver = defineComponent({
  name: 'TsResizeObserver',
  props: resizeObserverProps,
  setup(props, { slots }) {
    const targetRef = ref<HTMLDivElement | null>(null)
    let ro: InstanceType<DOMRO> | null = null

    const start = () => {
      if (props.disabled || !targetRef.value) return
      const Ctor: DOMRO | undefined = (globalThis as any).ResizeObserver
      if (!Ctor) return

      ro?.disconnect()
      ro = new Ctor((entries: ResizeObserverEntry[]) => {
        entries.forEach((entry) => props.onResize!(entry))
      })
      ro.observe(targetRef.value!, { box: props.box })
    }

    const stop = () => {
      ro?.disconnect()
      ro = null
    }

    onMounted(start)
    onBeforeUnmount(stop)

    watch(
      () => [props.disabled, props.box] as const,
      () => {
        stop()
        if (!props.disabled) start()
      }
    )

    return () =>
      h(
        'div',
        { ref: targetRef, class: 'ts-resize-observer' },
        slots.default?.()
      )
  },
})

export const ResizeObserver = TsResizeObserver

export function installResizeObserver(app: App) {
  app.component(TsResizeObserver.name!, TsResizeObserver)
}

export default TsResizeObserver
