/**
 * 한국어 (대한민국) 언어 팩
 */

export default {
  name: 'ko',

  confirm: '확인',
  cancel: '취소',
  clear: '지우기',
  save: '저장',
  delete: '삭제',
  add: '추가',
  edit: '편집',
  search: '검색',
  reset: '초기화',
  more: '더보기',
  less: '접기',
  close: '닫기',
  ok: '확인',
  yes: '예',
  no: '아니요',

  button: {
    text: '버튼',
  },

  table: {
    empty: '데이터 없음',
    loading: '로딩 중...',
    confirmFilter: '필터',
    resetFilter: '초기화',
    clearFilter: '전체',
    sumText: '합계',
  },

  pagination: {
    total: '총 {total}건',
    prev: '이전',
    next: '다음',
    sizes: '{sizes}건/페이지',
    jump: '이동',
    page: '페이지',
  },

  select: {
    placeholder: '선택하세요',
    noMatch: '일치하는 데이터 없음',
    noData: '데이터 없음',
    loading: '로딩 중',
  },

  input: {
    placeholder: '입력하세요',
  },

  datePicker: {
    placeholder: '날짜 선택',
    year: '년',
    month: '월',
    week: '주',
    weeks: {
      sun: '일',
      mon: '월',
      tue: '화',
      wed: '수',
      thu: '목',
      fri: '금',
      sat: '토',
    },
    months: {
      jan: '1월',
      feb: '2월',
      mar: '3월',
      apr: '4월',
      may: '5월',
      jun: '6월',
      jul: '7월',
      aug: '8월',
      sep: '9월',
      oct: '10월',
      nov: '11월',
      dec: '12월',
    },
  },

  dateTimePicker: {
    placeholder: '날짜 및 시간 선택',
  },

  timePicker: {
    placeholder: '시간 선택',
  },

  form: {
    required: '필수 입력',
  },

  upload: {
    tip: '{size}MB 이하의 {types} 형식 지원',
  },

  dialog: {
    close: '닫기',
  },

  drawer: {
    close: '닫기',
  },

  message: {
    close: '닫기',
  },

  notification: {
    title: '알림',
    close: '닫기',
  },

  messagebox: {
    confirm: '확인',
    cancel: '취소',
    close: '닫기',
    alertTitle: '경고',
  },

  tree: {
    empty: '데이터 없음',
  },

  cascader: {
    placeholder: '선택하세요',
    noMatch: '일치하는 데이터 없음',
  },

  transfer: {
    titles: ['리스트 1', '리스트 2'],
    filterPlaceholder: '검색 키워드 입력',
    noMatch: '일치하는 데이터 없음',
    noData: '데이터 없음',
  },
} as const
