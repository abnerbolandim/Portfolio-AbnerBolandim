import { ref } from 'vue'

// the recruiter fast lane: one screen with only what matters, for whoever has 30 seconds.
// it opens from the header, from the home page, or from a shared link ending in ?rapido
export const quickOpen = ref(false)

export function openQuick() {
  quickOpen.value = true
}

export function wantsQuick(search = location.search) {
  return new URLSearchParams(search).has('rapido')
}
