# Portfolio-AbnerBolandim

Meu portfólio: projetos, trajetória e contato.

No ar em https://abnerbolandim.vercel.app

O site é montado como um painel de partidas de aeroporto, com letras que viram (split-flap). Tem versão em português e inglês, modo noite e som opcional. Conforme a página desce, um avião faz a rota entre as seções e pousa no rodapé.

## Tecnologias

- Vue 3 com TypeScript, Vite, Vue Router e Pinia
- GSAP com ScrollTrigger nas animações de rolagem
- Vitest e Vue Test Utils
- ESLint, Oxlint e Prettier
- GitHub Actions roda lint, testes e build a cada push
- Deploy automático na Vercel

## Rodando localmente

Precisa do Node.js `^22.18.0` ou `>=24.12.0`.

```sh
npm install
npm run dev        # http://localhost:5173
npm run test:unit
npm run lint
npm run build
npm run preview
```

## Pastas

```
src/
├── assets/       CSS global e variáveis de cor, fonte e espaço
├── audio/        som das letras virando
├── components/
│   ├── board/    painel, letras split-flap e relógio
│   ├── projects/ filtro, ordem, busca e tela do projeto
│   ├── about/    rota, cartão de embarque, certificados e currículos
│   └── layout/   cabeçalho, rodapé e chaves (idioma, noite, som)
├── data/         todo o conteúdo: perfil, projetos, carreira e certificados
├── i18n/         textos em português e inglês
├── router/
├── stores/       filtro e ordem dos projetos
├── types/
├── utils/
└── views/        Início, Projetos, Detalhe, Sobre e 404
```

| Rota              | Página                             |
| ----------------- | ---------------------------------- |
| `/`               | Início                             |
| `/projetos`       | Todos os projetos, com filtro      |
| `/projetos/:slug` | Detalhe de um projeto              |
| `/sobre`          | Trajetória, certificados e contato |

## Adicionando um projeto

Coloque um objeto em [`src/data/projects.ts`](src/data/projects.ts), mantendo a lista do mais novo para o mais antigo:

```ts
{
  slug: 'meu-projeto',        // vira /projetos/meu-projeto
  title: 'Meu Projeto',
  summary: 'Uma frase curta.',
  description: 'Texto da página do projeto. Parágrafos separados por \n\n.',
  en: { summary: '...', description: '...' },
  category: 'web',            // web | vue | mobile | backend | csharp | python
  context: 'estudo',          // trabalho | produto | sob-medida | estudo
  technologies: ['Vue', 'TypeScript'],
  status: 'concluido',        // concluido | em-andamento | planejado
  startedAt: '2026-01',
  endedAt: '2026-03',         // opcional
  repositoryUrl: 'https://github.com/abnerbolandim/meu-projeto', // ou privateRepo: true
  demoUrl: 'https://...',     // opcional
  image: '/projetos/meu-projeto.webp', // opcional
  featured: true,             // opcional, aparece no início
}
```

Se tiver imagem, coloque também uma `public/og/meu-projeto.jpg` (1200×630), que é a prévia usada quando o link é compartilhado.

Os testes conferem slugs repetidos, datas, ordem, a versão em inglês e se nenhum projeto privado mostra link de repositório. `npm run test:unit` avisa se algo ficou errado.
