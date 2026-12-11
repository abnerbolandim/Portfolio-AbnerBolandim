import { ref } from 'vue'

export const quickOpen = ref(false)

export function openQuick() {
  quickOpen.value = true
}

export function wantsQuick(search = location.search) {
  return new URLSearchParams(search).has('rapido')
}
