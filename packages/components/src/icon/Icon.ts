import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, computed, h } from 'vue'

// 内置 SVG 图标（简化版，后续可扩展）
const builtinIcons: Record<string, string> = {
  Close: '<path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>',
  Check: '<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>',
  Search: '<path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>',
  Plus: '<path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>',
  Minus: '<path d="M19 13H5v-2h14v2z"/>',
  ArrowDown: '<path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>',
  ArrowUp: '<path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"/>',
  ArrowLeft: '<path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6z"/>',
  ArrowRight: '<path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"/>',
  Warning: '<path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>',
  Info: '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>',
  Success: '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>',
  Error: '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>',
  Loading: '<path d="M544 128h-64v192h64V128zm0 640h-64v192h64V768zM128 512h192v-64H128v64zm640 0h192v-64H768v64zM183.2 183.2l135.8 135.8 45.2-45.2L228 138l-44.8 45.2zm559.6 559.6L878.6 878l45.2-45.2-135.8-135.8-45.2 45.2zm0-559.6l45.2-45.2-45.2-45.2-135.8 135.8 45.2 45.2zM228 878.6l45.2 45.2 135.8-135.8-45.2-45.2-135.8 135.8z"/>',
  View: '<path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>',
  Hide: '<path d="M18.88 12.75l-1.46-1.47c.49-1.08.78-2.23.78-3.28C18.2 4.94 15.17 2.2 12.28 2c-.92.07-1.86.27-2.77.62l1.36 1.36c.48-.12.97-.19 1.46-.22 2.09-.11 4.11.56 5.64 1.94.77.68 1.37 1.49 1.82 2.38.42.82.71 1.71.86 2.61.06.36.06.72 0 1.07-.02.14-.04.29-.07.44l-.3.55zM2 2.81l3.19 3.19-1.04 1.04c-.72.72-1.34 1.51-1.86 2.36-.42.68-.76 1.39-1 2.12-.06.19-.11.38-.16.57v.03c-.05.23-.06.46-.03.69v.05c.03.22.07.44.13.65 1.73 4.39 6 7.5 11 7.5 1.12 0 2.19-.17 3.2-.5l3.81 3.81L19.19 20l-5.82-5.82-4.17-4.17L2 2.81zM11.83 14.58c-.23.11-.48.17-.73.17-.55 0-1-.45-1-1 0-.25.06-.5.17-.73l-.17-.17-.39-.39c-.42-.14-.87-.22-1.34-.22-.55 0-1 .45-1 1 0 .47.08.92.22 1.34l-.39-.39-.17-.17c-.23.11-.48.17-.73.17-.55 0-1-.45-1-1 0-.25.06-.5.17-.73l-3.44-3.44C3.33 8.65 4.63 7.03 6.2 5.82l5.07 5.07-.44-.44c-.23.11-.48.17-.73.17-.55 0-1-.45-1-1 0-.25.06-.5.17-.73L11 8.99c.23-.11.48-.17.73-.17.55 0 1 .45 1 1 0 .25-.06.5-.17.73l5.6 5.6c-.06.01-.13.01-.2.01-.55 0-1-.45-1-1 0-.07 0-.14.01-.2l-.95-.95.44.44c.23-.11.48-.17.73-.17.55 0 1 .45 1 1 0 .25-.06.5-.17.73l1.31 1.31L20 16.15l-3.08-3.08c-.06.01-.13.01-.2.01-.55 0-1-.45-1-1 0-.07 0-.14.01-.2l-4.45-4.45c.12.48.2.97.22 1.47 0 .55-.45 1-1 1-.5 0-.99-.08-1.47-.22l-3.75 3.75c.01.07.01.14.01.2 0 .55.45 1 1 1 .07 0 .14 0 .2-.01l1.3 1.3-2.3 2.3c-.06-.01-.13-.01-.2-.01-.55 0-1 .45-1 1 0 .07 0 .14.01.2l-.32.32z"/>',
  Upload: '<path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/>',
  Download: '<path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>',
  Edit: '<path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>',
  Delete: '<path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>',
  Refresh: '<path d="M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>',
  Share: '<path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>',
  Fullscreen: '<path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>',
  CloseBold: '<path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>',
  Bell: '<path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>',
}

export function registerIcons(icons: Record<string, string>) {
  Object.assign(builtinIcons, icons)
}

export function getIcon(name: string): string | undefined {
  return builtinIcons[name]
}

export const iconProps = {
  /** 图标名称 */
  name: {
    type: String,
    required: true,
  },
  /** 图标尺寸 */
  size: {
    type: [String, Number] as PropType<string | number>,
    default: '',
  },
  /** 图标颜色 */
  color: {
    type: String,
    default: '',
  },
  /** 自定义 SVG 内容（覆盖内置） */
  svg: {
    type: String,
    default: '',
  },
  /** 自定义样式 */
  style: {
    type: [String, Array, Object] as PropType<string | string[] | CSSProperties>,
    default: '',
  },
  /** 自定义类名 */
  class: {
    type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>,
    default: '',
  },
}

export type IconProps = ExtractPropTypes<typeof iconProps>

export const Icon = defineComponent({
  name: 'TsIcon',
  props: iconProps,
  setup(props) {
    const innerSvg = computed(() => props.svg || (getIcon(props.name!) ?? ''))

    const style = computed(() => {
      const result: CSSProperties = {}
      if (props.size) {
        result.fontSize = typeof props.size === 'number' ? `${props.size}px` : props.size
        result.width = result.fontSize
        result.height = result.fontSize
      }
      if (props.color) {
        result.color = props.color
      }
      return result
    })

    return () =>
      h(
        'i',
        {
          class: ['ts-icon', props.name ? `ts-icon-${props.name}` : '', props.class],
          style: [style.value, props.style],
          'aria-hidden': 'true',
          innerHTML: `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" xmlns="http://www.w3.org/2000/svg">${innerSvg.value}</svg>`,
        }
      )
  },
})

export function installIcon(app: App) {
  app.component(Icon.name!, Icon)
}

export default Icon
