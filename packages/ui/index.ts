// import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

// import { App } from 'vue'

import Button from './components/Button/index.vue'
import Input from './components/Input/index.vue'

export { Button, Input }

// 导出组件类型
export type MButtonInstance = InstanceType<typeof Button>
export type MInputInstance = InstanceType<typeof Input>

/**
 * 全局注册组件
 * 其他项目的mian.ts引入：
 * // import UI from '@monorepo/ui'
 * // app.use(UI)
 */
// export default {
//   install(app: App) {
//     // app.use(ElementPlus) // 会导致打包体积过大

//     app.component('MButton', Button)
//     app.component('MInput', Input)
//   }
// }
