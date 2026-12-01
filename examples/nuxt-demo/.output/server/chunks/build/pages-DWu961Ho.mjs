import { defineComponent, ref, mergeProps, unref, withCtx, createTextVNode, toDisplayString, computed, h, reactive, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate } from 'vue/server-renderer';

const buttonProps = {
  /** 按钮类型 */
  type: {
    type: String,
    default: "default"
  },
  /** 按钮尺寸 */
  size: {
    type: String,
    default: "default"
  },
  /** 是否朴素按钮 */
  plain: {
    type: Boolean,
    default: false
  },
  /** 是否圆角按钮 */
  round: {
    type: Boolean,
    default: false
  },
  /** 是否圆形按钮 */
  circle: {
    type: Boolean,
    default: false
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean,
    default: false
  },
  /** 是否加载中 */
  loading: {
    type: Boolean,
    default: false
  },
  /** 图标（SVG 组件名或字符串） */
  icon: {
    type: [String, Object],
    default: ""
  },
  /** 自定义类名 */
  class: {
    type: [String, Array, Object],
    default: ""
  },
  /** 自定义样式 */
  style: {
    type: [String, Array, Object],
    default: ""
  },
  /** 原生 type 属性 */
  nativeType: {
    type: String,
    default: "button"
  },
  /** 是否显示文字（仅 circle 模式） */
  text: {
    type: Boolean,
    default: false
  }
};
const buttonEmits = {
  click: (event) => true
};
const Button = defineComponent({
  name: "TsButton",
  props: buttonProps,
  emits: buttonEmits,
  setup(props, { emit, slots, attrs }) {
    const classes = computed(() => [
      "ts-btn",
      {
        [`ts-btn--${props.type}`]: props.type !== "default",
        [`ts-btn--${props.size}`]: props.size !== "default",
        "ts-btn--plain": props.plain,
        "ts-btn--round": props.round,
        "ts-btn--circle": props.circle,
        "ts-btn--disabled": props.disabled,
        "ts-btn--loading": props.loading
      },
      props.class
    ]);
    const handleClick = (e) => {
      if (props.disabled || props.loading) return;
      emit("click", e);
    };
    return () => {
      const children = [];
      if (props.loading) {
        children.push(
          h("i", { class: ["ts-icon", "ts-btn__icon", "ts-icon-loading"] }, [
            h("svg", {
              viewBox: "0 0 1024 1024",
              width: "1em",
              height: "1em",
              fill: "currentColor"
            }, [
              h("path", {
                d: "M512 64a32 32 0 0 1 32 32v192a32 32 0 0 1-64 0V96a32 32 0 0 1 32-32z m0 640a32 32 0 0 1 32 32v192a32 32 0 0 1-64 0V736a32 32 0 0 1 32-32z m448-352a32 32 0 0 1-32 32H736a32 32 0 0 1 0-64h192a32 32 0 0 1 32 32z m-640 0a32 32 0 0 1-32 32H96a32 32 0 0 1 0-64h192a32 32 0 0 1 32 32z m112-288a32 32 0 0 1 44 12.4l96 166.3a32 32 0 1 1-56 32.2l-96-166.3A32 32 0 0 1 432 64z m256 448a32 32 0 0 1 44 12.4l96 166.3a32 32 0 1 1-56 32.2l-96-166.3A32 32 0 0 1 688 512z m32-320a32 32 0 0 1-12-44l96-166.3a32 32 0 1 1 56 32.2L732 180A32 32 0 0 1 720 192z m-448 448a32 32 0 0 1-12-44l96-166.3a32 32 0 1 1 56 32.2L284 628A32 32 0 0 1 272 640z",
                fill: "currentColor"
              })
            ])
          ])
        );
      } else if (props.icon) {
        children.push(h("i", { class: ["ts-icon", "ts-btn__icon", props.icon] }));
      }
      if (slots.default) {
        children.push(h("span", null, slots.default()));
      }
      return h(
        "button",
        {
          ...attrs,
          type: props.nativeType,
          class: classes.value,
          style: props.style,
          disabled: props.disabled || props.loading,
          onClick: handleClick
        },
        children
      );
    };
  }
});
const tableProps = {
  data: {
    type: Array,
    default: () => []
  },
  columns: {
    type: Array,
    default: () => []
  },
  border: {
    type: Boolean,
    default: false
  },
  stripe: {
    type: Boolean,
    default: false
  },
  size: {
    type: String,
    default: "default"
  },
  height: {
    type: [String, Number],
    default: void 0
  },
  maxHeight: {
    type: [String, Number],
    default: void 0
  },
  highlightCurrentRow: {
    type: Boolean,
    default: false
  },
  rowKey: {
    type: [String, Function],
    default: ""
  },
  rowStyle: {
    type: [Object, Function],
    default: void 0
  },
  rowClass: {
    type: [String, Function],
    default: void 0
  },
  emptyText: {
    type: String,
    default: "\u6682\u65E0\u6570\u636E"
  },
  showHeader: {
    type: Boolean,
    default: true
  },
  showSummary: {
    type: Boolean,
    default: false
  },
  summaryMethod: {
    type: Function,
    default: void 0
  },
  defaultSort: {
    type: Object,
    default: () => ({})
  },
  loading: {
    type: Boolean,
    default: false
  },
  loadingText: {
    type: String,
    default: "\u52A0\u8F7D\u4E2D"
  },
  fit: {
    type: Boolean,
    default: true
  },
  nativeScrollbar: {
    type: Boolean,
    default: true
  }
};
const Table = defineComponent({
  name: "TsTable",
  props: tableProps,
  emits: ["select", "select-all", "selection-change", "sort-change", "row-click", "row-dblclick", "current-change", "expand-change"],
  setup(props, { emit, slots }) {
    const currentRow = ref(null);
    const selectedRows = ref([]);
    const expandedRows = reactive(/* @__PURE__ */ new Set());
    const sortState = reactive({});
    const flatColumns = computed(() => {
      const flatten = (cols) => {
        const result = [];
        for (const col of cols) {
          if (col.children && col.children.length > 0) {
            result.push(...flatten(col.children));
          } else {
            result.push(col);
          }
        }
        return result;
      };
      return flatten(props.columns);
    });
    const getRowKey = (row, index) => {
      var _a;
      if (!props.rowKey) return index;
      if (typeof props.rowKey === "function") return props.rowKey(row);
      return String((_a = row[props.rowKey]) != null ? _a : index);
    };
    const handleRowClick = (row, index, event) => {
      emit("row-click", row, event, index);
      if (props.highlightCurrentRow) {
        currentRow.value = row;
        emit("current-change", row, null);
      }
    };
    const handleRowDblclick = (row, index, event) => {
      emit("row-dblclick", row, event, index);
    };
    const handleSelect = (row, val) => {
      const index = selectedRows.value.indexOf(row);
      if (val && index === -1) {
        selectedRows.value.push(row);
      } else if (!val && index !== -1) {
        selectedRows.value.splice(index, 1);
      }
      emit("select", selectedRows.value, row);
      emit("selection-change", selectedRows.value);
    };
    const handleSort = (column) => {
      var _a, _b;
      if (!column.sortable) return;
      if (column.prop) {
        sortState[column.prop] = sortState[column.prop] === "ascending" ? "descending" : "ascending";
      }
      emit("sort-change", { prop: (_a = column.prop) != null ? _a : "", order: sortState[(_b = column.prop) != null ? _b : ""] });
    };
    const toggleExpand = (row, index) => {
      const key = getRowKey(row, index);
      if (expandedRows.has(key)) {
        expandedRows.delete(key);
      } else {
        expandedRows.add(key);
      }
      emit("expand-change", row, Array.from(expandedRows));
    };
    const getCellValue = (row, column) => {
      if (!column.prop) return "";
      return row[column.prop];
    };
    const renderCell = (row, column, rowIndex) => {
      if (column.type === "index") {
        return h("span", null, rowIndex + 1);
      }
      if (column.type === "selection") {
        const checked = selectedRows.value.includes(row);
        return h("input", {
          type: "checkbox",
          checked,
          onChange: (e) => handleSelect(row, e.target.checked)
        });
      }
      if (column.type === "expand") {
        const key = getRowKey(row, rowIndex);
        const isExpanded = expandedRows.has(key);
        return h(
          "i",
          {
            class: ["ts-icon-ArrowRight", isExpanded && "is-reverse"],
            onClick: () => toggleExpand(row, rowIndex),
            role: "button",
            tabindex: 0
          },
          void 0
        );
      }
      if (column.formatter) {
        const result = column.formatter(row, column, getCellValue(row, column), rowIndex);
        return typeof result === "string" ? h("span", null, result) : result;
      }
      return h("span", null, getCellValue(row, column));
    };
    return () => {
      const cols = flatColumns.value;
      return h(
        "div",
        {
          class: [
            "ts-table",
            {
              "ts-table--border": props.border,
              "ts-table--stripe": props.stripe,
              [`ts-table--${props.size}`]: props.size !== "default",
              "ts-table--fit": props.fit
            }
          ],
          style: props.height !== void 0 ? { height: typeof props.height === "number" ? `${props.height}px` : props.height } : void 0
        },
        [
          // Loading mask
          props.loading ? h("div", { class: "ts-table__loading-mask" }, [
            h("div", { class: "ts-table__loading-spinner" }, [
              h("i", { class: "ts-icon-Loading ts-icon-loading" }),
              h("span", null, props.loadingText)
            ])
          ]) : null,
          // Table body
          h(
            "table",
            {
              class: "ts-table__inner",
              cellspacing: "0",
              cellpadding: "0"
            },
            [
              // Header
              props.showHeader ? h(
                "thead",
                { class: "ts-table__header" },
                h(
                  "tr",
                  null,
                  cols.map(
                    (col) => {
                      var _a, _b;
                      return h(
                        "th",
                        {
                          class: [
                            "ts-table__cell",
                            `ts-table__cell--${(_b = (_a = col.align) != null ? _a : col.headerAlign) != null ? _b : "left"}`,
                            col.sortable && "ts-table__cell--sortable",
                            col.class
                          ],
                          style: {
                            width: col.width !== void 0 ? typeof col.width === "number" ? `${col.width}px` : col.width : void 0,
                            minWidth: col.minWidth !== void 0 ? typeof col.minWidth === "number" ? `${col.minWidth}px` : col.minWidth : void 0
                          },
                          onClick: () => handleSort(col)
                        },
                        [
                          h("div", { class: "ts-table__cell-inner" }, [
                            col.label,
                            col.sortable && col.prop ? h(
                              "span",
                              {
                                class: [
                                  "ts-table__sort-caret",
                                  "ascending",
                                  sortState[col.prop] === "ascending" && "is-active"
                                ]
                              },
                              "\u25B2"
                            ) : null,
                            col.sortable && col.prop ? h(
                              "span",
                              {
                                class: [
                                  "ts-table__sort-caret",
                                  "descending",
                                  sortState[col.prop] === "descending" && "is-active"
                                ]
                              },
                              "\u25BC"
                            ) : null
                          ])
                        ]
                      );
                    }
                  )
                )
              ) : null,
              // Body
              h(
                "tbody",
                { class: "ts-table__body" },
                props.data.length === 0 ? h("tr", null, [
                  h("td", {
                    class: "ts-table__empty",
                    colspan: cols.length
                  }, [
                    h("div", { class: "ts-table__empty-text" }, props.emptyText)
                  ])
                ]) : props.data.map((row, index) => {
                  var _a, _b;
                  const key = getRowKey(row, index);
                  const rowStyle = props.rowStyle ? typeof props.rowStyle === "function" ? props.rowStyle(row, index) : props.rowStyle : void 0;
                  const rowClass = props.rowClass ? typeof props.rowClass === "function" ? props.rowClass(row, index) : props.rowClass : "";
                  const isCurrentRow = props.highlightCurrentRow && currentRow.value === row;
                  const isExpanded = expandedRows.has(key);
                  return [
                    h(
                      "tr",
                      {
                        key,
                        class: [
                          "ts-table__row",
                          props.stripe && index % 2 === 1 && "ts-table__row--stripe",
                          isCurrentRow && "ts-table__row--current",
                          rowClass
                        ],
                        style: rowStyle,
                        onClick: (e) => handleRowClick(row, index, e),
                        onDblclick: (e) => handleRowDblclick(row, index, e)
                      },
                      cols.map(
                        (col) => {
                          var _a2;
                          return h(
                            "td",
                            {
                              class: [
                                "ts-table__cell",
                                `ts-table__cell--${(_a2 = col.align) != null ? _a2 : "left"}`,
                                col.class
                              ]
                            },
                            [renderCell(row, col, index)]
                          );
                        }
                      )
                    ),
                    // Expand row
                    isExpanded ? h(
                      "tr",
                      { key: `${key}-expand` },
                      [
                        h("td", {
                          class: "ts-table__expand-wrapper",
                          colspan: cols.length
                        }, ((_b = (_a = slots.expand) == null ? void 0 : _a.call(slots, { row, index })) != null ? _b : []).filter(Boolean))
                      ]
                    ) : null
                  ];
                })
              ),
              // Summary
              props.showSummary ? h(
                "tfoot",
                { class: "ts-table__footer" },
                h(
                  "tr",
                  null,
                  cols.map((col, index) => {
                    var _a, _b;
                    const value = props.summaryMethod ? props.summaryMethod(cols, props.data, index) : "";
                    return h(
                      "td",
                      {
                        class: [
                          "ts-table__cell",
                          `ts-table__cell--${(_a = col.align) != null ? _a : "left"}`,
                          "ts-table__cell--summary"
                        ]
                      },
                      typeof value === "object" ? value[(_b = col.prop) != null ? _b : ""] : value
                    );
                  })
                )
              ) : null
            ]
          )
        ]
      );
    };
  }
});
const dialogProps = {
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ""
  },
  width: {
    type: [String, Number],
    default: "50%"
  },
  size: {
    type: String,
    default: "default"
  },
  top: {
    type: String,
    default: "15vh"
  },
  modal: {
    type: Boolean,
    default: true
  },
  showClose: {
    type: Boolean,
    default: true
  },
  closeOnClickModal: {
    type: Boolean,
    default: true
  },
  closeOnPressEscape: {
    type: Boolean,
    default: true
  },
  center: {
    type: Boolean,
    default: false
  },
  alignCenter: {
    type: Boolean,
    default: false
  },
  lockScroll: {
    type: Boolean,
    default: true
  },
  appendToBody: {
    type: Boolean,
    default: false
  },
  appendTo: {
    type: String,
    default: ""
  },
  beforeClose: {
    type: Function,
    default: void 0
  },
  draggable: {
    type: Boolean,
    default: false
  },
  customClass: {
    type: String,
    default: ""
  },
  fullscreen: {
    type: Boolean,
    default: false
  },
  destroyOnClose: {
    type: Boolean,
    default: false
  },
  modalClass: {
    type: String,
    default: ""
  },
  closeIcon: {
    type: [String, Object],
    default: ""
  },
  zIndex: {
    type: Number,
    default: void 0
  }
};
const dialogEmits = {
  "update:modelValue": (value) => true,
  open: () => true,
  opened: () => true,
  close: () => true,
  closed: () => true
};
const Dialog = defineComponent({
  name: "TsDialog",
  props: dialogProps,
  emits: dialogEmits,
  setup(props, { emit, slots }) {
    {
      return () => null;
    }
  }
});
const avatarProps = {
  src: {
    type: String,
    default: ""
  },
  size: {
    type: [String, Number],
    default: "default"
  },
  shape: {
    type: String,
    default: "circle"
  },
  icon: {
    type: String,
    default: ""
  },
  alt: {
    type: String,
    default: ""
  },
  fit: {
    type: String,
    default: "cover"
  }
};
const Avatar = defineComponent({
  name: "TsAvatar",
  props: avatarProps,
  setup(props, { slots }) {
    const hasError = ref(false);
    const hasImg = computed(() => !!props.src && !hasError.value);
    const computedSize = computed(() => {
      var _a;
      if (typeof props.size === "number") return `${props.size}px`;
      const map = { large: 40, default: 32, small: 24 };
      return `${(_a = map[props.size]) != null ? _a : 32}px`;
    });
    const handleError = () => {
      hasError.value = true;
    };
    return () => {
      var _a;
      const children = [];
      if (hasImg.value) {
        children.push(
          h("img", {
            class: "ts-avatar__img",
            src: props.src,
            alt: props.alt,
            style: { objectFit: props.fit },
            onError: handleError
          })
        );
      } else if (props.icon) {
        children.push(
          h("i", { class: ["ts-avatar__icon", props.icon] })
        );
      } else {
        children.push(
          h("span", { class: "ts-avatar__text" }, (_a = slots.default) == null ? void 0 : _a.call(slots))
        );
      }
      return h(
        "span",
        {
          class: [
            "ts-avatar",
            `ts-avatar--${props.shape}`,
            typeof props.size === "string" ? `ts-avatar--${props.size}` : ""
          ],
          style: {
            width: computedSize.value,
            height: computedSize.value,
            fontSize: `${Math.round(parseInt(computedSize.value) * 0.5)}px`
          }
        },
        children
      );
    };
  }
});
const progressProps = {
  percentage: {
    type: Number,
    default: 0,
    validator: (v) => v >= 0 && v <= 100
  },
  type: {
    type: String,
    default: "line"
  },
  status: {
    type: String,
    default: ""
  },
  strokeWidth: {
    type: Number,
    default: 6
  },
  textInside: {
    type: Boolean,
    default: false
  },
  showText: {
    type: Boolean,
    default: true
  },
  color: {
    type: [String, Array],
    default: ""
  },
  width: {
    type: Number,
    default: 126
  },
  strokeLinecap: {
    type: String,
    default: "round"
  }
};
const Progress = defineComponent({
  name: "TsProgress",
  props: progressProps,
  setup(props) {
    const clamped = computed(() => Math.max(0, Math.min(100, props.percentage)));
    const status = computed(() => {
      if (props.status) return props.status;
      if (clamped.value >= 100) return "success";
      return "";
    });
    const textColor = computed(() => {
      const map = {
        success: "#67C23A",
        exception: "#F56C6C",
        warning: "#E6A23C"
      };
      return map[status.value] || "#606266";
    });
    const barColor = computed(() => {
      if (props.color) return props.color;
      const map = {
        success: "#67C23A",
        exception: "#F56C6C",
        warning: "#E6A23C"
      };
      return map[status.value] || "#409EFF";
    });
    computed(() => {
      const r = 50;
      const c = 2 * Math.PI * r;
      if (props.type === "dashboard") {
        const strokeDashoffset2 = c - clamped.value / 100 * c * 0.5;
        return { r, c, offset: strokeDashoffset2, rotate: 135, len: c * 0.75 };
      }
      const strokeDashoffset = c - clamped.value / 100 * c;
      return { r, c, offset: strokeDashoffset, rotate: -90, len: c };
    });
    return () => {
      const cls = [
        "ts-progress",
        `ts-progress--${props.type}`,
        {
          [`ts-progress--${status.value}`]: !!status.value,
          "ts-progress--text-inside": props.textInside
        }
      ];
      if (props.type === "line") {
        const barInner = h("div", {
          class: "ts-progress-bar__inner",
          style: {
            width: `${clamped.value}%`,
            backgroundColor: typeof barColor.value === "string" ? barColor.value : void 0,
            borderStyle: props.strokeLinecap === "round" ? "none" : void 0
          }
        });
        const bar = h("div", {
          class: "ts-progress-bar",
          style: { height: `${props.strokeWidth}px` }
        }, [barInner]);
        const text = props.showText ? h(
          "div",
          {
            class: "ts-progress-text",
            style: { color: textColor.value }
          },
          `${clamped.value}%`
        ) : null;
        return h("div", { class: cls }, [
          props.textInside ? h("div", { class: "ts-progress-bar" }, [
            h("div", {
              class: "ts-progress-bar__inner",
              style: {
                width: `${clamped.value}%`,
                backgroundColor: typeof barColor.value === "string" ? barColor.value : void 0,
                height: `${props.strokeWidth}px`
              }
            }, [props.showText ? h("span", { class: "ts-progress-bar__innerText" }, `${clamped.value}%`) : null])
          ]) : bar,
          text
        ]);
      }
      const size = props.width;
      const strokeWidth = props.strokeWidth;
      const r = 50 - strokeWidth / 2;
      const c = 2 * Math.PI * r;
      const dashoffset = c - clamped.value / 100 * c;
      const rotate = props.type === "dashboard" ? 135 : -90;
      const circle = h("circle", {
        class: "ts-progress-circle__path",
        cx: 50,
        cy: 50,
        r,
        strokeWidth,
        fill: "none",
        strokeDasharray: c,
        strokeDashoffset: dashoffset,
        strokeLinecap: props.strokeLinecap,
        style: {
          stroke: typeof barColor.value === "string" ? barColor.value : "#409EFF",
          transform: `rotate(${rotate}deg)`,
          transformOrigin: "50% 50%"
        }
      });
      const track = h("circle", {
        class: "ts-progress-circle__track",
        cx: 50,
        cy: 50,
        r,
        strokeWidth,
        fill: "none",
        strokeDasharray: props.type === "dashboard" ? c * 0.75 : c,
        style: {
          transform: `rotate(${rotate}deg)`,
          transformOrigin: "50% 50%"
        }
      });
      const children = [track, circle];
      if (props.showText) {
        children.push(
          h(
            "span",
            {
              class: "ts-progress-circle__text",
              style: { color: textColor.value }
            },
            `${clamped.value}%`
          )
        );
      }
      return h(
        "div",
        { class: cls, style: { width: `${size}px`, height: `${size}px` } },
        [
          h(
            "svg",
            {
              class: "ts-progress-circle",
              viewBox: "0 0 100 100",
              width: size,
              height: size
            },
            children
          )
        ]
      );
    };
  }
});
const tagProps = {
  type: {
    type: String,
    default: "primary"
  },
  closable: {
    type: Boolean,
    default: false
  },
  effect: {
    type: String,
    default: "light"
  },
  size: {
    type: String,
    default: "default"
  },
  hit: {
    type: Boolean,
    default: false
  },
  color: {
    type: String,
    default: ""
  }
};
const tagEmits = {
  close: (e) => true
};
const Tag = defineComponent({
  name: "TsTag",
  props: tagProps,
  emits: tagEmits,
  setup(props, { emit, slots }) {
    const closed = ref(false);
    const customStyle = computed(() => {
      if (!props.color) return {};
      return { backgroundColor: props.color, borderColor: props.color };
    });
    const handleClose = (e) => {
      e.stopPropagation();
      closed.value = true;
      emit("close", e);
    };
    return () => {
      var _a;
      if (closed.value) return null;
      return h(
        "span",
        {
          class: [
            "ts-tag",
            `ts-tag--${props.type}`,
            `ts-tag--${props.effect}`,
            `ts-tag--${props.size}`,
            { "ts-tag--hit": props.hit }
          ],
          style: customStyle.value
        },
        [
          (_a = slots.default) == null ? void 0 : _a.call(slots),
          props.closable ? h("i", {
            class: "ts-tag__close",
            onClick: handleClose
          }, "\xD7") : null
        ]
      );
    };
  }
});
const zhCn = {
  name: "zh-cn",
  // 通用
  confirm: "\u786E\u5B9A",
  cancel: "\u53D6\u6D88",
  clear: "\u6E05\u7A7A",
  save: "\u4FDD\u5B58",
  delete: "\u5220\u9664",
  add: "\u6DFB\u52A0",
  edit: "\u7F16\u8F91",
  search: "\u641C\u7D22",
  reset: "\u91CD\u7F6E",
  more: "\u66F4\u591A",
  less: "\u6536\u8D77",
  close: "\u5173\u95ED",
  ok: "\u597D\u7684",
  yes: "\u662F",
  no: "\u5426",
  // Button
  button: {
    text: "\u6309\u94AE"
  },
  // Table
  table: {
    empty: "\u6682\u65E0\u6570\u636E",
    loading: "\u52A0\u8F7D\u4E2D...",
    confirmFilter: "\u7B5B\u9009",
    resetFilter: "\u91CD\u7F6E",
    clearFilter: "\u5168\u90E8",
    sumText: "\u5408\u8BA1"
  },
  // Pagination
  pagination: {
    total: "\u5171 {total} \u6761",
    prev: "\u4E0A\u4E00\u9875",
    next: "\u4E0B\u4E00\u9875",
    sizes: "{sizes} \u6761/\u9875",
    jump: "\u8DF3\u81F3",
    page: "\u9875"
  },
  // Select
  select: {
    placeholder: "\u8BF7\u9009\u62E9",
    noMatch: "\u65E0\u5339\u914D\u6570\u636E",
    noData: "\u65E0\u6570\u636E",
    loading: "\u52A0\u8F7D\u4E2D"
  },
  // Input
  input: {
    placeholder: "\u8BF7\u8F93\u5165"
  },
  // DatePicker
  datePicker: {
    placeholder: "\u8BF7\u9009\u62E9\u65E5\u671F",
    year: "\u5E74",
    month: "\u6708",
    week: "\u5468",
    weeks: {
      sun: "\u65E5",
      mon: "\u4E00",
      tue: "\u4E8C",
      wed: "\u4E09",
      thu: "\u56DB",
      fri: "\u4E94",
      sat: "\u516D"
    },
    months: {
      jan: "\u4E00\u6708",
      feb: "\u4E8C\u6708",
      mar: "\u4E09\u6708",
      apr: "\u56DB\u6708",
      may: "\u4E94\u6708",
      jun: "\u516D\u6708",
      jul: "\u4E03\u6708",
      aug: "\u516B\u6708",
      sep: "\u4E5D\u6708",
      oct: "\u5341\u6708",
      nov: "\u5341\u4E00\u6708",
      dec: "\u5341\u4E8C\u6708"
    }
  },
  // DateTimePicker
  dateTimePicker: {
    placeholder: "\u8BF7\u9009\u62E9\u65E5\u671F\u65F6\u95F4"
  },
  // TimePicker
  timePicker: {
    placeholder: "\u8BF7\u9009\u62E9\u65F6\u95F4"
  },
  // Form
  form: {
    required: "\u5FC5\u586B\u9879"
  },
  // Upload
  upload: {
    tip: "\u652F\u6301 {size}MB \u4EE5\u4E0B\u7684 {types} \u683C\u5F0F"
  },
  // Dialog
  dialog: {
    close: "\u5173\u95ED"
  },
  // Drawer
  drawer: {
    close: "\u5173\u95ED"
  },
  // Message
  message: {
    close: "\u5173\u95ED"
  },
  // Notification
  notification: {
    title: "\u901A\u77E5",
    close: "\u5173\u95ED"
  },
  // MessageBox
  messagebox: {
    confirm: "\u786E\u5B9A",
    cancel: "\u53D6\u6D88",
    close: "\u5173\u95ED",
    alertTitle: "\u63D0\u793A"
  },
  // Tree
  tree: {
    empty: "\u6682\u65E0\u6570\u636E"
  },
  // Cascader
  cascader: {
    placeholder: "\u8BF7\u9009\u62E9",
    noMatch: "\u65E0\u5339\u914D\u6570\u636E"
  },
  // Transfer
  transfer: {
    titles: ["\u5217\u8868 1", "\u5217\u8868 2"],
    filterPlaceholder: "\u8BF7\u8F93\u5165\u641C\u7D22\u5185\u5BB9",
    noMatch: "\u65E0\u5339\u914D\u6570\u636E",
    noData: "\u65E0\u6570\u636E"
  }
};
const messages = {
  "zh-cn": zhCn
};
reactive({
  locale: messages["zh-cn"],
  lang: "zh-cn"
});
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "index",
  __ssrInlineRender: true,
  setup(__props) {
    const count = ref(0);
    const show = ref(false);
    const columns = [
      { prop: "name", label: "Name" },
      { prop: "role", label: "Role" }
    ];
    const data = [
      { name: "Alice", role: "Engineer" },
      { name: "Bob", role: "Designer" }
    ];
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "p-8" }, _attrs))}><h1 class="text-2xl font-bold mb-4">TSElement Nuxt SSR Demo</h1>`);
      _push(ssrRenderComponent(unref(Button), {
        type: "primary",
        onClick: ($event) => count.value++
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`Clicked ${ssrInterpolate(count.value)} times`);
          } else {
            return [
              createTextVNode("Clicked " + toDisplayString(count.value) + " times", 1)
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(unref(Tag), { type: "success" }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`Server-side rendered \u2705`);
          } else {
            return [
              createTextVNode("Server-side rendered \u2705")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(unref(Progress), { percentage: 75 }, null, _parent));
      _push(ssrRenderComponent(unref(Avatar), null, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`A`);
          } else {
            return [
              createTextVNode("A")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(unref(Table), {
        columns,
        data,
        border: ""
      }, null, _parent));
      _push(ssrRenderComponent(unref(Dialog), {
        visible: show.value,
        "onUpdate:visible": ($event) => show.value = $event,
        title: "Client-only Dialog"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` This dialog only renders on client side. `);
          } else {
            return [
              createTextVNode(" This dialog only renders on client side. ")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(unref(Button), {
        onClick: ($event) => show.value = true
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`Open Dialog`);
          } else {
            return [
              createTextVNode("Open Dialog")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=pages-DWu961Ho.mjs.map
