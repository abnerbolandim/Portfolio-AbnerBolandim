import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { lang, setLang, t, tr } from '../index'
import LangSwitch from '@/components/layout/LangSwitch.vue'
import { formatRange } from '@/utils/date'
import { careerRows, projectRows } from '@/utils/board'
import { career, education } from '@/data/career'
import { profile } from '@/data/profile'
import { projects } from '@/data/projects'

afterEach(() => setLang('pt'))

describe('idiomas', () => {
  it('troca os textos fixos, os meses e os status', () => {
    setLang('en')
    expect(t('nav.journey')).toBe('Journey')
    expect(formatRange('2025-10', '2026-11')).toBe('oct 2025 — nov 2026')
    expect(careerRows(career)[0]!.status).toBe('Studying')

    setLang('pt')
    expect(t('nav.journey')).toBe('Trajetória')
    expect(careerRows(career)[0]!.status).toBe('Cursando')
  })

  it('preenche os valores do texto', () => {
    expect(t('detail.shareValue', { n: 65 })).toBe('cerca de 65%')
    setLang('en')
    expect(t('detail.shareValue', { n: 65 })).toBe('about 65%')
  })

  it('o seletor PT · EN troca o idioma e marca o escolhido', async () => {
    const wrapper = mount(LangSwitch)
    const [pt, en] = wrapper.findAll('button')
    expect(pt!.attributes('aria-pressed')).toBe('true')

    await en!.trigger('click')
    expect(lang.value).toBe('en')
    expect(en!.attributes('aria-pressed')).toBe('true')
    expect(document.documentElement.lang).toBe('en')
  })
})

describe('conteúdo em inglês', () => {
  it('troca cargos, notas e o texto sobre mim', () => {
    const dev = career.find((s) => s.title === 'Desenvolvedor Full Stack Júnior')!

    expect(tr(dev, 'title')).toBe('Desenvolvedor Full Stack Júnior')
    setLang('en')
    expect(tr(dev, 'title')).toBe('Junior Full Stack Developer')
    expect(tr(dev, 'note')).toContain('moved back to Brazil')
    expect(tr(profile, 'headline')).toContain('until November 2026')
    expect(careerRows(career)[0]!.destination).toBe('Systems Analysis and Development')
  })

  it('tem versão em inglês para cada etapa e curso', () => {
    expect(career.every((s) => s.en?.title && s.en.note)).toBe(true)
    expect(education.every((c) => c.en?.title)).toBe(true)
  })
})

describe('projetos em inglês', () => {
  it('todo projeto tem resumo e descrição em inglês', () => {
    expect(projects.every((p) => p.en?.summary && p.en.description)).toBe(true)
  })

  it('troca o nome só quando ele não é um nome próprio', () => {
    const quiz = projects.find((p) => p.slug === 'quiz-flutter')!
    const kodapet = projects.find((p) => p.slug === 'koda-mobile')!
    setLang('en')
    expect(tr(quiz, 'title')).toBe('Simple Quiz')
    expect(tr(kodapet, 'title')).toBe('KodaPet · App')
    expect(projectRows([kodapet])[0]!.detail).toBe(
      'Product · React Native · Expo · TypeScript · with EduCsg',
    )
  })
})

describe('nome da aba', () => {
  it('segue o idioma escolhido, também no meio da navegação', async () => {
    const { default: router } = await import('@/router')
    await router.push('/projetos')
    await router.isReady()
    expect(document.title).toBe('Projetos | Abner Bolandim')

    setLang('en')
    await nextTick()
    expect(document.title).toBe('Projects | Abner Bolandim')

    await router.push('/projetos/quiz-flutter')
    expect(document.title).toBe('Simple Quiz | Abner Bolandim')

    await router.push('/')
    expect(document.title).toBe('Abner Bolandim · Junior Full Stack Developer')
  })
})
