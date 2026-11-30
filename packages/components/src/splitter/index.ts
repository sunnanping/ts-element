import type { App } from 'vue'
import { Splitter, SplitterPane, SplitterBar, installSplitter } from './Splitter'

export { Splitter, SplitterPane, SplitterBar, installSplitter }
export type {
  SplitterProps,
  SplitterPaneProps,
  SplitterLayout,
  SplitterSizePattern,
  SplitterContext,
  SplitterPaneContext,
} from './Splitter'

export function install(app: App) {
  installSplitter(app)
}

export default { install }
