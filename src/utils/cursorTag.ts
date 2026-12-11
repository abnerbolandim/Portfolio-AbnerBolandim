import type { Messages } from '@/i18n/messages'

export function cursorTag(el: Element | null): keyof Messages | undefined {
  if (!el) return
  const named = el.closest<HTMLElement>('[data-cursor]')
  if (named) return `cursor.${named.dataset.cursor}` as keyof Messages
  const link = el.closest<HTMLAnchorElement>('a[href]')
  if (!link) return
  const href = link.getAttribute('href') ?? ''
  if (href.startsWith('mailto:')) return 'cursor.write'
  if (link.target === '_blank' || /^https?:/.test(href) || href.endsWith('.pdf'))
    return 'cursor.open'
  return 'cursor.board'
}
