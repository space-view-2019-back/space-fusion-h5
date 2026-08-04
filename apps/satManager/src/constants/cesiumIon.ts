/**
 * Cesium Ion 访问令牌（单一来源，DRY）
 * main.ts 的 vue-cesium 与大屏潜航街景子系统（diveTiles）共用同一 token；
 * main.ts 为副作用模块不可被业务模块 import，故令牌独立成常量文件
 */
export const ION_ACCESS_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIzNTg0MGMwNS04ODk0LTRhMzYtYjgyZS0wNGM3NDAwYzU1N2EiLCJpZCI6MTMyNTM1LCJpYXQiOjE2ODA4MzE0MDZ9.ZhpSsurrCfNNOLdSRUTcVytET3lWlAPGnvLvU6pLJFE'
