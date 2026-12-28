export const SITE = 'https://abnerbolandim.vercel.app'

export const DEFAULT_DESCRIPTION =
  'Abner Bolandim, desenvolvedor full stack júnior. Projetos em C#, React, TypeScript e mais.'

function tag<T extends HTMLElement>(selector: string, create: () => T): T {
  return document.head.querySelector<T>(selector) ?? document.head.appendChild(create())
}

export function setHead({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
}: {
  title?: string
  description?: string
  path: string
}) {
  const suffix = path === '/' ? '' : ' | Abner Bolandim'
  document.title = title ? title + suffix : 'Abner Bolandim'

  tag('meta[name="description"]', () =>
    Object.assign(document.createElement('meta'), { name: 'description' }),
  ).content = description

  tag('link[rel="canonical"]', () =>
    Object.assign(document.createElement('link'), { rel: 'canonical' }),
  ).href = SITE + path
}
