import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, computed } from 'vue'

export type ResultIconType = 'success' | 'warning' | 'error' | 'info'

export const resultProps = {
  icon: {
    type: String as PropType<ResultIconType>,
    default: 'info',
  },
  title: {
    type: String,
    default: '',
  },
  subTitle: {
    type: String,
    default: '',
  },
  extra: {
    type: String,
    default: '',
  },
}

export type ResultProps = ExtractPropTypes<typeof resultProps>

const iconColorMap: Record<ResultIconType, string> = {
  success: '#67C23A',
  warning: '#E6A23C',
  error: '#F56C6C',
  info: '#909399',
}

const successSvg = `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
<circle cx="24" cy="24" r="24" fill="CURRENT_COLOR"/>
<path d="M18.24 23.52l4.32 4.32 7.2-8.4" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
</svg>`

const warningSvg = `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
<path d="M24 0L48 48H0L24 0z" fill="CURRENT_COLOR"/>
<path d="M24 18v12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
<circle cx="24" cy="36" r="2.5" fill="#fff"/>
</svg>`

const errorSvg = `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
<circle cx="24" cy="24" r="24" fill="CURRENT_COLOR"/>
<path d="M16 16l16 16M32 16L16 32" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
</svg>`

const infoSvg = `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
<circle cx="24" cy="24" r="24" fill="CURRENT_COLOR"/>
<path d="M24 20v12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
<circle cx="24" cy="14" r="2.5" fill="#fff"/>
</svg>`

const iconSvgMap: Record<ResultIconType, string> = {
  success: successSvg,
  warning: warningSvg,
  error: errorSvg,
  info: infoSvg,
}

/**
 * TSElement Result 组件
 */
export const Result = defineComponent({
  name: 'TsResult',
  props: resultProps,
  setup(props, { slots }) {
    const color = computed(() => iconColorMap[props.icon])
    const svgHtml = computed(() => iconSvgMap[props.icon])

    return () => {
      const iconCls = `ts-result__icon ts-result__icon--${props.icon}`
      const iconStyle: CSSProperties = {
        color: color.value,
      }

      return h('div', { class: 'ts-result' }, [
        // Icon
        h(
          'div',
          {
            class: iconCls,
            style: iconStyle,
          },
          [
            slots.icon
              ? slots.icon()
              : h('div', {
                  class: 'ts-result__icon-svg',
                  innerHTML: svgHtml.value,
                }),
          ]
        ),
        // Title
        h(
          'div',
          { class: 'ts-result__title' },
          slots.title
            ? slots.title()
            : props.title
            ? h('h3', null, props.title)
            : undefined
        ),
        // Subtitle
        h(
          'div',
          { class: 'ts-result__subtitle' },
          slots.subTitle
            ? slots.subTitle()
            : props.subTitle
            ? h('p', null, props.subTitle)
            : undefined
        ),
        // Extra
        h(
          'div',
          { class: 'ts-result__extra' },
          slots.extra
            ? slots.extra()
            : props.extra
            ? h('div', null, props.extra)
            : undefined
        ),
      ])
    }
  },
})

export function installResult(app: App) {
  app.component(Result.name!, Result)
}

export default Result
