export type Track = 'admin' | 'dev' | 'both'

export interface Leg {
  from: number
  to: number
  title: string
  detail: string
  track: Track
  note: string
  en: { title: string; detail: string; note: string }
}

export const progress = { started: false, at: 0 }

export const legs: Leg[] = [
  {
    from: 1,
    to: 1,
    title: 'Preparação',
    detail: 'Trailhead e org de desenvolvimento',
    track: 'both',
    note: 'Criar o perfil no Trailhead e uma org Developer Edition para praticar, e fazer o módulo Salesforce Platform Basics.',
    en: {
      title: 'Getting ready',
      detail: 'Trailhead and a developer org',
      note: 'Set up a Trailhead profile and a Developer Edition org to practise in, and take the Salesforce Platform Basics module.',
    },
  },
  {
    from: 2,
    to: 5,
    title: 'Fundamentos de admin',
    detail: 'Trilha Admin Beginner',
    track: 'admin',
    note: 'Modelagem de dados, fórmulas e validações, segurança e permissões, relatórios e Lightning App Builder. Marco: montar um objeto inteiro pelo Setup.',
    en: {
      title: 'Admin basics',
      detail: 'Admin Beginner trail',
      note: 'Data modelling, formulas and validation rules, security and permissions, reports and the Lightning App Builder. Milestone: build a whole object through Setup.',
    },
  },
  {
    from: 6,
    to: 7,
    title: 'Automação com Flow',
    detail: 'Flow Builder',
    track: 'admin',
    note: 'Fluxos disparados por registro e fluxos de tela. Marco: uma superbadge de Flow.',
    en: {
      title: 'Automation with Flow',
      detail: 'Flow Builder',
      note: 'Record-triggered flows and screen flows. Milestone: a Flow superbadge.',
    },
  },
  {
    from: 8,
    to: 11,
    title: 'Apex',
    detail: 'Trilha Developer Beginner',
    track: 'dev',
    note: 'Governor limits, código em lote, triggers e testes com pelo menos 75% de cobertura. É a parte mais perto do C#. Marco: uma superbadge de Apex.',
    en: {
      title: 'Apex',
      detail: 'Developer Beginner trail',
      note: 'Governor limits, bulk-safe code, triggers and tests with at least 75% coverage. The closest part to C#. Milestone: an Apex superbadge.',
    },
  },
  {
    from: 12,
    to: 14,
    title: 'Lightning Web Components',
    detail: 'LWC com Apex e testes em Jest',
    track: 'dev',
    note: 'O front-end da Salesforce, perto do que faço em React. Marco: um componente meu ligado a dados reais da org.',
    en: {
      title: 'Lightning Web Components',
      detail: 'LWC with Apex and Jest tests',
      note: "Salesforce's front end, close to what I do in React. Milestone: a component of my own wired to real org data.",
    },
  },
  {
    from: 15,
    to: 17,
    title: 'Integração e certificação',
    detail: 'Callouts REST e provas oficiais',
    track: 'both',
    note: 'Callouts REST e Named Credentials. Depois, a certificação Platform Administrator e, em seguida, a Platform Developer I.',
    en: {
      title: 'Integration and certification',
      detail: 'REST callouts and official exams',
      note: 'REST callouts and Named Credentials. Then the Platform Administrator certification, followed by Platform Developer I.',
    },
  },
]
