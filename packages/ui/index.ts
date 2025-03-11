import { App } from 'vue'
import Button from './components/Button/index.vue'
import Input from './components/Input/index.vue'

export { Button, Input }

export default {
  install(app: App) {
    app.component('MButton', Button)
    app.component('MInput', Input)
  }
}
