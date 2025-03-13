// import 'virtual:svg-icons-register'
import { App } from 'vue'

import SvgIcon from './src/SvgIcon.vue'

export { SvgIcon }

export default {
  install: (app: App) => {
    app.component('SvgIcon', SvgIcon)
  },
}
