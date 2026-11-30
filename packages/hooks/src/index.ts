import { ref, onMounted, onBeforeUnmount, type Ref } from 'vue'

/**
 * 组合式 API: 可组合的过渡状态
 */
export function useToggle(initial = false): [Ref<boolean>, () => void, (value: boolean) => void] {
  const state = ref(initial)
  const toggle = () => { state.value = !state.value }
  const set = (value: boolean) => { state.value = value }
  return [state, toggle, set]
}

/**
 * 组合式 API: 监听元素可见性
 */
export function useVisibleOnMount<T extends HTMLElement>(el: Ref<T | null>) {
  const visible = ref(false)

  onMounted(() => {
    const target = el.value
    if (!target) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.value = entry.isIntersecting
      },
      { threshold: 0 }
    )
    observer.observe(target)
    onBeforeUnmount(() => observer.disconnect())
  })

  return visible
}

/**
 * 组合式 API: 全局点击监听（用于关闭弹出层）
 */
export function useClickOutside(
  el: Ref<HTMLElement | null>,
  handler: (event: MouseEvent) => void,
  options: { includeTarget?: boolean } = {}
) {
  const { includeTarget = false } = options

  const onClick = (e: MouseEvent) => {
    const target = el.value
    if (!target) return

    if (includeTarget) {
      if (!target.contains(e.target as Node)) {
        handler(e)
      }
    } else {
      if (target !== e.target && !target.contains(e.target as Node)) {
        handler(e)
      }
    }
  }

  onMounted(() => {
    document.addEventListener('click', onClick)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('click', onClick)
  })
}

/**
 * 组合式 API: 可聚焦
 */
export function useFocus() {
  const isFocused = ref(false)
  const onFocus = () => { isFocused.value = true }
  const onBlur = () => { isFocused.value = false }
  return { isFocused, onFocus, onBlur }
}

/**
 * 组合式 API: 表单校验状态
 */
export function useFormValidation<T extends Record<string, unknown>>(
  form: Ref<T>,
  validateFn: (form: T) => Promise<boolean>
) {
  const isValid = ref(true)
  const errors = ref<Record<string, string[]>>({})

  const validate = async () => {
    const result = await validateFn(form.value)
    isValid.value = result
    return result
  }

  const resetValidation = () => {
    isValid.value = true
    errors.value = {}
  }

  return { isValid, errors, validate, resetValidation }
}

/**
 * 组合式 API: 动态更新 watch effect（自动清理）
 */
export function useTimeout(fn: () => void, delay: number) {
  let timer: ReturnType<typeof setTimeout> | null = null

  const start = () => {
    stop()
    timer = setTimeout(fn, delay)
  }

  const stop = () => {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  onBeforeUnmount(stop)

  return { start, stop }
}

/**
 * 组合式 API: 合并 props 与 attrs（透传组件用）
 */
export function useAttrsAndProps<P extends Record<string, unknown>>(
  props: P,
  attrs: Record<string, unknown>,
  excludeProps: (keyof P)[] = []
) {
  const propsKeys = new Set(Object.keys(props))
  excludeProps.forEach(k => propsKeys.add(k as string))

  const mergedAttrs: Record<string, unknown> = {}
  for (const key in attrs) {
    if (!propsKeys.has(key)) {
      mergedAttrs[key] = attrs[key]
    }
  }
  return mergedAttrs
}
