import type { App, DirectiveBinding, ObjectDirective } from 'vue'

export interface LoadingBindingValue {
  text?: string
  spinner?: string
  background?: string
}

const LOADING_MARKER = '__ts_loading__'

function createMask(binding: DirectiveBinding): HTMLDivElement {
  const div = document.createElement('div')
  div.className = 'ts-loading-mask'

  const value = (binding.value as LoadingBindingValue | string) || ''
  const opts: LoadingBindingValue =
    typeof value === 'string' ? { text: value } : value || {}

  const bg = opts.background ?? 'rgba(0, 0, 0, 0.5)'
  div.style.cssText = `
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: ${bg};
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    pointer-events: auto;
  `

  const inner = document.createElement('div')
  inner.className = 'ts-loading-spinner-wrap'
  inner.style.cssText = `display: flex; flex-direction: column; align-items: center; color: #fff; gap: 8px;`

  const spinner = document.createElement('div')
  spinner.className = 'ts-loading-spinner'
  spinner.innerHTML =
    opts.spinner ||
    `<svg viewBox="0 0 1024 1024" width="32" height="32" fill="currentColor" style="animation: ts-loading-spin 1s linear infinite;">
      <path d="M512 64a32 32 0 0 1 32 32v192a32 32 0 0 1-64 0V96a32 32 0 0 1 32-32z m0 640a32 32 0 0 1 32 32v192a32 32 0 0 1-64 0V736a32 32 0 0 1 32-32z m448-352a32 32 0 0 1-32 32H736a32 32 0 0 1 0-64h192a32 32 0 0 1 32 32z m-640 0a32 32 0 0 1-32 32H96a32 32 0 0 1 0-64h192a32 32 0 0 1 32 32z"/>
    </svg>`
  inner.appendChild(spinner)

  if (opts.text) {
    const textEl = document.createElement('div')
    textEl.className = 'ts-loading-text'
    textEl.textContent = opts.text
    textEl.style.cssText = 'font-size: 14px;'
    inner.appendChild(textEl)
  }

  div.appendChild(inner)

  // 注入一次 style 动画
  ensureSpinStyle()

  return div
}

let styleInjected = false
function ensureSpinStyle() {
  if (styleInjected) return
  const style = document.createElement('style')
  style.textContent = `@keyframes ts-loading-spin { from { transform: rotate(0); } to { transform: rotate(360deg); } }`
  document.head.appendChild(style)
  styleInjected = true
}

/**
 * v-loading 指令
 * 用法：v-loading="true"  /  v-loading="{ text: '加载中', background: 'rgba(255,255,255,0.7)' }"
 */
export const vLoading: ObjectDirective<HTMLElement, LoadingBindingValue | boolean | string> = {
  mounted(el, binding) {
    const parent = getScrollParent(el) || document.body
    // 确保父元素有 position
    const parentStyle = getComputedStyle(parent)
    if (parentStyle.position === 'static') {
      ;(parent as HTMLElement).style.position = 'relative'
    }
    ;(el as unknown as Record<string, unknown>)[LOADING_MARKER] = { parent }

    if (isTruthy(binding.value)) {
      const mask = createMask(binding)
      parent.appendChild(mask)
      ;(el as unknown as Record<string, unknown>)[LOADING_MARKER] = {
        parent,
        mask,
      }
    }
  },
  updated(el, binding) {
    const ctx = (el as unknown as Record<string, { parent: HTMLElement; mask?: HTMLElement }>)[
      LOADING_MARKER
    ]
    if (!ctx) return
    const truthy = isTruthy(binding.value)

    if (truthy && !ctx.mask) {
      const mask = createMask(binding)
      ctx.parent.appendChild(mask)
      ctx.mask = mask
    } else if (!truthy && ctx.mask) {
      ctx.parent.removeChild(ctx.mask)
      ctx.mask = undefined
    } else if (truthy && ctx.mask) {
      // 属性更新：重建 mask
      ctx.parent.removeChild(ctx.mask)
      const mask = createMask(binding)
      ctx.parent.appendChild(mask)
      ctx.mask = mask
    }
  },
  unmounted(el) {
    const ctx = (el as unknown as Record<string, { parent: HTMLElement; mask?: HTMLElement }>)[
      LOADING_MARKER
    ]
    if (ctx?.mask && ctx.parent.contains(ctx.mask)) {
      ctx.parent.removeChild(ctx.mask)
    }
    ;(el as unknown as Record<string, unknown>)[LOADING_MARKER] = undefined
  },
}

function isTruthy(v: unknown): boolean {
  if (!v) return false
  if (typeof v === 'object') return Object.keys(v).length >= 0 && v !== null
  return !!v
}

function getScrollParent(node: HTMLElement): HTMLElement {
  let parent: HTMLElement | null = node.parentElement
  while (parent && parent !== document.body) {
    const style = getComputedStyle(parent)
    if (/auto|scroll|overlay/.test(style.overflow + style.overflowY + style.overflowX)) {
      return parent
    }
    parent = parent.parentElement
  }
  return document.body
}

export default vLoading
