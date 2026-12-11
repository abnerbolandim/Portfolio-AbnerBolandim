import { ref } from 'vue'

// small touch-screen tips ("swipe the board", "tilt your phone"); each one is retired
// for good once the visitor has done what it suggests
const KEY = 'hints'

function saved(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

export const hintsDone = ref<string[]>(saved())

export function doneHint(name: string) {
  if (hintsDone.value.includes(name)) return
  hintsDone.value = [...hintsDone.value, name]
  try {
    localStorage.setItem(KEY, JSON.stringify(hintsDone.value))
  } catch {
    // the tip just shows again next visit
  }
}
