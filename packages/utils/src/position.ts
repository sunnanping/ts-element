/**
 * 自研定位引擎 - 替代 @floating-ui/dom
 * 覆盖 Popover/Dropdown/Select/Dialog 的定位需求
 * 支持 12 个方位（top/bottom/left/right × start/center/end）+ 自动翻转
 */

export type Placement =
  | 'top' | 'top-start' | 'top-end'
  | 'bottom' | 'bottom-start' | 'bottom-end'
  | 'left' | 'left-start' | 'left-end'
  | 'right' | 'right-start' | 'right-end'

export interface PositionResult {
  top: number
  left: number
  placement: Placement
}

export interface PositionOptions {
  /** 目标元素（要定位的弹出层） */
  target: HTMLElement
  /** 参考元素（触发元素） */
  reference: HTMLElement
  /** 期望位置 */
  placement?: Placement
  /** 偏移量 */
  offset?: number
  /** 是否自动翻转（空间不够时翻转位置） */
  autoFlip?: boolean
  /** 是否自动调整位置避免溢出 */
  autoShift?: boolean
  /** 边界容距 */
  padding?: number
  /** 边界容器 */
  boundary?: HTMLElement | Window
}

function getRect(el: HTMLElement | Window): DOMRect {
  // jsdom / 部分环境下 window 不是 Window 构造器的实例，改用能力检测
  if (typeof (el as HTMLElement).getBoundingClientRect !== 'function') {
    const win = el as Window
    return new DOMRect(0, 0, win.innerWidth, win.innerHeight)
  }
  return (el as HTMLElement).getBoundingClientRect()
}

/**
 * 计算弹出层最佳位置
 */
export function computePosition(options: PositionOptions): PositionResult {
  const {
    target,
    reference,
    placement = 'bottom',
    offset = 4,
    autoFlip = true,
    autoShift = true,
    padding = 8,
    boundary = window,
  } = options

  const targetRect = target.getBoundingClientRect()
  const referenceRect = reference.getBoundingClientRect()
  const boundaryRect = getRect(boundary)

  const placements = autoFlip
    ? getPlacementOrder(placement)
    : [placement]

  for (const p of placements) {
    const pos = tryPosition(p, referenceRect, targetRect, offset)

    if (!isOverflow(pos, targetRect, boundaryRect, padding)) {
      if (autoShift) {
        // shiftPosition 只负责边界修正，需要保留当前实际生效的 placement
        return { ...shiftPosition(pos, targetRect, boundaryRect, padding), placement: p }
      }
      return { top: pos.top, left: pos.left, placement: p }
    }
  }

  // 都溢出了，返回第一个尝试的结果
  const pos = tryPosition(placement, referenceRect, targetRect, offset)
  if (autoShift) {
    return { ...shiftPosition(pos, targetRect, boundaryRect, padding), placement }
  }
  return { top: pos.top, left: pos.left, placement }
}

function getPlacementOrder(placement: Placement): Placement[] {
  // 主位置 + 两个翻转候选
  const order: Placement[] = [placement]
  const [base] = placement.split('-') as [Placement]
  
  const oppositeMap: Record<string, Placement> = {
    top: 'bottom',
    bottom: 'top',
    left: 'right',
    right: 'left',
  }

  const startEnd = placement.includes('start') ? 'start'
    : placement.includes('end') ? 'end' : ''

  if (base in oppositeMap) {
    const opposite = startEnd
      ? `${oppositeMap[base]}-${startEnd}` as Placement
      : oppositeMap[base]
    order.push(opposite)
  }

  // 再加上垂直和水平的备选
  if (base === 'top' || base === 'bottom') {
    order.push(`left${startEnd ? '-' + startEnd : ''}` as Placement)
    order.push(`right${startEnd ? '-' + startEnd : ''}` as Placement)
  } else {
    order.push(`top${startEnd ? '-' + startEnd : ''}` as Placement)
    order.push(`bottom${startEnd ? '-' + startEnd : ''}` as Placement)
  }

  return order
}

function tryPosition(
  placement: Placement,
  ref: DOMRect,
  target: DOMRect,
  offset: number
): { top: number; left: number } {
  let top = 0
  let left = 0

  const [base, align] = placement.split('-')

  // 垂直位置
  if (base === 'top') {
    top = ref.top - target.height - offset
  } else if (base === 'bottom') {
    top = ref.bottom + offset
  } else if (base === 'left') {
    top = ref.top
  } else if (base === 'right') {
    top = ref.top
  }

  // 水平位置
  if (base === 'left') {
    left = ref.left - target.width - offset
  } else if (base === 'right') {
    left = ref.right + offset
  } else if (base === 'top' || base === 'bottom') {
    left = ref.left
  }

  // start/end 对齐修正
  if (align === 'start') {
    // 默认就是 start，不需要调整
  } else if (align === 'end') {
    if (base === 'top' || base === 'bottom') {
      left = ref.right - target.width
    } else {
      top = ref.bottom - target.height
    }
  } else {
    // center 对齐
    if (base === 'top' || base === 'bottom') {
      left = ref.left + ref.width / 2 - target.width / 2
    } else {
      top = ref.top + ref.height / 2 - target.height / 2
    }
  }

  return { top, left }
}

function isOverflow(
  pos: { top: number; left: number },
  target: DOMRect,
  boundary: DOMRect,
  padding: number
): boolean {
  const right = pos.left + target.width
  const bottom = pos.top + target.height

  return (
    pos.top < boundary.top + padding ||
    pos.left < boundary.left + padding ||
    right > boundary.right - padding ||
    bottom > boundary.bottom - padding
  )
}

function shiftPosition(
  pos: { top: number; left: number },
  target: DOMRect,
  boundary: DOMRect,
  padding: number
): PositionResult {
  let { top, left } = pos
  const right = left + target.width
  const bottom = top + target.height

  // 修正上边界
  if (top < boundary.top + padding) {
    top = boundary.top + padding
  }
  // 修正左边界
  if (left < boundary.left + padding) {
    left = boundary.left + padding
  }
  // 修正右边界
  if (right > boundary.right - padding) {
    left = boundary.right - target.width - padding
  }
  // 修正下边界
  if (bottom > boundary.bottom - padding) {
    top = boundary.bottom - target.height - padding
  }

  return { top, left, placement: 'bottom' } // 占位，实际 placement 由调用方确定
}

/**
 * 获取滚动容器
 */
export function getScrollParent(el: HTMLElement): HTMLElement | Window {
  let node = el.parentElement
  while (node && node !== document.body && node !== document.documentElement) {
    const style = window.getComputedStyle(node)
    if (/(scroll|auto)/.test(style.overflow + style.overflowY + style.overflowX)) {
      return node
    }
    node = node.parentElement
  }
  return window
}

/**
 * 监听滚动事件自动更新位置
 */
export function createAutoUpdate(
  update: () => void,
  reference: HTMLElement,
  target: HTMLElement
): () => void {
  const scrollParents = new Set<HTMLElement | Window>()
  
  let node: HTMLElement | null = reference
  while (node) {
    scrollParents.add(getScrollParent(node))
    node = node.parentElement
  }

  scrollParents.forEach(parent => {
    parent.addEventListener('scroll', update as EventListener, true)
  })
  window.addEventListener('resize', update)

  return () => {
    scrollParents.forEach(parent => {
      parent.removeEventListener('scroll', update as EventListener, true)
    })
    window.removeEventListener('resize', update)
  }
}
