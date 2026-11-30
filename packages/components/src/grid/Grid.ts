import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, computed } from 'vue'

/**
 * TSElement Container 组件 (整屏布局容器)
 */
export const Container = defineComponent({
  name: 'TsContainer',
  props: {
    direction: {
      type: String as PropType<'horizontal' | 'vertical'>,
      default: 'horizontal',
    },
  },
  setup(props, { slots }) {
    return () =>
      h(
        'section',
        {
          class: ['ts-container', `ts-container--${props.direction}`],
        },
        slots.default?.()
      )
  },
})

export const Header = defineComponent({
  name: 'TsHeader',
  props: {
    height: {
      type: [String, Number],
      default: '60px',
    },
  },
  setup(props, { slots }) {
    return () =>
      h(
        'header',
        {
          class: 'ts-header',
          style: {
            height: typeof props.height === 'number' ? `${props.height}px` : props.height,
          },
        },
        slots.default?.()
      )
  },
})

export const Aside = defineComponent({
  name: 'TsAside',
  props: {
    width: {
      type: [String, Number],
      default: '300px',
    },
  },
  setup(props, { slots }) {
    return () =>
      h(
        'aside',
        {
          class: 'ts-aside',
          style: {
            width: typeof props.width === 'number' ? `${props.width}px` : props.width,
          },
        },
        slots.default?.()
      )
  },
})

export const Main = defineComponent({
  name: 'TsMain',
  setup(_, { slots }) {
    return () => h('main', { class: 'ts-main' }, slots.default?.())
  },
})

export const Footer = defineComponent({
  name: 'TsFooter',
  props: {
    height: {
      type: [String, Number],
      default: '60px',
    },
  },
  setup(props, { slots }) {
    return () =>
      h(
        'footer',
        {
          class: 'ts-footer',
          style: {
            height: typeof props.height === 'number' ? `${props.height}px` : props.height,
          },
        },
        slots.default?.()
      )
  },
})

/**
 * TSElement Row 组件
 */
export const rowProps = {
  gutter: {
    type: Number,
    default: 0,
  },
  justify: {
    type: String as PropType<'start' | 'end' | 'center' | 'space-around' | 'space-between'>,
    default: 'start',
  },
  align: {
    type: String as PropType<'top' | 'middle' | 'bottom'>,
    default: 'top',
  },
  tag: {
    type: String,
    default: 'div',
  },
}

export const Row = defineComponent({
  name: 'TsRow',
  props: rowProps,
  setup(props, { slots }) {
    const style = computed((): CSSProperties => ({
      marginLeft: props.gutter ? `-${props.gutter / 2}px` : undefined,
      marginRight: props.gutter ? `-${props.gutter / 2}px` : undefined,
    }))

    return () =>
      h(
        props.tag as string,
        {
          class: [
            'ts-row',
            props.justify !== 'start' && `ts-row--justify-${props.justify}`,
            props.align !== 'top' && `ts-row--align-${props.align}`,
          ],
          style: style.value,
        },
        slots.default?.().map(vnode => {
          if (vnode && props.gutter) {
            vnode.props = {
              ...vnode.props,
              style: {
                ...(vnode.props?.style as CSSProperties | undefined),
                paddingLeft: `${props.gutter / 2}px`,
                paddingRight: `${props.gutter / 2}px`,
              },
            }
          }
          return vnode
        })
      )
  },
})

/**
 * TSElement Col 组件
 */
export const colProps = {
  span: { type: Number, default: 24 },
  offset: { type: Number, default: 0 },
  push: { type: Number, default: 0 },
  pull: { type: Number, default: 0 },
  xs: { type: [Number, Object] as PropType<number | { span?: number; offset?: number }>, default: undefined },
  sm: { type: [Number, Object] as PropType<number | { span?: number; offset?: number }>, default: undefined },
  md: { type: [Number, Object] as PropType<number | { span?: number; offset?: number }>, default: undefined },
  lg: { type: [Number, Object] as PropType<number | { span?: number; offset?: number }>, default: undefined },
  xl: { type: [Number, Object] as PropType<number | { span?: number; offset?: number }>, default: undefined },
}

export const Col = defineComponent({
  name: 'TsCol',
  props: colProps,
  setup(props, { slots }) {
    const classes = computed(() => {
      const cls: string[] = [`ts-col-${props.span}`]
      if (props.offset) cls.push(`ts-col-offset-${props.offset}`)
      if (props.push) cls.push(`ts-col-push-${props.push}`)
      if (props.pull) cls.push(`ts-col-pull-${props.pull}`)

      const addResponsive = (size: string, val: number | { span?: number; offset?: number }) => {
        if (typeof val === 'number') {
          cls.push(`ts-col-${size}-${val}`)
        } else if (typeof val === 'object') {
          if (val.span !== undefined) cls.push(`ts-col-${size}-${val.span}`)
          if (val.offset !== undefined) cls.push(`ts-col-${size}-offset-${val.offset}`)
        }
      }

      if (props.xs !== undefined) addResponsive('xs', props.xs)
      if (props.sm !== undefined) addResponsive('sm', props.sm)
      if (props.md !== undefined) addResponsive('md', props.md)
      if (props.lg !== undefined) addResponsive('lg', props.lg)
      if (props.xl !== undefined) addResponsive('xl', props.xl)

      return cls
    })

    return () =>
      h(
        'div',
        { class: ['ts-col', classes.value] },
        slots.default?.()
      )
  },
})

export function installGrid(app: App) {
  app.component(Container.name!, Container)
  app.component(Header.name!, Header)
  app.component(Aside.name!, Aside)
  app.component(Main.name!, Main)
  app.component(Footer.name!, Footer)
  app.component(Row.name!, Row)
  app.component(Col.name!, Col)
}
