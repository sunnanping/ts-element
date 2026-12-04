import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, ref, computed, watch, onBeforeUnmount, nextTick } from 'vue'
import { isClient } from '@ts-element-ui/utils'

export interface TreeSelectNodeData {
  id?: string | number
  label?: string
  value?: string | number
  disabled?: boolean
  checked?: boolean
  children?: TreeSelectNodeData[]
  [key: string]: unknown
}

export interface TreeSelectPropsConfig {
  label?: string
  value?: string
  children?: string
}

export const treeSelectProps = {
  /** 绑定值 */
  modelValue: {
    type: [String, Number, Array] as PropType<string | number | (string | number)[]>,
    default: undefined,
  },
  /** 树形数据 */
  data: {
    type: Array as PropType<TreeSelectNodeData[]>,
    default: () => [],
  },
  /** props 映射配置 */
  props: {
    type: Object as PropType<TreeSelectPropsConfig>,
    default: () => ({ label: 'label', value: 'value', children: 'children' }),
  },
  /** 占位符 */
  placeholder: {
    type: String,
    default: '请选择',
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 是否可清空 */
  clearable: {
    type: Boolean,
    default: false,
  },
  /** 是否多选 */
  multiple: {
    type: Boolean,
    default: false,
  },
  /** 是否显示复选框 */
  showCheckbox: {
    type: Boolean,
    default: false,
  },
  /** 是否父子不关联 */
  checkStrictly: {
    type: Boolean,
    default: false,
  },
  /** 是否折叠多选标签 */
  collapseTags: {
    type: Boolean,
    default: false,
  },
  /** 折叠标签 tooltip */
  collapseTagsTooltip: {
    type: Boolean,
    default: false,
  },
  /** 是否可搜索 */
  filterable: {
    type: Boolean,
    default: false,
  },
  /** 下拉框宽度 */
  dropdownWidth: {
    type: [String, Number] as PropType<string | number>,
    default: '',
  },
  /** 下拉框高度 */
  dropdownHeight: {
    type: [String, Number] as PropType<string | number>,
    default: 274,
  },
  /** 自定义类名 */
  class: {
    type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>,
    default: '',
  },
  style: {
    type: [String, Array, Object] as PropType<string | string[] | CSSProperties>,
    default: '',
  },
}

export type TreeSelectProps = ExtractPropTypes<typeof treeSelectProps>

export const treeSelectEmits = {
  'update:modelValue': (val: unknown) => true,
  change: (val: unknown) => true,
}

export type TreeSelectEmits = typeof treeSelectEmits

const getLabel = (node: TreeSelectNodeData, config: TreeSelectPropsConfig): string => {
  return String(node[config.label || 'label'] ?? '')
}

const getValue = (node: TreeSelectNodeData, config: TreeSelectPropsConfig): string | number => {
  return node[config.value || 'value'] as string | number
}

const getChildren = (node: TreeSelectNodeData, config: TreeSelectPropsConfig): TreeSelectNodeData[] => {
  return (node[config.children || 'children'] as TreeSelectNodeData[]) || []
}

// 在树中查找 node
const findNode = (
  nodes: TreeSelectNodeData[],
  val: string | number,
  config: TreeSelectPropsConfig
): TreeSelectNodeData | null => {
  for (const node of nodes) {
    if (getValue(node, config) === val) return node
    const children = getChildren(node, config)
    if (children.length) {
      const found = findNode(children, val, config)
      if (found) return found
    }
  }
  return null
}

// 过滤树
const filterTree = (
  nodes: TreeSelectNodeData[],
  keyword: string,
  config: TreeSelectPropsConfig
): TreeSelectNodeData[] => {
  const result: TreeSelectNodeData[] = []
  for (const node of nodes) {
    const label = getLabel(node, config).toLowerCase()
    const children = getChildren(node, config)
    const filteredChildren = filterTree(children, keyword, config)
    if (label.includes(keyword.toLowerCase()) || filteredChildren.length > 0) {
      result.push({ ...node, children: filteredChildren })
    }
  }
  return result
}

/**
 * TSElement TreeSelect 树形选择器
 */
export const TreeSelect = defineComponent({
  name: 'TsTreeSelect',
  props: treeSelectProps,
  emits: treeSelectEmits,
  setup(props, { emit }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const wrapperRef = ref<HTMLElement | null>(null)
    const popperRef = ref<HTMLElement | null>(null)
    const visible = ref(false)
    const inputValue = ref('')
    const expandedKeys = ref<Set<string | number>>(new Set())
    const showTagsTooltip = ref(false)

    // 初始展开第一层
    watch(
      () => props.data,
      (data) => {
        if (data && data.length) {
          data.forEach((n) => {
            expandedKeys.value.add(getValue(n, props.props))
          })
        }
      },
      { immediate: true }
    )

    const isMultiple = computed(() => props.multiple || props.showCheckbox)

    const filteredData = computed(() => {
      if (props.filterable && inputValue.value) {
        return filterTree(props.data, inputValue.value, props.props)
      }
      return props.data
    })

    const modelValues = computed<(string | number)[]>(() => {
      if (isMultiple.value) {
        const v = props.modelValue
        if (Array.isArray(v)) return v as (string | number)[]
        return v !== undefined && v !== null ? [v as string | number] : []
      }
      return props.modelValue !== undefined && props.modelValue !== null
        ? [props.modelValue as string | number]
        : []
    })

    // 计算展示标签
    const selectedLabels = computed(() => {
      return modelValues.value
        .map((v) => {
          const node = findNode(props.data, v, props.props)
          return node ? { value: v, label: getLabel(node, props.props) } : null
        })
        .filter(Boolean) as { value: string | number; label: string }[]
    })

    const displayText = computed(() => {
      if (selectedLabels.value.length === 0) return ''
      if (isMultiple.value) {
        if (props.collapseTags && selectedLabels.value.length > 1) {
          return `${selectedLabels.value[0].label} +${selectedLabels.value.length - 1}`
        }
        return selectedLabels.value.map((s) => s.label).join(', ')
      }
      return selectedLabels.value[0].label
    })

    // 收集节点及后代的值（checkStrictly=false 时用于级联勾选）
    const collectSubtreeValues = (
      node: TreeSelectNodeData,
      includeDisabled = false
    ): (string | number)[] => {
      if (!includeDisabled && node.disabled) return []
      const result: (string | number)[] = [getValue(node, props.props)]
      getChildren(node, props.props).forEach((child) => {
        result.push(...collectSubtreeValues(child, includeDisabled))
      })
      return result
    }

    const isNodeChecked = (node: TreeSelectNodeData): boolean => {
      const val = getValue(node, props.props)
      if (props.checkStrictly) return modelValues.value.includes(val)
      if (modelValues.value.includes(val)) return true
      const children = getChildren(node, props.props).filter((child) => !child.disabled)
      if (children.length === 0) return false
      return children.every((child) => isNodeChecked(child))
    }

    const isNodeIndeterminate = (node: TreeSelectNodeData): boolean => {
      if (props.checkStrictly) return false
      const children = getChildren(node, props.props)
      if (children.length === 0) return false
      if (isNodeChecked(node)) return false
      return children.some(
        (child) => !child.disabled && (isNodeChecked(child) || isNodeIndeterminate(child))
      )
    }

    const toggleNode = (node: TreeSelectNodeData) => {
      const val = getValue(node, props.props)
      if (expandedKeys.value.has(val)) {
        expandedKeys.value.delete(val)
      } else {
        expandedKeys.value.add(val)
      }
    }

    const isExpanded = (node: TreeSelectNodeData): boolean => {
      return expandedKeys.value.has(getValue(node, props.props))
    }

    const handleSelectNode = (node: TreeSelectNodeData) => {
      const val = getValue(node, props.props)
      if (isMultiple.value) {
        if (props.showCheckbox && !props.checkStrictly) {
          // 父子联动：勾选/取消勾选当前节点及其后代
          const set = new Set(modelValues.value)
          if (isNodeChecked(node)) {
            collectSubtreeValues(node, true).forEach((v) => set.delete(v))
          } else {
            collectSubtreeValues(node, false).forEach((v) => set.add(v))
          }
          const arr = Array.from(set)
          emit('update:modelValue', arr)
          emit('change', arr)
          return
        }
        const arr = [...modelValues.value]
        const idx = arr.indexOf(val)
        if (idx > -1) {
          arr.splice(idx, 1)
        } else {
          arr.push(val)
        }
        emit('update:modelValue', arr)
        emit('change', arr)
      } else {
        emit('update:modelValue', val)
        emit('change', val)
        visible.value = false
      }
    }

    const handleClear = (e: MouseEvent) => {
      e.stopPropagation()
      if (isMultiple.value) {
        emit('update:modelValue', [])
        emit('change', [])
      } else {
        emit('update:modelValue', undefined)
        emit('change', undefined)
      }
    }

    const handleTagClose = (val: string | number, e: MouseEvent) => {
      e.stopPropagation()
      const arr = modelValues.value.filter((v) => v !== val)
      emit('update:modelValue', arr)
      emit('change', arr)
    }

    const handleDocumentClick = (e: MouseEvent) => {
      const target = e.target as Node
      if (wrapperRef.value && !wrapperRef.value.contains(target)
          && popperRef.value && !popperRef.value.contains(target)) {
        visible.value = false
      }
    }

    watch(visible, (val) => {
      if (val) {
        document.addEventListener('click', handleDocumentClick)
      } else {
        document.removeEventListener('click', handleDocumentClick)
      }
    })

    onBeforeUnmount(() => {
      document.removeEventListener('click', handleDocumentClick)
    })

    const wrapperClasses = computed(() => [
      'ts-tree-select',
      {
        'ts-tree-select--disabled': props.disabled,
        'ts-tree-select--focused': visible.value,
        'ts-tree-select--multiple': isMultiple.value,
      },
      props.class,
    ])

    const popperStyle = computed<CSSProperties>(() => {
      const width = props.dropdownWidth
        ? (typeof props.dropdownWidth === 'number' ? `${props.dropdownWidth}px` : props.dropdownWidth)
        : `${wrapperRef.value!.offsetWidth}px`
      return {
        width,
        maxHeight: typeof props.dropdownHeight === 'number' ? `${props.dropdownHeight}px` : props.dropdownHeight,
      }
    })

    // 递归渲染树节点
    const renderTreeNode = (node: TreeSelectNodeData, level: number): any => {
      const val = getValue(node, props.props)
      const label = getLabel(node, props.props)
      const children = getChildren(node, props.props)
      const hasChildren = children.length > 0
      const expanded = isExpanded(node)
      const isSelected = modelValues.value.includes(val)
      const isChecked = props.showCheckbox ? isNodeChecked(node) : isSelected
      const isIndeterminate = props.showCheckbox ? isNodeIndeterminate(node) : false
      const nodeDisabled = node.disabled

      const rowChildren: any[] = []

      // 展开箭头
      rowChildren.push(
        h('span', {
          class: [
            'ts-tree-select__expand',
            {
              'is-leaf': !hasChildren,
              'is-expanded': expanded,
            },
          ],
          style: { paddingLeft: `${level * 12}px` },
          onClick: () => hasChildren && toggleNode(node),
        }, hasChildren ? '▶' : '')
      )

      // 复选框
      if (props.showCheckbox) {
        rowChildren.push(
          h('input', {
            type: 'checkbox',
            class: [
              'ts-tree-select__checkbox',
              {
                'is-checked': isChecked,
                'is-indeterminate': isIndeterminate,
              },
            ],
            checked: isChecked,
            'aria-checked': isIndeterminate ? 'mixed' : isChecked,
            disabled: nodeDisabled,
            onChange: () => handleSelectNode(node),
          })
        )
      }

      // label
      rowChildren.push(
        h('span', {
          class: 'ts-tree-select__label',
        }, label)
      )

      const nodeRow = h(
        'div',
        {
          class: [
            'ts-tree-select__node-row',
            {
              'is-selected': isSelected && !props.showCheckbox,
              'is-disabled': nodeDisabled,
            },
          ],
          onClick: () => {
            if (!props.showCheckbox && !nodeDisabled) {
              handleSelectNode(node)
            }
          },
        },
        rowChildren
      )

      const resultChildren: any[] = [nodeRow]

      if (hasChildren && expanded) {
        for (const child of children) {
          resultChildren.push(renderTreeNode(child, level + 1))
        }
      }

      return h('div', { class: 'ts-tree-select__node', key: val }, resultChildren)
    }

    return () => {
      // trigger 区域
      const triggerChildren: any[] = []

      if (isMultiple.value && !props.collapseTags) {
        selectedLabels.value.forEach((s) => {
          triggerChildren.push(
            h('span', { class: 'ts-tree-select__tag', key: s.value }, [
              h('span', null, s.label),
              h('span', {
                class: 'ts-tree-select__tag-close',
                onClick: (e: MouseEvent) => handleTagClose(s.value, e),
              }, '×'),
            ])
          )
        })
      }

      if (props.filterable && visible.value) {
        triggerChildren.push(
          h('input', {
            class: 'ts-tree-select__search',
            value: inputValue.value,
            placeholder: '搜索...',
            onInput: (e: Event) => {
              inputValue.value = (e.target as HTMLInputElement).value
            },
          })
        )
      } else {
        const collapsed =
          isMultiple.value && props.collapseTags && selectedLabels.value.length > 1
        triggerChildren.push(
          h('span', {
            class: [
              'ts-tree-select__placeholder',
              { 'is-empty': selectedLabels.value.length === 0 },
            ],
          }, collapsed
            ? [
                selectedLabels.value[0].label,
                h('span', {
                  class: 'ts-tree-select__collapse-tag',
                  onMouseenter: () => {
                    if (props.collapseTagsTooltip) showTagsTooltip.value = true
                  },
                  onMouseleave: () => {
                    showTagsTooltip.value = false
                  },
                }, ` +${selectedLabels.value.length - 1}`),
              ]
            : displayText.value || props.placeholder)
        )

        if (collapsed && props.collapseTagsTooltip && showTagsTooltip.value) {
          triggerChildren.push(
            h(
              'div',
              { class: 'ts-tree-select__tags-tooltip' },
              selectedLabels.value.map((s) =>
                h('div', { class: 'ts-tree-select__tags-tooltip-item', key: s.value }, s.label)
              )
            )
          )
        }
      }

      if (props.clearable && selectedLabels.value.length > 0 && !props.disabled) {
        triggerChildren.push(
          h('span', {
            class: 'ts-tree-select__clear',
            onClick: handleClear,
          }, '×')
        )
      }

      triggerChildren.push(h('span', { class: 'ts-tree-select__arrow' }, '▼'))

      // 弹出层
      const popperEl = visible.value
        ? h(
            'div',
            {
              ref: popperRef,
              class: 'ts-tree-select__popper',
              style: popperStyle.value,
            },
            [
              h('div', { class: 'ts-tree-select__tree' },
                filteredData.value.length > 0
                  ? filteredData.value.map((n) => renderTreeNode(n, 0))
                  : h('div', { class: 'ts-tree-select__empty' }, '无匹配数据')
              ),
            ]
          )
        : null

      return h(
        'div',
        {
          ref: wrapperRef,
          class: wrapperClasses.value,
          style: props.style,
        },
        [
          h('div', {
            class: 'ts-tree-select__trigger',
            onClick: () => {
              if (!props.disabled) {
                visible.value = !visible.value
                if (!visible.value) {
                  inputValue.value = ''
                }
              }
            },
          }, triggerChildren),
          popperEl,
        ]
      )
    }
  },
})

export function installTreeSelect(app: App) {
  app.component(TreeSelect.name!, TreeSelect)
}

export default TreeSelect
