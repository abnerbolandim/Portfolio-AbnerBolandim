import type { Messages } from '@/i18n/messages'

// what a click will do, for the tag the mouse plane carries: a link boards a page,
// opens elsewhere or writes an e-mail; a few buttons name their own action with
// data-cursor. anything else gets no tag, so the plane stays quiet over the page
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
