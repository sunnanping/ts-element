/**
 * DOM 操作工具函数集
 */

/**
 * 判断元素是否有某个类名
 */
export function hasClass(el: HTMLElement, cls: string): boolean {
  if (!el || !cls) return false
  if (cls.includes(' ')) throw new Error('class name should not contain space')
  return el.classList.contains(cls)
}

/**
 * 添加类名
 */
export function addClass(el: HTMLElement, cls: string): void {
  if (!el || !cls) return
  const classes = cls.split(' ').filter(Boolean)
  el.classList.add(...classes)
}

/**
 * 移除类名
 */
export function removeClass(el: HTMLElement, cls: string): void {
  if (!el || !cls) return
  const classes = cls.split(' ').filter(Boolean)
  el.classList.remove(...classes)
}

/**
 * 切换类名
 */
export function toggleClass(el: HTMLElement, cls: string, force?: boolean): void {
  if (!el || !cls) return
  el.classList.toggle(cls, force)
}

/**
 * 获取元素样式
 */
export function getStyle(el: HTMLElement, prop: string): string {
  if (!el || !prop) return ''
  const styles = window.getComputedStyle(el, null)
  return (styles as unknown as Record<string, string>)[prop] ?? ''
}

/**
 * 设置样式（支持对象）
 */
export function setStyle(el: HTMLElement, prop: string | Record<string, string>, value?: string): void {
  if (!el) return
  if (typeof prop === 'object') {
    for (const key in prop) {
      (el.style as unknown as Record<string, string>)[key] = prop[key]
    }
  } else if (value !== undefined) {
    el.style.setProperty(prop, value)
  }
}

/**
 * 获取元素相对于视口的偏移
 */
export function getOffset(el: HTMLElement): { top: number; left: number } {
  if (!el) return { top: 0, left: 0 }
  const rect = el.getBoundingClientRect()
  return { top: rect.top + window.scrollY, left: rect.left + window.scrollX }
}

/**
 * 获取元素尺寸
 */
export function getSize(el: HTMLElement): { width: number; height: number } {
  if (!el) return { width: 0, height: 0 }
  const rect = el.getBoundingClientRect()
  return { width: rect.width, height: rect.height }
}

/**
 * 获取元素相对于父元素的位置
 */
export function getRelativePosition(el: HTMLElement, parent: HTMLElement): { top: number; left: number } {
  const elRect = el.getBoundingClientRect()
  const parentRect = parent.getBoundingClientRect()
  return {
    top: elRect.top - parentRect.top,
    left: elRect.left - parentRect.left,
  }
}

/**
 * 在 body 上插入元素
 */
export function appendToBody(el: HTMLElement): HTMLElement {
  document.body.appendChild(el)
  return el
}

/**
 * 创建元素
 */
export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (text) el.textContent = text
  return el
}

/**
 * 判断是否元素
 */
export function isElement(value: unknown): value is HTMLElement {
  return value instanceof HTMLElement
}

/**
 * 获取滚动容器
 */
export function getScrollContainer(el: HTMLElement): HTMLElement | Window {
  let parent = el.parentElement
  while (parent && parent !== document.body && parent !== document.documentElement) {
    const overflow = getComputedStyle(parent).overflow
    if (overflow === 'auto' || overflow === 'scroll') {
      return parent
    }
    parent = parent.parentElement
  }
  return window
}

/**
 * 获取视口尺寸
 */
export function getViewportSize(): { width: number; height: number } {
  return { width: window.innerWidth, height: window.innerHeight }
}

/**
 * 判断元素是否可见（在视口内）
 */
export function isInViewport(el: HTMLElement, threshold = 0): boolean {
  if (!el) return false
  const rect = el.getBoundingClientRect()
  const { width, height } = getViewportSize()
  return (
    rect.top + rect.height > -threshold &&
    rect.left + rect.width > -threshold &&
    rect.bottom < height + threshold &&
    rect.right < width + threshold
  )
}

/**
 * 下一个动画帧
 */
export function nextFrame<T extends () => void>(cb: T): void {
  requestAnimationFrame(() => requestAnimationFrame(cb))
}

/**
 * 监听元素尺寸变化
 */
export function observeResize(
  el: HTMLElement,
  callback: (entry: ResizeObserverEntry) => void
): () => void {
  const observer = new ResizeObserver(entries => {
    for (const entry of entries) callback(entry)
  })
  observer.observe(el)
  return () => observer.disconnect()
}
