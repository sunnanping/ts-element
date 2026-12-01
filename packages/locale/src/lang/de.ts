/**
 * Deutsche Sprachpaket
 */

export default {
  name: 'de',

  confirm: 'OK',
  cancel: 'Abbrechen',
  clear: 'Leeren',
  save: 'Speichern',
  delete: 'Löschen',
  add: 'Hinzufügen',
  edit: 'Bearbeiten',
  search: 'Suchen',
  reset: 'Zurücksetzen',
  more: 'Mehr',
  less: 'Einklappen',
  close: 'Schließen',
  ok: 'OK',
  yes: 'Ja',
  no: 'Nein',

  button: {
    text: 'Schaltfläche',
  },

  table: {
    empty: 'Keine Daten',
    loading: 'Laden...',
    confirmFilter: 'Filtern',
    resetFilter: 'Zurücksetzen',
    clearFilter: 'Alle',
    sumText: 'Summe',
  },

  pagination: {
    total: 'Gesamt {total}',
    prev: 'Vorherige',
    next: 'Nächste',
    sizes: '{sizes} / Seite',
    jump: 'Springen zu',
    page: 'Seite',
  },

  select: {
    placeholder: 'Bitte wählen',
    noMatch: 'Keine passenden Daten',
    noData: 'Keine Daten',
    loading: 'Laden',
  },

  input: {
    placeholder: 'Bitte eingeben',
  },

  datePicker: {
    placeholder: 'Datum wählen',
    year: 'Jahr',
    month: 'Monat',
    week: 'Woche',
    weeks: {
      sun: 'So',
      mon: 'Mo',
      tue: 'Di',
      wed: 'Mi',
      thu: 'Do',
      fri: 'Fr',
      sat: 'Sa',
    },
    months: {
      jan: 'Jan',
      feb: 'Feb',
      mar: 'Mär',
      apr: 'Apr',
      may: 'Mai',
      jun: 'Jun',
      jul: 'Jul',
      aug: 'Aug',
      sep: 'Sep',
      oct: 'Okt',
      nov: 'Nov',
      dec: 'Dez',
    },
  },

  dateTimePicker: {
    placeholder: 'Datum und Zeit wählen',
  },

  timePicker: {
    placeholder: 'Zeit wählen',
  },

  form: {
    required: 'Erforderlich',
  },

  upload: {
    tip: 'Unterstützt {types}-Formate bis {size}MB',
  },

  dialog: {
    close: 'Schließen',
  },

  drawer: {
    close: 'Schließen',
  },

  message: {
    close: 'Schließen',
  },

  notification: {
    title: 'Benachrichtigung',
    close: 'Schließen',
  },

  messagebox: {
    confirm: 'OK',
    cancel: 'Abbrechen',
    close: 'Schließen',
    alertTitle: 'Warnung',
  },

  tree: {
    empty: 'Keine Daten',
  },

  cascader: {
    placeholder: 'Bitte wählen',
    noMatch: 'Keine passenden Daten',
  },

  transfer: {
    titles: ['Liste 1', 'Liste 2'],
    filterPlaceholder: 'Schlüsselwort eingeben',
    noMatch: 'Keine passenden Daten',
    noData: 'Keine Daten',
  },
} as const
