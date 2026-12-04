import type { App, PropType, ExtractPropTypes, VNode } from 'vue'
import { defineComponent, h, ref, shallowRef, computed, watch, reactive, onUnmounted } from 'vue'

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

export interface TreeProps {
  children?: string
  hasChildren?: string
}

export interface SpanMethodPayload {
  row: Record<string, unknown>
  column: TableColumn
  rowIndex: number
  columnIndex: number
}

export interface SpanMethodResult {
  rowspan?: number
  colspan?: number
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
  treeProps: {
    type: Object as PropType<TreeProps>,
    default: () => ({}),
  },
  defaultExpandAll: {
    type: Boolean,
    default: false,
  },
  spanMethod: {
    type: Function as PropType<(data: SpanMethodPayload) => SpanMethodResult | undefined>,
    default: undefined,
  },
  resizable: {
    type: Boolean,
    default: false,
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

interface VisibleRow {
  row: Record<string, unknown>
  key: string | number
  level: number
  hasChildren: boolean
  expanded: boolean
  index: number
}

interface HeaderCell {
  col: TableColumn
  depth: number
  colspan: number
  rowspan: number
  colIndex: number
}

interface CellSpan {
  rowspan: number
  colspan: number
}

export const Table = defineComponent({
  name: 'TsTable',
  props: tableProps,
  emits: ['select', 'select-all', 'selection-change', 'sort-change', 'row-click', 'row-dblclick', 'current-change', 'expand-change'],
  setup(props, { emit, slots }) {
    const currentRow = shallowRef<Record<string, unknown> | null>(null)
    const selectedRows = ref<Record<string, unknown>[]>([])
    const expandedRows = reactive<Set<string | number>>(new Set())
    const sortState = reactive<Record<string, 'ascending' | 'descending' | null>>({})
    const activeSortProp = ref('')

    const normalizeSortOrder = (order: unknown): 'ascending' | 'descending' | null => {
      if (order === 'ascending' || order === 'asc') return 'ascending'
      if (order === 'descending' || order === 'desc') return 'descending'
      return null
    }

    // defaultSort：初始化排序状态（支持 asc / desc 别名）
    watch(
      () => props.defaultSort,
      (value) => {
        Object.keys(sortState).forEach((key) => {
          sortState[key] = null
        })
        const sort = value as { prop?: string; order?: string } | undefined
        const order = normalizeSortOrder(sort?.order)
        activeSortProp.value = sort?.prop && order ? sort.prop : ''
        if (activeSortProp.value && order) {
          sortState[activeSortProp.value] = order
        }
      },
      { immediate: true, deep: true }
    )

    // 仅 sortable === true 时本地排序；sortable === 'custom' 交给使用方（如远程排序）
    const isLocalSort = (prop: string): boolean => {
      const findColumn = (cols: TableColumn[]): TableColumn | undefined => {
        for (const col of cols) {
          if (col.prop === prop) return col
          if (col.children) {
            const child = findColumn(col.children)
            if (child) return child
          }
        }
        return undefined
      }
      const column = findColumn(props.columns)
      return !column || column.sortable === true
    }

    // 排序后的数据（仅影响渲染顺序，不修改用户传入的 data）
    const sortedData = computed<Record<string, unknown>[]>(() => {
      const prop = activeSortProp.value
      const order = prop ? sortState[prop] : null
      if (!prop || !order || !isLocalSort(prop)) return props.data
      const factor = order === 'ascending' ? 1 : -1
      const rows = props.data.slice()
      rows.sort((a, b) => {
        const av = a[prop]
        const bv = b[prop]
        if (av === bv) return 0
        if (av === null || av === undefined) return -1 * factor
        if (bv === null || bv === undefined) return 1 * factor
        let result: number
        if (typeof av === 'number' && typeof bv === 'number') {
          result = av - bv
        } else if (av instanceof Date && bv instanceof Date) {
          result = av.getTime() - bv.getTime()
        } else {
          result = String(av).localeCompare(String(bv), 'zh-CN', { numeric: true })
        }
        return result * factor
      })
      return rows
    })

    // 扁平化列（叶子列）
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

    // 树形配置
    const childrenField = computed(() => props.treeProps?.children || 'children')
    const hasChildrenField = computed(() => props.treeProps?.hasChildren || 'hasChildren')

    const getChildRows = (row: Record<string, unknown>): Record<string, unknown>[] => {
      const value = row[childrenField.value]
      return Array.isArray(value) ? (value as Record<string, unknown>[]) : []
    }

    const computeHasChildren = (row: Record<string, unknown>): boolean => {
      if (getChildRows(row).length > 0) return true
      return Boolean(row[hasChildrenField.value])
    }

    const resolveRowKey = (row: Record<string, unknown>, fallback: string | number): string | number => {
      if (!props.rowKey) return fallback
      if (typeof props.rowKey === 'function') return props.rowKey(row)
      return String(row[props.rowKey] ?? fallback)
    }

    // 无 rowKey 时使用与树形路径一致的字符串索引作为兜底 key
    const getRowKey = (row: Record<string, unknown>, index: number): string | number => resolveRowKey(row, String(index))

    // 可见行（树形展开后扁平化的结果）
    const visibleRows = computed<VisibleRow[]>(() => {
      const result: VisibleRow[] = []
      const walk = (rows: Record<string, unknown>[], level: number, parentPath: string) => {
        rows.forEach((row, i) => {
          const path = parentPath === '' ? `${i}` : `${parentPath}-${i}`
          const key = resolveRowKey(row, path)
          const hasChildren = computeHasChildren(row)
          const expanded = expandedRows.has(key)
          result.push({ row, key, level, hasChildren, expanded, index: result.length })
          if (expanded && hasChildren) {
            const children = getChildRows(row)
            if (children.length > 0) walk(children, level + 1, path)
          }
        })
      }
      walk(sortedData.value, 0, '')
      return result
    })

    const isTreeTable = computed(() => visibleRows.value.some((item) => item.hasChildren))

    // defaultExpandAll：初始化展开所有含子节点的行
    watch(
      () => [props.data, props.defaultExpandAll, props.rowKey, props.treeProps] as const,
      () => {
        if (!props.defaultExpandAll) return
        const walk = (rows: Record<string, unknown>[], parentPath: string) => {
          rows.forEach((row, i) => {
            const path = parentPath === '' ? `${i}` : `${parentPath}-${i}`
            const children = getChildRows(row)
            if (children.length > 0) {
              expandedRows.add(resolveRowKey(row, path))
              walk(children, path)
            }
          })
        }
        walk(props.data, '')
      },
      { immediate: true }
    )

    const toggleTreeExpand = (item: VisibleRow) => {
      if (expandedRows.has(item.key)) {
        expandedRows.delete(item.key)
      } else {
        expandedRows.add(item.key)
      }
      emit('expand-change', item.row, Array.from(expandedRows))
    }

    // 多级表头
    const countLeaf = (col: TableColumn): number =>
      col.children && col.children.length > 0
        ? col.children.reduce((sum, child) => sum + countLeaf(child), 0)
        : 1

    const getMaxHeaderDepth = (cols: TableColumn[]): number => {
      let max = 0
      for (const col of cols) {
        const depth = col.children && col.children.length > 0 ? 1 + getMaxHeaderDepth(col.children) : 1
        if (depth > max) max = depth
      }
      return max
    }

    const headerRows = computed<HeaderCell[][]>(() => {
      const cols = props.columns
      if (cols.length === 0) return []
      const maxDepth = getMaxHeaderDepth(cols)
      const rows: HeaderCell[][] = Array.from({ length: maxDepth }, () => [])
      let flatIndex = 0
      const walk = (list: TableColumn[], depth: number) => {
        for (const col of list) {
          if (col.children && col.children.length > 0) {
            rows[depth].push({ col, depth, colspan: countLeaf(col), rowspan: 1, colIndex: -1 })
            walk(col.children, depth + 1)
          } else {
            rows[depth].push({ col, depth, colspan: 1, rowspan: maxDepth - depth, colIndex: flatIndex })
            flatIndex += 1
          }
        }
      }
      walk(cols, 0)
      return rows
    })

    // 列宽拖拽（仅维护本地宽度状态，不修改用户 columns）
    const columnWidths = reactive<Record<number, number>>({})
    const getWidthValue = (colIndex: number, col: TableColumn): string | number | undefined => {
      if (colIndex >= 0 && columnWidths[colIndex] !== undefined) return `${columnWidths[colIndex]}px`
      if (col.width === undefined) return undefined
      return typeof col.width === 'number' ? `${col.width}px` : col.width
    }

    let cleanupResize: (() => void) | null = null
    const handleResizeStart = (event: MouseEvent, cell: HeaderCell) => {
      event.stopPropagation()
      event.preventDefault()
      if (cell.colIndex < 0) return
      const colIndex = cell.colIndex
      const startX = event.clientX
      const startWidth = (columnWidths[colIndex] ?? toPixel(cell.col.width)) || 100
      const onMove = (moveEvent: MouseEvent) => {
        columnWidths[colIndex] = Math.max(40, startWidth + (moveEvent.clientX - startX))
      }
      const onUp = () => {
        document.removeEventListener('mousemove', onMove)
        document.removeEventListener('mouseup', onUp)
        cleanupResize = null
      }
      cleanupResize?.()
      document.addEventListener('mousemove', onMove)
      document.addEventListener('mouseup', onUp)
      cleanupResize = () => {
        document.removeEventListener('mousemove', onMove)
        document.removeEventListener('mouseup', onUp)
      }
    }
    onUnmounted(() => cleanupResize?.())

    // 合并单元格：预计算 span 网格，被覆盖的格子不再渲染
    const spanGrid = computed<Record<number, Record<number, CellSpan>>>(() => {
      const grid: Record<number, Record<number, CellSpan>> = {}
      if (!props.spanMethod) return grid
      const rows = visibleRows.value
      const cols = flatColumns.value
      const covered: boolean[][] = rows.map(() => cols.map(() => false))
      for (let r = 0; r < rows.length; r += 1) {
        for (let c = 0; c < cols.length; c += 1) {
          if (covered[r][c]) continue
          const span = props.spanMethod({ row: rows[r].row, column: cols[c], rowIndex: r, columnIndex: c })
          const rowspan = span?.rowspan ?? 1
          const colspan = span?.colspan ?? 1
          if (rowspan <= 0 || colspan <= 0) {
            covered[r][c] = true
            continue
          }
          for (let dr = 0; dr < rowspan; dr += 1) {
            for (let dc = 0; dc < colspan; dc += 1) {
              if (dr === 0 && dc === 0) continue
              const target = covered[r + dr]
              if (target && c + dc < cols.length) target[c + dc] = true
            }
          }
          if (!grid[r]) grid[r] = {}
          grid[r][c] = { rowspan, colspan }
        }
      }
      return grid
    })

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
        activeSortProp.value = column.sortable === true ? column.prop : ''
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

    const renderTreeArrow = (item: VisibleRow): VNode => {
      if (item.hasChildren) {
        return h('i', {
          class: ['ts-table__tree-expand', item.expanded && 'is-expanded'],
          role: 'button',
          tabindex: 0,
          onClick: (e: MouseEvent) => {
            e.stopPropagation()
            toggleTreeExpand(item)
          },
        })
      }
      return h('span', { class: 'ts-table__tree-placeholder' })
    }

    const renderHeaderCell = (cell: HeaderCell, key: number): VNode => {
      const { col } = cell
      const isLeaf = cell.colIndex >= 0
      const align = col.headerAlign ?? col.align ?? 'left'
      const style: Record<string, string | number> = {}
      const width = getWidthValue(cell.colIndex, col)
      if (width !== undefined) style.width = width
      if (col.minWidth !== undefined) {
        style.minWidth = typeof col.minWidth === 'number' ? `${col.minWidth}px` : col.minWidth
      }
      if (isLeaf) Object.assign(style, getFixedCellStyle(cell.colIndex))

      const showSort = isLeaf && !!col.sortable && !!col.prop

      return h(
        'th',
        {
          key,
          colspan: cell.colspan,
          rowspan: cell.rowspan,
          class: [
            'ts-table__cell',
            `ts-table__cell--${align}`,
            showSort && 'ts-table__cell--sortable',
            ...(isLeaf ? getFixedCellClasses(cell.colIndex) : []),
            col.children && col.children.length > 0 ? 'ts-table__cell--group' : undefined,
            col.class,
          ],
          style,
          onClick: () => {
            if (isLeaf) handleSort(col)
          },
        },
        h('div', { class: 'ts-table__cell-inner' }, [
          isLeaf && col.type === 'selection'
            ? h('input', {
                type: 'checkbox',
                class: 'ts-table__select-all',
                'aria-label': '全选',
                checked: isAllSelected.value,
                onChange: (e: Event) => handleSelectAll((e.target as HTMLInputElement).checked),
              })
            : col.label,
          showSort
            ? h(
                'span',
                {
                  class: ['ts-table__sort-caret', 'ascending', sortState[col.prop ?? ''] === 'ascending' && 'is-active'],
                },
                '▲'
              )
            : null,
          showSort
            ? h(
                'span',
                {
                  class: ['ts-table__sort-caret', 'descending', sortState[col.prop ?? ''] === 'descending' && 'is-active'],
                },
                '▼'
              )
            : null,
          props.resizable && isLeaf
            ? h('span', {
                class: 'ts-table__resize-handle',
                onMousedown: (e: MouseEvent) => handleResizeStart(e, cell),
                onClick: (e: MouseEvent) => e.stopPropagation(),
              })
            : null,
        ])
      )
    }

    const renderBodyCell = (item: VisibleRow, col: TableColumn, colIndex: number, span: CellSpan | undefined): VNode => {
      const style: Record<string, string> = { ...getFixedCellStyle(colIndex) }
      const showTreeArrow = isTreeTable.value && colIndex === 0
      if (showTreeArrow) {
        style.paddingLeft = `${item.level * 16 + 8}px`
      }

      const children: (VNode | string | null)[] = []
      if (showTreeArrow) children.push(renderTreeArrow(item))
      children.push(renderCell(item.row, col, item.index))

      const attrs: Record<string, unknown> = {
        class: [
          'ts-table__cell',
          `ts-table__cell--${col.align ?? 'left'}`,
          ...getFixedCellClasses(colIndex),
          col.class,
        ],
        style,
      }
      if (span && span.rowspan > 1) attrs.rowspan = span.rowspan
      if (span && span.colspan > 1) attrs.colspan = span.colspan

      return h('td', attrs, children)
    }

    const rootStyle = computed<Record<string, string> | undefined>(() => {
      const style: Record<string, string> = {}
      if (props.height !== undefined) {
        style.height = typeof props.height === 'number' ? `${props.height}px` : props.height
      }
      if (props.maxHeight !== undefined) {
        style.maxHeight = typeof props.maxHeight === 'number' ? `${props.maxHeight}px` : props.maxHeight
        style.overflowY = 'auto'
      }
      return Object.keys(style).length > 0 ? style : undefined
    })

    return () => {
      const cols = flatColumns.value
      const rows = visibleRows.value
      const hasExpandColumn = cols.some((col) => col.type === 'expand')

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
              'ts-table--tree': isTreeTable.value,
              'ts-table--resizable': props.resizable,
              'ts-table--custom-scrollbar': !props.nativeScrollbar,
            },
          ],
          style: rootStyle.value,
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
                    headerRows.value.map((rowCells, rowIndex) =>
                      h(
                        'tr',
                        { key: rowIndex },
                        rowCells.map((cell, cellIndex) => renderHeaderCell(cell, cellIndex))
                      )
                    )
                  )
                : null,

              // Body
              h(
                'tbody',
                { class: 'ts-table__body' },
                rows.length === 0
                  ? h('tr', null, [
                      h('td', {
                        class: 'ts-table__empty',
                        colspan: cols.length,
                      }, [
                        h('div', { class: 'ts-table__empty-text' }, props.emptyText),
                      ]),
                    ])
                  : rows.map((item) => {
                      const row = item.row
                      const index = item.index
                      const key = item.key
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

                      const cells = cols
                        .map((col, colIndex) => {
                          if (props.spanMethod) {
                            const span = spanGrid.value[index]?.[colIndex]
                            if (!span) return null
                            return renderBodyCell(item, col, colIndex, span)
                          }
                          return renderBodyCell(item, col, colIndex, undefined)
                        })
                        .filter((cell): cell is VNode => cell !== null)

                      return [
                        h(
                          'tr',
                          {
                            key,
                            class: [
                              'ts-table__row',
                              props.stripe && index % 2 === 1 && 'ts-table__row--stripe',
                              isCurrentRow && 'ts-table__row--current',
                              item.level > 0 && 'ts-table__row--child',
                              rowClass,
                            ],
                            style: rowStyle,
                            onClick: (e: MouseEvent) => handleRowClick(row, index, e),
                            onDblclick: (e: MouseEvent) => handleRowDblclick(row, index, e),
                          },
                          cells
                        ),
                        // Expand row（仅存在 expand 列且提供了 expand 插槽时渲染）
                        isExpanded && hasExpandColumn
                          ? h(
                              'tr',
                              { key: `${key}-expand` },
                              [
                                h('td', {
                                  class: 'ts-table__expand-wrapper',
                                  colspan: cols.length,
                                }, (slots.expand ? slots.expand({ row, index }) : []).filter(Boolean)),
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