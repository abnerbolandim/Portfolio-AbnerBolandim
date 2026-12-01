export interface Stage {
  /** short text under the rail; stages in a row with the same label share it */
  label: string
  title: string
  place: string
  /** 'YYYY-MM' */
  from: string
  to: string
  /** work outside of tech */
  offTech?: boolean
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
    title: 'Controle de Qualidade',
    place: 'Grestel, Vagos, Portugal',
    from: '2024-01',
    to: '2024-03',
    offTech: true,
    note: 'Primeiro trabalho em Portugal, numa fábrica de cerâmica.',
  },
  {
    label: 'Grestel',
    title: 'Operador de Empilhadeira',
    place: 'Grestel, Vagos, Portugal',
    from: '2024-03',
    to: '2025-03',
    offTech: true,
    note: 'Logística e movimentação de carga na mesma fábrica.',
  },
  {
    label: 'Solda',
    title: 'Soldador MIG/MAG',
    place: 'AlfaTrailer, Albergaria-a-Velha, Portugal',
    from: '2025-03',
    to: '2025-10',
    offTech: true,
    note: 'Solda na produção. Depois passei para o desenvolvimento na mesma empresa.',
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
