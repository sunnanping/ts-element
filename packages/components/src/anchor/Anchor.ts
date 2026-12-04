import type { App, PropType, ExtractPropTypes, InjectionKey, CSSProperties } from 'vue'
import { defineComponent, h, ref, computed, inject, provide, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { isClient } from '@ts-element-ui/utils'

export interface AnchorContext {
  activeLink: string
  setActiveLink: (href: string) => void
  registerLink: (href: string) => void
  unregisterLink: (href: string) => void
  scrollTo: (href: string) => void
  boundsShape: CSSProperties | string | Record<string, boolean>
}

export const anchorContextKey: InjectionKey<AnchorContext> = Symbol('anchor')

// ============ Anchor ============

export const anchorProps = {
  container: {
    type: String,
    default: '',
  },
  offset: {
    type: Number,
    default: 0,
  },
  boundsShape: {
    type: [Object, String, Array] as PropType<CSSProperties | string | Record<string, boolean>>,
    default: '',
  },
  showAnimation: {
    type: String,
    default: '',
  },
  hashNavigation: {
    type: Boolean,
    default: false,
  },
  scrollContainer: {
    type: String,
    default: '',
  },
  class: {
    type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>,
    default: '',
  },
  style: {
    type: [String, Array, Object] as PropType<string | string[] | CSSProperties>,
    default: '',
  },
}

export type AnchorProps = ExtractPropTypes<typeof anchorProps>

export const anchorEmits = {
  change: (link: string) => true,
  click: (link: string, event: MouseEvent) => true,
}

export type AnchorEmits = typeof anchorEmits

export const Anchor = defineComponent({
  name: 'TsAnchor',
  props: anchorProps,
  emits: anchorEmits,
  setup(props, { emit, slots }) {
    // SSR 守卫：setup 顶层不能访问 window
    if (!isClient) {
      return () => h('div', { class: ['ts-anchor', props.class], style: props.style }, slots.default?.())
    }
    const activeLink = ref('')
    const links = ref<Set<string>>(new Set())
    const scrollContainer = ref<HTMLElement | Window>(window)

    let isClickScrolling = false
    let clickScrollTimer: ReturnType<typeof setTimeout> | null = null

    const getContainer = (): HTMLElement | Window => {
      // scrollContainer 优先
      const selector = props.scrollContainer || props.container
      if (selector) {
        const el = document.querySelector(selector)
        if (el) return el as HTMLElement
      }
      return window
    }

    const setActiveLink = (href: string) => {
      if (activeLink.value !== href) {
        activeLink.value = href
        emit('change', href)
      }
    }

    const registerLink = (href: string) => {
      links.value.add(href)
    }

    const unregisterLink = (href: string) => {
      links.value.delete(href)
    }

    const getTargetElement = (href: string): HTMLElement | null => {
      if (!href || href === '#') return null
      const id = href.startsWith('#') ? href.slice(1) : href
      return document.getElementById(id)
    }

    const getScrollTop = (): number => {
      const container = scrollContainer.value
      if (container === window) {
        return window.pageYOffset || document.documentElement.scrollTop
      }
      return (container as HTMLElement).scrollTop
    }

    const scrollTo = (href: string) => {
      const target = getTargetElement(href)
      if (!target) return

      const container = scrollContainer.value

      isClickScrolling = true
      if (clickScrollTimer) clearTimeout(clickScrollTimer)

      const targetTop = target.getBoundingClientRect().top
      const containerTop = container === window
        ? 0
        : (container as HTMLElement).getBoundingClientRect().top
      const scrollTop = getScrollTop()
      const offset = targetTop - containerTop + scrollTop - props.offset

      if (container === window) {
        window.scrollTo({ top: offset, behavior: 'smooth' })
      } else {
        ;(container as HTMLElement).scrollTo({ top: offset, behavior: 'smooth' })
      }

      setActiveLink(href)

      // hash 导航
      if (props.hashNavigation) {
        history.replaceState(null, '', href)
      }

      // 解锁滚动监听
      clickScrollTimer = setTimeout(() => {
        isClickScrolling = false
      }, 500)
    }

    const handleScroll = () => {
      if (isClickScrolling) return
      if (links.value.size === 0) return

      const container = scrollContainer.value
      const containerTop = container === window
        ? 0
        : (container as HTMLElement).getBoundingClientRect().top

      const scrollTop = getScrollTop() + props.offset + containerTop

      let currentActive = ''
      let minDistance = Infinity

      for (const href of links.value) {
        const target = getTargetElement(href)
        if (!target) continue

        const rect = target.getBoundingClientRect()
        const targetTop = rect.top + scrollTop - (container === window ? 0 : (container as HTMLElement).getBoundingClientRect().top)

        // 找最后一个 top <= scrollTop 的链接
        if (rect.top - containerTop <= props.offset) {
          const distance = Math.abs(rect.top - containerTop - props.offset)
          if (distance < minDistance) {
            minDistance = distance
            currentActive = href
          }
        }
      }

      // 如果没找到，找最接近顶部的
      if (!currentActive) {
        let closestHref = ''
        let closestDist = Infinity
        for (const href of links.value) {
          const target = getTargetElement(href)
          if (!target) continue
          const rect = target.getBoundingClientRect()
          const dist = Math.abs(rect.top - containerTop - props.offset)
          if (dist < closestDist) {
            closestDist = dist
            closestHref = href
          }
        }
        currentActive = closestHref
      }

      if (currentActive) {
        setActiveLink(currentActive)
      }
    }

    const context: AnchorContext = {
      activeLink: activeLink.value,
      setActiveLink,
      registerLink,
      unregisterLink,
      scrollTo,
      get boundsShape() {
        return props.boundsShape
      },
    }

    provide(anchorContextKey, context)

    // 同步 activeLink 到 context
    watch(activeLink, (val) => {
      context.activeLink = val
    })

    onMounted(() => {
      scrollContainer.value = getContainer()
      nextTick(() => {
        handleScroll()
        const container = scrollContainer.value
        container.addEventListener('scroll', handleScroll as EventListener)
        window.addEventListener('resize', handleScroll)
      })

      // 初始化激活链接（从 hash）
      if (props.hashNavigation && location.hash) {
        setTimeout(() => {
          scrollTo(location.hash)
        }, 100)
      }
    })

    onBeforeUnmount(() => {
      const container = scrollContainer.value
      container.removeEventListener('scroll', handleScroll as EventListener)
      window.removeEventListener('resize', handleScroll)
      if (clickScrollTimer) clearTimeout(clickScrollTimer)
    })

    watch(
      () => [props.container, props.scrollContainer],
      () => {
        const old = scrollContainer.value
        old.removeEventListener('scroll', handleScroll as EventListener)
        scrollContainer.value = getContainer()
        scrollContainer.value.addEventListener('scroll', handleScroll as EventListener)
      }
    )

    return () => {
      return h(
        'div',
        {
          class: ['ts-anchor', props.class],
          style: props.style,
        },
        [
          h('div', { class: 'ts-anchor__rail' }, [
            h('span', {
              class: [
                'ts-anchor__marker',
                { 'is-active': !!activeLink.value },
                activeLink.value && props.showAnimation ? props.showAnimation : '',
              ].filter(Boolean),
            }),
          ]),
          h(
            'div',
            { class: 'ts-anchor__links' },
            slots.default?.()
          ),
        ]
      )
    }
  },
})

// ============ AnchorLink ============

export const anchorLinkProps = {
  href: {
    type: String,
    default: '#',
  },
  title: {
    type: [String, Object] as PropType<string | Record<string, unknown>>,
    default: '',
  },
  class: {
    type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>,
    default: '',
  },
  style: {
    type: [String, Array, Object] as PropType<string | string[] | CSSProperties>,
    default: '',
  },
}

export type AnchorLinkProps = ExtractPropTypes<typeof anchorLinkProps>

export const AnchorLink = defineComponent({
  name: 'TsAnchorLink',
  props: anchorLinkProps,
  setup(props, { slots }) {
    const anchor = inject(anchorContextKey, null as AnchorContext | null)

    const isActive = computed(() => anchor?.activeLink === props.href)

    // boundsShape：字符串 / 数组按 class 处理，对象按 style 处理，仅作用于激活项
    const boundsAttrs = computed<{ class?: string | string[]; style?: CSSProperties }>(() => {
      if (!isActive.value || !anchor) return {}
      const shape = anchor.boundsShape
      if (!shape) return {}
      if (typeof shape === 'string') return { class: shape }
      if (Array.isArray(shape)) return { class: shape as string[] }
      return { style: shape as unknown as CSSProperties }
    })

    const handleClick = (e: MouseEvent) => {
      e.preventDefault()
      anchor?.scrollTo(props.href)
    }

    onMounted(() => {
      anchor?.registerLink(props.href)
    })

    onBeforeUnmount(() => {
      anchor?.unregisterLink(props.href)
    })

    return () => {
      return h(
        'a',
        {
          href: props.href,
          class: [
            'ts-anchor-link',
            { 'ts-anchor-link--active': isActive.value },
            props.class,
            boundsAttrs.value.class,
          ],
          style: boundsAttrs.value.style ? [props.style, boundsAttrs.value.style] : props.style,
          onclick: handleClick,
        },
        [
          h(
            'span',
            { class: 'ts-anchor-link__title' },
            slots.default?.() ?? [props.title as string]
          ),
        ]
      )
    }
  },
})

export function installAnchor(app: App) {
  app.component(Anchor.name!, Anchor)
  app.component(AnchorLink.name!, AnchorLink)
}

export default Anchor
