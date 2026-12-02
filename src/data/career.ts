export interface Stage {
  /** short text under the rail; stages in a row with the same label share it */
  label: string
  title: string
  place: string
  /** city shown in the LOCAL column of the board */
  city: string
  /** 'YYYY-MM' */
  from: string
  to: string
  /** work outside of tech */
  offTech?: boolean
  /** school, not a job */
  school?: boolean
  note?: string
  current?: boolean
}

// oldest first, same order as the rail
export const career: Stage[] = [
  {
    label: 'ETEC',
    title: 'Técnico em Desenvolvimento de Sistemas',
    place: 'ETEC Polivalente de Americana',
    city: 'Americana',
    from: '2020-01',
    to: '2022-12',
    school: true,
    note: 'Onde comecei, com React, JavaScript e Python.',
  },
  {
    label: 'Varixx',
    title: 'Estágio em Desenvolvimento Full Stack',
    place: 'Varixx, Piracicaba',
    city: 'Piracicaba',
    from: '2023-02',
    to: '2024-01',
    note: 'PHP e Laravel, e aplicações internas em C#.',
  },
  {
    label: 'Grestel',
    title: 'Controle de Qualidade',
    place: 'Grestel, Vagos, Portugal',
    city: 'Vagos',
    from: '2024-01',
    to: '2024-03',
    offTech: true,
    note: 'Primeiro trabalho em Portugal, numa fábrica de cerâmica.',
  },
  {
    label: 'Grestel',
    title: 'Operador de Empilhadeira',
    place: 'Grestel, Vagos, Portugal',
    city: 'Vagos',
    from: '2024-03',
    to: '2025-03',
    offTech: true,
    note: 'Logística e movimentação de carga na mesma fábrica.',
  },
  {
    label: 'Solda',
    title: 'Soldador MIG/MAG',
    place: 'AlfaTrailer, Albergaria-a-Velha, Portugal',
    city: 'Albergaria-a-Velha',
    from: '2025-03',
    to: '2025-10',
    offTech: true,
    note: 'Solda na produção. Depois passei para o desenvolvimento na mesma empresa.',
  },
  {
    label: 'Full Stack',
    title: 'Desenvolvedor Full Stack Júnior',
    place: 'AlfaTrailer, Albergaria-a-Velha, Portugal',
    city: 'Albergaria-a-Velha',
    from: '2025-10',
    to: '2026-11',
    note: 'Aplicação interna em C# e React para estoque, ponto e chamados. Saí em novembro de 2026, quando voltei para o Brasil.',
  },
  {
    label: 'UNINTER',
    title: 'Análise e Desenvolvimento de Sistemas',
    place: 'UNINTER',
    city: "Santa Bárbara d'Oeste",
    from: '2026-11',
    to: '2029-05',
    school: true,
    note: 'De volta ao Brasil, cursando e procurando a próxima vaga.',
    current: true,
  },
]

export interface Course {
  title: string
  school: string
  /** years, as on the CV */
  period: string
  status: 'concluido' | 'parcial' | 'cursando'
}

export const COURSE_STATUS: Record<Course['status'], string> = {
  concluido: 'Concluído',
  parcial: 'Não concluído',
  cursando: 'Cursando',
}

// newest first
export const education: Course[] = [
  {
    title: 'Análise e Desenvolvimento de Sistemas',
    school: 'UNINTER',
    period: 'nov 2026 — mai 2029',
    status: 'cursando',
  },
  {
    title: 'Ciência da Computação',
    school: 'Anhanguera',
    period: '2023 — 2024',
    status: 'parcial',
  },
  {
    title: 'Técnico em Desenvolvimento de Sistemas',
    school: 'ETEC Polivalente de Americana',
    period: '2020 — 2022',
    status: 'concluido',
  },
]
