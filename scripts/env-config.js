/**
 * 环境变量生成器配置文件
 * 支持动态配置各平台地址和后端环境
 */

// 平台配置 - 可以轻松添加新平台或修改现有平台
const PLATFORM_CONFIG = {
  authCenter: {
    name: '认证中心',
    port: 5172,
    path: '/auth-center',
  },
  oa: {
    name: '星云办公平台',
    port: 5173,
    path: '/oa',
  },
  insight: {
    name: '星云总览平台',
    port: 5174,
    path: '/insight',
  },
  workFlow: {
    name: '数字化看板',
    port: 5175,
    path: '/work-flow',
  },
  planManage: {
    name: '计划管理',
    port: 5176,
    path: '/plan-manage',
  },
  satManager: {
    name: '星云卫星平台',
    port: 5177,
    path: '/sat-manager',
  },
  qualityConfirm: {
    name: '质量确认平台',
    port: 5178,
    path: '/quality-confirm',
  },
  bizOps: {
    name: '经营管理系统',
    port: 5179,
    path: '/sf-biz-ops',
  },
  aitMultipleRealTimeTelemetry: {
    name: 'AIT多星实时遥测',
    port: 5180,
    path: '/ait-multiple-real-time-telemetry',
  },
}

// 后端环境配置 - 支持添加新的@@RE002@@环境
const BACKEND_ENVIRONMENTS = {
  LOCAL: {
    name: '本地环境',
    apiUrl: 'http://127.0.0.1:32101',
    websocketUrl: 'ws://127.0.0.1:32101',
  },
  GQ: {
    name: '吕广强本地',
    apiUrl: 'http://10.67.206.152:32101',
    websocketUrl: 'ws://10.67.206.152:32101',
  },
  WH: {
    name: '王欢本地',
    apiUrl: 'http://10.67.206.150:32101',
    websocketUrl: 'ws://10.67.206.150:32101',
  },
  PH: {
    name: '陈沛华',
    apiUrl: 'http://10.67.206.11:32101',
    websocketUrl: 'ws://10.67.206.11:32101',
  },
  AIT: {
    name: 'AIT多星实时遥测',
    apiUrl: 'http://10.67.206.11:8124',
    websocketUrl: 'ws://10.67.206.11:8224',
  },
  AITPROD: {
    name: 'AIT多星实时遥测生产环境',
    apiUrl: 'http://10.67.237.20:8124',
    websocketUrl: 'ws://10.67.237.20:8224',
  },
  PROD: {
    name: '线上环境',
    apiUrl: 'https://fusion.qxsjcloud.com:9988/sf-api',
    websocketUrl: 'wss://fusion.qxsjcloud.com:9988/sf-api',
  },
  TestSatManager: {
    name: '测试星云卫星平台',
    apiUrl: 'https://api.qxsjcloud.com',
    websocketUrl: 'wss://api.qxsjcloud.com',
  },
}

// AI助手配置 - 各项目线下/线上地址
const AI_ASSISTANT_CONFIG = {
  bizOps: {
    name: '经营管理系统',
    // offline: 'https://fusion.qxsjcloud.com:9988/biz-ops-agent/?token=',
    // online: 'https://fusion.qxsjcloud.com:9988/biz-ops-agent/?token=',
    offline: 'http://10.67.206.150:3985/?token=',
    online: 'http://10.67.206.150:3985/?token=',
  },
}

// 默认配置
const DEFAULT_CONFIG = {
  host: 'auto', // 'auto' 表示自动获取内网IP，也可以指定具体IP
  environment: 'GQ',
  // AI助手使用线下或线上地址：'offline' | 'online'
  aiAssistantMode: 'offline',
  outputFile: '.env.development',
  includeComments: true,
  includeOtherEnvironments: true,
}

module.exports = {
  PLATFORM_CONFIG,
  BACKEND_ENVIRONMENTS,
  AI_ASSISTANT_CONFIG,
  DEFAULT_CONFIG,
}
