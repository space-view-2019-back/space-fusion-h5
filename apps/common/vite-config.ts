import { dirname, resolve } from 'path'
import { fileURLToPath } from 'url'

// 在 ESM 环境中，需要使用 import.meta.url 来获取当前文件路径
// 然后转换为 CommonJS 风格的 __dirname
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// monorepo 的根目录是向上两层
const monorepoRoot = resolve(__dirname, '../..')

/**
 * 获取 monorepo 中所有应用和包的共享路径别名。
 * 这个函数不依赖外部传入的路径，使其完全自包含和稳健。
 */
export function getSharedAliases() {
  return {
    // 指向共享 packages
    '@monorepo/auth': resolve(monorepoRoot, 'packages/auth'),
    '@monorepo/utils': resolve(monorepoRoot, 'packages/utils'),
    '@monorepo/ui': resolve(monorepoRoot, 'packages/ui'),
    '@monorepo/styles': resolve(monorepoRoot, 'packages/styles/index.css'),
    '@monorepo/svgIcon': resolve(monorepoRoot, 'packages/svgIcon'),

    // 指向 apps 目录中的应用源码和公共模块
    '@common': resolve(monorepoRoot, 'apps/common'),
    '@authCenter': resolve(monorepoRoot, 'apps/authCenter/src'),
    '@oa': resolve(monorepoRoot, 'apps/oa/src'),
    '@insight': resolve(monorepoRoot, 'apps/insight/src'),
    '@workFlow': resolve(monorepoRoot, 'apps/workFlow/src'),
    '@planManage': resolve(monorepoRoot, 'apps/planManage/src'),
    '@satManager': resolve(monorepoRoot, 'apps/satManager/src'),
    '@bizOps': resolve(monorepoRoot, 'apps/bizOps/src'),
    '@quality': resolve(monorepoRoot, 'apps/quality-confirm/src'),
    '@ait': resolve(monorepoRoot, 'apps/aitMultipleRealTimeTelemetry/src'),
  }
}
