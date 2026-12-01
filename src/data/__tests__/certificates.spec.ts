import { describe, expect, it } from 'vitest'
import { certificates } from '../certificates'

describe('certificates data', () => {
  it('usa datas YYYY-MM, do mais novo para o mais antigo', () => {
    const dates = certificates.map((c) => c.issuedAt)
    expect(dates.every((d) => /^\d{4}-(0[1-9]|1[0-2])$/.test(d))).toBe(true)
    expect(dates).toEqual([...dates].sort().reverse())
  })

  it('não repete certificado', () => {
    const titles = certificates.map((c) => c.title)
    expect(new Set(titles).size).toBe(titles.length)
  })

  it('só linka para endereços https', () => {
    const urls = certificates.flatMap((c) => (c.url ? [c.url] : []))
    expect(urls.every((u) => u.startsWith('https://'))).toBe(true)
  })
})
