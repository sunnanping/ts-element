/**
 * 中文（简体）语言包
 */

export default {
  name: 'zh-cn',

  // 通用
  confirm: '确定',
  cancel: '取消',
  clear: '清空',
  save: '保存',
  delete: '删除',
  add: '添加',
  edit: '编辑',
  search: '搜索',
  reset: '重置',
  more: '更多',
  less: '收起',
  close: '关闭',
  ok: '好的',
  yes: '是',
  no: '否',

  // Button
  button: {
    text: '按钮',
  },

  // Table
  table: {
    empty: '暂无数据',
    loading: '加载中...',
    confirmFilter: '筛选',
    resetFilter: '重置',
    clearFilter: '全部',
    sumText: '合计',
  },

  // Pagination
  pagination: {
    total: '共 {total} 条',
    prev: '上一页',
    next: '下一页',
    sizes: '{sizes} 条/页',
    jump: '跳至',
    page: '页',
  },

  // Select
  select: {
    placeholder: '请选择',
    noMatch: '无匹配数据',
    noData: '无数据',
    loading: '加载中',
  },

  // Input
  input: {
    placeholder: '请输入',
  },

  // DatePicker
  datePicker: {
    placeholder: '请选择日期',
    year: '年',
    month: '月',
    week: '周',
    weeks: {
      sun: '日',
      mon: '一',
      tue: '二',
      wed: '三',
      thu: '四',
      fri: '五',
      sat: '六',
    },
    months: {
      jan: '一月',
      feb: '二月',
      mar: '三月',
      apr: '四月',
      may: '五月',
      jun: '六月',
      jul: '七月',
      aug: '八月',
      sep: '九月',
      oct: '十月',
      nov: '十一月',
      dec: '十二月',
    },
  },

  // DateTimePicker
  dateTimePicker: {
    placeholder: '请选择日期时间',
  },

  // TimePicker
  timePicker: {
    placeholder: '请选择时间',
  },

  // Form
  form: {
    required: '必填项',
  },

  // Upload
  upload: {
    tip: '支持 {size}MB 以下的 {types} 格式',
  },

  // Dialog
  dialog: {
    close: '关闭',
  },

  // Drawer
  drawer: {
    close: '关闭',
  },

  // Message
  message: {
    close: '关闭',
  },

  // Notification
  notification: {
    title: '通知',
    close: '关闭',
  },

  // MessageBox
  messagebox: {
    confirm: '确定',
    cancel: '取消',
    close: '关闭',
    alertTitle: '提示',
  },

  // Tree
  tree: {
    empty: '暂无数据',
  },

  // Cascader
  cascader: {
    placeholder: '请选择',
    noMatch: '无匹配数据',
  },

  // Transfer
  transfer: {
    titles: ['列表 1', '列表 2'],
    filterPlaceholder: '请输入搜索内容',
    noMatch: '无匹配数据',
    noData: '无数据',
  },
} as const

export type Locale = typeof import('./zh-cn').default
