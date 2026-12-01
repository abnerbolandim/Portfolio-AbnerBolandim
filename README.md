# Portfolio-AbnerBolandim

Meu portfólio pessoal: projetos, trajetória e contato.

**No ar:** https://abnerbolandim.vercel.app

A página inicial mostra a carreira como uma linha do tempo de 2020 até hoje, com cada projeto marcado na data em que começou, os empregos, os cursos e os certificados.

## Tecnologias

- [Vue 3](https://vuejs.org/) com `<script setup>` e [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/), [Vue Router](https://router.vuejs.org/) e [Pinia](https://pinia.vuejs.org/)
- [Vitest](https://vitest.dev/) + Vue Test Utils
- ESLint + Oxlint + Prettier
- GitHub Actions (lint, testes e build a cada push) e deploy automático na Vercel

## Como rodar

Pré-requisito: Node.js `^22.18.0` ou `>=24.12.0`.

```sh
npm install
npm run dev        # http://localhost:5173
npm run test:unit  # testes
npm run lint
npm run build      # type-check + build em /dist
npm run preview    # serve o build
```

## Estrutura

```
src/
├── assets/          # CSS global e tokens (cores, fontes, espaços)
├── components/
│   ├── home/        # TimelineRail, a linha do tempo
│   ├── projects/    # ProjectCard, ProjectFilter, TechBadge
│   ├── about/       # CertificateList, ContactLinks
│   └── layout/      # TheHeader, TheFooter
├── data/            # todo o conteúdo do site
│   ├── profile.ts       # nome, cargo, textos, competências, contatos
│   ├── projects.ts      # projetos
│   ├── career.ts        # empregos e formação
│   └── certificates.ts  # certificados
├── router/
├── stores/          # filtro de projetos
├── types/project.ts # tipos e rótulos de categoria, status e contexto
├── utils/           # datas e escala da linha do tempo
└── views/           # Início, Projetos, Detalhe, Trajetória, 404
```

| Rota              | Página                                |
| ----------------- | ------------------------------------- |
| `/`               | Início, linha do tempo e destaques    |
| `/projetos`       | Todos os projetos por ano, com filtro |
| `/projetos/:slug` | Detalhe de um projeto                 |
| `/sobre`          | Trajetória, certificados e contato    |

## Adicionando um projeto

Inclua um objeto em [`src/data/projects.ts`](src/data/projects.ts), mantendo a lista do mais novo para o mais antigo. Ele aparece na lista, no filtro e na linha do tempo:

```ts
{
  slug: 'meu-projeto',          // vira /projetos/meu-projeto
  title: 'Meu Projeto',
  summary: 'Uma frase para o card.',
  description: 'Texto da página de detalhe. Parágrafos separados por \n\n.',
  category: 'web',              // web | vue | mobile | backend | csharp | python
  context: 'estudo',            // produto | sob-medida | estudo
  technologies: ['Vue', 'TypeScript'],
  status: 'concluido',          // concluido | em-andamento | planejado
  startedAt: '2026-01',
  endedAt: '2026-03',           // opcional
  repositoryUrl: 'https://github.com/abnerbolandim/meu-projeto', // ou privateRepo: true
  demoUrl: 'https://...',       // opcional
  featured: true,               // opcional: aparece na página inicial
}
```

Os testes conferem slugs repetidos, formato e ordem das datas e a participação em projetos em dupla. Se algo ficar errado, `npm run test:unit` avisa.
