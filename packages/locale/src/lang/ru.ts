/**
 * Русский языковой пакет
 */

export default {
  name: 'ru',

  confirm: 'ОК',
  cancel: 'Отмена',
  clear: 'Очистить',
  save: 'Сохранить',
  delete: 'Удалить',
  add: 'Добавить',
  edit: 'Редактировать',
  search: 'Поиск',
  reset: 'Сбросить',
  more: 'Ещё',
  less: 'Свернуть',
  close: 'Закрыть',
  ok: 'ОК',
  yes: 'Да',
  no: 'Нет',

  button: {
    text: 'Кнопка',
  },

  table: {
    empty: 'Нет данных',
    loading: 'Загрузка...',
    confirmFilter: 'Фильтр',
    resetFilter: 'Сбросить',
    clearFilter: 'Все',
    sumText: 'Сумма',
  },

  pagination: {
    total: 'Всего {total}',
    prev: 'Предыдущая',
    next: 'Следующая',
    sizes: '{sizes} / стр',
    jump: 'Перейти',
    page: 'стр',
  },

  select: {
    placeholder: 'Пожалуйста, выберите',
    noMatch: 'Нет совпадающих данных',
    noData: 'Нет данных',
    loading: 'Загрузка',
  },

  input: {
    placeholder: 'Пожалуйста, введите',
  },

  datePicker: {
    placeholder: 'Выберите дату',
    year: 'Год',
    month: 'Месяц',
    week: 'Неделя',
    weeks: {
      sun: 'Вс',
      mon: 'Пн',
      tue: 'Вт',
      wed: 'Ср',
      thu: 'Чт',
      fri: 'Пт',
      sat: 'Сб',
    },
    months: {
      jan: 'Янв',
      feb: 'Фев',
      mar: 'Мар',
      apr: 'Апр',
      may: 'Май',
      jun: 'Июн',
      jul: 'Июл',
      aug: 'Авг',
      sep: 'Сен',
      oct: 'Окт',
      nov: 'Ноя',
      dec: 'Дек',
    },
  },

  dateTimePicker: {
    placeholder: 'Выберите дату и время',
  },

  timePicker: {
    placeholder: 'Выберите время',
  },

  form: {
    required: 'Обязательное поле',
  },

  upload: {
    tip: 'Поддерживает форматы {types} до {size}MB',
  },

  dialog: {
    close: 'Закрыть',
  },

  drawer: {
    close: 'Закрыть',
  },

  message: {
    close: 'Закрыть',
  },

  notification: {
    title: 'Уведомление',
    close: 'Закрыть',
  },

  messagebox: {
    confirm: 'ОК',
    cancel: 'Отмена',
    close: 'Закрыть',
    alertTitle: 'Предупреждение',
  },

  tree: {
    empty: 'Нет данных',
  },

  cascader: {
    placeholder: 'Пожалуйста, выберите',
    noMatch: 'Нет совпадающих данных',
  },

  transfer: {
    titles: ['Список 1', 'Список 2'],
    filterPlaceholder: 'Введите ключевое слово',
    noMatch: 'Нет совпадающих данных',
    noData: 'Нет данных',
  },
} as const
