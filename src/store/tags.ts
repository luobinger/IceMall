import { defineStore } from 'pinia'
import { ref } from 'vue'
export const useTagsStore = defineStore('tags', () => {
  const visitedViews = ref<any[]>([])
  function addView(view: any) {
    if (!visitedViews.value.some(v => v.path === view.path) && view.meta.title) {
      visitedViews.value.push({ path: view.path, title: view.meta.title })
    }
  }
  function removeView(path: string) { 
    visitedViews.value = visitedViews.value.filter(v => v.path !== path)
  }
  return { visitedViews, addView, removeView }
})