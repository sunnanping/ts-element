import type { App, PropType, ExtractPropTypes } from 'vue'
import { defineComponent, ref, h, onBeforeUnmount } from 'vue'
import { isClient } from '@ts-element-ui/utils'

export interface UploadFile {
  uid: number
  name: string
  size: number
  status: 'ready' | 'uploading' | 'success' | 'error' | 'fail'
  percent: number
  percentage?: number
  raw: File
  response?: unknown
  error?: Error
  url?: string
}

export type UploadHttpMethod = 'POST' | 'PUT' | 'PATCH'

export interface UploadProgressEvent {
  loaded: number
  total: number
  percent: number
}

export interface UploadRequestOptions {
  file: File
  name: string
  action: string
  headers: Record<string, string>
  data: Record<string, unknown>
  method: UploadHttpMethod
  onProgress: (e: UploadProgressEvent) => void
  onSuccess: (res: unknown) => void
  onError: (err: Error) => void
}

export const uploadProps = {
  action: {
    type: String,
    default: '',
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  drag: {
    type: Boolean,
    default: false,
  },
  autoUpload: {
    type: Boolean,
    default: true,
  },
  showFileList: {
    type: Boolean,
    default: true,
  },
  limit: {
    type: Number,
    default: 0,
  },
  accept: {
    type: String,
    default: '',
  },
  headers: {
    type: Object as PropType<Record<string, string>>,
    default: () => ({}),
  },
  data: {
    type: Object as PropType<Record<string, unknown>>,
    default: () => ({}),
  },
  name: {
    type: String,
    default: 'file',
  },
  method: {
    type: String as PropType<UploadHttpMethod>,
    default: 'POST',
  },
  chunked: {
    type: Boolean,
    default: false,
  },
  chunkSize: {
    type: Number,
    default: 2 * 1024 * 1024,
  },
  maxRetries: {
    type: Number,
    default: 3,
  },
  httpRequest: {
    type: Function as PropType<
      (options: UploadRequestOptions) => XMLHttpRequest | Promise<void>
    >,
    default: undefined,
  },
}

export type UploadProps = ExtractPropTypes<typeof uploadProps>

export const uploadEmits = {
  success: (response: unknown, file: UploadFile, fileList: UploadFile[]) => true,
  error: (err: Error, file: UploadFile, fileList: UploadFile[]) => true,
  progress: (event: { loaded: number; total: number; percent: number }, file: UploadFile, fileList: UploadFile[]) => true,
  change: (file: UploadFile, fileList: UploadFile[]) => true,
  remove: (file: UploadFile, fileList: UploadFile[]) => true,
  exceed: (file: File, fileList: UploadFile[]) => true,
}

export type UploadEmits = typeof uploadEmits

let uploadUid = 0

/**
 * 简化版 XHR 上传（非分片路径，保持原有行为）
 */
function uploadFile(file: UploadFile, options: UploadRequestOptions) {
  const xhr = new XMLHttpRequest()
  const formData = new FormData()
  formData.append(options.name, file.raw, file.name)
  Object.entries(options.data).forEach(([k, v]) => {
    if (v !== undefined && v !== null) formData.append(k, String(v))
  })

  xhr.open(options.method, options.action, true)
  Object.entries(options.headers).forEach(([k, v]) => {
    xhr.setRequestHeader(k, v)
  })

  xhr.upload.onprogress = (e) => {
    if (e.lengthComputable) {
      const percent = Math.round((e.loaded / e.total) * 100)
      options.onProgress({ loaded: e.loaded, total: e.total, percent })
    }
  }
  xhr.onload = () => {
    if (xhr.status >= 200 && xhr.status < 300) {
      options.onSuccess(parseResponse(xhr.responseText))
    } else {
      options.onError(new Error(`HTTP ${xhr.status}`))
    }
  }
  xhr.onerror = () => {
    options.onError(new Error('Network Error'))
  }

  xhr.send(formData)
  return xhr
}

function parseResponse(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

export interface ChunkUploadHandle {
  abort: () => void
}

/**
 * 分片上传：按序切片上传，单分片失败指数退避重试，全部分片成功后发起合并请求
 */
function uploadChunked(
  file: UploadFile,
  options: UploadRequestOptions & { chunkSize: number; maxRetries: number }
): ChunkUploadHandle {
  const total = file.size
  const totalChunks = Math.max(1, Math.ceil(file.size / options.chunkSize) || 1)
  let completedBytes = 0
  let aborted = false
  let currentXhr: XMLHttpRequest | null = null
  let cancelDelay: (() => void) | null = null

  const abort = () => {
    aborted = true
    cancelDelay?.()
    if (currentXhr) {
      const xhr = currentXhr
      currentXhr = null
      if (xhr.readyState < 4) {
        try {
          xhr.abort()
        } catch {
          // ignore
        }
      }
    }
  }

  const applyBaseHeaders = (xhr: XMLHttpRequest) => {
    Object.entries(options.headers).forEach(([k, v]) => {
      xhr.setRequestHeader(k, v)
    })
  }

  const sendChunk = (chunk: Blob, chunkIndex: number): Promise<unknown> =>
    new Promise((resolve, reject) => {
      if (aborted) {
        reject(new Error('aborted'))
        return
      }
      const formData = new FormData()
      formData.append(options.name, chunk, file.name)
      formData.append('chunkIndex', String(chunkIndex))
      formData.append('chunkTotal', String(totalChunks))
      formData.append('fileName', file.name)
      formData.append('fileSize', String(total))
      Object.entries(options.data).forEach(([k, v]) => {
        if (v !== undefined && v !== null) formData.append(k, String(v))
      })

      const xhr = new XMLHttpRequest()
      currentXhr = xhr
      xhr.open(options.method, options.action, true)
      applyBaseHeaders(xhr)
      xhr.setRequestHeader('X-Chunk-Index', String(chunkIndex))
      xhr.setRequestHeader('X-Chunk-Total', String(totalChunks))

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const loaded = completedBytes + e.loaded
          const percent = total > 0 ? Math.min(99, Math.round((loaded / total) * 100)) : 0
          options.onProgress({ loaded, total, percent })
        }
      }
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(parseResponse(xhr.responseText))
        } else {
          reject(new Error(`HTTP ${xhr.status}`))
        }
      }
      xhr.onerror = () => reject(new Error('Network Error'))
      xhr.onabort = () => reject(new Error('aborted'))

      xhr.send(formData)
    })

  const wait = (ms: number): Promise<void> =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        cancelDelay = null
        resolve()
      }, ms)
      cancelDelay = () => {
        clearTimeout(timer)
        cancelDelay = null
        reject(new Error('aborted'))
      }
    })

  const sendChunkWithRetry = async (chunk: Blob, chunkIndex: number): Promise<unknown> => {
    let retries = 0
    for (;;) {
      try {
        return await sendChunk(chunk, chunkIndex)
      } catch (err) {
        if (aborted || retries >= options.maxRetries) throw err
        // 指数退避：500ms、1000ms、2000ms…
        await wait(500 * Math.pow(2, retries))
        retries += 1
      }
    }
  }

  const sendMerge = (): Promise<unknown> =>
    new Promise((resolve, reject) => {
      if (aborted) {
        reject(new Error('aborted'))
        return
      }
      const formData = new FormData()
      formData.append('merge', 'true')
      formData.append('fileName', file.name)
      formData.append('chunkTotal', String(totalChunks))

      const xhr = new XMLHttpRequest()
      currentXhr = xhr
      xhr.open(options.method, options.action, true)
      applyBaseHeaders(xhr)
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(parseResponse(xhr.responseText))
        } else {
          reject(new Error(`HTTP ${xhr.status}`))
        }
      }
      xhr.onerror = () => reject(new Error('Network Error'))
      xhr.onabort = () => reject(new Error('aborted'))
      xhr.send(formData)
    })

  void (async () => {
    try {
      for (let i = 0; i < totalChunks; i += 1) {
        if (aborted) throw new Error('aborted')
        const start = i * options.chunkSize
        const end = Math.min(start + options.chunkSize, file.size)
        const chunk = file.raw.slice(start, end)
        await sendChunkWithRetry(chunk, i)
        completedBytes += chunk.size
      }
      const res = await sendMerge()
      currentXhr = null
      if (aborted) return
      options.onSuccess(res)
    } catch (err) {
      currentXhr = null
      if (aborted) return
      options.onError(err instanceof Error ? err : new Error(String(err)))
    }
  })()

  return { abort }
}

/**
 * TSElement Upload 组件
 */
export const Upload = defineComponent({
  name: 'TsUpload',
  props: uploadProps,
  emits: uploadEmits,
  setup(props, { emit, slots, expose }) {
    // SSR 守卫：window/document 只能在客户端使用
    if (!isClient) {
      return () => null
    }

    const fileList = ref<UploadFile[]>([])
    // 以 uid 作为 key：fileList 中的元素是响应式代理，不能用作 WeakMap 的原始对象 key
    const activeXhrs = new Map<number, XMLHttpRequest>()
    const chunkHandles = new Map<number, ChunkUploadHandle>()

    const createUploadFile = (f: File): UploadFile => {
      const uid = ++uploadUid
      return {
        uid,
        name: f.name,
        size: f.size,
        status: 'ready',
        percent: 0,
        raw: f,
      }
    }

    const handleFiles = (rawFiles: FileList | File[]) => {
      const arr = Array.from(rawFiles)
      arr.forEach((f) => {
        // limit 检查
        if (props.limit > 0 && fileList.value.length >= props.limit) {
          emit('exceed', f, [...fileList.value])
          return
        }

        const uf = createUploadFile(f)
        fileList.value.push(uf)
        const reactiveFile = fileList.value[fileList.value.length - 1]
        emit('change', reactiveFile, [...fileList.value])

        if (props.autoUpload && props.action) {
          doUpload(reactiveFile)
        }
      })
    }

    const doUpload = (file: UploadFile) => {
      file.status = 'uploading'

      const cleanup = () => {
        activeXhrs.delete(file.uid)
        chunkHandles.delete(file.uid)
      }

      const requestOptions: UploadRequestOptions = {
        file: file.raw,
        action: props.action,
        name: props.name,
        headers: props.headers,
        data: props.data,
        method: props.method,
        onProgress: (e) => {
          file.percent = e.percent
          file.percentage = e.percent
          emit('progress', e, file, [...fileList.value])
        },
        onSuccess: (res) => {
          cleanup()
          file.status = 'success'
          file.percent = 100
          file.percentage = 100
          file.response = res
          emit('success', res, file, [...fileList.value])
        },
        onError: (err) => {
          cleanup()
          // 分片路径失败标记为 fail，非分片路径保持原有 error
          file.status = props.chunked && !props.httpRequest ? 'fail' : 'error'
          file.error = err
          emit('error', err, file, [...fileList.value])
        },
      }

      // 自定义上传实现优先级最高
      if (props.httpRequest) {
        const handleError = (err: unknown) => {
          requestOptions.onError(err instanceof Error ? err : new Error(String(err)))
        }
        try {
          const result = props.httpRequest(requestOptions)
          if (result && typeof (result as Promise<void>).then === 'function') {
            ;(result as Promise<void>).catch(handleError)
          } else {
            activeXhrs.set(file.uid, result as XMLHttpRequest)
          }
        } catch (err) {
          handleError(err)
        }
        return
      }

      // 分片上传
      if (props.chunked) {
        const handle = uploadChunked(file, {
          ...requestOptions,
          chunkSize: props.chunkSize,
          maxRetries: props.maxRetries,
        })
        chunkHandles.set(file.uid, handle)
        return
      }

      // 原有单次 XHR 上传
      const xhr = uploadFile(file, requestOptions)
      activeXhrs.set(file.uid, xhr)
    }

    const abort = (file: UploadFile) => {
      const xhr = activeXhrs.get(file.uid)
      if (xhr) {
        activeXhrs.delete(file.uid)
        if (xhr.readyState < 4) xhr.abort()
      }
      const handle = chunkHandles.get(file.uid)
      if (handle) {
        chunkHandles.delete(file.uid)
        handle.abort()
      }
    }

    const handleInputChange = (e: Event) => {
      const input = e.target as HTMLInputElement
      if (input.files) handleFiles(input.files)
      // 重置 input 以便再次选择相同文件
      input.value = ''
    }

    const handleDrop = (e: DragEvent) => {
      e.preventDefault()
      if (e.dataTransfer?.files) handleFiles(e.dataTransfer.files)
    }

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault()
    }

    const removeFile = (uid: number) => {
      const idx = fileList.value.findIndex((f) => f.uid === uid)
      if (idx > -1) {
        const [removed] = fileList.value.splice(idx, 1)
        emit('remove', removed, [...fileList.value])
      }
    }

    const triggerInput = () => {
      const input = document.querySelector('.ts-upload__inner-input') as HTMLInputElement | null
      input?.click()
    }

    onBeforeUnmount(() => {
      activeXhrs.forEach((xhr) => {
        if (xhr.readyState < 4) xhr.abort()
      })
      activeXhrs.clear()
      chunkHandles.forEach((handle) => handle.abort())
      chunkHandles.clear()
    })

    // expose: 支持外部中止指定文件的上传（含分片）
    expose({ abort })

    return () => {
      const innerInput = h('input', {
        type: 'file',
        class: 'ts-upload__inner-input',
        style: { display: 'none' },
        accept: props.accept,
        multiple: props.multiple,
        onChange: handleInputChange,
      })

      const triggerArea = props.drag
        ? h(
            'div',
            {
              class: 'ts-upload-dragger',
              onDrop: handleDrop,
              onDragover: handleDragOver,
              onClick: triggerInput,
            },
            slots.default ? slots.default() : ['点击或拖拽文件到此处上传']
          )
        : h(
            'button',
            {
              type: 'button',
              class: 'ts-upload-btn',
              onClick: triggerInput,
            },
            slots.default ? slots.default() : ['选择文件']
          )

      const fileListEl = props.showFileList
        ? h(
            'ul',
            { class: 'ts-upload-list' },
            fileList.value.map((f) =>
              h(
                'li',
                { class: ['ts-upload-list__item', `is-${f.status}`] },
                [
                  h('span', { class: 'ts-upload-list__name' }, [f.name]),
                  f.status === 'uploading'
                    ? h('span', { class: 'ts-upload-list__percent' }, [`${f.percent}%`])
                    : null,
                  f.status === 'success'
                    ? h('span', { class: 'ts-upload-list__icon' }, ['✓'])
                    : null,
                  f.status === 'error' || f.status === 'fail'
                    ? h('span', { class: 'ts-upload-list__icon' }, ['✗'])
                    : null,
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'ts-upload-list__remove',
                      onClick: () => removeFile(f.uid),
                    },
                    ['×']
                  ),
                ]
              )
            )
          )
        : null

      return h('div', { class: 'ts-upload' }, [innerInput, triggerArea, fileListEl])
    }
  },
})

export function installUpload(app: App) {
  app.component(Upload.name!, Upload)
}

export default Upload
