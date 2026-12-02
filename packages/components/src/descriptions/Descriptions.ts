import type { App, PropType, ExtractPropTypes, InjectionKey } from 'vue'
import { defineComponent, h, computed, inject, provide, Slot, VNode } from 'vue'

export type DescriptionsDirection = 'horizontal' | 'vertical'
export type DescriptionsSize = 'medium' | 'small'

export interface DescriptionsContext {
  border: boolean
  column: number
  direction: DescriptionsDirection
  size: DescriptionsSize
}

export const descriptionsContextKey: InjectionKey<DescriptionsContext> = Symbol('descriptions')

export const descriptionsProps = {
  border: {
    type: Boolean,
    default: false,
  },
  column: {
    type: Number,
    default: 3,
  },
  direction: {
    type: String as PropType<DescriptionsDirection>,
    default: 'horizontal',
  },
  size: {
    type: String as PropType<DescriptionsSize>,
    default: 'medium',
  },
  title: {
    type: String,
    default: '',
  },
  extra: {
    type: String,
    default: '',
  },
}

export type DescriptionsProps = ExtractPropTypes<typeof descriptionsProps>

export const Descriptions = defineComponent({
  name: 'TsDescriptions',
  props: descriptionsProps,
  setup(props, { slots }) {
    const column = computed(() => Math.max(1, props.column))

    provide(descriptionsContextKey, {
      border: props.border,
      column: column.value,
      direction: props.direction,
      size: props.size,
    })

    /**
     * 收集所有 item
     */
    function collectItems(slot: Slot): VNode[] {
      const children: VNode[] = []
      const raw = slot()
      for (const node of raw) {
        if (node.type && (node.type as any).name === 'TsDescriptionsItem') {
          children.push(node)
        } else if (Array.isArray(node.children)) {
          children.push(...collectItems(() => node.children as VNode[]))
        }
      }
      return children
    }

    /**
     * 按列数分组（跨行/跨列处理）
     */
    function buildRows(items: VNode[], cols: number): VNode[][] {
      const rows: VNode[][] = []
      let currentRow: VNode[] = []
      let currentSpan = 0

      for (const item of items) {
        const span = (item.props?.span as number) || 1
        // 如果当前行剩余空间不够，换到下一行
        if (currentSpan + span > cols && currentRow.length > 0) {
          rows.push(currentRow)
          currentRow = []
          currentSpan = 0
        }
        currentRow.push(item)
        currentSpan += span
      }
      if (currentRow.length > 0) {
        rows.push(currentRow)
      }
      return rows
    }

    return () => {
      const items = slots.default ? collectItems(slots.default) : []
      const rows = buildRows(items, column.value)

      const header: any[] = []
      const body: any[] = []

      // Title row
      if (props.title || slots.title || props.extra || slots.extra) {
        header.push(
          h('tr', { class: 'ts-descriptions__title-row' }, [
            h(
              'th',
              {
                colspan: props.direction === 'horizontal' ? column.value * (props.border ? 2 : 1) : column.value,
                class: 'ts-descriptions__title-cell',
              },
              [
                h('div', { class: 'ts-descriptions__title' },
                  slots.title ? slots.title() : props.title
                ),
                h('div', { class: 'ts-descriptions__extra' },
                  slots.extra ? slots.extra() : props.extra
                ),
              ]
            ),
          ])
        )
      }

      if (props.direction === 'horizontal') {
        // horizontal: 每行 label1 | content1 | label2 | content2 ...
        for (const row of rows) {
          const cells: any[] = []
          for (const item of row) {
            const label = (item.props?.label as string) ?? ''
            const span = (item.props?.span as number) || 1
            const itemKey = String(item.key ?? Math.random())
            cells.push(
              h('td', {
                class: 'ts-descriptions__label',
                key: `label-${itemKey}`,
              }, slots[label] || label)
            )
            cells.push(
              h('td', {
                class: 'ts-descriptions__content',
                span: span > 1 ? span * (props.border ? 2 : 2) - 1 : undefined,
                key: `content-${itemKey}`,
              }, [item])
            )
          }
          body.push(h('tr', { class: 'ts-descriptions__row' }, cells))
        }
      } else {
        // vertical: 先渲染所有 label 行，再渲染所有 content 行
        const labelRowCells: any[] = []
        const contentRowCells: any[] = []
        for (const row of rows) {
          for (const item of row) {
            const label = (item.props?.label as string) ?? ''
            const span = (item.props?.span as number) || 1
            const itemKey = String(item.key ?? Math.random())
            labelRowCells.push(
              h('td', {
                class: 'ts-descriptions__label',
                key: `vl-${itemKey}`,
              }, slots[label] || label)
            )
            contentRowCells.push(
              h('td', {
                class: 'ts-descriptions__content',
                colspan: span > 1 ? span : undefined,
                key: `vc-${itemKey}`,
              }, [item])
            )
          }
        }
        body.push(h('tr', { class: 'ts-descriptions__row ts-descriptions__row--labels' }, labelRowCells))
        body.push(h('tr', { class: 'ts-descriptions__row ts-descriptions__row--contents' }, contentRowCells))
      }

      const table = h(
        'table',
        {
          class: [
            'ts-descriptions__table',
            { 'ts-descriptions__table--bordered': props.border },
          ],
        },
        [
          h('tbody', null, header.concat(body)),
        ]
      )

      return h(
        'div',
        {
          class: [
            'ts-descriptions',
            `ts-descriptions--${props.size}`,
            {
              'ts-descriptions--bordered': props.border,
              'ts-descriptions--vertical': props.direction === 'vertical',
            },
          ],
        },
        [table]
      )
    }
  },
})

// ========== DescriptionsItem ==========

export const descriptionsItemProps = {
  label: {
    type: String,
    default: '',
  },
  span: {
    type: Number,
    default: 1,
  },
}

export type DescriptionsItemProps = ExtractPropTypes<typeof descriptionsItemProps>

export const DescriptionsItem = defineComponent({
  name: 'TsDescriptionsItem',
  props: descriptionsItemProps,
  setup(props, { slots }) {
    const ctx = inject(descriptionsContextKey, null) as DescriptionsContext | null

    return () => {
      // DescriptionsItem 本身只返回 default slot 的内容
      return h(
        'div',
        { class: 'ts-descriptions-item' },
        slots.default?.() || []
      )
    }
  },
})

export function installDescriptions(app: App) {
  app.component(Descriptions.name!, Descriptions)
  app.component(DescriptionsItem.name!, DescriptionsItem)
}

export default Descriptions
