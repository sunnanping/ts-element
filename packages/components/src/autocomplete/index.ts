import type { App } from 'vue'
import { Autocomplete } from './Autocomplete'

export { Autocomplete }
export type {
  AutocompleteProps,
  AutocompleteEmits,
  AutocompleteSuggestion,
  AutocompleteSuggestionItem,
} from './Autocomplete'

export function install(app: App) {
  app.component(Autocomplete.name!, Autocomplete)
}

export default { install }
