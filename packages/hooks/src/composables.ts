/**
 * TSElement Composables
 * 供高级用户直接使用的组合式函数
 *
 * EP 官方没有提供等价 hooks，这是 TSElement 为提升 DX 额外提供的能力
 */

import { ref, reactive, computed, provide, inject, watch, type Ref } from 'vue'

// ============= useDialog =============

export interface UseDialogOptions {
  modelValue?: Ref<boolean>
  beforeClose?: (done: () => void) => void | Promise<void>
}

/**
 * Dialog 声明式编程辅助
 *
 * @example
 * ```ts
 * const { visible, open, close, handleClose } = useDialog()
 * <TsDialog v-model="visible" :before-close="handleClose" />
 * ```
 */
export function useDialog(options: UseDialogOptions = {}) {
  const visible = options.modelValue ?? ref(false)

  const open = () => { visible.value = true }
  const close = () => { visible.value = false }
  const toggle = () => { visible.value = !visible.value }

  const handleClose = (done: () => void) => {
    if (options.beforeClose) {
      const result = options.beforeClose(done)
      if (result && typeof result.then === 'function') {
        result.then(done).catch(() => {})
      }
    } else {
      done()
    }
  }

  return { visible, open, close, toggle, handleClose }
}

// ============= useFormItem =============

export interface UseFormItemOptions {
  prop: string
  model: Ref<Record<string, unknown>>
  rules?: Record<string, unknown>[]
}

export interface FormItemState {
  value: unknown
  isActive: boolean
  error: string | null
  status: 'idle' | 'success' | 'error' | 'validating'
}

/**
 * FormItem 内部逻辑辅助（高级用法）
 */
export function useFormItem(options: UseFormItemOptions) {
  const state = reactive<FormItemState>({
    value: computed(() => options.model.value[options.prop]),
    isActive: false,
    error: null,
    status: 'idle',
  })

  const validate = async () => {
    state.status = 'validating'
    state.error = null

    const { validateValue } = await import('@ts-element-ui/utils')
    const rules = (options.rules ?? []) as any
    const result = await validateValue(state.value, rules)

    if (result.valid) {
      state.status = 'success'
      state.error = null
    } else {
      state.status = 'error'
      state.error = result.errors[0].message
    }

    return result.valid
  }

  const reset = () => {
    state.status = 'idle'
    state.error = null
    options.model.value[options.prop] = undefined
  }

  return { state, validate, reset }
}

// ============= useTable =============

export interface UseTableOptions {
  data: Ref<Record<string, unknown>[]>
  rowKey: string | ((row: Record<string, unknown>) => string | number)
  multiple?: boolean
}

export interface TableSelection {
  selectedRows: Ref<Record<string, unknown>[]>
  selectedKeys: Ref<(string | number)[]>
  isAllSelected: Ref<boolean>
  isIndeterminate: Ref<boolean>
  select: (row: Record<string, unknown>, selected?: boolean) => void
  selectAll: () => void
  clearSelection: () => void
  toggleSelection: (row: Record<string, unknown>) => void
}

/**
 * Table 选择逻辑辅助
 */
export function useTable(options: UseTableOptions): TableSelection {
  const selectedKeys = ref<(string | number)[]>([])

  const getKey = (row: Record<string, unknown>): string | number => {
    return typeof options.rowKey === 'function'
      ? options.rowKey(row)
      : (row[options.rowKey] as string | number)
  }

  const selectedRows = computed(() => {
    const keySet = new Set(selectedKeys.value)
    return options.data.value.filter(row => keySet.has(getKey(row)))
  })

  const isAllSelected = computed(() => {
    if (options.data.value.length === 0) return false
    return options.data.value.every(row => selectedKeys.value.includes(getKey(row)))
  })

  const isIndeterminate = computed(() => {
    return selectedKeys.value.length > 0 && !isAllSelected.value
  })

  const select = (row: Record<string, unknown>, selected = true) => {
    const key = getKey(row)
    if (selected) {
      if (!selectedKeys.value.includes(key)) {
        if (options.multiple === false) {
          selectedKeys.value = [key]
        } else {
          selectedKeys.value.push(key)
        }
      }
    } else {
      const idx = selectedKeys.value.indexOf(key)
      if (idx > -1) selectedKeys.value.splice(idx, 1)
    }
  }

  const toggleSelection = (row: Record<string, unknown>) => {
    const key = getKey(row)
    if (selectedKeys.value.includes(key)) {
      select(row, false)
    } else {
      select(row, true)
    }
  }

  const selectAll = () => {
    if (isAllSelected.value) {
      selectedKeys.value = []
    } else {
      selectedKeys.value = options.data.value.map(row => getKey(row))
    }
  }

  const clearSelection = () => {
    selectedKeys.value = []
  }

  return {
    selectedRows,
    selectedKeys,
    isAllSelected,
    isIndeterminate,
    select,
    selectAll,
    clearSelection,
    toggleSelection,
  }
}

// ============= useDraggable =============

export interface DragState {
  dragging: Ref<boolean>
  dragOver: Ref<boolean>
  sourceIndex: Ref<number | null>
  targetIndex: Ref<number | null>
}

export interface UseDraggableResult extends DragState {
  onDragStart: (e: DragEvent, index: number) => void
  onDragOver: (e: DragEvent, index: number) => void
  onDragLeave: () => void
  onDrop: (e: DragEvent, index: number, list: Ref<unknown[]>) => void
  onDragEnd: () => void
}

/**
 * 拖拽排序辅助
 */
export function useDraggable(): UseDraggableResult {
  const dragging = ref(false)
  const dragOver = ref(false)
  const sourceIndex = ref<number | null>(null)
  const targetIndex = ref<number | null>(null)

  const onDragStart = (e: DragEvent, index: number) => {
    dragging.value = true
    sourceIndex.value = index
    if (e.dataTransfer) {
      e.dataTransfer.setData('text/plain', String(index))
      e.dataTransfer.effectAllowed = 'move'
    }
  }

  const onDragOver = (e: DragEvent, index: number) => {
    e.preventDefault()
    dragOver.value = true
    targetIndex.value = index
  }

  const onDragLeave = () => {
    dragOver.value = false
  }

  const onDrop = (e: DragEvent, index: number, list: Ref<unknown[]>) => {
    e.preventDefault()
    const from = sourceIndex.value
    const to = index
    if (from === null || from === to) return

    const arr = [...list.value]
    const [item] = arr.splice(from, 1)
    arr.splice(to, 0, item)
    list.value = arr

    onDragEnd()
  }

  const onDragEnd = () => {
    dragging.value = false
    dragOver.value = false
    sourceIndex.value = null
    targetIndex.value = null
  }

  return {
    dragging,
    dragOver,
    sourceIndex,
    targetIndex,
    onDragStart,
    onDragOver,
    onDragLeave,
    onDrop,
    onDragEnd,
  }
}

// ============= useForm (完整表单逻辑) =============

export interface UseFormOptions {
  model: Ref<Record<string, unknown>>
  rules?: Record<string, unknown[]>
}

export interface UseFormResult {
  validate: () => Promise<boolean>
  validateField: (field: string | string[]) => Promise<boolean>
  resetFields: () => void
  clearValidate: () => void
  isDirty: Ref<boolean>
  isValid: Ref<boolean | null>
}

export function useForm(options: UseFormOptions): UseFormResult {
  const originalModel = JSON.parse(JSON.stringify(options.model.value))
  const isDirty = ref(false)
  const isValid = ref<boolean | null>(null)

  const validate = async () => {
    const { validateValue } = await import('@ts-element-ui/utils')
    const rules = options.rules ?? {}
    let allValid = true

    for (const field in rules) {
      const result = await validateValue(options.model.value[field], rules[field] as any)
      if (!result.valid) {
        allValid = false
        break
      }
    }

    isValid.value = allValid
    return allValid
  }

  const validateField = async (field: string | string[]) => {
    const { validateValue } = await import('@ts-element-ui/utils')
    const fields = Array.isArray(field) ? field : [field]
    const rules = options.rules ?? {}
    let allValid = true

    for (const f of fields) {
      if (!rules[f]) continue
      const result = await validateValue(options.model.value[f], rules[f] as any)
      if (!result.valid) {
        allValid = false
        break
      }
    }

    return allValid
  }

  const resetFields = () => {
    options.model.value = JSON.parse(JSON.stringify(originalModel))
    isDirty.value = false
    isValid.value = null
  }

  const clearValidate = () => {
    isValid.value = null
  }

  // 监听 model 变化
  watch(
    () => JSON.stringify(options.model.value),
    () => {
      isDirty.value = JSON.stringify(options.model.value) !== JSON.stringify(originalModel)
    },
    { deep: true }
  )

  return { validate, validateField, resetFields, clearValidate, isDirty, isValid }
}

// ============= usePagination =============

export interface UsePaginationOptions {
  total: Ref<number>
  pageSize?: number
  currentPage?: number
}

export interface UsePaginationResult {
  currentPage: Ref<number>
  pageSize: Ref<number>
  total: Ref<number>
  pageCount: Ref<number>
  offset: Ref<number>
  setCurrentPage: (page: number) => void
  setPageSize: (size: number) => void
  prev: () => void
  next: () => void
}

export function usePagination(options: UsePaginationOptions): UsePaginationResult {
  const currentPage = ref(options.currentPage ?? 1)
  const pageSize = ref(options.pageSize ?? 10)
  const total = options.total

  const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)))
  const offset = computed(() => (currentPage.value - 1) * pageSize.value)

  const setCurrentPage = (page: number) => {
    currentPage.value = Math.max(1, Math.min(page, pageCount.value))
  }

  const setPageSize = (size: number) => {
    pageSize.value = size
    setCurrentPage(1)
  }

  const prev = () => setCurrentPage(currentPage.value - 1)
  const next = () => setCurrentPage(currentPage.value + 1)

  return { currentPage, pageSize, total, pageCount, offset, setCurrentPage, setPageSize, prev, next }
}

// ============= useVirtualList =============

export interface UseVirtualListOptions {
  items: Ref<unknown[]>
  itemHeight: number
  viewportHeight: Ref<number> | number
  scrollTop: Ref<number>
  overscan?: number
}

export interface UseVirtualListResult {
  visibleItems: Ref<{ item: unknown; index: number; offset: number }[]>
  totalHeight: Ref<number>
  paddingTop: Ref<number>
  paddingBottom: Ref<number>
  startIndex: Ref<number>
  endIndex: Ref<number>
}

export function useVirtualList(options: UseVirtualListOptions): UseVirtualListResult {
  const overscan = options.overscan ?? 5

  const totalHeight = computed(() => options.items.value.length * options.itemHeight)

  const viewportHeight = computed(() =>
    typeof options.viewportHeight === 'number' ? options.viewportHeight : options.viewportHeight.value
  )

  const startIndex = computed(() =>
    Math.max(0, Math.floor(options.scrollTop.value / options.itemHeight) - overscan)
  )

  const endIndex = computed(() => {
    const visibleCount = Math.ceil(viewportHeight.value / options.itemHeight)
    return Math.min(options.items.value.length, startIndex.value + visibleCount + overscan * 2)
  })

  const paddingTop = computed(() => startIndex.value * options.itemHeight)
  const paddingBottom = computed(() =>
    Math.max(0, totalHeight.value - endIndex.value * options.itemHeight)
  )

  const visibleItems = computed(() => {
    const items: { item: unknown; index: number; offset: number }[] = []
    for (let i = startIndex.value; i < endIndex.value; i++) {
      items.push({
        item: options.items.value[i],
        index: i,
        offset: i * options.itemHeight,
      })
    }
    return items
  })

  return { visibleItems, totalHeight, paddingTop, paddingBottom, startIndex, endIndex }
}

// ============= useTheme =============

export interface ThemeColors {
  primary: string
  success: string
  warning: string
  danger: string
  info: string
}

export function useTheme() {
  const colors = reactive<ThemeColors>({
    primary: getCSSVar('--ts-color-primary', '#409eff'),
    success: getCSSVar('--ts-color-success', '#67c23a'),
    warning: getCSSVar('--ts-color-warning', '#e6a23c'),
    danger: getCSSVar('--ts-color-danger', '#f56c6c'),
    info: getCSSVar('--ts-color-info', '#909399'),
  })

  const isDark = ref(document.documentElement.classList.contains('dark'))

  const setDark = (dark: boolean) => {
    if (dark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    isDark.value = dark
  }

  const setColor = (key: keyof ThemeColors, value: string) => {
    colors[key] = value
    const varName = `--ts-color-${key}`
    document.documentElement.style.setProperty(varName, value)
  }

  return { colors, isDark, setDark, setColor }
}

function getCSSVar(name: string, fallback: string): string {
  return (
    getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
  )
}
