import type { App, PropType, ExtractPropTypes, CSSProperties } from 'vue'
import { defineComponent, h, computed } from 'vue'

export type TypographyType = 'primary' | 'success' | 'warning' | 'danger' | 'info'
export type TypographySize = 'small' | 'default' | 'large'
export type TitleLevel = 1 | 2 | 3 | 4 | 5 | 6
export type TextTag = 'span' | 'p' | 'label' | 'div'

// ============ Typography 容器 ============

export const typographyProps = {
  direction: {
    type: String as PropType<'horizontal' | 'vertical'>,
    default: 'vertical',
  },
  size: {
    type: String as PropType<TypographySize>,
    default: 'default',
  },
  type: {
    type: String as PropType<TypographyType>,
    default: '',
  },
}

export type TypographyProps = ExtractPropTypes<typeof typographyProps>

/**
 * TSElement Typography 排版容器组件
 * 纯 wrapper div，用于统一包裹 Text / Title / Paragraph
 */
export const Typography = defineComponent({
  name: 'TsTypography',
  props: typographyProps,
  setup(props, { slots }) {
    return () => {
      const classes = [
        'ts-typography',
        `ts-typography--${props.direction}`,
        `ts-typography--${props.size}`,
        props.type ? `ts-typography--${props.type}` : '',
      ].filter(Boolean)

      const style: CSSProperties = {
        display: 'flex',
        flexDirection: props.direction === 'horizontal' ? 'row' : 'column',
        gap: props.direction === 'horizontal' ? '8px' : '4px',
      }

      return h(
        'div',
        {
          class: classes,
          style,
        },
        slots.default?.()
      )
    }
  },
})

// ============ Text ============

export const textProps = {
  type: {
    type: String as PropType<TypographyType>,
    default: '',
  },
  size: {
    type: String as PropType<TypographySize>,
    default: 'default',
  },
  truncate: {
    type: Boolean,
    default: false,
  },
  lineClamp: {
    type: [Number, String],
    default: 0,
  },
  tag: {
    type: String as PropType<TextTag>,
    default: 'span',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  delete: {
    type: Boolean,
    default: false,
  },
  mark: {
    type: Boolean,
    default: false,
  },
  strong: {
    type: Boolean,
    default: false,
  },
  italic: {
    type: Boolean,
    default: false,
  },
  underline: {
    type: Boolean,
    default: false,
  },
}

export type TextProps = ExtractPropTypes<typeof textProps>

/**
 * TSElement Text 文本组件
 */
export const Text = defineComponent({
  name: 'TsText',
  props: textProps,
  setup(props, { slots }) {
    const classes = computed(() => [
      'ts-typography-text',
      props.type ? `ts-typography-text--${props.type}` : '',
      `ts-typography-text--${props.size}`,
      {
        'ts-typography-text--truncate': props.truncate,
        'ts-typography-text--disabled': props.disabled,
        'ts-typography-text--delete': props.delete,
        'ts-typography-text--mark': props.mark,
        'ts-typography-text--strong': props.strong,
        'ts-typography-text--italic': props.italic,
        'ts-typography-text--underline': props.underline,
        'ts-typography-text--line-clamp': Number(props.lineClamp) > 0,
      },
    ].filter(Boolean))

    const style = computed<CSSProperties>(() => {
      const s: CSSProperties = {}
      if (Number(props.lineClamp) > 0 && props.tag === 'span') {
        // line-clamp 需要 block 或 inline-block
        s.display = 'inline-block'
      }
      if (Number(props.lineClamp) > 0) {
        s.WebkitLineClamp = Number(props.lineClamp) as any
      }
      return s
    })

    return () => {
      const tag = props.tag
      return h(
        tag,
        {
          class: classes.value,
          style: style.value,
        },
        slots.default?.()
      )
    }
  },
})

// ============ Title ============

export const titleProps = {
  level: {
    type: Number as PropType<TitleLevel>,
    default: 1,
  },
  italic: {
    type: Boolean,
    default: false,
  },
  ellipsis: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String as PropType<TypographyType>,
    default: '',
  },
  delete: {
    type: Boolean,
    default: false,
  },
  mark: {
    type: Boolean,
    default: false,
  },
  strong: {
    type: Boolean,
    default: false,
  },
  underline: {
    type: Boolean,
    default: false,
  },
}

export type TitleProps = ExtractPropTypes<typeof titleProps>

/**
 * TSElement Title 标题组件
 */
export const Title = defineComponent({
  name: 'TsTitle',
  props: titleProps,
  setup(props, { slots }) {
    const classes = computed(() => [
      'ts-typography-title',
      `ts-typography-title--level-${props.level}`,
      props.type ? `ts-typography-title--${props.type}` : '',
      {
        'ts-typography-title--italic': props.italic,
        'ts-typography-title--ellipsis': props.ellipsis,
        'ts-typography-title--delete': props.delete,
        'ts-typography-title--mark': props.mark,
        'ts-typography-title--strong': props.strong,
        'ts-typography-title--underline': props.underline,
      },
    ].filter(Boolean))

    return () => {
      const tag = `h${props.level}` as keyof HTMLElementTagNameMap
      return h(
        tag as any,
        {
          class: classes.value,
        },
        slots.default?.()
      )
    }
  },
})

// ============ Paragraph ============

export const paragraphProps = {
  rows: {
    type: Number,
    default: 0,
  },
  ellipsis: {
    type: Boolean,
    default: false,
  },
  truncated: {
    type: Boolean,
    default: false,
  },
  expandable: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String as PropType<TypographyType>,
    default: '',
  },
  size: {
    type: String as PropType<TypographySize>,
    default: 'default',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
}

export type ParagraphProps = ExtractPropTypes<typeof paragraphProps>

/**
 * TSElement Paragraph 段落组件
 */
export const Paragraph = defineComponent({
  name: 'TsParagraph',
  props: paragraphProps,
  setup(props, { slots }) {
    const classes = computed(() => [
      'ts-typography-paragraph',
      `ts-typography-paragraph--${props.size}`,
      props.type ? `ts-typography-paragraph--${props.type}` : '',
      {
        'ts-typography-paragraph--ellipsis': props.ellipsis,
        'ts-typography-paragraph--truncated': props.truncated,
        'ts-typography-paragraph--expandable': props.expandable,
        'ts-typography-paragraph--disabled': props.disabled,
        'ts-typography-paragraph--line-clamp': props.rows > 0,
      },
    ].filter(Boolean))

    const style = computed<CSSProperties>(() => {
      const s: CSSProperties = {}
      if (props.rows > 0) {
        s.WebkitLineClamp = props.rows as any
        s.display = '-webkit-box' as any
        s.WebkitBoxOrient = 'vertical' as any
        s.overflow = 'hidden'
      }
      return s
    })

    return () => {
      return h(
        'p',
        {
          class: classes.value,
          style: style.value,
        },
        slots.default?.()
      )
    }
  },
})

// ============ TypographyLink ============
// 注：Link 组件已存在于 packages/components/src/link/Link.ts
// Typography 内提供一个简单 wrapper，继承现有 Link 组件

export const typographyLinkProps = {
  href: {
    type: String,
    default: '',
  },
  target: {
    type: String,
    default: '_self',
  },
  type: {
    type: String as PropType<TypographyType>,
    default: 'primary',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
}

export type TypographyLinkProps = ExtractPropTypes<typeof typographyLinkProps>

/**
 * TSElement TypographyLink 排版内链接组件（简化版）
 */
export const TypographyLink = defineComponent({
  name: 'TsTypographyLink',
  props: typographyLinkProps,
  setup(props, { slots }) {
    return () => {
      const cls = [
        'ts-typography-link',
        `ts-typography-link--${props.type}`,
        { 'ts-typography-link--disabled': props.disabled },
      ].filter(Boolean)

      if (props.href && !props.disabled) {
        return h(
          'a',
          {
            class: cls,
            href: props.href,
            target: props.target,
            onClick: (e: MouseEvent) => {
              if (props.disabled) {
                e.preventDefault()
              }
            },
          },
          slots.default?.()
        )
      }

      return h(
        'span',
        {
          class: cls,
          role: props.disabled ? 'link' : undefined,
          'aria-disabled': props.disabled || undefined,
          onClick: (e: MouseEvent) => {
            if (props.disabled) {
              e.preventDefault()
            }
          },
        },
        slots.default?.()
      )
    }
  },
})

export function installTypography(app: App) {
  app.component(Typography.name!, Typography)
  app.component(Text.name!, Text)
  app.component(Title.name!, Title)
  app.component(Paragraph.name!, Paragraph)
  app.component(TypographyLink.name!, TypographyLink)
}

export default Typography
