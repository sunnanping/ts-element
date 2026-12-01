/**
 * Vue 3 GlobalComponents 类型扩展
 * 让 template 中写 <TsButton> 等全局注册组件有自动补全 + 类型检查
 *
 * 注：本文件仅声明类型，不参与运行时逻辑。
 * 组件实际通过 index.ts 中的 install() 函数注册到 Vue App。
 */
import type {
  Button, Icon, Input, Form, FormItem, Select, Radio, RadioGroup,
  Checkbox, CheckboxGroup, Switch, Slider, TimePicker, Autocomplete,
  TreeSelect, Table, Pagination, Dialog, Tooltip, Container, Header,
  Aside, Main, Footer, Row, Col, Dropdown, DropdownMenu, DropdownItem,
  Tabs, TabPane, Breadcrumb, BreadcrumbItem, Steps, Step, Avatar, Badge,
  Progress, Tag, Scrollbar, Space, Link, Drawer, Collapse, CollapseItem,
  Empty, Result, Timeline, TimelineItem, Divider, InputNumber, Rate,
  ColorPicker, Descriptions, DescriptionsItem, Skeleton, SkeletonItem,
  Cascader, Tree, TreeItem, Transfer, DatePicker, ConfigProvider,
  Carousel, CarouselItem, Backtop, Calendar, Upload, Alert, Popconfirm,
  Popover, Menu, MenuItem, SubMenu, Watermark, Affix, Anchor, AnchorLink,
  Segmented, DateTimePicker, TimeSelect, Statistic, PageHeader, SelectV2,
  TreeV2, TableV2, InputTag, Tour, Splitter, SplitterPane, SplitterBar, Card, Image,
  Mention, InputOTP,
  Typography, Text, Title, Paragraph, Border, Color, ColorPickerPanel,
  DatePickerPanel, InfiniteScroll, ResizeObserver,
} from './index'

declare module 'vue' {
  export interface GlobalComponents {
    TsButton: typeof Button
    TsIcon: typeof Icon
    TsInput: typeof Input
    TsForm: typeof Form
    TsFormItem: typeof FormItem
    TsSelect: typeof Select
    TsRadio: typeof Radio
    TsRadioGroup: typeof RadioGroup
    TsCheckbox: typeof Checkbox
    TsCheckboxGroup: typeof CheckboxGroup
    TsSwitch: typeof Switch
    TsSlider: typeof Slider
    TsTimePicker: typeof TimePicker
    TsAutocomplete: typeof Autocomplete
    TsTreeSelect: typeof TreeSelect
    TsTable: typeof Table
    TsPagination: typeof Pagination
    TsDialog: typeof Dialog
    TsTooltip: typeof Tooltip
    TsCard: typeof Card
    TsImage: typeof Image
    TsContainer: typeof Container
    TsHeader: typeof Header
    TsAside: typeof Aside
    TsMain: typeof Main
    TsFooter: typeof Footer
    TsRow: typeof Row
    TsCol: typeof Col
    TsDropdown: typeof Dropdown
    TsDropdownMenu: typeof DropdownMenu
    TsDropdownItem: typeof DropdownItem
    TsTabs: typeof Tabs
    TsTabPane: typeof TabPane
    TsBreadcrumb: typeof Breadcrumb
    TsBreadcrumbItem: typeof BreadcrumbItem
    TsSteps: typeof Steps
    TsStep: typeof Step
    TsAvatar: typeof Avatar
    TsBadge: typeof Badge
    TsProgress: typeof Progress
    TsTag: typeof Tag
    TsScrollbar: typeof Scrollbar
    TsSpace: typeof Space
    TsLink: typeof Link
    TsDrawer: typeof Drawer
    TsCollapse: typeof Collapse
    TsCollapseItem: typeof CollapseItem
    TsEmpty: typeof Empty
    TsResult: typeof Result
    TsTimeline: typeof Timeline
    TsTimelineItem: typeof TimelineItem
    TsDivider: typeof Divider
    TsInputNumber: typeof InputNumber
    TsRate: typeof Rate
    TsColorPicker: typeof ColorPicker
    TsDescriptions: typeof Descriptions
    TsDescriptionsItem: typeof DescriptionsItem
    TsSkeleton: typeof Skeleton
    TsSkeletonItem: typeof SkeletonItem
    TsCascader: typeof Cascader
    TsTree: typeof Tree
    TsTreeItem: typeof TreeItem
    TsTransfer: typeof Transfer
    TsDatePicker: typeof DatePicker
    TsConfigProvider: typeof ConfigProvider
    TsCarousel: typeof Carousel
    TsCarouselItem: typeof CarouselItem
    TsBacktop: typeof Backtop
    TsCalendar: typeof Calendar
    TsUpload: typeof Upload
    TsAlert: typeof Alert
    TsPopconfirm: typeof Popconfirm
    TsPopover: typeof Popover
    TsMenu: typeof Menu
    TsMenuItem: typeof MenuItem
    TsSubMenu: typeof SubMenu
    TsWatermark: typeof Watermark
    TsAffix: typeof Affix
    TsAnchor: typeof Anchor
    TsAnchorLink: typeof AnchorLink
    TsSegmented: typeof Segmented
    TsDateTimePicker: typeof DateTimePicker
    TsTimeSelect: typeof TimeSelect
    TsStatistic: typeof Statistic
    TsPageHeader: typeof PageHeader
    TsSelectV2: typeof SelectV2
    TsTreeV2: typeof TreeV2
    TsTableV2: typeof TableV2
    TsInputTag: typeof InputTag
    TsMention: typeof Mention
    TsInputOTP: typeof InputOTP
    TsTour: typeof Tour
    TsSplitter: typeof Splitter
    TsSplitterPane: typeof SplitterPane
    TsSplitterBar: typeof SplitterBar
    TsTypography: typeof Typography
    TsText: typeof Text
    TsTitle: typeof Title
    TsParagraph: typeof Paragraph
    TsBorder: typeof Border
    TsColor: typeof Color
    TsColorPickerPanel: typeof ColorPickerPanel
    TsDatePickerPanel: typeof DatePickerPanel
    TsInfiniteScroll: typeof InfiniteScroll
    TsResizeObserver: typeof ResizeObserver
  }
}
