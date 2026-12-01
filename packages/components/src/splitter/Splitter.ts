import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, ref, computed, provide, inject, onBeforeUnmount } from 'vue'
import { isClient } from '@ts-element/utils'

export type SplitterLayout = 'horizontal' | 'vertical'
export type SplitterSizePattern = 'percent' | 'pixel'

export interface SplitterPaneContext {
  index: number
  size: number
  min: number
  max: number
  collapsible: boolean
  resizable: boolean
  collapsed: boolean
  sizePattern: SplitterSizePattern
}

export interface SplitterContext {
  layout: SplitterLayout
  panes: SplitterPaneContext[]
  dragging: boolean
  barSize: number
  registerPane: (pane: SplitterPaneContext) => void
  unregisterPane: (index: number) => void
  updatePaneSize: (index: number, size: number) => void
  toggleCollapse: (index: number) => void
}

const SplitterKey = Symbol('TsSplitter')

// ============ Splitter 主组件 ============

export const splitterProps = {
  layout: {
    type: String as PropType<SplitterLayout>,
    default: 'horizontal',
  },
  collapseOnClickBar: {
    type: Boolean,
    default: false,
  },
  draggingNumberRange: {
    type: Array as unknown as PropType<[number, number]>,
    default: () => [0, 100],
  },
  barSize: {
    type: Number,
    default: 4,
  },
}

export type SplitterProps = ExtractPropTypes<typeof splitterProps>

export const splitterEmits = {
  change: (paneIndex: number, size: number) => true,
  collapse: (paneIndex: number, collapsed: boolean) => true,
}

export type SplitterEmits = typeof splitterEmits

/**
 * TSElement Splitter 分隔面板组件
 */
export const Splitter = defineComponent({
  name: 'TsSplitter',
  props: splitterProps,
  emits: splitterEmits,
  setup(props, { emit, slots }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const panes = ref<SplitterPaneContext[]>([])
    const dragging = ref(false)
    const containerRef = ref<HTMLElement | null>(null)

    const registerPane = (pane: SplitterPaneContext) => {
      panes.value.push(pane)
      // 按 index 排序
      panes.value.sort((a, b) => a.index - b.index)
      normalizeSizes()
    }

    const unregisterPane = (index: number) => {
      panes.value = panes.value.filter(p => p.index !== index)
    }

    const updatePaneSize = (index: number, size: number) => {
      const pane = panes.value.find(p => p.index === index)
      if (pane) {
        pane.size = size
        emit('change', index, size)
      }
    }

    const toggleCollapse = (index: number) => {
      const pane = panes.value.find(p => p.index === index)
      if (pane && pane.collapsible) {
        pane.collapsed = !pane.collapsed
        emit('collapse', index, pane.collapsed)
        normalizeSizes()
      }
    }

    const normalizeSizes = () => {
      const total = props.draggingNumberRange[1] - props.draggingNumberRange[0]
      const minRange = props.draggingNumberRange[0]

      // 收集 collapsible pane 的状态
      const collapsedCount = panes.value.filter(p => p.collapsed).length
      const nonCollapsed = panes.value.filter(p => !p.collapsed)

      if (nonCollapsed.length === 0) return

      // 分配大小
      const equal = (total - collapsedCount * 0) / nonCollapsed.length
      panes.value.forEach(p => {
        if (p.collapsed) {
          p.size = 0
        } else {
          // 保证不小于 min 和不大于 max
          const clamped = Math.max(p.min + minRange, Math.min(p.max + minRange, p.size || equal))
          p.size = clamped
        }
      })
    }

    const ctx: SplitterContext = {
      layout: computed(() => props.layout).value,
      panes: panes.value,
      dragging: dragging.value,
      barSize: props.barSize,
      registerPane,
      unregisterPane,
      updatePaneSize,
      toggleCollapse,
    }

    provide(SplitterKey, ctx)

    // 监听 layout 变化，重新计算 ctx
    computed(() => {
      ctx.layout = props.layout
      ctx.dragging = dragging.value
      ctx.barSize = props.barSize
      return null
    })

    const handleDragStart = (index: number, e: MouseEvent) => {
      dragging.value = true
      const startPos = props.layout === 'horizontal' ? e.clientX : e.clientY
      const paneA = panes.value[index]
      const paneB = panes.value[index + 1]
      if (!paneA || !paneB || !paneA.resizable || !paneB.resizable) return

      const startSizeA = paneA.size
      const containerSize = props.layout === 'horizontal'
        ? containerRef.value?.clientWidth ?? 100
        : containerRef.value?.clientHeight ?? 100

      const onMove = (ev: MouseEvent) => {
        const currentPos = props.layout === 'horizontal' ? ev.clientX : ev.clientY
        const deltaPx = currentPos - startPos
        const deltaPercent = (deltaPx / containerSize) * 100

        let newSizeA = startSizeA + deltaPercent
        const minA = paneA.min + props.draggingNumberRange[0]
        const maxA = paneA.max + props.draggingNumberRange[0]
        const minB = paneB.min + props.draggingNumberRange[0]
        const maxB = paneB.max + props.draggingNumberRange[0]

        // 计算 B 的大小
        const total = props.draggingNumberRange[1]
        let newSizeB = total - newSizeA

        // 限制
        newSizeA = Math.max(minA, Math.min(maxA, newSizeA))
        newSizeB = Math.max(minB, Math.min(maxB, total - newSizeA))
        // 重新调整 A
        newSizeA = total - newSizeB

        updatePaneSize(index, newSizeA)
        updatePaneSize(index + 1, newSizeB)
      }

      const onUp = () => {
        dragging.value = false
        document.removeEventListener('mousemove', onMove)
        document.removeEventListener('mouseup', onUp)
        document.body.style.cursor = ''
        document.body.style.userSelect = ''
      }

      document.addEventListener('mousemove', onMove)
      document.addEventListener('mouseup', onUp)
      document.body.style.cursor = props.layout === 'horizontal' ? 'col-resize' : 'row-resize'
      document.body.style.userSelect = 'none'
    }

    onBeforeUnmount(() => {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    })

    // 渲染子组件
    const renderChildren = () => {
      const defaultSlot = slots.default?.() ?? []
      const paneChildren: any[] = []
      let paneCount = 0

      defaultSlot.forEach((vnode, i) => {
        if (!vnode || typeof vnode.type === 'symbol') return
        // 标记 pane index
        const cloned = h(vnode.type as any, {
          ...(vnode.props ?? {}),
          key: vnode.key ?? i,
          _paneIndex: paneCount,
        })
        paneChildren.push(cloned)
        paneCount++
      })

      // 为每个 pane 之间插入 bar
      const result: any[] = []
      paneChildren.forEach((pane, idx) => {
        result.push(pane)
        if (idx < paneChildren.length - 1) {
          result.push(
            h(SplitterBar, {
              key: `bar-${idx}`,
              paneIndex: idx,
              layout: props.layout,
              barSize: props.barSize,
              collapseOnClickBar: props.collapseOnClickBar,
              onDragStart: (e: MouseEvent) => handleDragStart(idx, e),
              onCollapse: () => {
                if (props.collapseOnClickBar) {
                  toggleCollapse(idx + 1)
                }
              },
            })
          )
        }
      })

      return result
    }

    return () => {
      const style: CSSProperties = {
        display: 'flex',
        flexDirection: props.layout === 'horizontal' ? 'row' : 'column',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }

      return h(
        'div',
        {
          ref: containerRef,
          class: ['ts-splitter', `ts-splitter--${props.layout}`],
          style,
        },
        renderChildren()
      )
    }
  },
})

// ============ SplitterPane ============

export const splitterPaneProps = {
  min: {
    type: Number,
    default: 0,
  },
  max: {
    type: Number,
    default: 100,
  },
  size: {
    type: Number,
    default: 50,
  },
  collapsible: {
    type: Boolean,
    default: false,
  },
  resizable: {
    type: Boolean,
    default: true,
  },
  sizePattern: {
    type: String as PropType<SplitterSizePattern>,
    default: 'percent',
  },
}

export type SplitterPaneProps = ExtractPropTypes<typeof splitterPaneProps>

/**
 * TSElement SplitterPane 分隔面板 - 子面板
 */
export const SplitterPane = defineComponent({
  name: 'TsSplitterPane',
  props: {
    ...splitterPaneProps,
    _paneIndex: {
      type: Number,
      default: 0,
    },
  },
  setup(props, { slots }) {
    const splitterCtx = inject<SplitterContext>(SplitterKey as any)

    const paneState = ref<SplitterPaneContext>({
      index: props._paneIndex,
      size: props.size,
      min: props.min,
      max: props.max,
      collapsible: props.collapsible,
      resizable: props.resizable,
      collapsed: false,
      sizePattern: props.sizePattern,
    })

    splitterCtx?.registerPane(paneState.value)

    onBeforeUnmount(() => {
      splitterCtx?.unregisterPane(props._paneIndex)
    })

    return () => {
      const size = paneState.value.collapsed ? 0 : paneState.value.size
      const style: CSSProperties = {
        flex: `0 0 ${size}%`,
        width: splitterCtx?.layout === 'horizontal' ? `${size}%` : 'auto',
        height: splitterCtx?.layout === 'vertical' ? `${size}%` : 'auto',
        overflow: 'auto',
      }

      return h(
        'div',
        {
          class: ['ts-splitter-pane', { 'ts-splitter-pane--collapsed': paneState.value.collapsed }],
          style,
        },
        slots.default?.()
      )
    }
  },
})

// ============ SplitterBar ============

export const splitterBarProps = {
  paneIndex: {
    type: Number,
    default: 0,
  },
  layout: {
    type: String as PropType<SplitterLayout>,
    default: 'horizontal',
  },
  barSize: {
    type: Number,
    default: 4,
  },
  collapseOnClickBar: {
    type: Boolean,
    default: false,
  },
}

export const SplitterBar = defineComponent({
  name: 'TsSplitterBar',
  props: splitterBarProps,
  emits: ['drag-start', 'collapse'],
  setup(props, { emit }) {
    const handleMouseDown = (e: MouseEvent) => {
      e.preventDefault()
      emit('drag-start', e)
    }

    const handleClick = () => {
      if (props.collapseOnClickBar) {
        emit('collapse')
      }
    }

    return () => {
      const isHorizontal = props.layout === 'horizontal'
      const style: CSSProperties = {
        flex: `0 0 ${props.barSize}px`,
        width: isHorizontal ? `${props.barSize}px` : '100%',
        height: isHorizontal ? '100%' : `${props.barSize}px`,
        cursor: isHorizontal ? 'col-resize' : 'row-resize',
        backgroundColor: '#e4e7ed',
        transition: 'background-color 0.2s',
        position: 'relative',
      }

      // 拖拽提示条
      const indicatorStyle: CSSProperties = isHorizontal
        ? {
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: '2px',
            height: '24px',
            backgroundColor: '#c0c4cc',
            borderRadius: '1px',
          }
        : {
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: '24px',
            height: '2px',
            backgroundColor: '#c0c4cc',
            borderRadius: '1px',
          }

      return h(
        'div',
        {
          class: ['ts-splitter-bar', `ts-splitter-bar--${props.layout}`],
          style,
          onMousedown: handleMouseDown,
          onClick: handleClick,
        },
        [h('div', { class: 'ts-splitter-bar__indicator', style: indicatorStyle })]
      )
    }
  },
})

export function installSplitter(app: App) {
  app.component(Splitter.name!, Splitter)
  app.component(SplitterPane.name!, SplitterPane)
}

export default Splitter
