export interface Stage {
  /** short text that fits under the rail */
  label: string
  title: string
  place: string
  /** 'YYYY-MM' */
  from: string
  to: string
  note?: string
  current?: boolean
}

// oldest first, same order as the rail
export const career: Stage[] = [
  {
    label: 'ETEC',
    title: 'Técnico em Desenvolvimento de Sistemas',
    place: 'ETEC Polivalente de Americana',
    from: '2020-01',
    to: '2022-12',
    note: 'Onde comecei, com React, JavaScript e Python.',
  },
  {
    label: 'Varixx',
    title: 'Estágio em Desenvolvimento Full Stack',
    place: 'Varixx, Piracicaba',
    from: '2023-02',
    to: '2024-01',
    note: 'PHP e Laravel, e aplicações internas em C#.',
  },
  {
    label: 'Grestel',
    title: 'Qualidade e empilhadeira',
    place: 'Grestel, Portugal',
    from: '2024-01',
    to: '2025-03',
    note: 'Controle de qualidade e depois operador de empilhadeira.',
  },
  {
    label: 'Solda',
    title: 'Soldador MIG/MAG',
    place: 'AlfaTrailer, Portugal',
    from: '2025-03',
    to: '2025-10',
  },
  {
    label: 'Full Stack',
    title: 'Desenvolvedor Full Stack Júnior',
    place: 'AlfaTrailer, Portugal',
    from: '2025-10',
    to: '2026-11',
    note: 'Aplicação interna em C# e React para estoque, ponto e chamados.',
    current: true,
  },
]
