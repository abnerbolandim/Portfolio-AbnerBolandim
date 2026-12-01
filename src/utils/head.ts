export const SITE = 'https://abnerbolandim.vercel.app'

export const DEFAULT_DESCRIPTION =
  'Abner Bolandim, desenvolvedor full stack júnior. Projetos em C#, React, TypeScript e mais.'

function tag<T extends HTMLElement>(selector: string, create: () => T): T {
  return document.head.querySelector<T>(selector) ?? document.head.appendChild(create())
}

// keeps title, description and canonical url in sync with the current page
export function setHead({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
}: {
  title?: string
  description?: string
  path: string
}) {
  document.title = title ? `${title} | Abner Bolandim` : 'Abner Bolandim'

  tag('meta[name="description"]', () =>
    Object.assign(document.createElement('meta'), { name: 'description' }),
  ).content = description

  tag('link[rel="canonical"]', () =>
    Object.assign(document.createElement('link'), { rel: 'canonical' }),
  ).href = SITE + path
}
