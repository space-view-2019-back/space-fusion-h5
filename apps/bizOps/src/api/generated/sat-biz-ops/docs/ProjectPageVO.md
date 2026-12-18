# ProjectPageVO

项目分页查询VO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 项目ID | [optional] [default to undefined]
**projectName** | **string** | 项目名称，必填；项目全称 | [optional] [default to undefined]
**projectNumber** | **string** | 项目代号，必填；系统自动生成，如 XH21015 | [optional] [default to undefined]
**projectCategory** | **string** | 项目分类，必填；枚举：1-型号 2-单机产品销售 3-协外 4-预先研究 5-自主研发 | [optional] [default to undefined]
**userName** | **string** | 用户，必填；委托方/客户单位名称 | [optional] [default to undefined]
**projectLeaderId** | **string** | 项目负责人人员ID，必填 | [optional] [default to undefined]
**projectLeaderName** | **string** | 项目负责人姓名 | [optional] [default to undefined]
**responsibleDeptId** | **string** | 责任部门ID，必填；部门主数据ID | [optional] [default to undefined]
**responsibleDeptName** | **string** | 责任部门名称 | [optional] [default to undefined]
**userInitialDemand** | **string** | 用户初步诉求，非必填 | [optional] [default to undefined]
**projectType** | **string** | 项目类型，必填；枚举：1-开拓项目，2-立项项目 | [optional] [default to undefined]
**projectStatus** | **string** | 项目状态；枚举：1-推进中 2-转订单 3-关闭 | [optional] [default to undefined]
**orderAmount** | **number** | 转订单金额（万元），非必填；状态为转订单时写入 | [optional] [default to undefined]
**contractAmount** | **number** | 合同总额（万元），在研字段 | [optional] [default to undefined]
**signedContract** | **boolean** | 是否签署合同，在研字段；true-是，false-否 | [optional] [default to undefined]
**deliveryDate** | **string** | 交付时间，在研字段 | [optional] [default to undefined]
**directCostLimit** | **number** | 直接成本支出上限额（万元），在研字段；为空表示不设上限 | [optional] [default to undefined]
**laborCostLimit** | **number** | 人工支出上限额（万元），在研字段；为空表示不设上限 | [optional] [default to undefined]
**indirectAllocationLimit** | **number** | 间接分摊支出上限额（万元），在研字段；为空表示不设上限 | [optional] [default to undefined]
**targetProfit** | **number** | 目标利润（万元），在研字段 | [optional] [default to undefined]
**createdAt** | **string** | 创建时间 | [optional] [default to undefined]
**updatedAt** | **string** | 更新时间 | [optional] [default to undefined]
**fromSync** | **boolean** | 是否来源于同步数据 | [optional] [default to undefined]
**processId** | **string** | 流程ID | [optional] [default to undefined]
**versionId** | **string** | 版本ID | [optional] [default to undefined]
**processStatus** | **string** | 审批状态 | [optional] [default to undefined]
**processLock** | **boolean** | 流程锁定 | [optional] [default to undefined]

## Example

```typescript
import { ProjectPageVO } from './api';

const instance: ProjectPageVO = {
    id,
    projectName,
    projectNumber,
    projectCategory,
    userName,
    projectLeaderId,
    projectLeaderName,
    responsibleDeptId,
    responsibleDeptName,
    userInitialDemand,
    projectType,
    projectStatus,
    orderAmount,
    contractAmount,
    signedContract,
    deliveryDate,
    directCostLimit,
    laborCostLimit,
    indirectAllocationLimit,
    targetProfit,
    createdAt,
    updatedAt,
    fromSync,
    processId,
    versionId,
    processStatus,
    processLock,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
