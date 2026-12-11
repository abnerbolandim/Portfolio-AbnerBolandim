import { ref } from 'vue'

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
  } catch {}
}
