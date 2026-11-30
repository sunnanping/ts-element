/**
 * 基础 hooks（不依赖组件包）
 */

import { ref, onMounted, onBeforeUnmount, type Ref } from 'vue'

export function useToggle(initial = false): [Ref<boolean>, () => void, (value: boolean) => void] {
  const state = ref(initial)
  const toggle = () => { state.value = !state.value }
  const set = (value: boolean) => { state.value = value }
  return [state, toggle, set]
}

export function useClickOutside(
  el: Ref<HTMLElement | null>,
  handler: (event: MouseEvent) => void
) {
  const onClick = (e: MouseEvent) => {
    const target = el.value
    if (target && target !== e.target && !target.contains(e.target as Node)) {
      handler(e)
    }
  }

  onMounted(() => document.addEventListener('click', onClick))
  onBeforeUnmount(() => document.removeEventListener('click', onClick))
}

export function useFocus() {
  const isFocused = ref(false)
  const onFocus = () => { isFocused.value = true }
  const onBlur = () => { isFocused.value = false }
  return { isFocused, onFocus, onBlur }
}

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
