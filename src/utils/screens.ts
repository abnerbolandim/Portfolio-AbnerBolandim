/** each project screenshot also ships at these smaller widths, beside the 1280px original */
export const SMALL_WIDTHS = [640, 960] as const

export const smallScreen = (src: string, width: number) => src.replace(/\.webp$/, `-${width}.webp`)

/** lets the browser pick the smallest copy that is still sharp on that screen */
export const screenSrcset = (src: string) =>
  [...SMALL_WIDTHS.map((w) => `${smallScreen(src, w)} ${w}w`), `${src} 1280w`].join(', ')
