export interface ContactLink {
  label: string
  text: string
  href: string
}

export const profile = {
  name: 'Abner Bolandim',
  role: 'Desenvolvedor Full Stack Júnior',
  headline: 'Um ano de C# e React em produção na AlfaTrailer, até novembro de 2026.',
  location: "Santa Bárbara d'Oeste, SP",
  about: [
    'Comecei a programar em 2020, no técnico da ETEC, com React, JavaScript e Python. No estágio na Varixx trabalhei com PHP e Laravel e com aplicações internas em C#.',
    'Em 2024 fui para Portugal e trabalhei fora da área: controle de qualidade e empilhadeira na Grestel, depois como soldador na AlfaTrailer. Lá mesmo voltei a programar, como desenvolvedor full stack júnior, numa aplicação interna em C# e React para estoque, ponto e chamados.',
    'Em novembro de 2026 voltei para o Brasil. Hoje curso Análise e Desenvolvimento de Sistemas na UNINTER, sigo com projetos próprios (como o KodaPet, que fiz junto com o EduCsg) e procuro a próxima vaga.',
  ],
  skills: [
    {
      area: 'Back-end',
      items: ['C#', '.NET', 'Java', 'Spring Boot', 'RabbitMQ', 'PHP', 'Laravel', 'Python'],
    },
    { area: 'Front-end', items: ['React', 'Vue', 'TypeScript'] },
    { area: 'Banco de dados', items: ['PostgreSQL', 'Prisma'] },
    { area: 'DevOps', items: ['Docker', 'Kubernetes', 'GitHub Actions'] },
    { area: 'Infra', items: ['Redes', 'Cisco Packet Tracer', 'Hardware'] },
    { area: 'Ferramentas', items: ['Git e GitHub', 'Jira', 'Confluence', 'Testes'] },
  ],
  languages: [
    { name: 'Português', level: 'nativo' },
    { name: 'Inglês', level: 'intermediário' },
    { name: 'Espanhol', level: 'intermediário' },
  ],
  en: {
    headline: 'A year of C# and React in production at AlfaTrailer, until November 2026.',
    about: [
      'I started programming in 2020, in the technical course at ETEC, with React, JavaScript and Python. During my internship at Varixx I worked with PHP and Laravel and on internal apps in C#.',
      "In 2024 I moved to Portugal and worked outside tech: quality control and forklift operation at Grestel, then welding at AlfaTrailer. That's where I got back into programming, as a junior full stack developer on an internal C# and React app for inventory, time tracking and tickets.",
      "In November 2026 I moved back to Brazil. Now I study Systems Analysis and Development at UNINTER, keep building my own projects (like KodaPet, which I made with EduCsg) and I'm looking for my next role.",
    ],
    skills: [
      {
        area: 'Back-end',
        items: ['C#', '.NET', 'Java', 'Spring Boot', 'RabbitMQ', 'PHP', 'Laravel', 'Python'],
      },
      { area: 'Front-end', items: ['React', 'Vue', 'TypeScript'] },
      { area: 'Databases', items: ['PostgreSQL', 'Prisma'] },
      { area: 'DevOps', items: ['Docker', 'Kubernetes', 'GitHub Actions'] },
      { area: 'Infra', items: ['Networking', 'Cisco Packet Tracer', 'Hardware'] },
      { area: 'Tools', items: ['Git and GitHub', 'Jira', 'Confluence', 'Testing'] },
    ],
    languages: [
      { name: 'Portuguese', level: 'native' },
      { name: 'English', level: 'intermediate' },
      { name: 'Spanish', level: 'intermediate' },
    ],
  },
  contacts: [
    {
      label: 'E-mail',
      text: 'contato.abnerbolandim@gmail.com',
      href: 'mailto:contato.abnerbolandim@gmail.com',
    },
    {
      label: 'LinkedIn',
      text: 'in/abnerbolandim',
      href: 'https://www.linkedin.com/in/abnerbolandim',
    },
    {
      label: 'GitHub',
      text: 'abnerbolandim',
      href: 'https://github.com/abnerbolandim',
    },
  ] satisfies ContactLink[],
  cv: [
    { text: 'Português', href: '/cv/abner-bolandim-cv.pdf', lang: 'pt-BR' },
    { text: 'English', href: '/cv/abner-bolandim-cv-en.pdf', lang: 'en' },
  ],
}
