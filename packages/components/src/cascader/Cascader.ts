import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { computePosition, createAutoUpdate, isClient } from '@ts-element-ui/utils'

export interface CascaderOption {
  label: string
  value: string | number
  children?: CascaderOption[]
  disabled?: boolean
  isLeaf?: boolean
}

export interface CascaderPropsConfig {
  label?: string
  value?: string
  children?: string
  disabled?: string
  isLeaf?: string
}

export type CascaderSize = 'large' | 'default' | 'small'

export type CascaderLazyLoad = (
  node: CascaderOption,
  resolve: (children: CascaderOption[]) => void
) => void

export const cascaderProps = {
  modelValue: {
    type: [Array, String, Number] as PropType<(string | number)[] | string | number | null>,
    default: null,
  },
  options: {
    type: Array as PropType<CascaderOption[]>,
    default: () => [],
  },
  props: {
    type: Object as PropType<CascaderPropsConfig>,
    default: () => ({ label: 'label', value: 'value', children: 'children', disabled: 'disabled', isLeaf: 'isLeaf' }),
  },
  placeholder: {
    type: String,
    default: '请选择',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  clearable: {
    type: Boolean,
    default: false,
  },
  filterable: {
    type: Boolean,
    default: false,
  },
  lazy: {
    type: Boolean,
    default: false,
  },
  lazyLoad: {
    type: Function as PropType<CascaderLazyLoad>,
    default: undefined,
  },
  checkStrictly: {
    type: Boolean,
    default: false,
  },
  emitPath: {
    type: Boolean,
    default: true,
  },
  separator: {
    type: String,
    default: ' / ',
  },
  size: {
    type: String as PropType<CascaderSize>,
    default: 'default',
  },
  showAllLevels: {
    type: Boolean,
    default: true,
  },
}

export type CascaderProps = ExtractPropTypes<typeof cascaderProps>

export const cascaderEmits = {
  'update:modelValue': (value: unknown) => true,
  change: (value: unknown) => true,
  visibleChange: (visible: boolean) => true,
  select: (value: unknown) => true,
}
export type CascaderEmits = typeof cascaderEmits

interface CascaderSearchItem {
  path: (string | number)[]
  labels: string[]
  option: CascaderOption
  disabled: boolean
}

/** 以动态 key 读取 option 字段，避免散落的 any */
function readField<T>(opt: CascaderOption, key: string): T | undefined {
  return (opt as unknown as Record<string, T | undefined>)[key]
}

function pathKey(path: (string | number)[]): string {
  return JSON.stringify(path)
}

/**
 * TSElement Cascader 组件（简化版三列级联）
 */
export const Cascader = defineComponent({
  name: 'TsCascader',
  props: cascaderProps,
  emits: cascaderEmits,
  setup(props, { emit }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const visible = ref(false)
    const wrapperRef = ref<HTMLElement | null>(null)
    const popperRef = ref<HTMLElement | null>(null)

    // 当前选中的路径值数组
    const selectedPath = ref<(string | number)[]>([])
    // 鼠标悬停的各级选中
    const hoverPath = ref<(string | number)[]>([])

    // 搜索关键词
    const query = ref('')

    // 懒加载：已加载子节点缓存 & 加载中的节点
    const lazyChildren = ref<Record<string, CascaderOption[]>>({})
    const loadingKeys = ref<Record<string, boolean>>({})

    const labelKey = computed(() => props.props.label || 'label')
    const valueKey = computed(() => props.props.value || 'value')
    const childrenKey = computed(() => props.props.children || 'children')
    const disabledKey = computed(() => props.props.disabled || 'disabled')
    const isLeafKey = computed(() => props.props.isLeaf || 'isLeaf')

    watch(
      () => props.modelValue,
      (val) => {
        // 如果 modelValue 是数组，表示完整路径
        if (Array.isArray(val)) {
          selectedPath.value = [...val]
        } else if (val !== null && val !== undefined) {
          // 查找匹配的完整路径
          selectedPath.value = findPathByValue(props.options, val)
        } else {
          selectedPath.value = []
        }
      },
      { immediate: true }
    )

    /** 根据某个 value 找到完整路径（递归） */
    function findPathByValue(options: CascaderOption[], value: string | number, path: (string | number)[] = []): (string | number)[] {
      for (const opt of options) {
        const optVal = readField<string | number>(opt, valueKey.value)
        if (optVal === undefined) continue
        const curPath = [...path, optVal]
        if (optVal === value) return curPath
        const children = readField<CascaderOption[]>(opt, childrenKey.value)
        if (children?.length) {
          const found = findPathByValue(children, value, curPath)
          if (found.length > 0) return found
        }
      }
      return []
    }

    /** 读取节点子级：优先懒加载缓存，其次原始数据 */
    function getChildren(opt: CascaderOption, path: (string | number)[]): CascaderOption[] | undefined {
      const key = pathKey(path)
      if (Object.prototype.hasOwnProperty.call(lazyChildren.value, key)) {
        return lazyChildren.value[key]
      }
      return readField<CascaderOption[]>(opt, childrenKey.value)
    }

    /** 根据 value path 收集各级 options */
    function getLevelOptions(path: (string | number)[]): CascaderOption[][] {
      const levels: CascaderOption[][] = [props.options]
      let currentOptions = props.options
      for (let i = 0; i < path.length; i++) {
        const val = path[i]
        const found = currentOptions.find((o) => readField<string | number>(o, valueKey.value) === val)
        if (!found) break
        const children = getChildren(found, path.slice(0, i + 1))
        if (children?.length) {
          levels.push(children)
          currentOptions = children
        } else {
          break
        }
      }
      return levels
    }

    /** 检查 option 是否叶子 */
    function isLeaf(opt: CascaderOption, path: (string | number)[]): boolean {
      const declared = readField<boolean>(opt, isLeafKey.value)
      if (declared !== undefined) return !!declared
      const children = getChildren(opt, path)
      return !children || children.length === 0
    }

    const displayText = computed(() => {
      if (selectedPath.value.length === 0) return ''
      const levels = getLevelOptions(selectedPath.value)
      const labels: string[] = []
      for (let i = 0; i < selectedPath.value.length; i++) {
        const levelOpts = levels[i]
        if (!levelOpts) break
        const found = levelOpts.find((o) => readField<string | number>(o, valueKey.value) === selectedPath.value[i])
        if (found) {
          const label = readField<string>(found, labelKey.value)
          if (label !== undefined) labels.push(label)
        }
      }
      if (!props.showAllLevels && labels.length > 0) {
        return labels[labels.length - 1]
      }
      return labels.join(props.separator)
    })

    const allLevelsOptions = computed(() => {
      const base = getLevelOptions(selectedPath.value)
      const hoverLevels = getLevelOptions(hoverPath.value)
      // 合并：hover 级别优先于 selected 级别（表示用户正在交互）
      const merged: CascaderOption[][] = []
      for (let i = 0; i < Math.max(base.length, hoverLevels.length); i++) {
        merged.push(hoverLevels[i] || base[i])
      }
      return merged
    })

    /** 过滤搜索：按 label 递归匹配并扁平化完整路径 */
    const searchResults = computed<CascaderSearchItem[]>(() => {
      const keyword = query.value.trim().toLowerCase()
      if (!props.filterable || !keyword) return []
      const results: CascaderSearchItem[] = []
      const walk = (opts: CascaderOption[], path: (string | number)[], labels: string[]) => {
        for (const opt of opts) {
          const optVal = readField<string | number>(opt, valueKey.value)
          if (optVal === undefined) continue
          const optLabel = readField<string>(opt, labelKey.value) ?? ''
          const nextPath = [...path, optVal]
          const nextLabels = [...labels, optLabel]
          if (optLabel.toLowerCase().includes(keyword)) {
            results.push({
              path: nextPath,
              labels: nextLabels,
              option: opt,
              disabled: !!readField<boolean>(opt, disabledKey.value),
            })
          }
          const children = getChildren(opt, nextPath)
          if (children?.length) walk(children, nextPath, nextLabels)
        }
      }
      walk(props.options, [], [])
      return results
    })

    let stopAutoUpdate: (() => void) | null = null

    function stopPositionAutoUpdate() {
      if (stopAutoUpdate) {
        stopAutoUpdate()
        stopAutoUpdate = null
      }
    }

    function startPositionAutoUpdate() {
      if (!wrapperRef.value || !popperRef.value) return
      stopPositionAutoUpdate()
      stopAutoUpdate = createAutoUpdate(updatePopperPosition, wrapperRef.value, popperRef.value)
    }

    function closeDropdown() {
      if (!visible.value) return
      visible.value = false
      query.value = ''
      stopPositionAutoUpdate()
      emit('visibleChange', false)
    }

    const toggleDropdown = () => {
      if (props.disabled) return
      if (visible.value) {
        closeDropdown()
        return
      }
      visible.value = true
      hoverPath.value = []
      query.value = ''
      emit('visibleChange', true)
      nextTick(() => {
        updatePopperPosition()
        startPositionAutoUpdate()
      })
    }

    const updatePopperPosition = () => {
      if (!wrapperRef.value || !popperRef.value) return
      try {
        const { top, left } = computePosition({
          target: popperRef.value,
          reference: wrapperRef.value,
          placement: 'bottom',
          offset: 4,
          autoFlip: true,
        })
        popperRef.value.style.position = 'fixed'
        popperRef.value.style.top = `${top}px`
        popperRef.value.style.left = `${left}px`
      } catch {
        // 忽略定位错误
      }
    }

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
    })

    onBeforeUnmount(() => {
      document.removeEventListener('click', handleClickOutside)
      stopPositionAutoUpdate()
    })

    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node
      if (wrapperRef.value && !wrapperRef.value.contains(target)) {
        if (popperRef.value && !popperRef.value.contains(target)) {
          closeDropdown()
        }
      }
    }

    /** 懒加载子节点 */
    function loadChildren(opt: CascaderOption, path: (string | number)[]) {
      if (!props.lazy || !props.lazyLoad) return
      const key = pathKey(path)
      if (Object.prototype.hasOwnProperty.call(lazyChildren.value, key)) return
      if (readField<CascaderOption[]>(opt, childrenKey.value)) return
      if (loadingKeys.value[key]) return
      loadingKeys.value = { ...loadingKeys.value, [key]: true }
      props.lazyLoad(opt, (children) => {
        lazyChildren.value = { ...lazyChildren.value, [key]: children ?? [] }
        const rest = { ...loadingKeys.value }
        delete rest[key]
        loadingKeys.value = rest
        nextTick(updatePopperPosition)
      })
    }

    /** 提交选中并关闭面板 */
    function commitSelection(nextPath: (string | number)[]) {
      selectedPath.value = [...nextPath]
      hoverPath.value = []
      const lastVal = nextPath[nextPath.length - 1]
      const emitValue: unknown = props.emitPath ? [...nextPath] : lastVal
      emit('update:modelValue', emitValue)
      emit('change', emitValue)
      emit('select', lastVal)
      closeDropdown()
    }

    const handleOptionClick = (levelIndex: number, opt: CascaderOption) => {
      if (readField<boolean>(opt, disabledKey.value)) return
      const optVal = readField<string | number>(opt, valueKey.value)
      if (optVal === undefined) return
      const nextPath = [...selectedPath.value.slice(0, levelIndex), optVal]

      if (props.checkStrictly || isLeaf(opt, nextPath)) {
        commitSelection(nextPath)
      } else {
        // 继续下一级
        selectedPath.value = nextPath
        hoverPath.value = []
        loadChildren(opt, nextPath)
      }
    }

    const handleOptionHover = (levelIndex: number, opt: CascaderOption) => {
      const optVal = readField<string | number>(opt, valueKey.value)
      if (optVal === undefined) return
      hoverPath.value = [...hoverPath.value.slice(0, levelIndex), optVal]
    }

    const handleClear = (e: MouseEvent) => {
      e.stopPropagation()
      if (props.disabled) return
      selectedPath.value = []
      emit('update:modelValue', props.emitPath ? [] : null)
      emit('change', props.emitPath ? [] : null)
    }

    const handleSearchInput = (e: Event) => {
      query.value = (e.target as HTMLInputElement).value
      nextTick(updatePopperPosition)
    }

    const handleSearchItemClick = (item: CascaderSearchItem) => {
      if (item.disabled) return
      commitSelection(item.path)
    }

    return () => {
      const classes = [
        'ts-cascader',
        `ts-cascader--${props.size}`,
        {
          'ts-cascader--disabled': props.disabled,
          'ts-cascader--focus': visible.value,
          'ts-cascader--clearable': props.clearable && selectedPath.value.length > 0,
        },
      ]

      // Popper 内容：多列
      const popperCols = allLevelsOptions.value.map((opts, levelIndex) => {
        return h(
          'ul',
          {
            key: levelIndex,
            class: 'ts-cascader__menu',
          },
          opts.map((opt) => {
            const optVal = readField<string | number>(opt, valueKey.value)
            const optLabel = readField<string>(opt, labelKey.value)
            const disabled = !!readField<boolean>(opt, disabledKey.value)
            const optPath = [...selectedPath.value.slice(0, levelIndex), optVal as string | number]
            const leaf = isLeaf(opt, optPath)
            const active = selectedPath.value[levelIndex] === optVal
            const hasChildren = !leaf
            const loading = !!loadingKeys.value[pathKey(optPath)]

            return h(
              'li',
              {
                key: String(optVal),
                class: [
                  'ts-cascader__menu-item',
                  {
                    'is-active': active,
                    'is-disabled': disabled,
                    'is-loading': loading,
                  },
                ],
                onMouseenter: () => handleOptionHover(levelIndex, opt),
                onClick: () => handleOptionClick(levelIndex, opt),
              },
              [
                h('span', null, optLabel),
                loading
                  ? h('i', { class: 'ts-cascader__loading ts-icon-Loading' })
                  : hasChildren
                    ? h('i', { class: 'ts-cascader__arrow ts-icon-ArrowRight' })
                    : null,
              ]
            )
          })
        )
      })

      // 搜索层：命中时扁平展示完整路径
      const searchEnabled = props.filterable
      const hasQuery = query.value.trim().length > 0
      const searchPanel = searchEnabled
        ? [
            h('div', { class: 'ts-cascader__search' }, [
              h('input', {
                class: 'ts-cascader__search-input',
                value: query.value,
                placeholder: '请输入关键字',
                onInput: handleSearchInput,
              }),
            ]),
            hasQuery
              ? h(
                  'ul',
                  { class: 'ts-cascader__search-list' },
                  searchResults.value.length > 0
                    ? searchResults.value.map((item) =>
                        h(
                          'li',
                          {
                            key: pathKey(item.path),
                            class: [
                              'ts-cascader__search-item',
                              { 'is-disabled': item.disabled },
                            ],
                            onClick: () => handleSearchItemClick(item),
                          },
                          item.labels.join(props.separator)
                        )
                      )
                    : [h('li', { class: 'ts-cascader__search-empty' }, '无匹配结果')]
                )
              : null,
          ]
        : []

      const popper = visible.value
        ? h(
            'div',
            {
              ref: popperRef,
              class: 'ts-cascader__popper',
            },
            [...searchPanel, hasQuery ? null : h('div', { class: 'ts-cascader__menus' }, popperCols)]
          )
        : null

      return h(
        'div',
        {
          ref: wrapperRef,
          class: classes,
        },
        [
          h(
            'div',
            {
              class: 'ts-cascader__wrapper',
              onClick: toggleDropdown,
            },
            [
              h('span', {
                class: 'ts-cascader__selected',
                style: { color: displayText.value ? '' : 'var(--ts-text-color-placeholder)' },
              }, displayText.value || props.placeholder),
              props.clearable && displayText.value
                ? h('i', {
                    class: 'ts-cascader__clear ts-icon-Close',
                    onClick: handleClear,
                  })
                : null,
              h('i', {
                class: [
                  'ts-cascader__arrow',
                  visible.value ? 'is-reverse' : '',
                  'ts-icon-ArrowDown',
                ],
              }),
            ]
          ),
          popper,
        ]
      )
    }
  },
})

export function installCascader(app: App) {
  app.component(Cascader.name!, Cascader)
}

export default Cascader