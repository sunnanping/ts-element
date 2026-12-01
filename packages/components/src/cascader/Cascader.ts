import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed, watch, nextTick, onMounted } from 'vue'
import { computePosition, createAutoUpdate, isClient } from '@ts-element/utils'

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

    // query
    const query = ref('')

    const labelKey = computed(() => props.props?.label || 'label')
    const valueKey = computed(() => props.props?.value || 'value')
    const childrenKey = computed(() => props.props?.children || 'children')
    const disabledKey = computed(() => props.props?.disabled || 'disabled')
    const isLeafKey = computed(() => props.props?.isLeaf || 'isLeaf')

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
        const optVal = (opt as any)[valueKey.value]
        const curPath = [...path, optVal]
        if (optVal === value) return curPath
        const children = (opt as any)[childrenKey.value]
        if (children?.length) {
          const found = findPathByValue(children, value, curPath)
          if (found.length > 0) return found
        }
      }
      return []
    }

    /** 根据 value path 收集各级 options */
    function getLevelOptions(path: (string | number)[]): CascaderOption[][] {
      const levels: CascaderOption[][] = []
      let currentOptions = props.options
      levels.push(currentOptions)
      for (const val of path) {
        const found = currentOptions.find((o: any) => o[valueKey.value] === val)
        if (!found) break
        const children = (found as any)[childrenKey.value] as CascaderOption[] | undefined
        if (children?.length) {
          levels.push(children)
        } else {
          break
        }
        currentOptions = children
      }
      return levels
    }

    /** 检查 option 是否叶子 */
    function isLeaf(opt: CascaderOption): boolean {
      const optAny = opt as any
      if (optAny[isLeafKey.value] !== undefined) return !!optAny[isLeafKey.value]
      const children = optAny[childrenKey.value]
      return !children || children.length === 0
    }

    const displayText = computed(() => {
      if (selectedPath.value.length === 0) return ''
      const levels = getLevelOptions(selectedPath.value)
      const labels: string[] = []
      for (let i = 0; i < selectedPath.value.length; i++) {
        const levelOpts = levels[i]
        if (!levelOpts) break
        const found = levelOpts.find((o: any) => o[valueKey.value] === selectedPath.value[i])
        if (found) {
          labels.push((found as any)[labelKey.value])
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
      return merged.length > 0 ? merged : [props.options]
    })

    const toggleDropdown = () => {
      if (props.disabled) return
      visible.value = !visible.value
      emit('visibleChange', visible.value)
      if (visible.value) {
        hoverPath.value = []
        // 首次打开展开第一级
        if (selectedPath.value.length === 0) {
          // no-op
        }
        nextTick(updatePopperPosition)
      }
    }

    const updatePopperPosition = () => {
      if (!wrapperRef.value || !popperRef.value) return
      try {
        computePosition({
          target: popperRef.value,
          reference: wrapperRef.value,
          placement: 'bottom',
          offset: 4,
        })
      } catch {
        // 忽略定位错误
      }
    }

    let stopAutoUpdate: (() => void) | null = null

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
    })

    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.value && !wrapperRef.value.contains(e.target as Node)) {
        if (popperRef.value && !popperRef.value.contains(e.target as Node)) {
          visible.value = false
          emit('visibleChange', false)
        }
      }
    }

    const handleOptionClick = (levelIndex: number, opt: CascaderOption) => {
      if ((opt as any)[disabledKey.value]) return

      const optVal = (opt as any)[valueKey.value]
      const nextPath = [...selectedPath.value.slice(0, levelIndex), optVal]

      if (props.checkStrictly || isLeaf(opt)) {
        // 选中
        selectedPath.value = nextPath
        hoverPath.value = []
        let emitValue: unknown
        if (props.emitPath) {
          emitValue = nextPath
        } else {
          emitValue = optVal
        }
        emit('update:modelValue', emitValue)
        emit('change', emitValue)
        emit('select', optVal)
        visible.value = false
        emit('visibleChange', false)
      } else {
        // 继续下一级
        selectedPath.value = nextPath
        hoverPath.value = []
      }
    }

    const handleOptionHover = (levelIndex: number, opt: CascaderOption) => {
      hoverPath.value = [...hoverPath.value.slice(0, levelIndex), (opt as any)[valueKey.value]]
    }

    const handleClear = (e: MouseEvent) => {
      e.stopPropagation()
      if (props.disabled) return
      selectedPath.value = []
      emit('update:modelValue', props.emitPath ? [] : null)
      emit('change', props.emitPath ? [] : null)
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
            const optVal = (opt as any)[valueKey.value]
            const optLabel = (opt as any)[labelKey.value]
            const disabled = !!(opt as any)[disabledKey.value]
            const leaf = isLeaf(opt)
            const active = selectedPath.value[levelIndex] === optVal
            const hasChildren = !leaf

            return h(
              'li',
              {
                key: optVal,
                class: [
                  'ts-cascader__menu-item',
                  {
                    'is-active': active,
                    'is-disabled': disabled,
                  },
                ],
                onMouseenter: () => handleOptionHover(levelIndex, opt),
                onClick: () => handleOptionClick(levelIndex, opt),
              },
              [
                h('span', null, optLabel),
                hasChildren
                  ? h('i', { class: 'ts-cascader__arrow ts-icon-ArrowRight' })
                  : null,
              ]
            )
          })
        )
      })

      const popper = visible.value
        ? h(
            'div',
            {
              ref: popperRef,
              class: 'ts-cascader__popper',
            },
            h('div', { class: 'ts-cascader__menus' }, popperCols)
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
