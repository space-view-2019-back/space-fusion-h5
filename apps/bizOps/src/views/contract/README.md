# 合同管理

经营管理系统（bizOps）合同台账页面说明。

## 功能概览

- 合同列表查询、创建、编辑、删除、导入、草稿
- 合同标的与收付节点管理
- **合同收藏**：收藏 / 取消收藏、我的收藏筛选、收藏行高亮

## 合同收藏

基于接口 `/contract/favorite`：

| 能力 | 接口 | 说明 |
|------|------|------|
| 收藏 | `POST /contract/favorite/collect` | 参数：`{ contractId }` |
| 取消收藏 | `POST /contract/favorite/cancel` | 参数：`{ contractId }` |
| 我的收藏分页 | `POST /contract/favorite/page` | 按收藏时间倒序 |

### 使用方式

1. 列表左侧星标：点击收藏 / 取消收藏
2. 已收藏行：暖金色渐变背景 + 左侧琥珀色竖条，便于识别
3. 顶部「我的收藏」：切换仅看当前用户收藏的合同；再次点击回到「全部合同」

### 相关文件

- API 封装：`apps/bizOps/src/api/contract.ts`
- 列表与高亮：`ContractTable.vue`
- 收藏筛选入口：`SearchBar.vue`
