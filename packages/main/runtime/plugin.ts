import { defineNuxtPlugin } from '#app'
import TSElement, { vLoading, vInfiniteScroll } from 'ts-element-ui'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(TSElement)
  nuxtApp.vueApp.directive('loading', vLoading)
  nuxtApp.vueApp.directive('infinite-scroll', vInfiniteScroll)
})