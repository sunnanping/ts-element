import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed, reactive, watch } from 'vue'
import { createFixedVirtual } from '@ts-element-ui/utils'
import type { TreeNodeData, TreePropsConfig } from '../tree/Tree'

export interface TreeV2NodeRow {
  node: TreeNodeData
  level: number
  nodeKey: string | number
  hasChildren: boolean
}

/** 懒加载节点方法 */
export type TreeLoadFunction = (
  node: TreeNodeData,
  resolve: (children: TreeNodeData[]) => void
) => void

/** 节点过滤方法 */
export type TreeFilterNodeMethod = (query: string, node: TreeNodeData) => boolean

export const treeV2Props = {
  data: {
    type: Array as PropType<TreeNodeData[]>,
    default: () => [],
  },
  props: {
    type: Object as PropType<TreePropsConfig>,
    default: () => ({ label: 'label', children: 'children', disabled: 'disabled', isLeaf: 'isLeaf' }),
  },
  nodeKey: {
    type: String,
    default: '',
  },
  defaultExpandedKeys: {
    type: Array as PropType<(string | number)[]>,
    default: () => [],
  },
  defaultCheckedKeys: {
    type: Array as PropType<(string | number)[]>,
    default: () => [],
  },
  showCheckbox: {
    type: Boolean,
    default: false,
  },
  checkStrictly: {
    type: Boolean,
    default: false,
  },
  highlightCurrent: {
    type: Boolean,
    default: false,
  },
  /** 是否懒加载子节点 */
  lazy: {
    type: Boolean,
    default: false,
  },
  /** 懒加载方法 */
  load: {
    type: Function as PropType<TreeLoadFunction>,
    default: undefined,
  },
  /** 节点过滤方法 */
  filterNodeMethod: {
    type: Function as PropType<TreeFilterNodeMethod>,
    default: undefined,
  },
  /** 虚拟滚动视口高度 */
  height: {
    type: Number,
    default: 400,
  },
  /** 每项高度 */
  itemHeight: {
    type: Number,
    default: 32,
  },
}

export type TreeV2Props = ExtractPropTypes<typeof treeV2Props>

export const treeV2Emits = {
  nodeClick: (node: TreeNodeData) => true,
  nodeExpand: (node: TreeNodeData) => true,
  nodeCollapse: (node: TreeNodeData) => true,
  check: (checkedKeys: (string | number)[], checkedNodes: TreeNodeData[]) => true,
  currentChange: (node: TreeNodeData) => true,
}
export type TreeV2Emits = typeof treeV2Emits

// 模块级唯一 ID 计数器
let _treeV2NodeIdCounter = 0

function createGetUniqueKey(nodeKeyField: string) {
  return function getUniqueKey(node: TreeNodeData): string | number {
    if (nodeKeyField && (node as any)[nodeKeyField] !== undefined) {
      return (node as any)[nodeKeyField]
    }
    const anyNode = node as any
    if (anyNode.__tv2Id__ === undefined) {
      anyNode.__tv2Id__ = ++_treeV2NodeIdCounter
    }
    return anyNode.__tv2Id__
  }
}

function findNodeByKey(
  nodes: TreeNodeData[],
  targetKey: string | number,
  getKey: (node: TreeNodeData) => string | number,
  childrenField: string
): TreeNodeData | undefined {
  for (const node of nodes) {
    const k = getKey(node)
    if (k === targetKey) return node
    const children = (node as any)[childrenField] as TreeNodeData[] | undefined
    if (children?.length) {
      const found = findNodeByKey(children, targetKey, getKey, childrenField)
      if (found) return found
    }
  }
  return undefined
}

function collectLeafKeys(
  nodes: TreeNodeData[],
  getKey: (node: TreeNodeData) => string | number,
  childrenField: string,
  isLeafField: string
): (string | number)[] {
  const result: (string | number)[] = []
  for (const node of nodes) {
    const children = (node as any)[childrenField] as TreeNodeData[] | undefined
    const isLeafExplicit = (node as any)[isLeafField]
    const hasChildren = (isLeafExplicit !== undefined) ? !isLeafExplicit : !!(children && children.length > 0)
    if (hasChildren && children) {
      result.push(...collectLeafKeys(children, getKey, childrenField, isLeafField))
    } else {
      result.push(getKey(node))
    }
  }
  return result
}

/**
 * TSElement TreeV2 - 虚拟化树
 * 与 Tree API 兼容，使用虚拟滚动只渲染可见节点
 */
export const TreeV2 = defineComponent({
  name: 'TsTreeV2',
  props: treeV2Props,
  emits: treeV2Emits,
  setup(props, { emit, expose }) {
    const expandedKeys = reactive<Set<string | number>>(new Set(props.defaultExpandedKeys))
    const checkedKeys = reactive<Set<string | number>>(new Set(props.defaultCheckedKeys))
    /** 正在请求子节点的节点 key */
    const loadingKeys = reactive<Set<string | number>>(new Set())
    /** 懒加载已返回的子节点（响应式，驱动扁平列表重算） */
    const loadedChildren = reactive<Map<string | number, TreeNodeData[]>>(new Map())
    /** 过滤关键词 */
    const filterQuery = ref('')
    const currentKey = ref<string | number | null>(null)
    const scrollOffset = ref(0)

    const labelKey = computed(() => props.props.label || 'label')
    const childrenKey = computed(() => props.props.children || 'children')
    const disabledKey = computed(() => props.props.disabled || 'disabled')
    const isLeafKey = computed(() => props.props.isLeaf || 'isLeaf')

    const getUniqueKey = computed(() => createGetUniqueKey(props.nodeKey))

    watch(
      () => props.defaultExpandedKeys,
      (val) => { expandedKeys.clear(); val.forEach(k => expandedKeys.add(k)) }
    )
    watch(
      () => props.defaultCheckedKeys,
      (val) => { checkedKeys.clear(); val.forEach(k => checkedKeys.add(k)) }
    )

    function isNodeDisabled(node: TreeNodeData): boolean {
      return !!(node as any)[disabledKey.value]
    }

    /** 取节点子集：优先使用懒加载结果 */
    function getChildren(node: TreeNodeData): TreeNodeData[] {
      const nodeKey = getUniqueKey.value(node)
      const loaded = loadedChildren.get(nodeKey)
      if (loaded) return loaded
      const children = (node as any)[childrenKey.value] as TreeNodeData[] | undefined
      return children || []
    }

    function hasChildren(node: TreeNodeData): boolean {
      const nodeKey = getUniqueKey.value(node)
      if (loadedChildren.has(nodeKey)) return loadedChildren.get(nodeKey)!.length > 0
      const isLeafExplicit = (node as any)[isLeafKey.value]
      if (isLeafExplicit !== undefined) return !isLeafExplicit
      const children = (node as any)[childrenKey.value] as TreeNodeData[] | undefined
      if (children && children.length > 0) return true
      // 懒加载模式下未知节点先展示展开箭头
      return props.lazy
    }

    /** 是否处于过滤状态 */
    const isFiltering = computed(() => filterQuery.value !== '' && !!props.filterNodeMethod)

    /**
     * 扁平化：每次依赖（展开状态 / 懒加载子节点 / 过滤词 / data）变化都整体重算，
     * 保证虚拟滚动的 count 与 totalHeight 始终正确。
     */
    const flatNodes = computed<TreeV2NodeRow[]>(() => {
      const result: TreeV2NodeRow[] = []
      const method = props.filterNodeMethod
      const query = filterQuery.value

      // 过滤模式：只保留命中节点及其祖先链（祖先隐式展开）
      if (query !== '' && method) {
        const collectFiltered = (nodes: TreeNodeData[], level: number): boolean => {
          let anyVisible = false
          for (const node of nodes) {
            const nodeKey = getUniqueKey.value(node)
            const matched = method(query, node)
            const children = getChildren(node)
            const insertAt = result.length
            const childVisible = children.length > 0 ? collectFiltered(children, level + 1) : false
            if (matched || childVisible) {
              result.splice(insertAt, 0, { node, level, nodeKey, hasChildren: hasChildren(node) })
              anyVisible = true
            } else {
              result.length = insertAt
            }
          }
          return anyVisible
        }
        collectFiltered(props.data, 0)
        return result
      }

      const walk = (nodes: TreeNodeData[], level: number) => {
        for (const node of nodes) {
          const nodeKey = getUniqueKey.value(node)
          const hasChild = hasChildren(node)
          result.push({ node, level, nodeKey, hasChildren: hasChild })
          if (hasChild && expandedKeys.has(nodeKey)) {
            const children = getChildren(node)
            if (children.length) walk(children, level + 1)
          }
        }
      }
      walk(props.data, 0)
      return result
    })

    const virtualResult = computed(() => {
      return createFixedVirtual(
        flatNodes.value.length,
        props.itemHeight,
        props.height,
        scrollOffset.value
      )
    })

    function getNodeByKey(nodeKey: string | number): TreeNodeData | undefined {
      return findNodeByKey(props.data, nodeKey, getUniqueKey.value, childrenKey.value)
    }

    function toggleExpand(nodeKey: string | number) {
      if (expandedKeys.has(nodeKey)) {
        expandedKeys.delete(nodeKey)
        const node = getNodeByKey(nodeKey)
        if (node) emit('nodeCollapse', node)
      } else {
        expandedKeys.add(nodeKey)
        const node = getNodeByKey(nodeKey)
        if (node) emit('nodeExpand', node)
      }
      // 触发响应式更新
      expandedKeys.add('')
      expandedKeys.delete('')
    }

    function isExpanded(nodeKey: string | number): boolean {
      return expandedKeys.has(nodeKey)
    }

    /** 请求懒加载子节点，resolve 后插入扁平列表并自动展开 */
    function requestChildren(node: TreeNodeData, nodeKey: string | number) {
      const loadFn = props.load
      if (!loadFn) {
        toggleExpand(nodeKey)
        return
      }
      if (loadingKeys.has(nodeKey)) return
      loadingKeys.add(nodeKey)
      loadFn(node, (children) => {
        loadingKeys.delete(nodeKey)
        const list = children || []
        loadedChildren.set(nodeKey, list)
        // 同步写入原始字段，便于查找 / 级联选中复用
        ;(node as any)[childrenKey.value] = list
        if (!expandedKeys.has(nodeKey)) {
          expandedKeys.add(nodeKey)
          emit('nodeExpand', node)
        }
      })
    }

    /** 点击展开箭头：懒加载未命中时先请求，否则直接切换展开 */
    function handleExpandClick(row: TreeV2NodeRow) {
      if (loadingKeys.has(row.nodeKey) || !row.hasChildren) return
      if (props.lazy && !loadedChildren.has(row.nodeKey) && getChildren(row.node).length === 0) {
        requestChildren(row.node, row.nodeKey)
        return
      }
      toggleExpand(row.nodeKey)
    }

    /** 过滤节点，query 为空恢复原状 */
    function filter(query: string) {
      filterQuery.value = query
    }

    expose({ filter })

    /** 级联：选中节点+所有后代 */
    function checkNodeAndDescendants(nodeKey: string | number) {
      checkedKeys.add(nodeKey)
      const node = getNodeByKey(nodeKey)!
      const children = (node as any)[childrenKey.value] as TreeNodeData[] | undefined
      if (children?.length) {
        for (const child of children) {
          const childKey = getUniqueKey.value(child)
          if (!isNodeDisabled(child)) {
            checkNodeAndDescendants(childKey)
          }
        }
      }
    }

    /** 级联：取消选中节点+所有后代 */
    function uncheckNodeAndDescendants(nodeKey: string | number) {
      checkedKeys.delete(nodeKey)
      const node = getNodeByKey(nodeKey)!
      const children = (node as any)[childrenKey.value] as TreeNodeData[] | undefined
      if (children?.length) {
        for (const child of children) {
          const childKey = getUniqueKey.value(child)
          uncheckNodeAndDescendants(childKey)
        }
      }
    }

    function computeNodeCheckedState(nodeKey: string | number): { checked: boolean; indeterminate: boolean } {
      const node = getNodeByKey(nodeKey)!
      const children = (node as any)[childrenKey.value] as TreeNodeData[] | undefined
      if (!children || children.length === 0) {
        return { checked: checkedKeys.has(nodeKey), indeterminate: false }
      }

      let allChecked = true
      let hasCheckedChild = false
      for (const child of children) {
        const childKey = getUniqueKey.value(child)
        const childState = computeNodeCheckedState(childKey)
        if (!childState.checked) allChecked = false
        if (childState.checked || childState.indeterminate) hasCheckedChild = true
      }

      if (allChecked) return { checked: true, indeterminate: false }
      if (hasCheckedChild) return { checked: false, indeterminate: true }
      return { checked: false, indeterminate: false }
    }

    function toggleCheck(nodeKey: string | number) {
      const node = getNodeByKey(nodeKey)
      if (!node || isNodeDisabled(node)) return

      if (props.checkStrictly) {
        if (checkedKeys.has(nodeKey)) {
          checkedKeys.delete(nodeKey)
        } else {
          checkedKeys.add(nodeKey)
        }
        // 触发响应式
        checkedKeys.add('')
        checkedKeys.delete('')
        emitCheckChange()
        return
      }

      const currentChecked = computeNodeCheckedState(nodeKey).checked
      if (currentChecked) {
        uncheckNodeAndDescendants(nodeKey)
      } else {
        checkNodeAndDescendants(nodeKey)
      }
      checkedKeys.add('')
      checkedKeys.delete('')
      emitCheckChange()
    }

    function emitCheckChange() {
      const checkedNodes: TreeNodeData[] = []
      const leafKeys = collectLeafKeys(props.data, getUniqueKey.value, childrenKey.value, isLeafKey.value)
      for (const k of leafKeys) {
        if (checkedKeys.has(k)) {
          const node = getNodeByKey(k)
          if (node) checkedNodes.push(node)
        }
      }
      emit('check', Array.from(checkedKeys), checkedNodes)
    }

    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement
      scrollOffset.value = target.scrollTop
    }

    return () => {
      const vResult = virtualResult.value
      const visibleItems = vResult.items.map(item => ({
        ...item,
        row: flatNodes.value[item.index],
      }))

      return h(
        'div',
        { class: 'ts-tree ts-tree-v2', role: 'tree' },
        h(
          'div',
          {
            class: 'ts-tree-v2__scroller',
            style: { height: `${props.height}px`, overflowY: 'auto' },
            onScroll: handleScroll,
          },
          h(
            'div',
            {
              class: 'ts-tree-v2__phantom',
              style: { height: `${vResult.totalHeight}px`, position: 'relative' },
            },
            visibleItems.map(vitem => {
              const row = vitem.row!
              const labelText = (row.node as any)[labelKey.value] || ''
              const nodeDisabled = isNodeDisabled(row.node)
              // 过滤时命中节点的祖先恒为展开态
              const expanded = isFiltering.value ? row.hasChildren : isExpanded(row.nodeKey)
              const loading = loadingKeys.has(row.nodeKey)
              const checkedState = {
                checked: computeNodeCheckedState(row.nodeKey).checked,
                indeterminate: computeNodeCheckedState(row.nodeKey).indeterminate,
              }
              const indent = row.level * 16

              const rowChildren: any[] = []

              // 展开箭头
              rowChildren.push(
                h('span', {
                  class: [
                    'ts-tree__expand',
                    {
                      'is-expanded': expanded,
                      'is-leaf': !row.hasChildren,
                      'is-loading': loading,
                    },
                  ],
                  style: { width: `${indent + 16}px` },
                  onClick: () => handleExpandClick(row),
                }, row.hasChildren ? [h('i', { class: 'ts-icon-ArrowRight' })] : undefined)
              )

              // checkbox
              if (props.showCheckbox) {
                rowChildren.push(
                  h('span', {
                    class: [
                      'ts-tree__checkbox',
                      {
                        'is-checked': checkedState.checked,
                        'is-indeterminate': checkedState.indeterminate,
                        'is-disabled': nodeDisabled,
                      },
                    ],
                    role: 'checkbox',
                    'aria-checked': checkedState.indeterminate ? 'mixed' : checkedState.checked,
                    onClick: () => toggleCheck(row.nodeKey),
                  })
                )
              }

              // label
              rowChildren.push(
                h(
                  'span',
                  {
                    class: [
                      'ts-tree__label',
                      {
                        'is-disabled': nodeDisabled,
                        'is-current': props.highlightCurrent && currentKey.value === row.nodeKey,
                      },
                    ],
                    onClick: () => {
                      if (nodeDisabled) return
                      currentKey.value = row.nodeKey
                      emit('currentChange', row.node)
                      emit('nodeClick', row.node)
                    },
                  },
                  labelText
                )
              )

              return h(
                'div',
                {
                  key: row.nodeKey,
                  class: 'ts-tree__node-row',
                  role: 'treeitem',
                  'aria-expanded': row.hasChildren ? expanded : undefined,
                  'aria-disabled': nodeDisabled || undefined,
                  style: {
                    position: 'absolute',
                    top: `${vitem.offset}px`,
                    left: 0,
                    right: 0,
                    height: `${props.itemHeight}px`,
                    display: 'flex',
                    alignItems: 'center',
                  },
                },
                rowChildren
              )
            })
          )
        )
      )
    }
  },
})

export function installTreeV2(app: App) {
  app.component(TreeV2.name!, TreeV2)
}

export default TreeV2
