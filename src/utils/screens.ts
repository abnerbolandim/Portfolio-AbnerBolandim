export const SMALL_WIDTHS = [640, 960] as const

export const smallScreen = (src: string, width: number) => src.replace(/\.webp$/, `-${width}.webp`)

export const screenSrcset = (src: string) =>
  [...SMALL_WIDTHS.map((w) => `${smallScreen(src, w)} ${w}w`), `${src} 1280w`].join(', ')
