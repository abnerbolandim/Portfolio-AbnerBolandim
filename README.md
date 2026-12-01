# Portfolio-AbnerBolandim

Portfólio pessoal desenvolvido com **Vue 3 + TypeScript**, apresentando projetos em diferentes tecnologias: **React**, **JavaScript**, **Python** e, futuramente, **Backend**.

## Tecnologias

- [Vue 3](https://vuejs.org/) (Composition API + `<script setup>`)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) — build e servidor de desenvolvimento
- [Vue Router](https://router.vuejs.org/) — rotas
- [Pinia](https://pinia.vuejs.org/) — gerenciamento de estado
- [Vitest](https://vitest.dev/) + Vue Test Utils — testes unitários
- ESLint + Oxlint + Prettier — qualidade e formatação de código
- GitHub Actions — CI (lint, testes e build a cada push/PR)

## Como rodar

Pré-requisito: Node.js `^22.18.0` ou `>=24.12.0`.

```sh
npm install        # instala as dependências
npm run dev        # servidor de desenvolvimento (http://localhost:5173)
npm run build      # type-check + build de produção em /dist
npm run preview    # pré-visualiza o build
npm run test:unit  # testes unitários
npm run lint       # lint com correção automática
npm run format     # formata o código com Prettier
```

## Estrutura

```
src/
├── assets/            # CSS global e variáveis de tema
├── components/
│   ├── layout/        # TheHeader, TheFooter
│   ├── projects/      # ProjectCard, ProjectFilter, TechBadge
│   └── __tests__/     # testes de componentes
├── data/
│   └── projects.ts    # ← lista de projetos exibidos
├── router/            # rotas da aplicação
├── stores/            # stores Pinia (filtro e busca de projetos)
├── types/
│   └── project.ts     # tipos e rótulos de categoria/status
└── views/             # páginas: Início, Projetos, Detalhe, Sobre, 404
```

### Rotas

| Rota               | Página                         |
| ------------------ | ------------------------------ |
| `/`                | Início + projetos em destaque  |
| `/projetos`        | Todos os projetos, com filtro  |
| `/projetos/:slug`  | Detalhes de um projeto         |
| `/sobre`           | Sobre mim e contato            |

## Adicionando um projeto

Edite [`src/data/projects.ts`](src/data/projects.ts) e adicione um objeto:

```ts
{
  slug: 'meu-projeto',              // usado na URL
  title: 'Meu Projeto',
  summary: 'Resumo curto para o card.',
  description: 'Descrição completa para a página de detalhes.',
  category: 'react',                // 'react' | 'javascript' | 'python' | 'backend'
  technologies: ['React', 'Vite'],
  status: 'concluido',              // 'concluido' | 'em-andamento' | 'planejado'
  repositoryUrl: 'https://github.com/usuario/meu-projeto',
  demoUrl: 'https://meu-projeto.vercel.app', // opcional
  image: '/images/projetos/meu-projeto.png', // opcional (arquivo em /public)
  featured: true,                   // opcional: aparece na página inicial
}
```

Para criar uma nova categoria, adicione-a ao tipo `ProjectCategory` e ao objeto `CATEGORY_LABELS` em [`src/types/project.ts`](src/types/project.ts). O TypeScript vai acusar qualquer lugar que precise ser atualizado.

## Licença

MIT
