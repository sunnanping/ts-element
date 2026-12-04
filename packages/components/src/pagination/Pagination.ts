import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, computed, ref, watch } from 'vue'

export type PaginationLayout = 'prev' | 'pager' | 'next' | 'jumper' | 'total' | 'sizes' | 'slot'
export type PaginationBackground = boolean
export type PaginationSize = 'large' | 'default' | 'small'

export const paginationProps = {
  total: {
    type: Number,
    default: 0,
  },
  pageSize: {
    type: Number,
    default: 10,
  },
  currentPage: {
    type: Number,
    default: 1,
  },
  pageCount: {
    type: Number,
    default: 0,
  },
  layout: {
    type: String,
    default: 'prev, pager, next, jumper, total',
  },
  pageSizes: {
    type: Array as PropType<number[]>,
    default: () => [10, 20, 30, 40, 50, 100],
  },
  background: {
    type: Boolean,
    default: false,
  },
  small: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String as PropType<PaginationSize>,
    default: 'default',
  },
  pagerCount: {
    type: Number,
    default: 7,
  },
  prevText: {
    type: String,
    default: '',
  },
  nextText: {
    type: String,
    default: '',
  },
  hideOnSinglePage: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  zIndex: {
    type: Number,
    default: undefined,
  },
}

export type PaginationProps = ExtractPropTypes<typeof paginationProps>

export const paginationEmits = {
  'update:currentPage': (page: number) => true,
  'update:pageSize': (size: number) => true,
  currentChange: (page: number) => true,
  prevClick: (page: number) => true,
  nextClick: (page: number) => true,
  sizeChange: (size: number) => true,
}
export type PaginationEmits = typeof paginationEmits

/**
 * 生成分页页码数组
 */
function getPagerList(current: number, pageCount: number, pagerCount: number): (number | string)[] {
  if (pageCount <= pagerCount) {
    return Array.from({ length: pageCount }, (_, i) => i + 1)
  }

  const halfCount = Math.floor(pagerCount / 2)
  let start = current - halfCount
  let end = current + halfCount

  if (start < 1) {
    start = 1
    end = pagerCount
  }
  if (end > pageCount) {
    end = pageCount
    start = pageCount - pagerCount + 1
  }

  const pages: (number | string)[] = []
  if (start > 1) {
    pages.push(1)
    if (start > 2) pages.push('...')
  }
  for (let i = start; i <= end; i++) pages.push(i)
  if (end < pageCount) {
    if (end < pageCount - 1) pages.push('...')
    pages.push(pageCount)
  }

  return pages
}

/**
 * TSElement Pagination 组件
 */
export const Pagination = defineComponent({
  name: 'TsPagination',
  props: paginationProps,
  emits: paginationEmits,
  setup(props, { emit, slots }) {
    const innerCurrent = ref(props.currentPage)
    const innerPageSize = ref(props.pageSize)
    const jumperInput = ref('')

    const pageCount = computed(() => {
      if (props.pageCount > 0) return props.pageCount
      return Math.max(1, Math.ceil(props.total / innerPageSize.value))
    })

    watch(() => props.currentPage, val => { innerCurrent.value = val })
    watch(() => props.pageSize, val => { innerPageSize.value = val })
    watch(pageCount, (count) => {
      if (innerCurrent.value > count) {
        innerCurrent.value = count
        emit('update:currentPage', count)
      }
    })

    const setCurrent = (page: number) => {
      if (props.disabled) return
      const newPage = Math.max(1, Math.min(page, pageCount.value))
      if (newPage === innerCurrent.value) return
      innerCurrent.value = newPage
      emit('update:currentPage', newPage)
      emit('currentChange', newPage)
    }

    const prev = () => {
      if (props.disabled || innerCurrent.value <= 1) return
      const page = innerCurrent.value - 1
      innerCurrent.value = page
      emit('update:currentPage', page)
      emit('prevClick', page)
      emit('currentChange', page)
    }

    const next = () => {
      if (props.disabled || innerCurrent.value >= pageCount.value) return
      const page = innerCurrent.value + 1
      innerCurrent.value = page
      emit('update:currentPage', page)
      emit('nextClick', page)
      emit('currentChange', page)
    }

    const handleSizeChange = (size: number) => {
      innerPageSize.value = size
      emit('update:pageSize', size)
      emit('sizeChange', size)
      // 重新计算当前页
      const newPage = Math.min(innerCurrent.value, Math.ceil(props.total / size))
      if (newPage !== innerCurrent.value) {
        innerCurrent.value = newPage
        emit('update:currentPage', newPage)
        emit('currentChange', newPage)
      }
    }

    const handleJumper = () => {
      const page = parseInt(jumperInput.value, 10)
      if (!isNaN(page) && page >= 1) {
        setCurrent(page)
      }
      jumperInput.value = ''
    }

    return () => {
      if (props.hideOnSinglePage && pageCount.value <= 1) return null

      const layoutItems = props.layout.split(',').map(s => s.trim())

      const children: any[] = []

      for (const item of layoutItems) {
        if (item === 'total') {
          children.push(
            h('span', { class: 'ts-pagination__total' }, `共 ${props.total} 条`)
          )
        } else if (item === 'sizes') {
          children.push(
            h(
              'select',
              {
                class: 'ts-pagination__sizes',
                value: innerPageSize.value,
                disabled: props.disabled,
                onChange: (e: Event) => handleSizeChange(parseInt((e.target as HTMLSelectElement).value, 10)),
              },
              props.pageSizes.map(s =>
                h('option', { value: s }, `${s} 条/页`)
              )
            )
          )
        } else if (item === 'prev') {
          children.push(
            h(
              'button',
              {
                class: [
                  'ts-pagination__prev',
                  innerCurrent.value <= 1 && 'disabled',
                  props.background && 'btn-prev',
                ],
                disabled: props.disabled || innerCurrent.value <= 1,
                onClick: prev,
                type: 'button',
              },
              [props.prevText || h('i', { class: 'ts-icon-ArrowLeft' })]
            )
          )
        } else if (item === 'pager') {
          const pages = getPagerList(innerCurrent.value, pageCount.value, props.pagerCount)
          children.push(
            h('ul', { class: 'ts-pagination__pager' },
              pages.map((p, idx) => {
                if (p === '...') {
                  return h('li', {
                    key: `ellipsis-${idx}`,
                    class: 'ts-pagination__ellipsis',
                  }, '...')
                }
                return h(
                  'li',
                  {
                    key: p,
                    class: [
                      'ts-pagination__page',
                      p === innerCurrent.value && 'is-active',
                      props.background && 'is-active--bg',
                    ],
                    onClick: () => setCurrent(p as number),
                  },
                  [
                    props.background
                      ? h('button', { type: 'button' }, p)
                      : h('span', null, p),
                  ]
                )
              })
            )
          )
        } else if (item === 'next') {
          children.push(
            h(
              'button',
              {
                class: [
                  'ts-pagination__next',
                  innerCurrent.value >= pageCount.value && 'disabled',
                  props.background && 'btn-next',
                ],
                disabled: props.disabled || innerCurrent.value >= pageCount.value,
                onClick: next,
                type: 'button',
              },
              [props.nextText || h('i', { class: 'ts-icon-ArrowRight' })]
            )
          )
        } else if (item === 'jumper') {
          children.push(
            h('span', { class: 'ts-pagination__jumper' }, [
              '前往',
              h('input', {
                class: 'ts-pagination__jumper-input',
                value: jumperInput.value,
                onInput: (e: Event) => { jumperInput.value = (e.target as HTMLInputElement).value },
                onKeydown: (e: KeyboardEvent) => {
                  if (e.key === 'Enter') handleJumper()
                },
                onBlur: handleJumper,
              }),
              '页',
            ])
          )
        } else if (item === 'slot') {
          children.push(slots.default?.())
        }
      }

      return h(
        'div',
        {
          class: [
            'ts-pagination',
            props.small && 'ts-pagination--small',
            props.size !== 'default' && `ts-pagination--${props.size}`,
            props.background && 'ts-pagination--background',
          ],
          style:
            props.zIndex !== undefined && String(props.zIndex) !== ''
              ? { zIndex: props.zIndex }
              : undefined,
        },
        children
      )
    }
  },
})

export function installPagination(app: App) {
  app.component(Pagination.name!, Pagination)
}

export default Pagination
