import type { App } from 'vue'
import { ConfigProvider, installConfigProvider } from './ConfigProvider'

export { ConfigProvider, useConfig, ConfigProviderKey, installConfigProvider } from './ConfigProvider'
export type { ConfigProviderProps, ConfigSize, ConfigProviderContext } from './ConfigProvider'

export function install(app: App) {
  installConfigProvider(app)
}

export default { install }
