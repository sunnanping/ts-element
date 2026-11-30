import type { App } from 'vue'

// 基础组件
import { Button } from './button'
export { Button } from './button'
export type { ButtonProps, ButtonType, ButtonSize, ButtonEmits } from './button'

import { Icon, registerIcons, getIcon } from './icon'
export { Icon, registerIcons, getIcon } from './icon'
export type { IconProps } from './icon'

// 表单组件
import { Input } from './input'
export { Input } from './input'
export type { InputProps, InputType, InputSize, InputEmits } from './input'

import { Form, FormItem } from './form'
export { Form, FormItem } from './form'
export type { FormProps, FormItemContext, FormContext, FormValidateStatus, FormSize, FormLabelPosition } from './form'

import { Select } from './select'
export { Select } from './select'
export type { SelectProps, SelectOption, SelectSize, SelectEmits } from './select'

import { Radio, RadioGroup } from './radio'
export { Radio, RadioGroup } from './radio'
export type { RadioProps, RadioSize } from './radio'

import { Checkbox, CheckboxGroup } from './checkbox'
export { Checkbox, CheckboxGroup } from './checkbox'
export type { CheckboxProps, CheckboxSize } from './checkbox'

import { Switch } from './switch'
export { Switch } from './switch'
export type { SwitchProps } from './switch'

// 数据组件
import { Table } from './table'
export { Table } from './table'
export type { TableProps, TableColumn, TableSize } from './table'

import { Pagination } from './pagination'
export { Pagination } from './pagination'
export type { PaginationProps, PaginationEmits, PaginationSize, PaginationLayout } from './pagination'

// 反馈组件
import { Dialog } from './dialog'
export { Dialog } from './dialog'
export type { DialogProps, DialogEmits, DialogSize } from './dialog'

// 函数式反馈
import { message, showMessage, closeAll } from './message'
export { message, showMessage, closeAll } from './message'
export type { MessageOptions, MessageType, MessageHandler } from './message'

import { notification, showNotification, closeAllNotifications } from './notification'
export { notification, showNotification, closeAllNotifications } from './notification'

// 提示
import { Tooltip } from './tooltip'
export { Tooltip } from './tooltip'
export type { TooltipProps, TooltipPlacement, TooltipTrigger } from './tooltip'

// 布局
import { Container, Header, Aside, Main, Footer, Row, Col } from './grid'
export { Container, Header, Aside, Main, Footer, Row, Col } from './grid'

// ============ 全量 install ============

/**
 * TSElement 组件库安装函数
 * 注册所有组件到 Vue App
 */
export function install(app: App) {
  // 基础组件
  app.component('TsButton', Button)
  app.component('TsIcon', Icon)

  // 表单组件
  app.component('TsInput', Input)
  app.component('TsForm', Form)
  app.component('TsFormItem', FormItem)
  app.component('TsSelect', Select)
  app.component('TsRadio', Radio)
  app.component('TsRadioGroup', RadioGroup)
  app.component('TsCheckbox', Checkbox)
  app.component('TsCheckboxGroup', CheckboxGroup)
  app.component('TsSwitch', Switch)

  // 数据组件
  app.component('TsTable', Table)
  app.component('TsPagination', Pagination)

  // 反馈组件
  app.component('TsDialog', Dialog)
  app.component('TsTooltip', Tooltip)

  // 布局组件
  app.component('TsContainer', Container)
  app.component('TsHeader', Header)
  app.component('TsAside', Aside)
  app.component('TsMain', Main)
  app.component('TsFooter', Footer)
  app.component('TsRow', Row)
  app.component('TsCol', Col)

  // 函数式 API
  app.config.globalProperties.$message = message
  app.config.globalProperties.$notify = notification
}

/**
 * 默认导出 - 支持 app.use() 安装
 */
export default {
  install,
}
