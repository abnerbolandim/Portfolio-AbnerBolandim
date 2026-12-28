import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SitesGate from '../board/SitesGate.vue'

describe('SitesGate', () => {
  it('leva para a página de sites e para a máquina de montar', () => {
    const links = mount(SitesGate)
      .findAll('a')
      .map((a) => a.attributes('href'))
    expect(links).toEqual(['/sites', '/sites#montar'])
  })
})
