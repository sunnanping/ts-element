import type { App } from 'vue'
import { Upload, installUpload } from './Upload'

export { Upload, installUpload }
export type { UploadProps, UploadEmits, UploadFile, UploadHttpMethod } from './Upload'

export function install(app: App) {
  installUpload(app)
}

export default { install }
