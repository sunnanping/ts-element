import type { App, PropType, ExtractPropTypes, VNode } from 'vue'
import { defineComponent, h, ref, shallowRef, computed, reactive } from 'vue'
import { createFixedVirtual } from '@ts-element-ui/utils'
import type { TableColumn, TableSize } from '../table/Table'

export const tableV2Props = {
  data: {
    type: Array as PropType<Record<string, unknown>[]>,
    default: () => [],
  },
  columns: {
    type: Array as PropType<TableColumn[]>,
    default: () => [],
  },
  border: {
    type: Boolean,
    default: false,
  },
  stripe: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String as PropType<TableSize>,
    default: 'default',
  },
  /** 表格总高度 */
  height: {
    type: [String, Number] as PropType<number | string>,
    default: 400,
  },
  /** 固定表头 */
  fixed: {
    type: Boolean,
    default: true,
  },
  /** 行高 */
  rowHeight: {
    type: Number,
    default: 48,
  },
  /** 表头高度 */
  headerHeight: {
    type: Number,
    default: 55,
  },
  highlightCurrentRow: {
    type: Boolean,
    default: false,
  },
  rowKey: {
    type: [String, Function] as PropType<string | ((row: Record<string, unknown>) => string | number)>,
    default: '',
  },
  rowStyle: {
    type: [Object, Function] as PropType<Record<string, string> | ((row: Record<string, unknown>, index: number) => Record<string, string>)>,
    default: undefined,
  },
  rowClass: {
    type: [String, Function] as PropType<string | ((row: Record<string, unknown>, index: number) => string)>,
    default: undefined,
  },
  emptyText: {
    type: String,
    default: '暂无数据',
  },
  showHeader: {
    type: Boolean,
    default: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  loadingText: {
    type: String,
    default: '加载中',
  },
}

export type TableV2Props = ExtractPropTypes<typeof tableV2Props>

export const tableV2Emits = ['select', 'select-all', 'selection-change', 'sort-change', 'row-click', 'row-dblclick', 'current-change']

/**
 * TSElement TableV2 - 虚拟化表格
 * 与 Table API 兼容，表头固定，表体用虚拟滚动
 */
export const TableV2 = defineComponent({
  name: 'TsTableV2',
  props: tableV2Props,
  emits: tableV2Emits,
  setup(props, { emit, slots }) {
    const currentRow = shallowRef<Record<string, unknown> | null>(null)
    const selectedRows = ref<Record<string, unknown>[]>([])
    const sortState = reactive<Record<string, 'ascending' | 'descending' | null>>({})
    const scrollOffset = ref(0)

    const flatColumns = computed(() => {
      const flatten = (cols: TableColumn[]): TableColumn[] => {
        const result: TableColumn[] = []
        for (const col of cols) {
          if (col.children && col.children.length > 0) {
            result.push(...flatten(col.children))
          } else {
            result.push(col)
          }
        }
        return result
      }
      return flatten(props.columns)
    })

    const scrollViewportHeight = computed(() => {
      const totalH = typeof props.height === 'number' ? props.height : parseInt(props.height as string, 10)
      if (isNaN(totalH)) return 400
      return props.showHeader ? totalH - props.headerHeight : totalH
    })

    const virtualResult = computed(() => {
      return createFixedVirtual(
        props.data.length,
        props.rowHeight,
        scrollViewportHeight.value,
        scrollOffset.value
      )
    })

    const getRowKey = (row: Record<string, unknown>, index: number): string | number => {
      if (!props.rowKey) return index
      if (typeof props.rowKey === 'function') return props.rowKey(row)
      return String(row[props.rowKey] ?? index)
    }

    const handleRowClick = (row: Record<string, unknown>, index: number, event: MouseEvent) => {
      emit('row-click', row, event, index)
      if (props.highlightCurrentRow) {
        currentRow.value = row
        emit('current-change', row, null)
      }
    }

    const handleRowDblclick = (row: Record<string, unknown>, index: number, event: MouseEvent) => {
      emit('row-dblclick', row, event, index)
    }

    const handleSort = (column: TableColumn) => {
      if (!column.sortable) return
      if (column.prop) {
        sortState[column.prop] = sortState[column.prop] === 'ascending' ? 'descending' : 'ascending'
      }
      emit('sort-change', { prop: column.prop ?? '', order: sortState[column.prop ?? ''] })
    }

    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement
      scrollOffset.value = target.scrollTop
    }

    const getCellValue = (row: Record<string, unknown>, column: TableColumn): unknown => {
      if (!column.prop) return ''
      return row[column.prop]
    }

    const renderCell = (row: Record<string, unknown>, column: TableColumn, rowIndex: number): VNode => {
      if (column.type === 'index') {
        return h('span', null, rowIndex + 1)
      }
      if (column.type === 'selection') {
        const checked = selectedRows.value.includes(row)
        return h('input', {
          type: 'checkbox',
          checked,
          onChange: (e: Event) => {
            const val = (e.target as HTMLInputElement).checked
            const index = selectedRows.value.indexOf(row)
            if (val && index === -1) {
              selectedRows.value.push(row)
            } else if (!val && index !== -1) {
              selectedRows.value.splice(index, 1)
            }
            emit('select', selectedRows.value, row)
            emit('selection-change', selectedRows.value)
          },
        })
      }
      if (column.formatter) {
        const result = column.formatter(row, column, getCellValue(row, column), rowIndex)
        return typeof result === 'string' ? h('span', null, result) : result
      }
      return h('span', null, getCellValue(row, column) as any)
    }

    const isColumnFixed = (col: TableColumn): boolean => {
      return col.fixed === true || col.fixed === 'left' || col.fixed === 'right'
    }

    return () => {
      const cols = flatColumns.value
      const vResult = virtualResult.value

      // 计算固定列累计 left 偏移
      let leftOffset = 0
      const colOffsets: Array<{ width: number; left: number | null; right: number | null }> = cols.map(col => {
        const w = typeof col.width === 'number' ? col.width : col.width !== undefined ? parseInt(col.width, 10) : col.minWidth ? (typeof col.minWidth === 'number' ? col.minWidth : parseInt(col.minWidth, 10)) : 120
        let left: number | null = null
        let right: number | null = null
        if (col.fixed === 'left') {
          left = leftOffset
          leftOffset += w
        } else if (col.fixed === 'right') {
          // 右边稍后计算
        }
        return { width: w, left, right }
      })
      // 计算 right
      let rightOffset = 0
      for (let i = cols.length - 1; i >= 0; i--) {
        if (cols[i].fixed === 'right') {
          colOffsets[i].right = rightOffset
          rightOffset += colOffsets[i].width
        }
      }

      const tableHeight = typeof props.height === 'number' ? `${props.height}px` : props.height

      return h(
        'div',
        {
          class: [
            'ts-table',
            'ts-table-v2',
            {
              'ts-table--border': props.border,
              'ts-table--stripe': props.stripe,
              [`ts-table--${props.size}`]: props.size !== 'default',
            },
          ],
          style: { height: tableHeight },
        },
        [
          props.loading
            ? h('div', { class: 'ts-table__loading-mask' }, [
                h('div', { class: 'ts-table__loading-spinner' }, [
                  h('i', { class: 'ts-icon-Loading ts-icon-loading' }),
                  h('span', null, props.loadingText),
                ]),
              ])
            : null,

          // 表头 - sticky
          props.showHeader
            ? h(
                'div',
                {
                  class: 'ts-table-v2__header',
                  style: {
                    height: `${props.headerHeight}px`,
                    flexShrink: 0,
                  },
                },
                h(
                  'table',
                  { class: 'ts-table__inner', cellspacing: '0', cellpadding: '0' },
                  h(
                    'thead',
                    null,
                    h(
                      'tr',
                      null,
                      cols.map((col, ci) => {
                        const offset = colOffsets[ci]
                        const fixedStyle: Record<string, string> = {}
                        if (offset.left !== null) fixedStyle.left = `${offset.left}px`
                        if (offset.right !== null) fixedStyle.right = `${offset.right}px`
                        if (isColumnFixed(col)) {
                          fixedStyle.position = 'sticky'
                          fixedStyle.zIndex = '2'
                          fixedStyle.background = 'var(--ts-table-header-background, #f5f7fa)'
                        }
                        return h(
                          'th',
                          {
                            class: [
                              'ts-table__cell',
                              `ts-table__cell--${col.align ?? col.headerAlign ?? 'left'}`,
                              col.sortable && 'ts-table__cell--sortable',
                              col.class,
                            ],
                            style: {
                              height: `${props.headerHeight}px`,
                              width: col.width !== undefined ? (typeof col.width === 'number' ? `${col.width}px` : col.width) : undefined,
                              minWidth: col.minWidth !== undefined ? (typeof col.minWidth === 'number' ? `${col.minWidth}px` : col.minWidth) : undefined,
                              ...fixedStyle,
                            },
                            onClick: () => handleSort(col),
                          },
                          [
                            h('div', { class: 'ts-table__cell-inner' }, [
                              col.label,
                              col.sortable && col.prop
                                ? h(
                                    'span',
                                    {
                                      class: [
                                        'ts-table__sort-caret',
                                        'ascending',
                                        sortState[col.prop] === 'ascending' && 'is-active',
                                      ],
                                    },
                                    '▲'
                                  )
                                : null,
                              col.sortable && col.prop
                                ? h(
                                    'span',
                                    {
                                      class: [
                                        'ts-table__sort-caret',
                                        'descending',
                                        sortState[col.prop] === 'descending' && 'is-active',
                                      ],
                                    },
                                    '▼'
                                  )
                                : null,
                            ]),
                          ]
                        )
                      })
                    )
                  )
                )
              )
            : null,

          // 表体 - 虚拟滚动
          h(
            'div',
            {
              class: 'ts-table-v2__body-scroller',
              style: { flex: 1, overflowY: 'auto' },
              onScroll: handleScroll,
            },
            props.data.length === 0
              ? h(
                  'div',
                  { class: 'ts-table__empty' },
                  [h('div', { class: 'ts-table__empty-text' }, props.emptyText)]
                )
              : h(
                  'div',
                  {
                    class: 'ts-table-v2__phantom',
                    style: { height: `${vResult.totalHeight}px`, position: 'relative' },
                  },
                  vResult.items.map(vitem => {
                    const row = props.data[vitem.index]
                    const rowIndex = vitem.index
                    const key = getRowKey(row, rowIndex)
                    const rowStyle = props.rowStyle
                      ? typeof props.rowStyle === 'function'
                        ? props.rowStyle(row, rowIndex)
                        : props.rowStyle
                      : undefined
                    const rowClass = props.rowClass
                      ? typeof props.rowClass === 'function'
                        ? props.rowClass(row, rowIndex)
                        : props.rowClass
                      : ''
                    const isCurrentRow = props.highlightCurrentRow && currentRow.value === row

                    return h(
                      'div',
                      {
                        key,
                        class: [
                          'ts-table__row',
                          'ts-table-v2__row',
                          props.stripe && rowIndex % 2 === 1 && 'ts-table__row--stripe',
                          isCurrentRow && 'ts-table__row--current',
                          rowClass,
                        ],
                        style: {
                          position: 'absolute',
                          top: `${vitem.offset}px`,
                          left: 0,
                          right: 0,
                          height: `${props.rowHeight}px`,
                          display: 'flex',
                          ...rowStyle,
                        },
                        onClick: (e: MouseEvent) => handleRowClick(row, rowIndex, e),
                        onDblclick: (e: MouseEvent) => handleRowDblclick(row, rowIndex, e),
                      },
                      cols.map((col, ci) => {
                        const offset = colOffsets[ci]
                        const fixedStyle: Record<string, string> = {}
                        if (offset.left !== null) fixedStyle.left = `${offset.left}px`
                        if (offset.right !== null) fixedStyle.right = `${offset.right}px`
                        if (isColumnFixed(col)) {
                          fixedStyle.position = 'sticky'
                          fixedStyle.zIndex = '1'
                          fixedStyle.background = 'var(--ts-table-row-background, #fff)'
                        }
                        return h(
                          'div',
                          {
                            class: [
                              'ts-table__cell',
                              `ts-table__cell--${col.align ?? 'left'}`,
                              col.class,
                            ],
                            style: {
                              flex: col.width === undefined && col.minWidth === undefined ? 1 : undefined,
                              width: col.width !== undefined ? (typeof col.width === 'number' ? `${col.width}px` : col.width) : undefined,
                              minWidth: col.minWidth !== undefined ? (typeof col.minWidth === 'number' ? `${col.minWidth}px` : col.minWidth) : undefined,
                              height: `${props.rowHeight}px`,
                              ...fixedStyle,
                            },
                          },
                          [renderCell(row, col, rowIndex)]
                        )
                      })
                    )
                  })
                )
          ),
        ]
      )
    }
  },
})

export function installTableV2(app: App) {
  app.component(TableV2.name!, TableV2)
}

export default TableV2
