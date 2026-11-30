import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, ref, computed, watch } from 'vue'

export interface TransferItem {
  key: string | number
  label: string
  disabled?: boolean
  [key: string]: unknown
}

export type TransferTargetOrder = 'original' | 'push' | 'unshift'

export const transferProps = {
  modelValue: {
    type: Array as PropType<(string | number)[]>,
    default: () => [],
  },
  data: {
    type: Array as PropType<TransferItem[]>,
    default: () => [],
  },
  titles: {
    type: Array as PropType<string[]>,
    default: () => ['列表1', '列表2'],
  },
  filterable: {
    type: Boolean,
    default: false,
  },
  filterPlaceholder: {
    type: String,
    default: '请输入搜索内容',
  },
  filterMethod: {
    type: Function as PropType<(query: string, item: TransferItem) => boolean>,
    default: undefined,
  },
  targetOrder: {
    type: String as PropType<TransferTargetOrder>,
    default: 'original',
  },
  leftDefaultChecked: {
    type: Array as PropType<(string | number)[]>,
    default: () => [],
  },
  rightDefaultChecked: {
    type: Array as PropType<(string | number)[]>,
    default: () => [],
  },
}

export type TransferProps = ExtractPropTypes<typeof transferProps>

export const transferEmits = {
  'update:modelValue': (value: (string | number)[]) => true,
  change: (value: (string | number)[]) => true,
  leftCheckChange: (keys: (string | number)[], checkedKeys: (string | number)[], checked: boolean) => true,
  rightCheckChange: (keys: (string | number)[], checkedKeys: (string | number)[], checked: boolean) => true,
}
export type TransferEmits = typeof transferEmits

/**
 * TSElement Transfer 组件
 */
export const Transfer = defineComponent({
  name: 'TsTransfer',
  props: transferProps,
  emits: transferEmits,
  setup(props, { emit }) {
    // 源数据（左边）
    const leftQuery = ref('')
    const rightQuery = ref('')

    const leftChecked = ref<Set<string | number>>(new Set(props.leftDefaultChecked))
    const rightChecked = ref<Set<string | number>>(new Set(props.rightDefaultChecked))

    watch(
      () => props.leftDefaultChecked,
      (val) => { leftChecked.value = new Set(val) }
    )
    watch(
      () => props.rightDefaultChecked,
      (val) => { rightChecked.value = new Set(val) }
    )

    /** 源（左边）= 所有 data 中 key 不在 modelValue 中的 */
    const sourceData = computed<TransferItem[]>(() => {
      const targetKeys = new Set(props.modelValue)
      return props.data.filter((item) => !targetKeys.has(item.key))
    })

    /** 目标（右边）= modelValue 中按 data 的顺序 */
    const targetData = computed<TransferItem[]>(() => {
      const dataMap = new Map(props.data.map((item) => [item.key, item]))
      let result = props.modelValue
        .map((k) => dataMap.get(k))
        .filter((v): v is TransferItem => !!v)

      if (props.targetOrder === 'original') {
        // 已按 modelValue 顺序
      } else if (props.targetOrder === 'push') {
        // 已按 modelValue 顺序（push 模式）
      } else if (props.targetOrder === 'unshift') {
        // 已按 modelValue 顺序（unshift 模式：新的放最前）
        result = [...result].reverse()
      }
      return result
    })

    /** 过滤 */
    const filteredSource = computed(() => {
      if (!props.filterable || !leftQuery.value) return sourceData.value
      return sourceData.value.filter((item) => {
        if (props.filterMethod) return props.filterMethod(leftQuery.value, item)
        return String(item.label).toLowerCase().includes(leftQuery.value.toLowerCase())
      })
    })

    const filteredTarget = computed(() => {
      if (!props.filterable || !rightQuery.value) return targetData.value
      return targetData.value.filter((item) => {
        if (props.filterMethod) return props.filterMethod(rightQuery.value, item)
        return String(item.label).toLowerCase().includes(rightQuery.value.toLowerCase())
      })
    })

    const allSourceKeys = computed(() => sourceData.value.filter(i => !i.disabled).map(i => i.key))
    const allTargetKeys = computed(() => targetData.value.filter(i => !i.disabled).map(i => i.key))

    const sourceIndeterminate = computed(() => {
      const count = allSourceKeys.value.filter(k => leftChecked.value.has(k)).length
      return count > 0 && count < allSourceKeys.value.length
    })
    const targetIndeterminate = computed(() => {
      const count = allTargetKeys.value.filter(k => rightChecked.value.has(k)).length
      return count > 0 && count < allTargetKeys.value.length
    })

    const sourceAllChecked = computed(() => {
      return allSourceKeys.value.length > 0 && allSourceKeys.value.every(k => leftChecked.value.has(k))
    })
    const targetAllChecked = computed(() => {
      return allTargetKeys.value.length > 0 && allTargetKeys.value.every(k => rightChecked.value.has(k))
    })

    const handleSelectAllLeft = () => {
      if (sourceAllChecked.value) {
        const next = new Set(leftChecked.value)
        allSourceKeys.value.forEach(k => next.delete(k))
        leftChecked.value = next
      } else {
        const next = new Set(leftChecked.value)
        allSourceKeys.value.forEach(k => next.add(k))
        leftChecked.value = next
      }
    }

    const handleSelectAllRight = () => {
      if (targetAllChecked.value) {
        const next = new Set(rightChecked.value)
        allTargetKeys.value.forEach(k => next.delete(k))
        rightChecked.value = next
      } else {
        const next = new Set(rightChecked.value)
        allTargetKeys.value.forEach(k => next.add(k))
        rightChecked.value = next
      }
    }

    const handleItemClick = (side: 'left' | 'right', key: string | number) => {
      if (side === 'left') {
        const next = new Set(leftChecked.value)
        if (next.has(key)) next.delete(key)
        else next.add(key)
        leftChecked.value = next
        emit('leftCheckChange', Array.from(next), Array.from(next), false)
      } else {
        const next = new Set(rightChecked.value)
        if (next.has(key)) next.delete(key)
        else next.add(key)
        rightChecked.value = next
        emit('rightCheckChange', Array.from(next), Array.from(next), false)
      }
    }

    const moveToRight = () => {
      const keys = Array.from(leftChecked.value)
      if (keys.length === 0) return
      const sourceKeys = new Set(sourceData.value.map(d => d.key))
      const validKeys = keys.filter(k => sourceKeys.has(k))
      if (validKeys.length === 0) return
      const nextModel: (string | number)[] = [...props.modelValue]
      if (props.targetOrder === 'unshift') {
        nextModel.unshift(...validKeys.reverse())
      } else {
        nextModel.push(...validKeys)
      }
      emit('update:modelValue', nextModel)
      emit('change', nextModel)
      // 清空选中
      const nextChecked = new Set(leftChecked.value)
      validKeys.forEach(k => nextChecked.delete(k))
      leftChecked.value = nextChecked
    }

    const moveToLeft = () => {
      const keys = Array.from(rightChecked.value)
      if (keys.length === 0) return
      const targetKeys = new Set(targetData.value.map(d => d.key))
      const validKeys = keys.filter(k => targetKeys.has(k))
      if (validKeys.length === 0) return
      const validSet = new Set(validKeys)
      const nextModel = props.modelValue.filter(k => !validSet.has(k))
      emit('update:modelValue', nextModel)
      emit('change', nextModel)
      const nextChecked = new Set(rightChecked.value)
      validKeys.forEach(k => nextChecked.delete(k))
      rightChecked.value = nextChecked
    }

    const hasDisabledLeft = computed(() => leftChecked.value.size > 0 && Array.from(leftChecked.value).some(k => sourceData.value.find(i => i.key === k)?.disabled))
    const hasDisabledRight = computed(() => rightChecked.value.size > 0 && Array.from(rightChecked.value).some(k => targetData.value.find(i => i.key === k)?.disabled))

    return () => {
      return h(
        'div',
        { class: 'ts-transfer' },
        [
          // 左面板
          h('div', { class: 'ts-transfer__panel' }, [
            // Header
            h('div', { class: 'ts-transfer__header' }, [
              h('label', { class: [
                'ts-transfer__checkbox',
                {
                  'is-checked': sourceAllChecked.value,
                  'is-indeterminate': sourceIndeterminate.value,
                },
              ]}, [
                h('input', {
                  type: 'checkbox',
                  checked: sourceAllChecked.value,
                  onChange: handleSelectAllLeft,
                }),
              ]),
              h('span', { class: 'ts-transfer__title' },
                `${props.titles[0] || '列表1'} ${leftChecked.value.size}/${sourceData.value.length}`
              ),
            ]),
            // Filter
            props.filterable
              ? h('div', { class: 'ts-transfer__filter' }, [
                  h('input', {
                    type: 'text',
                    class: 'ts-transfer__filter-input',
                    value: leftQuery.value,
                    placeholder: props.filterPlaceholder,
                    onInput: (e: Event) => { leftQuery.value = (e.target as HTMLInputElement).value },
                  }),
                ])
              : null,
            // List
            h('ul', { class: 'ts-transfer__list', role: 'listbox' },
              filteredSource.value.length === 0
                ? [h('div', { class: 'ts-transfer__empty' }, '无数据')]
                : filteredSource.value.map((item) => {
                    const checked = leftChecked.value.has(item.key)
                    return h(
                      'li',
                      {
                        key: item.key,
                        class: [
                          'ts-transfer__item',
                          {
                            'is-checked': checked,
                            'is-disabled': item.disabled,
                          },
                        ],
                        role: 'option',
                        'aria-checked': checked,
                        'aria-disabled': item.disabled || undefined,
                        onClick: () => handleItemClick('left', item.key),
                      },
                      [
                        h('label', { class: ['ts-transfer__checkbox', { 'is-checked': checked }]}, [
                          h('input', {
                            type: 'checkbox',
                            checked,
                            disabled: item.disabled,
                            onChange: (e: Event) => { e.stopPropagation() },
                          }),
                        ]),
                        h('span', null, item.label),
                      ]
                    )
                  })
            ),
          ]),

          // 中间按钮
          h('div', { class: 'ts-transfer__buttons' }, [
            h(
              'button',
              {
                class: [
                  'ts-transfer__btn',
                  { 'is-disabled': leftChecked.value.size === 0 || hasDisabledLeft.value },
                ],
                type: 'button',
                disabled: leftChecked.value.size === 0 || hasDisabledLeft.value,
                onClick: moveToRight,
                title: '移动到右侧',
              },
              [h('span', { class: 'ts-transfer__btn-inner' }, '>>')]
            ),
            h(
              'button',
              {
                class: [
                  'ts-transfer__btn',
                  { 'is-disabled': rightChecked.value.size === 0 || hasDisabledRight.value },
                ],
                type: 'button',
                disabled: rightChecked.value.size === 0 || hasDisabledRight.value,
                onClick: moveToLeft,
                title: '移动到左侧',
              },
              [h('span', { class: 'ts-transfer__btn-inner' }, '<<')]
            ),
          ]),

          // 右面板
          h('div', { class: 'ts-transfer__panel' }, [
            h('div', { class: 'ts-transfer__header' }, [
              h('label', { class: [
                'ts-transfer__checkbox',
                {
                  'is-checked': targetAllChecked.value,
                  'is-indeterminate': targetIndeterminate.value,
                },
              ]}, [
                h('input', {
                  type: 'checkbox',
                  checked: targetAllChecked.value,
                  onChange: handleSelectAllRight,
                }),
              ]),
              h('span', { class: 'ts-transfer__title' },
                `${props.titles[1] || '列表2'} ${rightChecked.value.size}/${targetData.value.length}`
              ),
            ]),
            props.filterable
              ? h('div', { class: 'ts-transfer__filter' }, [
                  h('input', {
                    type: 'text',
                    class: 'ts-transfer__filter-input',
                    value: rightQuery.value,
                    placeholder: props.filterPlaceholder,
                    onInput: (e: Event) => { rightQuery.value = (e.target as HTMLInputElement).value },
                  }),
                ])
              : null,
            h('ul', { class: 'ts-transfer__list', role: 'listbox' },
              filteredTarget.value.length === 0
                ? [h('div', { class: 'ts-transfer__empty' }, '无数据')]
                : filteredTarget.value.map((item) => {
                    const checked = rightChecked.value.has(item.key)
                    return h(
                      'li',
                      {
                        key: item.key,
                        class: [
                          'ts-transfer__item',
                          {
                            'is-checked': checked,
                            'is-disabled': item.disabled,
                          },
                        ],
                        role: 'option',
                        'aria-checked': checked,
                        onClick: () => handleItemClick('right', item.key),
                      },
                      [
                        h('label', { class: ['ts-transfer__checkbox', { 'is-checked': checked }]}, [
                          h('input', {
                            type: 'checkbox',
                            checked,
                            disabled: item.disabled,
                            onChange: (e: Event) => { e.stopPropagation() },
                          }),
                        ]),
                        h('span', null, item.label),
                      ]
                    )
                  })
            ),
          ]),
        ]
      )
    }
  },
})

export function installTransfer(app: App) {
  app.component(Transfer.name!, Transfer)
}

export default Transfer
