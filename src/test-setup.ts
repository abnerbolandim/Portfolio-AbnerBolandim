import { config } from '@vue/test-utils'
import { setLang } from '@/i18n'

setLang('pt')

config.global.stubs = { ...config.global.stubs, 'transition-group': false }
