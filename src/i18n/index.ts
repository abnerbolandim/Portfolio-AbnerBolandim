import { ref, watch } from 'vue'
import { en, pt, type Messages } from './messages'
import { earn } from '@/utils/miles'

export type Lang = 'pt' | 'en'

const STORAGE_KEY = 'lang'
const MESSAGES: Record<Lang, Messages> = { pt, en }

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'pt' || saved === 'en') return saved
  } catch {}
  const langs =
    typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language])
  return langs.some((l) => l?.toLowerCase().startsWith('pt')) || !langs.length ? 'pt' : 'en'
}

export const lang = ref<Lang>(initialLang())

watch(
  lang,
  (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {}
    if (typeof document !== 'undefined')
      document.documentElement.lang = value === 'pt' ? 'pt-BR' : 'en'
  },
  { immediate: true },
)

export function setLang(value: Lang) {
  if (value !== lang.value) earn('lang')
  lang.value = value
}

export function t(key: keyof Messages, params: Record<string, string | number> = {}) {
  return MESSAGES[lang.value][key].replace(/\{(\w+)\}/g, (_, name: string) =>
    String(params[name] ?? `{${name}}`),
  )
}

export function tr<T extends { en?: object }, K extends keyof T & string>(item: T, key: K): T[K] {
  const english = (item.en as Partial<T> | undefined)?.[key]
  return lang.value === 'en' && english !== undefined ? english : item[key]
}
