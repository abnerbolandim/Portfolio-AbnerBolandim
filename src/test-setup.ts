import { config } from '@vue/test-utils'
import { setLang } from '@/i18n'

// tests read the Portuguese site, whatever language the test browser reports
setLang('pt')

// boards slide their rows with a TransitionGroup; the real one keeps them inside <tbody>
config.global.stubs = { ...config.global.stubs, 'transition-group': false }
