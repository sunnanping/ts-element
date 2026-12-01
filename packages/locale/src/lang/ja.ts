/**
 * 日本語（日本）言語パック
 */

export default {
  name: 'ja',

  confirm: '確認',
  cancel: 'キャンセル',
  clear: 'クリア',
  save: '保存',
  delete: '削除',
  add: '追加',
  edit: '編集',
  search: '検索',
  reset: 'リセット',
  more: 'もっと',
  less: '折りたたむ',
  close: '閉じる',
  ok: 'OK',
  yes: 'はい',
  no: 'いいえ',

  button: {
    text: 'ボタン',
  },

  table: {
    empty: 'データなし',
    loading: '読み込み中...',
    confirmFilter: 'フィルタ',
    resetFilter: 'リセット',
    clearFilter: 'すべて',
    sumText: '合計',
  },

  pagination: {
    total: '{total} 件中',
    prev: '前へ',
    next: '次へ',
    sizes: '{sizes} 件/ページ',
    jump: 'ジャンプ',
    page: 'ページ',
  },

  select: {
    placeholder: '選択してください',
    noMatch: '一致するデータがありません',
    noData: 'データなし',
    loading: '読み込み中',
  },

  input: {
    placeholder: '入力してください',
  },

  datePicker: {
    placeholder: '日付を選択',
    year: '年',
    month: '月',
    week: '週',
    weeks: {
      sun: '日',
      mon: '月',
      tue: '火',
      wed: '水',
      thu: '木',
      fri: '金',
      sat: '土',
    },
    months: {
      jan: '1月',
      feb: '2月',
      mar: '3月',
      apr: '4月',
      may: '5月',
      jun: '6月',
      jul: '7月',
      aug: '8月',
      sep: '9月',
      oct: '10月',
      nov: '11月',
      dec: '12月',
    },
  },

  dateTimePicker: {
    placeholder: '日時を選択',
  },

  timePicker: {
    placeholder: '時間を選択',
  },

  form: {
    required: '必須項目',
  },

  upload: {
    tip: '{size}MB 以下の {types} 形式に対応',
  },

  dialog: {
    close: '閉じる',
  },

  drawer: {
    close: '閉じる',
  },

  message: {
    close: '閉じる',
  },

  notification: {
    title: '通知',
    close: '閉じる',
  },

  messagebox: {
    confirm: '確認',
    cancel: 'キャンセル',
    close: '閉じる',
    alertTitle: '警告',
  },

  tree: {
    empty: 'データなし',
  },

  cascader: {
    placeholder: '選択してください',
    noMatch: '一致するデータがありません',
  },

  transfer: {
    titles: ['リスト 1', 'リスト 2'],
    filterPlaceholder: '検索キーワードを入力',
    noMatch: '一致するデータがありません',
    noData: 'データなし',
  },
} as const
