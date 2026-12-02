/**
 * 自研虚拟滚动 - 替代 @tanstack/virtual-core
 * 简化实现，满足 Table/Select 场景
 */

export interface VirtualOptions {
  /** 总数据项数 */
  count: number
  /** 每项高度（固定）或高度函数 */
  itemHeight: number | ((index: number) => number)
  /** 视口高度 */
  viewportHeight: number
  /** 缓冲区（上下额外渲染的数量） */
  overscan?: number
  /** 滚动位置 */
  scrollOffset?: number
}

export interface VirtualRange {
  startIndex: number
  endIndex: number
  startOffset: number
  totalHeight: number
}

export interface VirtualResult extends VirtualRange {
  items: { index: number; height: number; offset: number }[]
  totalHeight: number
}

export function createVirtual(options: VirtualOptions): VirtualResult {
  const {
    count,
    itemHeight,
    viewportHeight,
    overscan = 5,
    scrollOffset = 0,
  } = options

  const getHeight = typeof itemHeight === 'number'
    ? () => itemHeight
    : itemHeight

  // 计算总高度
  let totalHeight = 0
  const heights: number[] = []
  for (let i = 0; i < count; i++) {
    const h = getHeight(i)
    heights.push(h)
    totalHeight += h
  }

  // 二分查找起始索引
  let startIndex = 0
  let cumulative = 0
  for (let i = 0; i < count; i++) {
    if (cumulative + heights[i] > scrollOffset) {
      startIndex = i
      break
    }
    cumulative += heights[i]
  }

  // 计算结束索引
  let endIndex = startIndex
  let visibleHeight = 0
  while (endIndex < count && visibleHeight < viewportHeight) {
    visibleHeight += heights[endIndex]
    endIndex++
  }

  // 应用 overscan
  startIndex = Math.max(0, startIndex - overscan)
  endIndex = Math.min(count, endIndex + overscan)

  // 计算起始偏移
  let startOffset = 0
  for (let i = 0; i < startIndex; i++) {
    startOffset += heights[i]
  }

  // 构建 items
  const items: VirtualResult['items'] = []
  let currentOffset = startOffset
  for (let i = startIndex; i < endIndex; i++) {
    items.push({
      index: i,
      height: heights[i],
      offset: currentOffset,
    })
    currentOffset += heights[i]
  }

  return {
    startIndex,
    endIndex,
    startOffset,
    totalHeight,
    items,
  }
}

/**
 * 简易版：固定高度列表
 */
export function createFixedVirtual(
  count: number,
  itemHeight: number,
  viewportHeight: number,
  scrollOffset: number,
  overscan = 5
): VirtualResult {
  const totalHeight = count * itemHeight
  const visibleCount = Math.ceil(viewportHeight / itemHeight)
  const startIndex = Math.min(
    count,
    Math.max(0, Math.floor(scrollOffset / itemHeight) - overscan)
  )
  const endIndex = Math.min(count, startIndex + visibleCount + overscan * 2)
  const startOffset = startIndex * itemHeight

  const items: VirtualResult['items'] = []
  for (let i = startIndex; i < endIndex; i++) {
    items.push({
      index: i,
      height: itemHeight,
      offset: i * itemHeight,
    })
  }

  return {
    startIndex,
    endIndex,
    startOffset,
    totalHeight,
    items,
  }
}
