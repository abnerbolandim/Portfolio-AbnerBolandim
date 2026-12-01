import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(router)

// mount once the first route is known, so the page does not paint empty first
router.isReady().then(() => app.mount('#app'))
