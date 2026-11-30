import type { App, PropType, ExtractPropTypes, InjectionKey } from 'vue'
import { defineComponent, h, computed, inject, provide, Slot, VNode } from 'vue'

export type SkeletonItemVariant = 'p' | 'h1' | 'h2' | 'h3' | 'caption' | 'button' | 'image' | 'circle'

export interface SkeletonContext {
  animated: boolean
}

export const skeletonContextKey: InjectionKey<SkeletonContext> = Symbol('skeleton')

export const skeletonProps = {
  loading: {
    type: Boolean,
    default: true,
  },
  animated: {
    type: Boolean,
    default: true,
  },
  rows: {
    type: Number,
    default: 3,
  },
}

export type SkeletonProps = ExtractPropTypes<typeof skeletonProps>

/**
 * TSElement Skeleton 组件
 */
export const Skeleton = defineComponent({
  name: 'TsSkeleton',
  props: skeletonProps,
  setup(props, { slots }) {
    provide(skeletonContextKey, {
      animated: props.animated,
    })

    function collectItems(slot?: Slot): VNode[] {
      const children: VNode[] = []
      const raw = slot?.() || []
      for (const node of raw) {
        if (node.type && (node.type as any).name === 'TsSkeletonItem') {
          children.push(node)
        } else if (Array.isArray(node.children)) {
          children.push(...collectItems(() => node.children as VNode[]))
        }
      }
      return children
    }

    return () => {
      if (!props.loading) {
        // loading=false 时直接渲染 slot
        return h('div', { class: 'ts-skeleton__content' }, slots.default?.() || [])
      }

      const children = slots.default ? collectItems(slots.default) : []

      // 没有子 SkeletonItem 时，自动生成 rows 行
      if (children.length === 0) {
        const defaultRows: any[] = []
        for (let i = 0; i < props.rows; i++) {
          defaultRows.push(
            h(SkeletonItem, {
              key: i,
              variant: 'p',
            })
          )
        }
        children.push(...defaultRows)
      }

      return h(
        'div',
        {
          class: [
            'ts-skeleton',
            { 'ts-skeleton--animated': props.animated },
          ],
          'aria-busy': 'true',
          'aria-live': 'polite',
        },
        children
      )
    }
  },
})

// ========== SkeletonItem ==========

export const skeletonItemProps = {
  variant: {
    type: String as PropType<SkeletonItemVariant>,
    default: 'p',
  },
  width: {
    type: [String, Number] as PropType<string | number>,
    default: '',
  },
  height: {
    type: [String, Number] as PropType<string | number>,
    default: '',
  },
}

export type SkeletonItemProps = ExtractPropTypes<typeof skeletonItemProps>

const VARIANT_SIZE_MAP: Record<SkeletonItemVariant, { width: number | string; height: number | string; borderRadius?: string }> = {
  p: { width: '100%', height: 16 },
  h1: { width: '60%', height: 32 },
  h2: { width: '50%', height: 28 },
  h3: { width: '40%', height: 24 },
  caption: { width: '30%', height: 12 },
  button: { width: 80, height: 32, borderRadius: '4px' },
  image: { width: 96, height: 96, borderRadius: '0' },
  circle: { width: 48, height: 48, borderRadius: '50%' },
}

export const SkeletonItem = defineComponent({
  name: 'TsSkeletonItem',
  props: skeletonItemProps,
  setup(props) {
    const ctx = inject(skeletonContextKey, null as SkeletonContext | null)

    return () => {
      const base = VARIANT_SIZE_MAP[props.variant] || VARIANT_SIZE_MAP.p
      const styleWidth = props.width !== '' ? (typeof props.width === 'number' ? `${props.width}px` : props.width) : base.width
      const styleHeight = props.height !== '' ? (typeof props.height === 'number' ? `${props.height}px` : props.height) : base.height
      const borderRadius = base.borderRadius || (props.variant === 'circle' ? '50%' : '4px')

      return h(
        'div',
        {
          class: [
            'ts-skeleton__item',
            `ts-skeleton__item--${props.variant}`,
            { 'is-animated': ctx?.animated ?? false },
          ],
          style: {
            width: styleWidth,
            height: styleHeight,
            borderRadius,
          },
        }
      )
    }
  },
})

export function installSkeleton(app: App) {
  app.component(Skeleton.name!, Skeleton)
  app.component(SkeletonItem.name!, SkeletonItem)
}

export default Skeleton
