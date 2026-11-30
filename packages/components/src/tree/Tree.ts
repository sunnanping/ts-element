import type { App, PropType, ExtractPropTypes, InjectionKey } from 'vue'
import { defineComponent, h, ref, computed, provide, inject, watch } from 'vue'

export interface TreeNodeData {
  label: string
  children?: TreeNodeData[]
  disabled?: boolean
  isLeaf?: boolean
  [key: string]: unknown
}

export interface TreePropsConfig {
  label?: string
  children?: string
  disabled?: string
  isLeaf?: string
}

export interface TreeContext {
  props: TreePropsConfig
  nodeKeyField: string
  showCheckbox: boolean
  checkStrictly: boolean
  highlightCurrent: boolean
  expandOnClickNode: boolean
  getNodeUniqueKey: (node: TreeNodeData) => string | number
  toggleExpand: (nodeKey: string | number) => void
  isExpanded: (nodeKey: string | number) => boolean
  toggleCheck: (nodeKey: string | number) => void
  isChecked: (nodeKey: string | number) => boolean
  isIndeterminate: (nodeKey: string | number) => boolean
  setCurrent: (nodeKey: string | number) => void
  getNodeByKey: (nodeKey: string | number) => TreeNodeData | undefined
}

export const treeContextKey: InjectionKey<TreeContext> = Symbol('tree')

// 模块级唯一 ID 计数器
let _nodeIdCounter = 0

/**
 * 为节点分配唯一 key：
 * - 如果用户通过 nodeKey 指定了字段，用该字段的值
 * - 否则用 __tId__ 属性，首次访问时生成
 */
function createGetUniqueKey(nodeKeyField: string) {
  return function getUniqueKey(node: TreeNodeData): string | number {
    if (nodeKeyField && (node as any)[nodeKeyField] !== undefined) {
      return (node as any)[nodeKeyField]
    }
    const anyNode = node as any
    if (anyNode.__tId__ === undefined) {
      anyNode.__tId__ = ++_nodeIdCounter
    }
    return anyNode.__tId__
  }
}

export const treeProps = {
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
  draggable: {
    type: Boolean,
    default: false,
  },
  expandOnClickNode: {
    type: Boolean,
    default: false,
  },
  highlightCurrent: {
    type: Boolean,
    default: false,
  },
}

export type TreeProps = ExtractPropTypes<typeof treeProps>

export const treeEmits = {
  nodeClick: (node: TreeNodeData) => true,
  nodeExpand: (node: TreeNodeData) => true,
  nodeCollapse: (node: TreeNodeData) => true,
  check: (checkedKeys: (string | number)[], checkedNodes: TreeNodeData[]) => true,
  currentChange: (node: TreeNodeData) => true,
}
export type TreeEmits = typeof treeEmits

/** 递归查找节点 */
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

/** 收集所有叶子节点 keys */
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
 * TSElement Tree 组件
 */
export const Tree = defineComponent({
  name: 'TsTree',
  props: treeProps,
  emits: treeEmits,
  setup(props, { emit }) {
    const expandedKeys = ref<Set<string | number>>(new Set(props.defaultExpandedKeys))
    const checkedKeys = ref<Set<string | number>>(new Set(props.defaultCheckedKeys))
    const currentKey = ref<string | number | null>(null)

    const labelKey = computed(() => props.props.label || 'label')
    const childrenKey = computed(() => props.props.children || 'children')
    const disabledKey = computed(() => props.props.disabled || 'disabled')
    const isLeafKey = computed(() => props.props.isLeaf || 'isLeaf')

    const getUniqueKey = computed(() => createGetUniqueKey(props.nodeKey))

    watch(
      () => props.defaultExpandedKeys,
      (val) => { expandedKeys.value = new Set(val) }
    )
    watch(
      () => props.defaultCheckedKeys,
      (val) => { checkedKeys.value = new Set(val) }
    )

    function isNodeDisabled(node: TreeNodeData): boolean {
      return !!(node as any)[disabledKey.value]
    }

    function toggleExpand(nodeKey: string | number) {
      if (expandedKeys.value.has(nodeKey)) {
        expandedKeys.value.delete(nodeKey)
        const node = getNodeByKey(nodeKey)
        if (node) emit('nodeCollapse', node)
      } else {
        expandedKeys.value.add(nodeKey)
        const node = getNodeByKey(nodeKey)
        if (node) emit('nodeExpand', node)
      }
      expandedKeys.value = new Set(expandedKeys.value)
    }

    function isExpanded(nodeKey: string | number): boolean {
      return expandedKeys.value.has(nodeKey)
    }

    function getNodeByKey(nodeKey: string | number): TreeNodeData | undefined {
      return findNodeByKey(props.data, nodeKey, getUniqueKey.value, childrenKey.value)
    }

    /** 级联：选中节点+所有后代 */
    function checkNodeAndDescendants(nodeKey: string | number) {
      checkedKeys.value.add(nodeKey)
      const node = getNodeByKey(nodeKey)
      if (!node) return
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
      checkedKeys.value.delete(nodeKey)
      const node = getNodeByKey(nodeKey)
      if (!node) return
      const children = (node as any)[childrenKey.value] as TreeNodeData[] | undefined
      if (children?.length) {
        for (const child of children) {
          const childKey = getUniqueKey.value(child)
          uncheckNodeAndDescendants(childKey)
        }
      }
    }

    function computeNodeCheckedState(nodeKey: string | number): { checked: boolean; indeterminate: boolean } {
      const node = getNodeByKey(nodeKey)
      if (!node) return { checked: false, indeterminate: false }

      const children = (node as any)[childrenKey.value] as TreeNodeData[] | undefined
      if (!children || children.length === 0) {
        return { checked: checkedKeys.value.has(nodeKey), indeterminate: false }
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
        if (checkedKeys.value.has(nodeKey)) {
          checkedKeys.value.delete(nodeKey)
        } else {
          checkedKeys.value.add(nodeKey)
        }
        checkedKeys.value = new Set(checkedKeys.value)
        emitCheckChange()
        return
      }

      const currentChecked = computeNodeCheckedState(nodeKey).checked
      if (currentChecked) {
        uncheckNodeAndDescendants(nodeKey)
      } else {
        checkNodeAndDescendants(nodeKey)
      }
      checkedKeys.value = new Set(checkedKeys.value)
      emitCheckChange()
    }

    function isChecked(nodeKey: string | number): boolean {
      return computeNodeCheckedState(nodeKey).checked
    }

    function isIndeterminate(nodeKey: string | number): boolean {
      return computeNodeCheckedState(nodeKey).indeterminate
    }

    function emitCheckChange() {
      const checkedNodes: TreeNodeData[] = []
      const leafKeys = collectLeafKeys(props.data, getUniqueKey.value, childrenKey.value, isLeafKey.value)
      for (const k of leafKeys) {
        if (checkedKeys.value.has(k)) {
          const node = getNodeByKey(k)
          if (node) checkedNodes.push(node)
        }
      }
      checkedKeys.value = new Set(checkedKeys.value)
      emit('check', Array.from(checkedKeys.value), checkedNodes)
    }

    function setCurrent(nodeKey: string | number) {
      currentKey.value = nodeKey
    }

    provide(treeContextKey, {
      props: props.props,
      nodeKeyField: props.nodeKey,
      showCheckbox: props.showCheckbox,
      checkStrictly: props.checkStrictly,
      highlightCurrent: props.highlightCurrent,
      expandOnClickNode: props.expandOnClickNode,
      getNodeUniqueKey: getUniqueKey.value,
      toggleExpand,
      isExpanded,
      toggleCheck,
      isChecked,
      isIndeterminate,
      setCurrent,
      getNodeByKey,
    })

    return () => {
      return h(
        'div',
        { class: 'ts-tree', role: 'tree' },
        props.data.map((node) => {
          return h(TreeItem, {
            key: getUniqueKey.value(node),
            node,
            level: 0,
          })
        })
      )
    }
  },
})

// ========== TreeItem：内部递归组件 ==========

export const TreeItem = defineComponent({
  name: 'TsTreeItem',
  props: {
    node: {
      type: Object as PropType<TreeNodeData>,
      required: true,
    },
    level: {
      type: Number,
      default: 0,
    },
  },
  setup(props) {
    const ctx = inject(treeContextKey, null as TreeContext | null)
    if (!ctx) {
      throw new Error('TreeItem must be used inside Tree')
    }

    const labelKey = computed(() => ctx.props.label || 'label')
    const childrenKey = computed(() => ctx.props.children || 'children')
    const disabledKey = computed(() => ctx.props.disabled || 'disabled')
    const isLeafKey = computed(() => ctx.props.isLeaf || 'isLeaf')

    const nodeUniqueKey = computed<string | number>(() => ctx.getNodeUniqueKey(props.node))

    const disabled = computed(() => !!(props.node as any)[disabledKey.value])

    const children = computed<TreeNodeData[]>(() => {
      return ((props.node as any)[childrenKey.value] as TreeNodeData[]) || []
    })

    const hasChildren = computed(() => {
      const isLeafExplicit = (props.node as any)[isLeafKey.value]
      if (isLeafExplicit !== undefined) return !isLeafExplicit
      return children.value.length > 0
    })

    const expanded = computed(() => ctx.isExpanded(nodeUniqueKey.value))

    const checkedState = computed(() => ({
      checked: ctx.isChecked(nodeUniqueKey.value),
      indeterminate: ctx.isIndeterminate(nodeUniqueKey.value),
    }))

    return () => {
      const indent = props.level * 16
      const labelText = (props.node as any)[labelKey.value] || ''
      const keyForThisItem = nodeUniqueKey.value

      const rowChildren: any[] = []

      // 展开箭头
      rowChildren.push(
        h('span', {
          class: [
            'ts-tree__expand',
            {
              'is-expanded': expanded.value,
              'is-leaf': !hasChildren.value,
            },
          ],
          style: { width: `${indent + 16}px` },
          onClick: () => {
            if (hasChildren.value) ctx.toggleExpand(keyForThisItem)
          },
        }, hasChildren.value ? [h('i', { class: 'ts-icon-ArrowRight' })] : undefined)
      )

      // checkbox
      if (ctx.showCheckbox) {
        rowChildren.push(
          h('span', {
            class: [
              'ts-tree__checkbox',
              {
                'is-checked': checkedState.value.checked,
                'is-indeterminate': checkedState.value.indeterminate,
                'is-disabled': disabled.value,
              },
            ],
            role: 'checkbox',
            'aria-checked': checkedState.value.indeterminate ? 'mixed' : checkedState.value.checked,
            onClick: () => ctx.toggleCheck(keyForThisItem),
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
              { 'is-disabled': disabled.value },
            ],
            onClick: () => {
              if (disabled.value) return
              ctx.setCurrent(keyForThisItem)
              if (ctx.expandOnClickNode && hasChildren.value) {
                ctx.toggleExpand(keyForThisItem)
              }
            },
          },
          labelText
        )
      )

      const row = h(
        'div',
        {
          class: 'ts-tree__node-row',
          role: 'treeitem',
          'aria-expanded': hasChildren.value ? expanded.value : undefined,
          'aria-disabled': disabled.value || undefined,
        },
        rowChildren
      )

      // 子节点
      const childNodes: any[] = []
      if (hasChildren.value && expanded.value) {
        for (const child of children.value) {
          childNodes.push(
            h(TreeItem, {
              key: ctx.getNodeUniqueKey(child),
              node: child,
              level: props.level + 1,
            })
          )
        }
      }

      return h(
        'div',
        { class: 'ts-tree__node' },
        [row, ...childNodes]
      )
    }
  },
})

export function installTree(app: App) {
  app.component(Tree.name!, Tree)
  app.component(TreeItem.name!, TreeItem)
}

export default Tree
