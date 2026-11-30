import type { App, DirectiveBinding, ObjectDirective } from 'vue'

const INFINITE_MARKER = '__ts_infinite_scroll__'

export interface InfiniteScrollModifiers {
  disabled?: boolean
  immediate?: boolean
}

/**
 * v-infinite-scroll 指令
 * 用法：v-infinite-scroll="loadMoreFn"  v-infinite-scroll:options="{ distance: 100 }"
 */
export const vInfiniteScroll: ObjectDirective<
  HTMLElement,
  () => void,
  'disabled' | 'immediate'
> = {
  mounted(el, binding) {
    const fn = binding.value
    if (typeof fn !== 'function') return

    const modifiers = (binding.modifiers as unknown as InfiniteScrollModifiers) || {}

    // 如果元素本身不滚动（overflow 默认 visible），尝试寻找其最近的可滚动祖先；
    // 如果都没有，则使用 window
    let container: HTMLElement | Window = el
    let isWindow = false
    const style = getComputedStyle(el)
    const scrollable = /auto|scroll|overlay/.test(style.overflowY)
    if (!scrollable) {
      const parent = findScrollParent(el)
      if (parent) {
        container = parent
      } else {
        container = window
        isWindow = true
      }
    }

    const onScroll = () => {
      if (modifiers.disabled) return
      if (!isBottomReached(container)) return
      fn()
    }

    container.addEventListener('scroll', onScroll as EventListener, { passive: true })

    // IntersectionObserver 补充方案：给目标元素末尾加一个 sentinel
    let observer: IntersectionObserver | null = null
    let sentinel: HTMLDivElement | null = null

    if (!isWindow && 'IntersectionObserver' in window) {
      sentinel = document.createElement('div')
      sentinel.className = 'ts-infinite-scroll-sentinel'
      sentinel.style.cssText = 'height: 1px; width: 100%;'
      el.appendChild(sentinel)

      observer = new IntersectionObserver(
        (entries) => {
          if (modifiers.disabled) return
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              fn()
            }
          })
        },
        {
          root: container as HTMLElement,
          rootMargin: '200px 0px',
          threshold: 0,
        }
      )
      observer.observe(sentinel)
    }

    // immediate 触发一次
    if (modifiers.immediate) {
      Promise.resolve().then(() => fn())
    }

    ;(el as unknown as Record<string, unknown>)[INFINITE_MARKER] = {
      container,
      isWindow,
      onScroll,
      observer,
      sentinel,
    }
  },
  updated(el, binding) {
    const ctx = (el as unknown as Record<string, any>)[INFINITE_MARKER]
    if (!ctx) return

    const modifiers = binding.modifiers as unknown as InfiniteScrollModifiers
    // 更新禁用状态
    if (modifiers?.disabled) {
      // 不做移除，直接 skip
    }
  },
  unmounted(el) {
    const ctx = (el as unknown as Record<string, any>)[INFINITE_MARKER]
    if (!ctx) return
    const { container, isWindow, onScroll, observer, sentinel } = ctx
    container.removeEventListener('scroll', onScroll as EventListener)
    if (observer) observer.disconnect()
    if (sentinel && sentinel.parentNode) sentinel.parentNode.removeChild(sentinel)
    ;(el as unknown as Record<string, unknown>)[INFINITE_MARKER] = undefined
  },
}

function findScrollParent(node: HTMLElement): HTMLElement | null {
  let parent: HTMLElement | null = node.parentElement
  while (parent && parent !== document.body) {
    const s = getComputedStyle(parent)
    if (/auto|scroll|overlay/.test(s.overflowY)) return parent
    parent = parent.parentElement
  }
  return null
}

function isBottomReached(container: HTMLElement | Window): boolean {
  if (container === window) {
    const scrolled = window.scrollY || document.documentElement.scrollTop
    const totalHeight = document.documentElement.scrollHeight
    const viewport = window.innerHeight
    return scrolled + viewport >= totalHeight - 10
  }
  const el = container as HTMLElement
  return el.scrollTop + el.clientHeight >= el.scrollHeight - 10
}

export default vInfiniteScroll
