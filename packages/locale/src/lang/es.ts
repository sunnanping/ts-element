/**
 * Paquete de idioma español
 */

export default {
  name: 'es',

  confirm: 'Aceptar',
  cancel: 'Cancelar',
  clear: 'Limpiar',
  save: 'Guardar',
  delete: 'Eliminar',
  add: 'Añadir',
  edit: 'Editar',
  search: 'Buscar',
  reset: 'Restablecer',
  more: 'Más',
  less: 'Contraer',
  close: 'Cerrar',
  ok: 'OK',
  yes: 'Sí',
  no: 'No',

  button: {
    text: 'Botón',
  },

  table: {
    empty: 'Sin datos',
    loading: 'Cargando...',
    confirmFilter: 'Filtrar',
    resetFilter: 'Restablecer',
    clearFilter: 'Todos',
    sumText: 'Total',
  },

  pagination: {
    total: 'Total {total}',
    prev: 'Anterior',
    next: 'Siguiente',
    sizes: '{sizes} / página',
    jump: 'Ir a',
    page: 'página',
  },

  select: {
    placeholder: 'Seleccione',
    noMatch: 'Sin datos coincidentes',
    noData: 'Sin datos',
    loading: 'Cargando',
  },

  input: {
    placeholder: 'Ingrese',
  },

  datePicker: {
    placeholder: 'Seleccionar fecha',
    year: 'Año',
    month: 'Mes',
    week: 'Semana',
    weeks: {
      sun: 'Dom',
      mon: 'Lun',
      tue: 'Mar',
      wed: 'Mié',
      thu: 'Jue',
      fri: 'Vie',
      sat: 'Sáb',
    },
    months: {
      jan: 'Ene',
      feb: 'Feb',
      mar: 'Mar',
      apr: 'Abr',
      may: 'May',
      jun: 'Jun',
      jul: 'Jul',
      aug: 'Ago',
      sep: 'Sep',
      oct: 'Oct',
      nov: 'Nov',
      dec: 'Dic',
    },
  },

  dateTimePicker: {
    placeholder: 'Seleccionar fecha y hora',
  },

  timePicker: {
    placeholder: 'Seleccionar hora',
  },

  form: {
    required: 'Obligatorio',
  },

  upload: {
    tip: 'Admite formatos {types} hasta {size}MB',
  },

  dialog: {
    close: 'Cerrar',
  },

  drawer: {
    close: 'Cerrar',
  },

  message: {
    close: 'Cerrar',
  },

  notification: {
    title: 'Notificación',
    close: 'Cerrar',
  },

  messagebox: {
    confirm: 'Aceptar',
    cancel: 'Cancelar',
    close: 'Cerrar',
    alertTitle: 'Advertencia',
  },

  tree: {
    empty: 'Sin datos',
  },

  cascader: {
    placeholder: 'Seleccione',
    noMatch: 'Sin datos coincidentes',
  },

  transfer: {
    titles: ['Lista 1', 'Lista 2'],
    filterPlaceholder: 'Ingrese palabra clave',
    noMatch: 'Sin datos coincidentes',
    noData: 'Sin datos',
  },
} as const
