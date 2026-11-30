import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, h, inject, provide, ref } from 'vue'

/**
 * TSElement BreadcrumbItem 组件
 */
export const BreadcrumbItem = defineComponent({
  name: 'TsBreadcrumbItem',
  props: {
    to: {
      type: [String, Object] as PropType<string | Record<string, unknown>>,
      default: '',
    },
    href: {
      type: String,
      default: '',
    },
  },
  setup(props, { slots }) {
    const breadcrumbCtx = inject<BreadcrumbContext | null>('ts-breadcrumb', null)

    return () => {
      const separator = breadcrumbCtx?.separator.value ?? '/'

      const itemContent = props.href
        ? h(
            'a',
            {
              class: 'ts-breadcrumb__inner',
              href: props.href,
              target: '_self',
            },
            slots.default?.()
          )
        : props.to
          ? h(
              'a',
              {
                class: 'ts-breadcrumb__inner',
                href: typeof props.to === 'string' ? props.to : undefined,
                onClick: (e: MouseEvent) => {
                  // 简单路由处理 - 如果有 vue-router
                  const router = (window as any).__vue_app__?.config?.globalProperties?.$router
                  if (router && typeof props.to !== 'string') {
                    e.preventDefault()
                    router.push(props.to)
                  }
                },
              },
              slots.default?.()
            )
          : h('span', { class: 'ts-breadcrumb__inner' }, slots.default?.())

      return h('span', { class: 'ts-breadcrumb__item' }, [
        itemContent,
        h('span', { class: 'ts-breadcrumb__separator' }, separator),
      ])
    }
  },
})

export interface BreadcrumbContext {
  separator: import('vue').Ref<string>
}

/**
 * TSElement Breadcrumb 组件
 */
export const Breadcrumb = defineComponent({
  name: 'TsBreadcrumb',
  props: {
    separator: {
      type: String,
      default: '/',
    },
  },
  setup(props, { slots }) {
    const separatorRef = ref(props.separator)
    provide('ts-breadcrumb', {
      separator: separatorRef,
    } as BreadcrumbContext)

    return () =>
      h(
        'div',
        { class: 'ts-breadcrumb', role: 'navigation', 'aria-label': 'breadcrumb' },
        slots.default?.()
      )
  },
})

export function installBreadcrumb(app: App) {
  app.component(Breadcrumb.name!, Breadcrumb)
  app.component(BreadcrumbItem.name!, BreadcrumbItem)
}

export default Breadcrumb
