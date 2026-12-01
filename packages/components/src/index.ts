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

import { Slider } from './slider'
export { Slider } from './slider'
export type { SliderProps, SliderEmits, SliderMark, SliderMarks } from './slider'

import { TimePicker } from './time-picker'
export { TimePicker } from './time-picker'
export type { TimePickerProps, TimePickerEmits } from './time-picker'

import { Autocomplete } from './autocomplete'
export { Autocomplete } from './autocomplete'
export type { AutocompleteProps, AutocompleteEmits, AutocompleteSuggestion, AutocompleteSuggestionItem } from './autocomplete'

import { TreeSelect } from './tree-select'
export { TreeSelect } from './tree-select'
export type { TreeSelectProps, TreeSelectEmits, TreeSelectNodeData, TreeSelectPropsConfig } from './tree-select'

// 卡片
import { Card } from './card'
export { Card } from './card'
export type { CardProps, CardShadow } from './card'

// 图片
import { Image } from './image'
export { Image } from './image'
export type { ImageProps, ImageFit, ImageEmits } from './image'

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

// ========== 新增组件 ==========

// 下拉菜单
import { Dropdown, DropdownMenu, DropdownItem } from './dropdown'
export { Dropdown, DropdownMenu, DropdownItem } from './dropdown'
export type { DropdownProps, DropdownEmits, DropdownTrigger, DropdownPlacement, DropdownCommand } from './dropdown'

// 标签页
import { Tabs, TabPane } from './tabs'
export { Tabs, TabPane } from './tabs'
export type { TabsProps, TabsEmits, TabsType, TabPaneContext } from './tabs'

// 面包屑
import { Breadcrumb, BreadcrumbItem } from './breadcrumb'
export { Breadcrumb, BreadcrumbItem } from './breadcrumb'

// 步骤条
import { Steps, Step } from './steps'
export { Steps, Step } from './steps'
export type { StepsProps, StepProps, StepsDirection, StepStatus } from './steps'

// 头像
import { Avatar } from './avatar'
export { Avatar } from './avatar'
export type { AvatarProps, AvatarShape, AvatarSize } from './avatar'

// 徽标
import { Badge } from './badge'
export { Badge } from './badge'
export type { BadgeProps, BadgeType } from './badge'

// 进度条
import { Progress } from './progress'
export { Progress } from './progress'
export type { ProgressProps, ProgressType, ProgressStatus } from './progress'

// 标签
import { Tag } from './tag'
export { Tag } from './tag'
export type { TagProps, TagEmits, TagType, TagEffect, TagSize } from './tag'

// 滚动条
import { Scrollbar } from './scrollbar'
export { Scrollbar } from './scrollbar'
export type { ScrollbarProps } from './scrollbar'

// 间距
import { Space } from './space'
export { Space } from './space'
export type { SpaceProps, SpaceDirection, SpaceSize, SpaceAlignment } from './space'

// 链接
import { Link } from './link'
export { Link } from './link'
export type { LinkProps, LinkEmits, LinkType, LinkUnderline } from './link'

// 抽屉
import { Drawer } from './drawer'
export { Drawer } from './drawer'
export type { DrawerProps, DrawerEmits, DrawerDirection, DrawerSize } from './drawer'

// 消息弹框（函数式）
import { alert, confirm, prompt, installMessageBox } from './messagebox'
export { alert, confirm, prompt } from './messagebox'
export type { MessageBoxOptions, MessageBoxData, MessageBoxType, MessageBoxIconType } from './messagebox'

// 折叠面板
import { Collapse, CollapseItem } from './collapse'
export { Collapse, CollapseItem } from './collapse'
export type { CollapseProps, CollapseEmits, CollapseItemProps, CollapseContext } from './collapse'

// 空状态
import { Empty } from './empty'
export { Empty } from './empty'
export type { EmptyProps } from './empty'

// 结果页
import { Result } from './result'
export { Result } from './result'
export type { ResultProps, ResultIconType } from './result'

// 时间线
import { Timeline, TimelineItem } from './timeline'
export { Timeline, TimelineItem } from './timeline'
export type { TimelineDirection, TimelineMode, TimelineItemType, TimelineContext } from './timeline'

// 分割线
import { Divider } from './divider'
export { Divider } from './divider'
export type { DividerProps, DividerDirection, DividerContentPosition } from './divider'

// 数字输入框
import { InputNumber } from './input-number'
export { InputNumber } from './input-number'
export type { InputNumberProps, InputNumberEmits, InputNumberSize, InputNumberControlsPosition } from './input-number'

// 评分
import { Rate } from './rate'
export { Rate } from './rate'
export type { RateProps, RateEmits, RateSize } from './rate'

// 颜色选择器
import { ColorPicker, PRESET_COLORS } from './color-picker'
export { ColorPicker, PRESET_COLORS } from './color-picker'
export type { ColorPickerProps, ColorPickerEmits, ColorPickerSize, ColorFormat } from './color-picker'

// 描述列表
import { Descriptions, DescriptionsItem } from './descriptions'
export { Descriptions, DescriptionsItem } from './descriptions'
export type {
  DescriptionsProps,
  DescriptionsItemProps,
  DescriptionsDirection,
  DescriptionsSize,
  DescriptionsContext,
} from './descriptions'

// 骨架屏
import { Skeleton, SkeletonItem } from './skeleton'
export { Skeleton, SkeletonItem } from './skeleton'
export type { SkeletonProps, SkeletonItemProps, SkeletonItemVariant, SkeletonContext } from './skeleton'

// 级联选择器
import { Cascader } from './cascader'
export { Cascader } from './cascader'
export type { CascaderProps, CascaderEmits, CascaderOption, CascaderPropsConfig, CascaderSize } from './cascader'

// 树形控件
import { Tree, TreeItem } from './tree'
export { Tree, TreeItem } from './tree'
export type {
  TreeProps,
  TreeNodeData,
  TreePropsConfig,
  TreeEmits,
  TreeContext,
} from './tree'

// 穿梭框
import { Transfer } from './transfer'
export { Transfer } from './transfer'
export type { TransferProps, TransferEmits, TransferItem, TransferTargetOrder } from './transfer'

// 日期选择器
import { DatePicker } from './date-picker'
export { DatePicker } from './date-picker'
export type {
  DatePickerProps,
  DatePickerEmits,
  DatePickerType,
  DatePickerShortcut,
} from './date-picker'

// 全局配置
import { ConfigProvider, installConfigProvider } from './config-provider'
export { ConfigProvider, installConfigProvider, useConfig, ConfigProviderKey } from './config-provider'
export type { ConfigProviderProps, ConfigSize, ConfigProviderContext } from './config-provider'

// 轮播
import { Carousel, CarouselItem, installCarousel } from './carousel'
export { Carousel, CarouselItem, installCarousel } from './carousel'
export type { CarouselProps, CarouselEmits, CarouselArrow, CarouselIndicatorPosition } from './carousel'

// 回到顶部
import { Backtop, installBacktop } from './backtop'
export { Backtop, installBacktop } from './backtop'
export type { BacktopProps, BacktopEmits } from './backtop'

// 日历
import { Calendar, installCalendar } from './calendar'
export { Calendar, installCalendar } from './calendar'
export type { CalendarProps, CalendarEmits, CalendarFirstDay } from './calendar'

// 上传
import { Upload, installUpload } from './upload'
export { Upload, installUpload } from './upload'
export type { UploadProps, UploadEmits, UploadFile, UploadHttpMethod } from './upload'

// 指令
import { vLoading, vInfiniteScroll, installDirectives } from './directives'
export { vLoading, vInfiniteScroll, installDirectives } from './directives'

// ============ 新增组件 v2 ============

// 提示
import { Alert } from './alert'
export { Alert } from './alert'
export type { AlertProps, AlertType, AlertEmits } from './alert'

// 气泡确认框
import { Popconfirm } from './popconfirm'
export { Popconfirm } from './popconfirm'
export type { PopconfirmProps, PopconfirmPlacement, PopconfirmButtonType, PopconfirmEmits } from './popconfirm'

// 弹出框
import { Popover } from './popover'
export { Popover } from './popover'
export type { PopoverProps, PopoverPlacement, PopoverTrigger, PopoverEmits } from './popover'

// 菜单
import { Menu, MenuItem, SubMenu, installMenu } from './menu'
export { Menu, MenuItem, SubMenu, installMenu } from './menu'
export type { MenuProps, MenuMode, MenuContext, MenuEmits } from './menu'
export type { MenuItemProps } from './menu'
export type { SubMenuProps } from './menu'

// 水印
import { Watermark, installWatermark } from './watermark'
export { Watermark, installWatermark } from './watermark'
export type { WatermarkProps, WatermarkFont } from './watermark'

// 固钉
import { Affix, installAffix } from './affix'
export { Affix, installAffix } from './affix'
export type { AffixProps, AffixEmits } from './affix'

// 锚点
import { Anchor, AnchorLink, installAnchor } from './anchor'
export { Anchor, AnchorLink, installAnchor } from './anchor'
export type { AnchorProps, AnchorEmits, AnchorContext } from './anchor'
export type { AnchorLinkProps } from './anchor'

// 分段控制器
import { Segmented, installSegmented } from './segmented'
export { Segmented, installSegmented } from './segmented'
export type { SegmentedProps, SegmentedEmits, SegmentedSize, SegmentedOption } from './segmented'

// 日期时间选择器
import { DateTimePicker, installDateTimePicker } from './date-time-picker'
export { DateTimePicker, installDateTimePicker } from './date-time-picker'
export type { DateTimePickerProps, DateTimePickerEmits } from './date-time-picker'

// 时间选择器（范围生成）
import { TimeSelect, installTimeSelect } from './time-select'
export { TimeSelect, installTimeSelect } from './time-select'
export type { TimeSelectProps, TimeSelectEmits } from './time-select'

// 统计组件
import { Statistic, installStatistic } from './statistic'
export { Statistic, installStatistic } from './statistic'
export type { StatisticProps } from './statistic'

// 页头
import { PageHeader, installPageHeader } from './page-header'
export { PageHeader, installPageHeader } from './page-header'
export type { PageHeaderProps, PageHeaderEmits, PageHeaderTag, PageHeaderBreadcrumbItem } from './page-header'

// 虚拟化选择器
import { SelectV2 } from './select-v2'
export { SelectV2 } from './select-v2'
export type { SelectV2Props, SelectV2Emits } from './select-v2'

// 虚拟化树
import { TreeV2 } from './tree-v2'
export { TreeV2 } from './tree-v2'
export type { TreeV2Props, TreeV2Emits, TreeV2NodeRow } from './tree-v2'

// 虚拟化表格
import { TableV2 } from './table-v2'
export { TableV2 } from './table-v2'
export type { TableV2Props } from './table-v2'

// 标签输入框
import { InputTag } from './input-tag'
export { InputTag } from './input-tag'
export type { InputTagProps, InputTagEmits } from './input-tag'

// 提及输入
import { Mention } from './mention'
export { Mention } from './mention'
export type { MentionProps } from './mention'

// 一次性验证码输入
import { InputOTP } from './input-otp'
export { InputOTP } from './input-otp'

// 漫游引导
import { Tour, installTour } from './tour'
export { Tour, installTour } from './tour'
export type { TourProps, TourEmits, TourStep, TourPlacement, TourOptions, TourHandler } from './tour'

// 分隔面板
import { Splitter, SplitterPane, SplitterBar, installSplitter } from './splitter'
export { Splitter, SplitterPane, SplitterBar, installSplitter } from './splitter'
export type { SplitterProps, SplitterPaneProps, SplitterLayout, SplitterSizePattern, SplitterContext, SplitterPaneContext } from './splitter'

// 排版
import { Typography, Text, Title, Paragraph, TypographyLink, installTypography } from './typography'
export { Typography, Text, Title, Paragraph, TypographyLink, installTypography } from './typography'
export type { TypographyProps, TextProps, TitleProps, ParagraphProps, TypographyLinkProps, TypographyType, TypographySize, TitleLevel, TextTag } from './typography'

// ============ 边缘组件 / Others ============

// 边框
import { Border, installBorder } from './border'
export { Border, installBorder } from './border'
export type { BorderProps, BorderDirection, BorderLineStyle, BorderEmits } from './border'

// 色块
import { Color, installColor } from './color'
export { Color, installColor } from './color'
export type { ColorProps, ColorEmits } from './color'

// 颜色选择面板
import { ColorPickerPanel, PANEL_PRESET_COLORS, installColorPickerPanel } from './color-picker-panel'
export { ColorPickerPanel, PANEL_PRESET_COLORS, installColorPickerPanel } from './color-picker-panel'
export type { ColorPickerPanelProps, ColorPickerPanelEmits } from './color-picker-panel'

// 日期选择面板
import { DatePickerPanel, installDatePickerPanel } from './date-picker-panel'
export { DatePickerPanel, installDatePickerPanel } from './date-picker-panel'
export type { DatePickerPanelProps, DatePickerPanelMode, DatePickerPanelEmits } from './date-picker-panel'

// 无限滚动（组件版）
import { InfiniteScroll, installInfiniteScroll } from './infinite-scroll'
export { InfiniteScroll, installInfiniteScroll } from './infinite-scroll'
export type { InfiniteScrollProps } from './infinite-scroll'

// ResizeObserver 组件
import { ResizeObserver, installResizeObserver } from './resize-observer'
export { ResizeObserver, installResizeObserver } from './resize-observer'
export type { ResizeObserverProps } from './resize-observer'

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

  app.component('TsSlider', Slider)
  app.component('TsTimePicker', TimePicker)
  app.component('TsAutocomplete', Autocomplete)
  app.component('TsTreeSelect', TreeSelect)

  // 数据组件
  app.component('TsTable', Table)
  app.component('TsPagination', Pagination)

  // 反馈组件
  app.component('TsDialog', Dialog)
  app.component('TsTooltip', Tooltip)

  // 卡片
  app.component('TsCard', Card)

  // 图片
  app.component('TsImage', Image)

  // 布局组件
  app.component('TsContainer', Container)
  app.component('TsHeader', Header)
  app.component('TsAside', Aside)
  app.component('TsMain', Main)
  app.component('TsFooter', Footer)
  app.component('TsRow', Row)
  app.component('TsCol', Col)

  // 下拉菜单
  app.component('TsDropdown', Dropdown)
  app.component('TsDropdownMenu', DropdownMenu)
  app.component('TsDropdownItem', DropdownItem)

  // 标签页
  app.component('TsTabs', Tabs)
  app.component('TsTabPane', TabPane)

  // 面包屑
  app.component('TsBreadcrumb', Breadcrumb)
  app.component('TsBreadcrumbItem', BreadcrumbItem)

  // 步骤条
  app.component('TsSteps', Steps)
  app.component('TsStep', Step)

  // 头像
  app.component('TsAvatar', Avatar)

  // 徽标
  app.component('TsBadge', Badge)

  // 进度条
  app.component('TsProgress', Progress)

  // 标签
  app.component('TsTag', Tag)

  // 滚动条
  app.component('TsScrollbar', Scrollbar)

  // 间距
  app.component('TsSpace', Space)

  // 链接
  app.component('TsLink', Link)

  // 抽屉
  app.component('TsDrawer', Drawer)

  // 折叠面板
  app.component('TsCollapse', Collapse)
  app.component('TsCollapseItem', CollapseItem)

  // 空状态
  app.component('TsEmpty', Empty)

  // 结果页
  app.component('TsResult', Result)

  // 时间线
  app.component('TsTimeline', Timeline)
  app.component('TsTimelineItem', TimelineItem)

  // 分割线
  app.component('TsDivider', Divider)

  // 数字输入框
  app.component('TsInputNumber', InputNumber)

  // 评分
  app.component('TsRate', Rate)

  // 颜色选择器
  app.component('TsColorPicker', ColorPicker)

  // 描述列表
  app.component('TsDescriptions', Descriptions)
  app.component('TsDescriptionsItem', DescriptionsItem)

  // 骨架屏
  app.component('TsSkeleton', Skeleton)
  app.component('TsSkeletonItem', SkeletonItem)

  // 级联选择器
  app.component('TsCascader', Cascader)

  // 树形控件
  app.component('TsTree', Tree)
  app.component('TsTreeItem', TreeItem)

  // 穿梭框
  app.component('TsTransfer', Transfer)

  // 日期选择器
  app.component('TsDatePicker', DatePicker)

  // 全局配置
  installConfigProvider(app)

  // 轮播
  installCarousel(app)

  // 回到顶部
  installBacktop(app)

  // 日历
  installCalendar(app)

  // 上传
  installUpload(app)

  // 提示
  app.component('TsAlert', Alert)

  // 气泡确认框
  app.component('TsPopconfirm', Popconfirm)

  // 弹出框
  app.component('TsPopover', Popover)

  // 指令
  installDirectives(app)

  // 菜单
  installMenu(app)

  // 水印
  installWatermark(app)

  // 固钉
  installAffix(app)

  // 锚点
  installAnchor(app)

  // 分段控制器
  installSegmented(app)

  // 日期时间选择器
  app.component('TsDateTimePicker', DateTimePicker)

  // 时间选择器
  app.component('TsTimeSelect', TimeSelect)

  // 统计组件
  app.component('TsStatistic', Statistic)

  // 页头
  app.component('TsPageHeader', PageHeader)

  // 漫游引导
  installTour(app)

  // 分隔面板
  installSplitter(app)

  // 排版
  installTypography(app)

  // 边缘组件 / Others
  installBorder(app)
  installColor(app)
  installColorPickerPanel(app)
  installDatePickerPanel(app)
  installInfiniteScroll(app)
  installResizeObserver(app)

  // 虚拟化组件
  app.component('TsSelectV2', SelectV2)
  app.component('TsTreeV2', TreeV2)
  app.component('TsTableV2', TableV2)

  // 输入增强组件
  app.component('TsInputTag', InputTag)
  app.component('TsMention', Mention)
  app.component('TsInputOTP', InputOTP)

  // 函数式 API
  app.config.globalProperties.$message = message
  app.config.globalProperties.$notify = notification
  installMessageBox(app)
}

/**
 * 默认导出 - 支持 app.use() 安装
 */
export default {
  install,
}
