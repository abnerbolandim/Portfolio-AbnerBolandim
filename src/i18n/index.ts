import { ref, watch } from 'vue'
import { en, pt, type Messages } from './messages'
import { earn } from '@/utils/miles'

export type Lang = 'pt' | 'en'

const STORAGE_KEY = 'lang'
const MESSAGES: Record<Lang, Messages> = { pt, en }

// a saved choice wins; on a first visit, any browser that does not speak Portuguese gets English
function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'pt' || saved === 'en') return saved
  } catch {
    // storage blocked: fall through to the browser language
  }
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
    } catch {
      // nothing to do: the choice just won't be remembered
    }
    if (typeof document !== 'undefined')
      document.documentElement.lang = value === 'pt' ? 'pt-BR' : 'en'
  },
  { immediate: true },
)

export function setLang(value: Lang) {
  if (value !== lang.value) earn('lang')
  lang.value = value
}

/** the text for a key in the current language; {name} placeholders are filled from params */
export function t(key: keyof Messages, params: Record<string, string | number> = {}) {
  return MESSAGES[lang.value][key].replace(/\{(\w+)\}/g, (_, name: string) =>
    String(params[name] ?? `{${name}}`),
  )
}

/** a content field in the current language: its English version when EN is on and one exists */
export function tr<T extends { en?: object }, K extends keyof T & string>(item: T, key: K): T[K] {
  const english = (item.en as Partial<T> | undefined)?.[key]
  return lang.value === 'en' && english !== undefined ? english : item[key]
}
