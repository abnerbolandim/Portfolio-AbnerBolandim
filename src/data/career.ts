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
  /** English version, shown when the site is in EN */
  en?: { title?: string; note?: string }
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
    en: {
      title: 'Technical Diploma in Systems Development',
      note: 'Where I started, with React, JavaScript and Python.',
    },
  },
  {
    label: 'Varixx',
    title: 'Estágio em Desenvolvimento Full Stack',
    place: 'Varixx, Piracicaba',
    city: 'Piracicaba',
    from: '2023-02',
    to: '2024-01',
    note: 'PHP e Laravel, e aplicações internas em C#.',
    en: {
      title: 'Full Stack Development Intern',
      note: 'PHP and Laravel, plus internal apps in C#.',
    },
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
    en: {
      title: 'Quality Control Operator',
      note: 'My first job in Portugal, at a ceramics factory.',
    },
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
    en: {
      title: 'Forklift Operator',
      note: 'Logistics and moving loads at the same factory.',
    },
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
    en: {
      title: 'MIG/MAG Welder',
      note: 'Welding on the production line. Then I moved into development at the same company.',
    },
  },
  {
    label: 'Full Stack',
    title: 'Desenvolvedor Full Stack Júnior',
    place: 'AlfaTrailer, Albergaria-a-Velha, Portugal',
    city: 'Albergaria-a-Velha',
    from: '2025-10',
    to: '2026-11',
    note: 'Aplicação interna em C# e React para estoque, ponto e chamados. Saí em novembro de 2026, quando voltei para o Brasil.',
    en: {
      title: 'Junior Full Stack Developer',
      note: 'Internal C# and React app for inventory, time tracking and tickets. I left in November 2026, when I moved back to Brazil.',
    },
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
    en: {
      title: 'Systems Analysis and Development',
      note: 'Back in Brazil, studying and looking for my next role.',
    },
  },
]

export interface Course {
  title: string
  school: string
  /** years, as on the CV */
  period: string
  status: 'concluido' | 'parcial' | 'cursando'
  en?: { title?: string; period?: string }
}

// newest first
export const education: Course[] = [
  {
    title: 'Análise e Desenvolvimento de Sistemas',
    school: 'UNINTER',
    period: 'nov 2026 — mai 2029',
    status: 'cursando',
    en: { title: 'Systems Analysis and Development', period: 'nov 2026 — may 2029' },
  },
  {
    title: 'Ciência da Computação',
    school: 'Anhanguera',
    period: '2023 — 2024',
    status: 'parcial',
    en: { title: 'Computer Science' },
  },
  {
    title: 'Técnico em Desenvolvimento de Sistemas',
    school: 'ETEC Polivalente de Americana',
    period: '2020 — 2022',
    status: 'concluido',
    en: { title: 'Technical Diploma in Systems Development' },
  },
]
