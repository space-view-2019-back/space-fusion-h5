#!/usr/bin/env node

const os = require('os')
const fs = require('fs')
const path = require('path')
const {
  PLATFORM_CONFIG,
  BACKEND_ENVIRONMENTS,
  DEFAULT_CONFIG,
} = require('./env-config')

/**
 * 获取本机内网IP地址
 * 优先选择真正的内网IP地址
 */
function getLocalIP() {
  const interfaces = os.networkInterfaces()

  // 定义IP地址优先级模式（按优先级从高到低）
  const preferredPatterns = [
    /^192\.168\./, // 192.168.x.x (最常见的内网地址)
    /^10\./, // 10.x.x.x (企业内网)
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // 172.16-31.x.x (私有网络)
  ]

  // 需要排除的适配器名称（通常是虚拟网络或特殊网络）
  const excludeAdapters = [
    'mihomo',
    'vmware',
    'vEthernet',
    'Default Switch',
    'Bluetooth',
    'Loopback',
  ]

  // 收集所有可用的IPv4地址
  const availableIPs = []

  for (const name of Object.keys(interfaces)) {
    // 跳过排除的适配器
    if (
      excludeAdapters.some((exclude) =>
        name.toLowerCase().includes(exclude.toLowerCase())
      )
    ) {
      continue
    }

    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        availableIPs.push({
          address: iface.address,
          interface: name,
          priority: getPriority(iface.address, preferredPatterns),
        })
      }
    }
  }

  // 按优先级排序，选择最佳IP
  availableIPs.sort((a, b) => b.priority - a.priority)

  if (availableIPs.length > 0) {
    const selected = availableIPs[0]
    console.log(`🌐 选择网络接口: ${selected.interface} (${selected.address})`)
    return selected.address
  }

  // 如果没有找到合适的IP，回退到第一个可用的非内部IP
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        console.log(`🌐 回退选择网络接口: ${name} (${iface.address})`)
        return iface.address
      }
    }
  }

  return '127.0.0.1'
}

/**
 * 计算IP地址的优先级
 */
function getPriority(address, patterns) {
  for (let i = 0; i < patterns.length; i++) {
    if (patterns[i].test(address)) {
      return patterns.length - i // 优先级越高，分数越高
    }
  }
  return 0 // 其他地址优先级最低
}

/**
 * 生成环境变量文件内容
 */
function generateEnvContent() {
  const host = getLocalIP()
  const environment = DEFAULT_CONFIG.environment
  const backendEnv = BACKEND_ENVIRONMENTS[environment]

  let content = ''

  content += `# 应用端口配置\n`
  content += `# 自动生成时间: ${new Date().toLocaleString()}\n`
  content += `# 主机地址: ${host}\n`
  content += `# 后端环境: ${backendEnv.name}\n\n`

  content += `# 应用端口\n`

  // 生成端口变量
  Object.entries(PLATFORM_CONFIG).forEach(([key, config]) => {
    const envKey =
      key === 'authCenter'
        ? 'AUTH_PORT'
        : key === 'workFlow'
          ? 'FLOW_PORT'
          : key === 'planManage'
            ? 'PLAN_PORT'
            : key === 'satManager'
              ? 'SAT_PORT'
              : `${key.toUpperCase()}_PORT`

    content += `VITE_APP_${envKey} = ${config.port}\n`
  })

  content += `\n## 各平台地址\n`

  // 生成平台地址变量
  Object.entries(PLATFORM_CONFIG).forEach(([key, config]) => {
    const url = `http://${host}:${config.port}`
    const envKey =
      key === 'authCenter'
        ? 'AUTH_CENTER_URL'
        : key === 'workFlow'
          ? 'WORK_FLOW_URL'
          : key === 'planManage'
            ? 'PLAN_MANAGE_URL'
            : key === 'satManager'
              ? 'SAT_MANAGER_URL'
              : `${key.toUpperCase()}_URL`

    content += `# ${config.name}\n`
    content += `VITE_${envKey} = ${url}\n`
  })

  content += `\n## 后端接口地址\n`
  content += `# ${backendEnv.name}\n`
  content += `VITE_APP_API_URL = ${backendEnv.apiUrl}\n`
  content += `VITE_APP_WEBSOCKET_URL = ${backendEnv.websocketUrl}\n`

  // 添加其他环境的注释
  content += `\n# 其他环境配置 (注释状态)\n`
  Object.entries(BACKEND_ENVIRONMENTS).forEach(([envKey, envConfig]) => {
    if (envKey !== environment) {
      content += `# ${envConfig.name}\n`
      content += `# VITE_APP_API_URL = ${envConfig.apiUrl}\n`
      content += `# VITE_APP_WEBSOCKET_URL = ${envConfig.websocketUrl}\n`
    }
  })

  return content
}

/**
 * 主函数
 */
function main() {
  try {
    const envContent = generateEnvContent()
    const envPath = path.join(process.cwd(), DEFAULT_CONFIG.outputFile)

    fs.writeFileSync(envPath, envContent, 'utf8')

    console.log('✅ 环境变量文件自动生成成功!')
    console.log(`📁 文件路径: ${envPath}`)
    console.log(`🌐 主机地址: ${getLocalIP()}`)
    console.log(`🔧 后端环境: ${DEFAULT_CONFIG.environment}`)
  } catch (error) {
    console.error('❌ 生成环境变量文件失败:', error.message)
    process.exit(1)
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  main()
}

module.exports = {
  generateEnvContent,
  getLocalIP,
}
