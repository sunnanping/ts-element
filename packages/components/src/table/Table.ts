import type { App, PropType, ExtractPropTypes, VNode } from 'vue'
import { defineComponent, h, ref, shallowRef, computed, watch, reactive, nextTick } from 'vue'

export interface TableColumn {
  prop?: string
  label?: string
  width?: number | string
  minWidth?: number | string
  fixed?: boolean | 'left' | 'right'
  sortable?: boolean | 'custom'
  align?: 'left' | 'center' | 'right'
  headerAlign?: 'left' | 'center' | 'right'
  class?: string
  type?: 'selection' | 'index' | 'expand' | 'tag' | 'progress'
  formatter?: (row: Record<string, unknown>, column: TableColumn, cellValue: unknown, index: number) => string | VNode
  children?: TableColumn[]
}

export type TableSize = 'large' | 'default' | 'small'
export type TableHeight = number | string | undefined

export const tableProps = {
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
  height: {
    type: [String, Number] as PropType<TableHeight>,
    default: undefined,
  },
  maxHeight: {
    type: [String, Number] as PropType<TableHeight>,
    default: undefined,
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
  showSummary: {
    type: Boolean,
    default: false,
  },
  summaryMethod: {
    type: Function as PropType<(columns: TableColumn[], data: Record<string, unknown>[], index: number) => (string | number)[]>,
    default: undefined,
  },
  defaultSort: {
    type: Object,
    default: () => ({}),
  },
  loading: {
    type: Boolean,
    default: false,
  },
  loadingText: {
    type: String,
    default: '加载中',
  },
  fit: {
    type: Boolean,
    default: true,
  },
  nativeScrollbar: {
    type: Boolean,
    default: true,
  },
}

export type TableProps = ExtractPropTypes<typeof tableProps>

export const Table = defineComponent({
  name: 'TsTable',
  props: tableProps,
  emits: ['select', 'select-all', 'selection-change', 'sort-change', 'row-click', 'row-dblclick', 'current-change', 'expand-change'],
  setup(props, { emit, slots }) {
    const currentRow = shallowRef<Record<string, unknown> | null>(null)
    const selectedRows = ref<Record<string, unknown>[]>([])
    const expandedRows = reactive<Set<string | number>>(new Set())
    const sortState = reactive<Record<string, 'ascending' | 'descending' | null>>({})

    // 扁平化列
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

    const toPixel = (value: number | string | undefined): number => {
      if (typeof value === 'number') return value
      if (typeof value === 'string' && /^\d+(\.\d+)?px$/.test(value.trim())) return parseFloat(value)
      return 0
    }

    const getFixedSide = (col: TableColumn): 'left' | 'right' | null => {
      if (col.fixed === 'right') return 'right'
      if (col.fixed === true || col.fixed === 'left') return 'left'
      return null
    }

    // 每列固定信息：所在侧、距滚动区边缘的偏移、是否为最靠近滚动区的一列
    const fixedInfo = computed(() => {
      const cols = flatColumns.value
      const info: Record<number, { side: 'left' | 'right'; offset: number; isLast: boolean }> = {}

      const colWidth = (col: TableColumn): number => toPixel(col.width ?? col.minWidth)

      const leftIndexes: number[] = []
      let leftOffset = 0
      for (let i = 0; i < cols.length; i += 1) {
        if (getFixedSide(cols[i]) === 'left') {
          leftIndexes.push(i)
          info[i] = { side: 'left', offset: leftOffset, isLast: false }
          leftOffset += colWidth(cols[i])
        }
      }
      if (leftIndexes.length > 0) {
        info[leftIndexes[leftIndexes.length - 1]].isLast = true
      }

      const rightIndexes: number[] = []
      let rightOffset = 0
      for (let i = cols.length - 1; i >= 0; i -= 1) {
        if (getFixedSide(cols[i]) === 'right') {
          rightIndexes.push(i)
          info[i] = { side: 'right', offset: rightOffset, isLast: false }
          rightOffset += colWidth(cols[i])
        }
      }
      if (rightIndexes.length > 0) {
        info[rightIndexes[rightIndexes.length - 1]].isLast = true
      }

      return info
    })

    const getFixedCellClasses = (index: number): (string | undefined)[] => {
      const info = fixedInfo.value[index]
      if (!info) return []
      return [
        info.side === 'left' ? 'ts-table__cell--fixed-left' : 'ts-table__cell--fixed-right',
        info.isLast ? (info.side === 'left' ? 'is-last-fixed-left' : 'is-last-fixed-right') : undefined,
      ]
    }

    const getFixedCellStyle = (index: number): Record<string, string> => {
      const info = fixedInfo.value[index]
      if (!info) return {}
      return info.side === 'left' ? { left: `${info.offset}px` } : { right: `${info.offset}px` }
    }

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

    const handleSelectAll = (val: boolean) => {
      if (val) {
        selectedRows.value = [...props.data]
      } else {
        selectedRows.value = []
      }
      emit('select-all', val, selectedRows.value)
      emit('selection-change', selectedRows.value)
    }

    const handleSelect = (row: Record<string, unknown>, val: boolean) => {
      const index = selectedRows.value.indexOf(row)
      if (val && index === -1) {
        selectedRows.value.push(row)
      } else if (!val && index !== -1) {
        selectedRows.value.splice(index, 1)
      }
      emit('select', selectedRows.value, row)
      emit('selection-change', selectedRows.value)
    }

    // 表头全选框是否处于选中态
    const isAllSelected = computed(
      () => props.data.length > 0 && props.data.every((row) => selectedRows.value.includes(row))
    )

    const handleSort = (column: TableColumn) => {
      if (!column.sortable) return
      if (column.prop) {
        sortState[column.prop] = sortState[column.prop] === 'ascending' ? 'descending' : 'ascending'
      }
      emit('sort-change', { prop: column.prop ?? '', order: sortState[column.prop ?? ''] })
    }

    const toggleExpand = (row: Record<string, unknown>, index: number) => {
      const key = getRowKey(row, index)
      if (expandedRows.has(key)) {
        expandedRows.delete(key)
      } else {
        expandedRows.add(key)
      }
      emit('expand-change', row, Array.from(expandedRows))
    }

    const getCellValue = (row: Record<string, unknown>, column: TableColumn): unknown => {
      if (!column.prop) return ''
      return row[column.prop]
    }

    const renderCell = (row: Record<string, unknown>, column: TableColumn, rowIndex: number): VNode => {
      // 特殊类型
      if (column.type === 'index') {
        return h('span', null, rowIndex + 1)
      }
      if (column.type === 'selection') {
        const checked = selectedRows.value.includes(row)
        return h('input', {
          type: 'checkbox',
          checked,
          onChange: (e: Event) => handleSelect(row, (e.target as HTMLInputElement).checked),
        })
      }
      if (column.type === 'expand') {
        const key = getRowKey(row, rowIndex)
        const isExpanded = expandedRows.has(key)
        return h(
          'i',
          {
            class: ['ts-icon-ArrowRight', isExpanded && 'is-reverse'],
            onClick: () => toggleExpand(row, rowIndex),
            role: 'button',
            tabindex: 0,
          },
          undefined
        )
      }
      if (column.formatter) {
        const result = column.formatter(row, column, getCellValue(row, column), rowIndex)
        return typeof result === 'string' ? h('span', null, result) : result
      }
      return h('span', null, getCellValue(row, column) as any)
    }

    return () => {
      const cols = flatColumns.value

      return h(
        'div',
        {
          class: [
            'ts-table',
            {
              'ts-table--border': props.border,
              'ts-table--stripe': props.stripe,
              [`ts-table--${props.size}`]: props.size !== 'default',
              'ts-table--fit': props.fit,
            },
          ],
          style: props.height !== undefined ? { height: typeof props.height === 'number' ? `${props.height}px` : props.height } : undefined,
        },
        [
          // Loading mask
          props.loading
            ? h('div', { class: 'ts-table__loading-mask' }, [
                h('div', { class: 'ts-table__loading-spinner' }, [
                  h('i', { class: 'ts-icon-Loading ts-icon-loading' }),
                  h('span', null, props.loadingText),
                ]),
              ])
            : null,

          // Table body
          h(
            'table',
            {
              class: 'ts-table__inner',
              cellspacing: '0',
              cellpadding: '0',
            },
            [
              // Header
              props.showHeader
                ? h(
                    'thead',
                    { class: 'ts-table__header' },
                    h(
                      'tr',
                      null,
                      cols.map((col, colIndex) =>
                        h(
                          'th',
                          {
                            class: [
                              'ts-table__cell',
                              `ts-table__cell--${col.align ?? col.headerAlign ?? 'left'}`,
                              col.sortable && 'ts-table__cell--sortable',
                              ...getFixedCellClasses(colIndex),
                              col.class,
                            ],
                            style: {
                              width: col.width !== undefined ? (typeof col.width === 'number' ? `${col.width}px` : col.width) : undefined,
                              minWidth: col.minWidth !== undefined ? (typeof col.minWidth === 'number' ? `${col.minWidth}px` : col.minWidth) : undefined,
                              ...getFixedCellStyle(colIndex),
                            },
                            onClick: () => handleSort(col),
                          },
                          [
                            h('div', { class: 'ts-table__cell-inner' }, [
                              col.type === 'selection'
                                ? h('input', {
                                    type: 'checkbox',
                                    class: 'ts-table__select-all',
                                    'aria-label': '全选',
                                    checked: isAllSelected.value,
                                    onChange: (e: Event) =>
                                      handleSelectAll((e.target as HTMLInputElement).checked),
                                  })
                                : col.label,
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
                      )
                    )
                  )
                : null,

              // Body
              h(
                'tbody',
                { class: 'ts-table__body' },
                props.data.length === 0
                  ? h('tr', null, [
                      h('td', {
                        class: 'ts-table__empty',
                        colspan: cols.length,
                      }, [
                        h('div', { class: 'ts-table__empty-text' }, props.emptyText),
                      ]),
                    ])
                  : props.data.map((row, index) => {
                      const key = getRowKey(row, index)
                      const rowStyle = props.rowStyle
                        ? typeof props.rowStyle === 'function'
                          ? props.rowStyle(row, index)
                          : props.rowStyle
                        : undefined
                      const rowClass = props.rowClass
                        ? typeof props.rowClass === 'function'
                          ? props.rowClass(row, index)
                          : props.rowClass
                        : ''
                      const isCurrentRow = props.highlightCurrentRow && currentRow.value === row
                      const isExpanded = expandedRows.has(key)

                      return [
                        h(
                          'tr',
                          {
                            key,
                            class: [
                              'ts-table__row',
                              props.stripe && index % 2 === 1 && 'ts-table__row--stripe',
                              isCurrentRow && 'ts-table__row--current',
                              rowClass,
                            ],
                            style: rowStyle,
                            onClick: (e: MouseEvent) => handleRowClick(row, index, e),
                            onDblclick: (e: MouseEvent) => handleRowDblclick(row, index, e),
                          },
                          cols.map((col, colIndex) =>
                            h(
                              'td',
                              {
                                class: [
                                  'ts-table__cell',
                                  `ts-table__cell--${col.align ?? 'left'}`,
                                  ...getFixedCellClasses(colIndex),
                                  col.class,
                                ],
                                style: getFixedCellStyle(colIndex),
                              },
                              [renderCell(row, col, index)]
                            )
                          )
                        ),
                        // Expand row
                        isExpanded
                          ? h(
                              'tr',
                              { key: `${key}-expand` },
                              [
                                h('td', {
                                  class: 'ts-table__expand-wrapper',
                                  colspan: cols.length,
                                }, (slots.expand?.({ row, index }) ?? []).filter(Boolean)),
                              ]
                            )
                          : null,
                      ]
                    })
              ),

              // Summary
              props.showSummary
                ? h(
                    'tfoot',
                    { class: 'ts-table__footer' },
                    h(
                      'tr',
                      null,
                      cols.map((col, index) => {
                        const value = props.summaryMethod
                          ? props.summaryMethod(cols, props.data, index)
                          : ''
                        return h(
                          'td',
                          {
                            class: [
                              'ts-table__cell',
                              `ts-table__cell--${col.align ?? 'left'}`,
                              'ts-table__cell--summary',
                              ...getFixedCellClasses(index),
                            ],
                            style: getFixedCellStyle(index),
                          },
                          typeof value === 'object' ? (value as any)[col.prop ?? ''] : value
                        )
                      })
                    )
                  )
                : null,
            ]
          ),
        ]
      )
    }
  },
})

export function installTable(app: App) {
  app.component(Table.name!, Table)
}

export default Table
