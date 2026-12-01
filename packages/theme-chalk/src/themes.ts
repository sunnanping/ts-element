/** 主题预设包 */
export interface ThemePreset {
  name: string
  label: string
  vars: Record<string, string>
}

const common = {
  '--ts-border-radius-base': '4px',
  '--ts-font-size-base': '14px',
  '--ts-transition-duration-base': '0.3s',
  '--ts-text-color-primary': '#303133',
  '--ts-text-color-regular': '#606266',
  '--ts-text-color-secondary': '#909399',
  '--ts-border-color': '#dcdfe6',
  '--ts-bg-color': '#ffffff',
}

export const themes: ThemePreset[] = [
  {
    name: 'element',
    label: 'Element Plus Default',
    vars: {
      ...common,
      '--ts-color-primary': '#409eff',
      '--ts-color-success': '#67c23a',
      '--ts-color-warning': '#e6a23c',
      '--ts-color-danger': '#f56c6c',
      '--ts-color-info': '#909399',
    },
  },
  {
    name: 'ant',
    label: 'Ant Design',
    vars: {
      ...common,
      '--ts-color-primary': '#1677ff',
      '--ts-color-success': '#52c41a',
      '--ts-color-warning': '#faad14',
      '--ts-color-danger': '#ff4d4f',
      '--ts-color-info': '#1677ff',
      '--ts-border-radius-base': '6px',
    },
  },
  {
    name: 'vuetify',
    label: 'Vuetify',
    vars: {
      ...common,
      '--ts-color-primary': '#1976d2',
      '--ts-color-success': '#4caf50',
      '--ts-color-warning': '#ff9800',
      '--ts-color-danger': '#f44336',
      '--ts-color-info': '#2196f3',
    },
  },
  {
    name: 'tailwind',
    label: 'Tailwind Blue',
    vars: {
      ...common,
      '--ts-color-primary': '#3b82f6',
      '--ts-color-success': '#10b981',
      '--ts-color-warning': '#f59e0b',
      '--ts-color-danger': '#ef4444',
      '--ts-color-info': '#6366f1',
    },
  },
  {
    name: 'naive',
    label: 'Naive UI',
    vars: {
      ...common,
      '--ts-color-primary': '#18a058',
      '--ts-color-success': '#18a058',
      '--ts-color-warning': '#f0a020',
      '--ts-color-danger': '#d03050',
      '--ts-color-info': '#2080f0',
    },
  },
]

/** 一键应用预设主题 */
export function applyTheme(preset: ThemePreset | string) {
  const p = typeof preset === 'string' ? themes.find(t => t.name === preset) : preset
  if (!p) return
  const root = document.documentElement
  Object.entries(p.vars).forEach(([key, val]) => {
    root.style.setProperty(key, val)
  })
}
