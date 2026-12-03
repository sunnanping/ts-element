import { describe, it, expect, vi, afterEach } from 'vitest'
import { ref, nextTick } from 'vue'
import {
  useDialog,
  useFormItem,
  useTable,
  useDraggable,
  useForm,
  usePagination,
  useVirtualList,
  useTheme,
} from '@ts-element-ui/hooks'

afterEach(() => {
  vi.restoreAllMocks()
  document.documentElement.classList.remove('dark')
})

describe('useDialog', () => {
  it('opens, closes and toggles the internal visible ref', () => {
    const { visible, open, close, toggle } = useDialog()
    expect(visible.value).toBe(false)
    open()
    expect(visible.value).toBe(true)
    toggle()
    expect(visible.value).toBe(false)
    close()
    expect(visible.value).toBe(false)
  })

  it('uses a provided modelValue ref', () => {
    const model = ref(true)
    const { visible } = useDialog({ modelValue: model })
    expect(visible.value).toBe(true)
  })

  it('calls done directly when no beforeClose is given', () => {
    const { handleClose } = useDialog()
    const done = vi.fn()
    handleClose(done)
    expect(done).toHaveBeenCalled()
  })

  it('awaits an async beforeClose before done', async () => {
    const done = vi.fn()
    const { handleClose } = useDialog({ beforeClose: async (d) => { d() } })
    handleClose(done)
    await nextTick()
    await Promise.resolve()
    expect(done).toHaveBeenCalled()
  })

  it('does not call done for a synchronous beforeClose that returns void', () => {
    const done = vi.fn()
    const { handleClose } = useDialog({ beforeClose: () => {} })
    handleClose(done)
    expect(done).not.toHaveBeenCalled()
  })

  it('swallows rejected beforeClose promises', async () => {
    const done = vi.fn()
    const { handleClose } = useDialog({ beforeClose: () => Promise.reject(new Error('x')) })
    handleClose(done)
    await Promise.resolve()
    await Promise.resolve()
    expect(done).not.toHaveBeenCalled()
  })
})

describe('useFormItem', () => {
  it('validates successfully with no rules', async () => {
    const model = ref<Record<string, unknown>>({ name: 'ok' })
    const { state, validate } = useFormItem({ prop: 'name', model })
    expect(state.value).toBe('ok')
    expect(await validate()).toBe(true)
    expect(state.status).toBe('success')
  })

  it('reports an error when a rule fails', async () => {
    const model = ref<Record<string, unknown>>({ name: '' })
    const { state, validate } = useFormItem({
      prop: 'name',
      model,
      rules: [{ required: true, message: 'need name' }],
    })
    expect(await validate()).toBe(false)
    expect(state.status).toBe('error')
    expect(state.error).toBe('need name')
  })

  it('uses the default error message when none is supplied', async () => {
    const model = ref<Record<string, unknown>>({ name: '' })
    const { state, validate } = useFormItem({ prop: 'name', model, rules: [{ required: true }] })
    await validate()
    expect(state.error).toBe(' is required')
  })

  it('resets the field', () => {
    const model = ref<Record<string, unknown>>({ name: 'x' })
    const { state, reset } = useFormItem({ prop: 'name', model })
    reset()
    expect(model.value.name).toBeUndefined()
    expect(state.status).toBe('idle')
    expect(state.error).toBeNull()
  })
})

describe('useTable', () => {
  const rows = [{ id: 1 }, { id: 2 }]
  const data = ref(rows)

  it('selects rows by string key', () => {
    const t = useTable({ data, rowKey: 'id' })
    expect(t.selectedRows.value).toEqual([])
    expect(t.isAllSelected.value).toBe(false)
    expect(t.isIndeterminate.value).toBe(false)

    t.select(rows[0])
    expect(t.selectedKeys.value).toEqual([1])
    expect(t.selectedRows.value).toEqual([rows[0]])
    expect(t.isIndeterminate.value).toBe(true)

    t.select(rows[0]) // duplicate is ignored
    expect(t.selectedKeys.value).toEqual([1])

    t.select(rows[1])
    expect(t.isAllSelected.value).toBe(true)
    expect(t.isIndeterminate.value).toBe(false)
  })

  it('deselects and toggles rows', () => {
    const t = useTable({ data, rowKey: (r) => r.id as number })
    t.select(rows[0])
    t.toggleSelection(rows[0])
    expect(t.selectedKeys.value).toEqual([])
    t.toggleSelection(rows[1])
    expect(t.selectedKeys.value).toEqual([2])
    t.select(rows[1], false)
    expect(t.selectedKeys.value).toEqual([])
  })

  it('supports single-selection mode and select-all', () => {
    const t = useTable({ data, rowKey: 'id', multiple: false })
    t.select(rows[0])
    t.select(rows[1])
    expect(t.selectedKeys.value).toEqual([2])

    t.clearSelection()
    t.selectAll()
    expect(t.selectedKeys.value).toEqual([1, 2])
    t.selectAll()
    expect(t.selectedKeys.value).toEqual([])
  })

  it('never reports all-selected for empty data', () => {
    const t = useTable({ data: ref([]), rowKey: 'id' })
    expect(t.isAllSelected.value).toBe(false)
    t.selectAll()
    expect(t.selectedKeys.value).toEqual([])
  })
})

describe('useDraggable', () => {
  function dragEvent(overrides: Record<string, unknown> = {}): DragEvent {
    return {
      preventDefault: vi.fn(),
      dataTransfer: {
        setData: vi.fn(),
        effectAllowed: '',
      },
      ...overrides,
    } as unknown as DragEvent
  }

  it('tracks drag state', () => {
    const d = useDraggable()
    const setData = vi.fn()
    const e = dragEvent({ dataTransfer: { setData, effectAllowed: '' } })
    d.onDragStart(e, 1)
    expect(d.dragging.value).toBe(true)
    expect(d.sourceIndex.value).toBe(1)
    expect(setData).toHaveBeenCalledWith('text/plain', '1')
    expect((e.dataTransfer as DataTransfer).effectAllowed).toBe('move')

    d.onDragOver(dragEvent(), 2)
    expect(d.dragOver.value).toBe(true)
    expect(d.targetIndex.value).toBe(2)

    d.onDragLeave()
    expect(d.dragOver.value).toBe(false)

    d.onDragEnd()
    expect(d.dragging.value).toBe(false)
    expect(d.sourceIndex.value).toBeNull()
    expect(d.targetIndex.value).toBeNull()
  })

  it('does not crash when dataTransfer is missing', () => {
    const d = useDraggable()
    expect(() => d.onDragStart(dragEvent({ dataTransfer: undefined }), 0)).not.toThrow()
    expect(d.dragging.value).toBe(true)
  })

  it('reorders the list on drop', () => {
    const d = useDraggable()
    const list = ref(['a', 'b', 'c'])
    d.onDragStart(dragEvent(), 0)
    d.onDrop(dragEvent(), 2, list)
    expect(list.value).toEqual(['b', 'c', 'a'])
    expect(d.dragging.value).toBe(false)
  })

  it('ignores drops without a source or onto itself', () => {
    const d = useDraggable()
    const list = ref(['a', 'b'])
    d.onDrop(dragEvent(), 1, list) // no source
    expect(list.value).toEqual(['a', 'b'])

    d.onDragStart(dragEvent(), 0)
    d.onDrop(dragEvent(), 0, list) // same index
    expect(list.value).toEqual(['a', 'b'])
    expect(d.sourceIndex.value).toBe(0)
  })
})

describe('useForm', () => {
  it('validates the whole model', async () => {
    const model = ref<Record<string, unknown>>({ name: '' })
    const form = useForm({ model, rules: { name: [{ required: true }] } })
    expect(await form.validate()).toBe(false)
    expect(form.isValid.value).toBe(false)

    model.value.name = 'ok'
    expect(await form.validate()).toBe(true)
    expect(form.isValid.value).toBe(true)
  })

  it('validates a single field or a list of fields', async () => {
    const model = ref<Record<string, unknown>>({ a: '', b: '' })
    const form = useForm({
      model,
      rules: { a: [{ required: true }], b: [{ required: true }] },
    })
    expect(await form.validateField('a')).toBe(false)
    expect(await form.validateField(['a', 'b'])).toBe(false)
    expect(await form.validateField('missing')).toBe(true)
  })

  it('stops at the first invalid field', async () => {
    const model = ref<Record<string, unknown>>({ a: '', b: '' })
    const form = useForm({
      model,
      rules: { a: [{ required: true }], b: [{ required: true }] },
    })
    expect(await form.validate()).toBe(false)
  })

  it('treats a missing rules option as empty', async () => {
    const model = ref<Record<string, unknown>>({ a: 1 })
    const form = useForm({ model })
    expect(await form.validate()).toBe(true)
    expect(await form.validateField('a')).toBe(true)
  })

  it('resets and clears validation state', async () => {
    const model = ref<Record<string, unknown>>({ a: 'x' })
    const form = useForm({ model, rules: {} })
    // let the deferred watch registration complete before mutating
    await Promise.resolve()
    await nextTick()
    model.value.a = 'changed'
    await nextTick()
    await Promise.resolve()
    expect(form.isDirty.value).toBe(true)

    form.resetFields()
    expect(model.value.a).toBe('x')
    expect(form.isDirty.value).toBe(false)
    expect(form.isValid.value).toBeNull()

    form.isValid.value = true
    form.clearValidate()
    expect(form.isValid.value).toBeNull()
  })
})

describe('usePagination', () => {
  it('computes page count and offset', () => {
    const total = ref(25)
    const p = usePagination({ total, pageSize: 10, currentPage: 2 })
    expect(p.pageCount.value).toBe(3)
    expect(p.offset.value).toBe(10)
  })

  it('clamps navigation', () => {
    const p = usePagination({ total: ref(25) })
    expect(p.currentPage.value).toBe(1)
    expect(p.pageSize.value).toBe(10)

    p.setCurrentPage(99)
    expect(p.currentPage.value).toBe(3)
    p.setCurrentPage(0)
    expect(p.currentPage.value).toBe(1)
    p.next()
    expect(p.currentPage.value).toBe(2)
    p.prev()
    expect(p.currentPage.value).toBe(1)

    p.setPageSize(5)
    expect(p.pageSize.value).toBe(5)
    expect(p.currentPage.value).toBe(1)
  })

  it('has at least one page for a zero total', () => {
    const p = usePagination({ total: ref(0) })
    expect(p.pageCount.value).toBe(1)
  })
})

describe('useVirtualList', () => {
  const items = ref(Array.from({ length: 100 }, (_, i) => i))

  it('computes a virtual window with a numeric viewport', () => {
    const v = useVirtualList({ items, itemHeight: 20, viewportHeight: 200, scrollTop: ref(0) })
    expect(v.totalHeight.value).toBe(2000)
    expect(v.startIndex.value).toBe(0)
    expect(v.endIndex.value).toBe(20)
    expect(v.paddingTop.value).toBe(0)
    expect(v.paddingBottom.value).toBe(1600)
    expect(v.visibleItems.value).toHaveLength(20)
    expect(v.visibleItems.value[2]).toEqual({ item: 2, index: 2, offset: 40 })
  })

  it('accepts a ref viewport and applies overscan', () => {
    const v = useVirtualList({
      items: ref(Array.from({ length: 10 }, (_, i) => i)),
      itemHeight: 20,
      viewportHeight: ref(100),
      scrollTop: ref(0),
      overscan: 0,
    })
    expect(v.endIndex.value).toBe(5)
    expect(v.paddingBottom.value).toBe(100)
  })

  it('clamps padding-bottom to zero for short lists', () => {
    const v = useVirtualList({
      items: ref([0, 1, 2]),
      itemHeight: 20,
      viewportHeight: 200,
      scrollTop: ref(0),
      overscan: 0,
    })
    expect(v.endIndex.value).toBe(3)
    expect(v.paddingBottom.value).toBe(0)
  })

  it('windows around scrollTop', () => {
    const v = useVirtualList({ items, itemHeight: 20, viewportHeight: 200, scrollTop: ref(500) })
    expect(v.startIndex.value).toBe(20)
    expect(v.paddingTop.value).toBe(400)
    expect(v.visibleItems.value[0]).toEqual({ item: 20, index: 20, offset: 400 })
  })
})

describe('useTheme', () => {
  it('falls back to default colors when CSS vars are absent', () => {
    const { colors, isDark } = useTheme()
    expect(colors.primary).toBe('#409eff')
    expect(isDark.value).toBe(false)
  })

  it('reads CSS variables when present', () => {
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      getPropertyValue: () => ' #123456 ',
    } as unknown as CSSStyleDeclaration)
    const { colors } = useTheme()
    expect(colors.primary).toBe('#123456')
  })

  it('toggles dark mode and sets colors', () => {
    const { colors, isDark, setDark, setColor } = useTheme()
    setDark(true)
    expect(isDark.value).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    setDark(false)
    expect(isDark.value).toBe(false)
    expect(document.documentElement.classList.contains('dark')).toBe(false)

    setColor('primary', '#000000')
    expect(colors.primary).toBe('#000000')
    expect(document.documentElement.style.getPropertyValue('--ts-color-primary')).toBe('#000000')
  })
})