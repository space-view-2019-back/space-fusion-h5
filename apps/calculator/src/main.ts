import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import UI from '@monorepo/ui'
import App from './App.vue'
import './style.css'

const app = createApp(App)
app.use(ElementPlus)
app.use(UI)
app.mount('#app')