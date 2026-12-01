export type CertificateArea =
  'programacao' | 'testes' | 'agil' | 'seguranca' | 'idioma' | 'industria' | 'outros'

export const AREA_LABELS: Record<CertificateArea, string> = {
  programacao: 'Programação',
  testes: 'Testes',
  agil: 'Métodos ágeis',
  seguranca: 'Segurança',
  idioma: 'Idiomas',
  industria: 'Indústria',
  outros: 'Outros',
}

export interface Certificate {
  title: string
  issuer: string
  /** 'YYYY-MM' */
  issuedAt: string
  area: CertificateArea
  code?: string
  url?: string
  note?: string
}

const udemy = (code: string) => `https://www.udemy.com/certificate/${code}/`

export const CERTIFICATES_URL = 'https://www.linkedin.com/in/abnerbolandim/details/certifications/'

// newest first, same as LinkedIn
export const certificates: Certificate[] = [
  {
    title: 'Fundamentos de Cibersegurança',
    issuer: 'Plataforma NAU',
    issuedAt: '2026-11',
    area: 'seguranca',
    code: '7dbd52016fba442f826c3ef28da769c2',
  },
  {
    title: 'Inspeção em Solda',
    issuer: 'Udemy',
    issuedAt: '2026-10',
    area: 'industria',
    code: 'UC-bf9ccad3-61fc-4043-b438-bcb28f1bd74c',
    url: udemy('UC-bf9ccad3-61fc-4043-b438-bcb28f1bd74c'),
  },
  {
    title: 'Formação em Soldadura MIG/MAG',
    issuer: 'Novotecna',
    issuedAt: '2025-09',
    area: 'industria',
    code: '203/2025',
    note: '30 horas, em Coimbra.',
  },
  {
    title: 'Interpretação de Simbologia da Soldagem',
    issuer: 'Udemy',
    issuedAt: '2025-08',
    area: 'industria',
    code: 'UC-6a05a3ba-a174-43b8-9c83-89c4164abdd3',
    url: udemy('UC-6a05a3ba-a174-43b8-9c83-89c4164abdd3'),
  },
  {
    title: 'Operador de Máquinas',
    issuer: 'Academia Génios Livres',
    issuedAt: '2025-08',
    area: 'industria',
    code: '1099/2025',
    note: 'Operação e segurança de empilhadeiras e outras máquinas.',
  },
  {
    title: 'Teste de Software: técnicas, tipos e níveis',
    issuer: 'Udemy',
    issuedAt: '2023-10',
    area: 'testes',
    code: 'UC-0564e232-1cf6-4640-95cb-3dcfab3325d2',
    url: udemy('UC-0564e232-1cf6-4640-95cb-3dcfab3325d2'),
  },
  {
    title: 'Testes Automáticos com jUnit',
    issuer: 'Udemy',
    issuedAt: '2023-09',
    area: 'testes',
    code: 'UC-905a8251-02ae-4e61-b598-a70007794bc6',
    url: udemy('UC-905a8251-02ae-4e61-b598-a70007794bc6'),
  },
  {
    title: 'C#: Lógica de Programação e Algoritmos',
    issuer: 'Udemy',
    issuedAt: '2023-08',
    area: 'programacao',
    code: 'UC-59a6c8bd-f254-4965-bb91-726395aade00',
    url: udemy('UC-59a6c8bd-f254-4965-bb91-726395aade00'),
  },
  {
    title: 'Social Media Marketing e Redes Sociais',
    issuer: 'Udemy',
    issuedAt: '2023-03',
    area: 'outros',
    code: 'UC-e09f7b43-5a0f-49a7-9474-49c1c903e98f',
    url: udemy('UC-e09f7b43-5a0f-49a7-9474-49c1c903e98f'),
  },
  {
    title: 'Jira e Confluence',
    issuer: 'Canal Valor',
    issuedAt: '2023-03',
    area: 'agil',
  },
  {
    title: 'Introdução aos Métodos Ágeis',
    issuer: 'Canal Valor',
    issuedAt: '2023-02',
    area: 'agil',
  },
  {
    title: 'Orientação a Objetos em .NET',
    issuer: 'DIO',
    issuedAt: '2023-02',
    area: 'programacao',
    code: '99CA79FF',
  },
  {
    title: 'EF SET: inglês B1 intermediário',
    issuer: 'EF SET',
    issuedAt: '2023-01',
    area: 'idioma',
    code: '1bzQ3c',
  },
  {
    title: 'Python 3: Mundo 3',
    issuer: 'Curso em Vídeo',
    issuedAt: '2022-12',
    area: 'programacao',
    code: '642D3-685A-9',
  },
  {
    title: 'Git e GitHub',
    issuer: 'Curso em Vídeo',
    issuedAt: '2022-12',
    area: 'programacao',
    code: '642D3-A18C-A',
  },
  {
    title: 'Algoritmos e Lógica de Programação',
    issuer: 'Curso em Vídeo',
    issuedAt: '2022-12',
    area: 'programacao',
    code: '642D3-6297-8',
  },
]
