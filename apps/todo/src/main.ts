import { createApp } from 'vue'

import '@monorepo/styles'

// import UI from '@monorepo/ui'

import App from './App.vue'

const app = createApp(App)
// app.use(UI)
app.mount('#app')
