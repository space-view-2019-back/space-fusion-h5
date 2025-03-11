// import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import { App } from 'vue'

import Button from './components/Button/index.vue'
import Input from './components/Input/index.vue'

export { Button, Input }

export default {
  install(app: App) {
    // app.use(ElementPlus) // 会导致打包体积过大

    app.component('MButton', Button)
    app.component('MInput', Input)
  }
}
