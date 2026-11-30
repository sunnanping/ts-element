import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h } from 'vue'

export interface PageHeaderTag {
  color?: string
  text: string
}

export interface PageHeaderBreadcrumbItem {
  text: string
  href?: string
}

export const pageHeaderProps = {
  /** 标题 */
  title: {
    type: String,
    default: '',
  },
  /** 内容描述（中间） */
  content: {
    type: String,
    default: '',
  },
  /** 副标题 */
  subtitle: {
    type: String,
    default: '',
  },
  /** 右侧额外内容 */
  extra: {
    type: String,
    default: '',
  },
  /** 头像 */
  avatar: {
    type: String,
    default: '',
  },
  /** 标签 */
  tags: {
    type: Array as PropType<PageHeaderTag[]>,
    default: () => [],
  },
  /** 面包屑 */
  breadcrumb: {
    type: Array as PropType<PageHeaderBreadcrumbItem[]>,
    default: () => [],
  },
  /** 隐藏左侧区域（面包屑+返回+标题+副标题） */
  hidden: {
    type: Boolean,
    default: false,
  },
}

export type PageHeaderProps = ExtractPropTypes<typeof pageHeaderProps>

export const pageHeaderEmits = {
  back: () => true,
}

export type PageHeaderEmits = typeof pageHeaderEmits

/**
 * TSElement PageHeader 页头组件
 * 简化实现：flex row 布局，返回箭头点击 emit('back')
 */
export const PageHeader = defineComponent({
  name: 'TsPageHeader',
  props: pageHeaderProps,
  emits: pageHeaderEmits,
  setup(props, { slots, emit }) {
    const handleBack = () => {
      emit('back')
    }

    return () => {
      const children: any[] = []

      // ========== 左侧区域 ==========
      if (!props.hidden) {
        const leftChildren: any[] = []

        // 面包屑
        if (props.breadcrumb && props.breadcrumb.length > 0) {
          const crumbNodes: any[] = []
          props.breadcrumb.forEach((item, idx) => {
            const isLast = idx === props.breadcrumb!.length - 1
            crumbNodes.push(
              item.href
                ? h(
                    'a',
                    {
                      class: [
                        'ts-page-header__breadcrumb-item',
                        { 'is-last': isLast },
                      ],
                      href: item.href,
                    },
                    item.text
                  )
                : h(
                    'span',
                    {
                      class: [
                        'ts-page-header__breadcrumb-item',
                        { 'is-last': isLast },
                      ],
                    },
                    item.text
                  )
            )
            if (!isLast) {
              crumbNodes.push(
                h('span', { class: 'ts-page-header__breadcrumb-separator' }, '/')
              )
            }
          })
          leftChildren.push(
            h('div', { class: 'ts-page-header__breadcrumb' }, crumbNodes)
          )
        }

        // 头部主体行：返回箭头 + 头像 + 标题 + 副标题
        const headerRow: any[] = []

        // 返回箭头
        headerRow.push(
          h(
            'span',
            {
              class: 'ts-page-header__back ts-icon-ArrowLeft',
              onClick: handleBack,
              role: 'button',
              tabindex: 0,
              onKeydown: (e: KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') handleBack()
              },
            }
          )
        )

        // 头像
        const avatarSlot = slots.avatar?.()
        const avatarContent = avatarSlot ?? (props.avatar ? props.avatar : null)
        if (avatarContent !== null) {
          headerRow.push(
            h('div', { class: 'ts-page-header__avatar' }, avatarContent)
          )
        }

        // 标题
        const titleSlot = slots.title?.()
        const titleContent = titleSlot ?? (props.title ? props.title : null)

        // 标签
        const tagNodes = (props.tags || []).map((t) =>
          h(
            'span',
            {
              class: 'ts-page-header__tag',
              style: t.color ? { backgroundColor: t.color } : undefined,
            },
            t.text
          )
        )

        // 副标题
        const subtitleSlot = slots.subtitle?.()
        const subtitleContent = subtitleSlot ?? (props.subtitle ? props.subtitle : null)

        const titleWrapChildren: any[] = []
        if (titleContent !== null) {
          titleWrapChildren.push(
            h('span', { class: 'ts-page-header__title' }, titleContent)
          )
        }
        if (tagNodes.length > 0) {
          titleWrapChildren.push(
            h('span', { class: 'ts-page-header__tags' }, tagNodes)
          )
        }
        if (subtitleContent !== null) {
          titleWrapChildren.push(
            h('span', { class: 'ts-page-header__subtitle' }, subtitleContent)
          )
        }

        if (titleWrapChildren.length > 0) {
          headerRow.push(
            h('div', { class: 'ts-page-header__title-wrap' }, titleWrapChildren)
          )
        }

        leftChildren.push(
          h('div', { class: 'ts-page-header__header-row' }, headerRow)
        )

        children.push(
          h('div', { class: 'ts-page-header__left' }, leftChildren)
        )
      }

      // ========== 中间内容 ==========
      const contentSlot = slots.default?.()
      const contentValueSlot = slots.content?.()
      const contentVal =
        contentSlot ?? contentValueSlot ?? (props.content ? props.content : null)
      if (contentVal !== null) {
        children.push(
          h('div', { class: 'ts-page-header__content' }, contentVal)
        )
      }

      // ========== 右侧 extra ==========
      const extraSlot = slots.extra?.()
      const extraContent = extraSlot ?? (props.extra ? props.extra : null)
      if (extraContent !== null) {
        children.push(
          h('div', { class: 'ts-page-header__extra' }, extraContent)
        )
      }

      return h('div', { class: 'ts-page-header' }, children)
    }
  },
})

export function installPageHeader(app: App) {
  app.component(PageHeader.name!, PageHeader)
}

export default PageHeader
