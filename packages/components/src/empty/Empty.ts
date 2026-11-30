import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, computed } from 'vue'

export const emptyProps = {
  description: {
    type: String,
    default: '暂无数据',
  },
  image: {
    type: [String, Object] as PropType<string | 'default' | 'simple'>,
    default: 'default',
  },
  imageSize: {
    type: [Number, String] as PropType<number | string>,
    default: undefined,
  },
}

export type EmptyProps = ExtractPropTypes<typeof emptyProps>

const defaultSvg = `<svg class="ts-empty__image--default" viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
<g fill="none" fill-rule="evenodd">
  <g fill="#F2F6FC" transform="translate(80 91) scale(-1 -1) translate(-80 -91)">
    <path d="M117.19 94.74c-.86-.32-2.13-1.04-2.8-1.64-.9-.8-1.96-2.04-2.64-3.1-.34-.52-.56-.88-.68-1.08L86.8 54.38 86.8 54.38 74.2 54.38 58.96 90.94l-1.44 2.92-.34.56c-.68 1.06-1.74 2.3-2.64 3.1-.68.6-1.94 1.32-2.8 1.64-4.7 1.72-7.62 5.36-7.62 9.4 0 5.84 5.02 10.6 11.22 10.6h54.24c6.2 0 11.22-4.76 11.22-10.6 0-4.04-2.92-7.68-7.62-9.4z"/>
    <path d="M125.64 87.58c-2.4-5.7-7.42-15.18-14.4-23.54-5.26-6.32-11.68-11.82-18.6-15.84.7-2.94 1.18-6.02 1.18-9.2 0-14.64-11.7-26.54-26.14-26.54-12.64 0-23.24 8.9-25.6 20.74-.74 3.68-.82 7.52-.18 11.24-3.9 3.36-7.34 7.32-10.18 11.76-6.4 9.96-8.62 18.62-7.82 23.72.32 2.04.88 3.32 1.34 3.32.38 0 .94-1.16 1.54-3.12.66-2.16 1.48-5.08 2.46-8.46 0 0 .74 9.66 3.14 18.08C20.86 97.02 28.4 98.36 31.8 98.44c.14 3.42.92 7.08 2.56 10.2h91.4c3.16-6.04 4.02-13.94 0-21.06-.14-.22-.3-.46-.46-.68z"/>
    <path d="M72.02 30.86c-1.66 0-3-1.34-3-3 0-1.66 1.34-3 3-3s3 1.34 3 3c0 1.66-1.34 3-3 3z"/>
    <path d="M88.02 34.86c-1.66 0-3-1.34-3-3 0-1.66 1.34-3 3-3s3 1.34 3 3c0 1.66-1.34 3-3 3z"/>
    <circle cx="87.52" cy="22.62" r="2.4"/>
    <circle cx="96.52" cy="30.86" r="2.4"/>
  </g>
</g>
</svg>`

const simpleSvg = `<svg class="ts-empty__image--simple" viewBox="0 0 64 41" xmlns="http://www.w3.org/2000/svg">
<g fill="none" fill-rule="evenodd">
  <path d="M11 0h42L64 11v30a0 0 0 0 1 0 1H0a1 1 0 0 1-1-1V11L11 0z" fill="#EBEEF5"/>
  <path d="M41 25H23v-4h18v4zm0-8H23v-4h18v4z" fill="#8BA4C7"/>
</g>
</svg>`

/**
 * TSElement Empty 组件
 */
export const Empty = defineComponent({
  name: 'TsEmpty',
  props: emptyProps,
  setup(props, { slots }) {
    const isPreset = computed(() => props.image === 'default' || props.image === 'simple')

    const svgHtml = computed(() => {
      if (props.image === 'simple') return simpleSvg
      return defaultSvg
    })

    const imageUrl = computed(() => {
      if (!isPreset.value) return props.image as string
      return ''
    })

    const imageSizeStyle = computed(() => {
      if (props.imageSize !== undefined) {
        return { width: typeof props.imageSize === 'number' ? `${props.imageSize}px` : props.imageSize }
      }
      return undefined
    })

    return () => {
      return h('div', { class: 'ts-empty' }, [
        h(
          'div',
          {
            class: 'ts-empty__image',
            style: imageSizeStyle.value,
            innerHTML: isPreset.value ? svgHtml.value : undefined,
          },
          isPreset.value ? undefined : [h('img', { src: imageUrl.value })]
        ),
        h(
          'div',
          { class: 'ts-empty__description' },
          slots.description
            ? slots.description()
            : props.description
            ? h('p', null, props.description)
            : undefined
        ),
        slots.default ? h('div', { class: 'ts-empty__footer' }, slots.default()) : undefined,
      ])
    }
  },
})

export function installEmpty(app: App) {
  app.component(Empty.name!, Empty)
}

export default Empty
