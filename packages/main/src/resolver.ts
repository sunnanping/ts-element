import type { ComponentResolver } from 'unplugin-vue-components'

// TSElement 组件名 → import 路径映射
// 规则: 所有 TsXxx 前缀 → import { Xxx } from 'ts-element-ui'
const nameMap: Record<string, string> = {
  // 简单组件
  TsButton: 'Button', TsIcon: 'Icon', TsLink: 'Link', TsSpace: 'Space',
  TsScrollbar: 'Scrollbar', TsContainer: 'Container',
  TsInput: 'Input', TsInputNumber: 'InputNumber', TsSelect: 'Select',
  TsAutocomplete: 'Autocomplete', TsCascader: 'Cascader', TsTreeSelect: 'TreeSelect',
  TsRadio: 'Radio', TsRadioGroup: 'RadioGroup', TsCheckbox: 'Checkbox',
  TsCheckboxGroup: 'CheckboxGroup', TsSwitch: 'Switch', TsSlider: 'Slider',
  TsTimePicker: 'TimePicker', TsTimeSelect: 'TimeSelect', TsDatePicker: 'DatePicker',
  TsDateTimePicker: 'DateTimePicker', TsRate: 'Rate', TsUpload: 'Upload',
  TsColorPicker: 'ColorPicker', TsColorPickerPanel: 'ColorPickerPanel',
  TsTransfer: 'Transfer', TsForm: 'Form', TsFormItem: 'FormItem',
  TsInputTag: 'InputTag', TsInputOTP: 'InputOTP', TsMention: 'Mention',
  TsSelectV2: 'SelectV2',
  TsTable: 'Table', TsTableV2: 'TableV2', TsPagination: 'Pagination',
  TsTag: 'Tag', TsProgress: 'Progress', TsBadge: 'Badge', TsAvatar: 'Avatar',
  TsSkeleton: 'Skeleton', TsEmpty: 'Empty', TsResult: 'Result',
  TsDescriptions: 'Descriptions', TsTimeline: 'Timeline', TsTree: 'Tree',
  TsTreeV2: 'TreeV2', TsImage: 'Image', TsCalendar: 'Calendar',
  TsCarousel: 'Carousel', TsSegmented: 'Segmented', TsStatistic: 'Statistic',
  TsCard: 'Card', TsBacktop: 'Backtop', TsDivider: 'Divider',
  TsSplitter: 'Splitter', TsTour: 'Tour', TsTypography: 'Typography',
  TsMenu: 'Menu', TsMenuItem: 'MenuItem', TsSubMenu: 'SubMenu',
  TsTabs: 'Tabs', TsTabPane: 'TabPane', TsBreadcrumb: 'Breadcrumb',
  TsBreadcrumbItem: 'BreadcrumbItem', TsSteps: 'Steps', TsStep: 'Step',
  TsDropdown: 'Dropdown', TsDropdownMenu: 'DropdownMenu', TsDropdownItem: 'DropdownItem',
  TsPageHeader: 'PageHeader', TsAffix: 'Affix', TsAnchor: 'Anchor',
  TsAnchorLink: 'AnchorLink',
  TsDialog: 'Dialog', TsDrawer: 'Drawer', TsTooltip: 'Tooltip',
  TsPopover: 'Popover', TsPopconfirm: 'Popconfirm', TsAlert: 'Alert',
  TsConfigProvider: 'ConfigProvider', TsBorder: 'Border', TsColor: 'Color',
  TsWatermark: 'Watermark',
}

export function TSElementResolver(): ComponentResolver {
  return {
    type: 'component',
    resolve(name) {
      if (name.startsWith('Ts')) {
        const mapped = nameMap[name]
        if (mapped) {
          return {
            name: mapped,
            from: 'ts-element-ui',
          }
        }
      }
    },
  }
}

export default TSElementResolver
