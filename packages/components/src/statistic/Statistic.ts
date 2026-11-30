import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, computed } from 'vue'

export const statisticProps = {
  /** 标题 */
  title: {
    type: String,
    default: '',
  },
  /** 数值 */
  value: {
    type: [Number, String] as PropType<number | string>,
    default: 0,
  },
  /** 前缀 */
  prefix: {
    type: String,
    default: '',
  },
  /** 后缀 */
  suffix: {
    type: String,
    default: '',
  },
  /** 精度（小数位数），undefined 则不强制 */
  precision: {
    type: Number,
    default: undefined,
  },
  /** 千分位分隔符 */
  groupSeparator: {
    type: String,
    default: ',',
  },
  /** 小数分隔符 */
  decimalSeparator: {
    type: String,
    default: '.',
  },
  /** 内容样式 */
  contentStyle: {
    type: [String, Object] as PropType<string | CSSProperties>,
    default: '',
  },
}

export type StatisticProps = ExtractPropTypes<typeof statisticProps>

/**
 * 将数字格式化为带千分位和小数分隔符的字符串
 */
function formatNumber(
  num: number,
  precision: number | undefined,
  groupSep: string,
  decimalSep: string
): string {
  const fixed = precision !== undefined ? num.toFixed(precision) : String(num)
  const [intPart, decPart] = fixed.split('.')
  // 处理整数部分千分位
  const isNegative = intPart.startsWith('-')
  const absInt = isNegative ? intPart.slice(1) : intPart
  const withGroup = absInt.replace(/\B(?=(\d{3})+(?!\d))/g, groupSep)
  const sign = isNegative ? '-' : ''
  if (decPart !== undefined) {
    return `${sign}${withGroup}${decimalSep}${decPart}`
  }
  return `${sign}${withGroup}`
}

/**
 * TSElement Statistic 统计组件
 */
export const Statistic = defineComponent({
  name: 'TsStatistic',
  props: statisticProps,
  setup(props, { slots }) {
    const isNumeric = computed(() => {
      if (typeof props.value === 'number') return true
      if (typeof props.value === 'string' && props.value.trim() !== '' && !isNaN(Number(props.value))) {
        return true
      }
      return false
    })

    const formattedValue = computed(() => {
      if (!isNumeric.value) return String(props.value)
      const num = Number(props.value)
      return formatNumber(num, props.precision, props.groupSeparator, props.decimalSeparator)
    })

    return () => {
      const children: any[] = []

      // 标题
      const titleSlot = slots.title?.()
      const titleContent = titleSlot ?? (props.title ? props.title : null)
      if (titleContent !== null) {
        children.push(h('div', { class: 'ts-statistic__title' }, titleContent))
      }

      // 值区域
      const valueChildren: any[] = []

      // 前缀
      const prefixSlot = slots.prefix?.()
      const prefixContent = prefixSlot ?? (props.prefix ? props.prefix : null)
      if (prefixContent !== null) {
        valueChildren.push(h('span', { class: 'ts-statistic__prefix' }, prefixContent))
      }

      // 数值
      const valueSlot = slots.default?.()
      const valueContent = valueSlot ?? formattedValue.value
      valueChildren.push(h('span', { class: 'ts-statistic__content' }, valueContent))

      // 后缀
      const suffixSlot = slots.suffix?.()
      const suffixContent = suffixSlot ?? (props.suffix ? props.suffix : null)
      if (suffixContent !== null) {
        valueChildren.push(h('span', { class: 'ts-statistic__suffix' }, suffixContent))
      }

      children.push(
        h(
          'div',
          {
            class: 'ts-statistic__value',
            style: props.contentStyle,
          },
          valueChildren
        )
      )

      return h('div', { class: 'ts-statistic' }, children)
    }
  },
})

export function installStatistic(app: App) {
  app.component(Statistic.name!, Statistic)
}

export default Statistic
