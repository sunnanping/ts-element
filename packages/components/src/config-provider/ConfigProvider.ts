import type { App, PropType, ExtractPropTypes, InjectionKey } from 'vue'
import { defineComponent, provide, inject, computed, h } from 'vue'
import type { Locale } from '@ts-element-ui/locale'

export type ConfigSize = 'large' | 'default' | 'small'

export interface ConfigProviderContext {
  locale?: Locale
  size?: ConfigSize
  zIndex?: number
  namespace?: string
}

export const configProviderProps = {
  locale: {
    type: Object as PropType<Locale>,
    default: undefined,
  },
  size: {
    type: String as PropType<ConfigSize>,
    default: 'default',
  },
  zIndex: {
    type: Number,
    default: 2000,
  },
  namespace: {
    type: String,
    default: 'ts',
  },
}

export type ConfigProviderProps = ExtractPropTypes<typeof configProviderProps>

export const ConfigProviderKey: InjectionKey<ConfigProviderContext> = Symbol('TsConfigProvider')

/**
 * 全局默认配置（非嵌套时的 fallback）
 */
const defaultConfig: ConfigProviderContext = {
  size: 'default',
  zIndex: 2000,
  namespace: 'ts',
}

/**
 * 组合式 API：获取 ConfigProvider 配置
 */
export function useConfig(): ConfigProviderContext {
  return inject(ConfigProviderKey, defaultConfig)
}

/**
 * TSElement ConfigProvider 组件
 * 用于全局注入 locale / size / zIndex / namespace
 */
export const ConfigProvider = defineComponent({
  name: 'TsConfigProvider',
  props: configProviderProps,
  setup(props, { slots }) {
    const config = computed<ConfigProviderContext>(() => ({
      locale: props.locale,
      size: props.size,
      zIndex: props.zIndex,
      namespace: props.namespace,
    }))

    provide(ConfigProviderKey, config.value)

    return () => {
      if (slots.default) {
        return h('div', { class: `${props.namespace}-config-provider` }, slots.default())
      }
      return h('div', { class: `${props.namespace}-config-provider` })
    }
  },
})

/**
 * 应用级 install：同时挂载到 globalProperties 作为无 Provider 场景的默认值
 */
export function installConfigProvider(app: App) {
  app.component(ConfigProvider.name!, ConfigProvider)

  app.config.globalProperties.$ELEMENT = {
    size: defaultConfig.size,
    zIndex: defaultConfig.zIndex,
    namespace: defaultConfig.namespace,
  }
}

export default ConfigProvider
