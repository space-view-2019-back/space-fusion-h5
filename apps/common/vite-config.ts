import { execSync } from 'child_process'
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

export interface AppPkgInfo {
  name: string
  version: string
  dependencies?: Record<string, string>
}

export interface AppInfo {
  pkg: AppPkgInfo
  /** 构建时间戳（ms） */
  buildTimestamp: number
  /** ISO 构建时间 */
  buildTime: string
  /** git short hash */
  gitHash: string
}

function getGitHash(): string {
  try {
    return execSync('git rev-parse --short HEAD', {
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return 'unknown'
  }
}

const CHINA_TZ = 'Asia/Shanghai'

/** 按中国时区取年月日时分秒 */
function getChinaDateParts(timestamp: number) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: CHINA_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(timestamp))

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '00'

  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second'),
  }
}

/** 打包时自动生成版本号：YYYYMMDD.HHmmss-gitHash（中国时区） */
function formatBuildVersion(timestamp: number, gitHash: string): string {
  const { year, month, day, hour, minute, second } =
    getChinaDateParts(timestamp)
  return `${year}${month}${day}.${hour}${minute}${second}-${gitHash}`
}

/** 中国时区可读构建时间，如 2026-04-15 17:26:00 */
function formatChinaBuildTime(timestamp: number): string {
  const { year, month, day, hour, minute, second } =
    getChinaDateParts(timestamp)
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`
}

/**
 * 生成打包时注入的应用版本信息（供 Vite define.__APP_INFO__ 使用）
 * version 在每次 build 时自动生成，无需手改 package.json
 */
export function createAppInfo(pkg: AppPkgInfo): AppInfo {
  const buildTimestamp = Date.now()
  const gitHash = getGitHash()
  const version = formatBuildVersion(buildTimestamp, gitHash)
  return {
    pkg: {
      name: pkg.name,
      version,
      dependencies: pkg.dependencies,
    },
    buildTimestamp,
    buildTime: formatChinaBuildTime(buildTimestamp),
    gitHash,
  }
}
