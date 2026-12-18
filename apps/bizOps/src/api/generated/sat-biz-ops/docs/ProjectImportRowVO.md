# ProjectImportRowVO

项目导入解析行，字段与项目创建DTO一致

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**rowNum** | **number** | Excel 行号 | [optional] [default to undefined]
**projectNumber** | **string** | 项目代号，选填；传入时命中已有项目则复用该记录并转为在研，不传则系统自动生成 | [optional] [default to undefined]
**projectName** | **string** | 项目名称 | [optional] [default to undefined]
**projectCategory** | **string** | 项目分类 | [optional] [default to undefined]
**userName** | **string** | 用户，委托方/客户单位名称 | [optional] [default to undefined]
**projectLeaderName** | **string** | 项目负责人姓名，模板填写的真实姓名原文 | [optional] [default to undefined]
**projectLeaderId** | **string** | 项目负责人ID，由负责人姓名解析得到 | [optional] [default to undefined]
**responsibleDeptName** | **string** | 责任部门名称，模板填写的部门名称原文 | [optional] [default to undefined]
**responsibleDeptId** | **string** | 责任部门ID，由部门名称解析得到 | [optional] [default to undefined]
**userInitialDemand** | **string** | 用户初步诉求 | [optional] [default to undefined]
**projectType** | **string** | 项目类型：1-开拓项目，2-立项项目 | [optional] [default to undefined]
**contractAmount** | **number** | 合同总额（万元），在研字段 | [optional] [default to undefined]
**signedContract** | **boolean** | 是否签署合同，在研字段 | [optional] [default to undefined]
**deliveryDate** | **string** | 交付时间，在研字段，格式 yyyy-MM-dd | [optional] [default to undefined]
**directCostLimit** | **number** | 直接成本支出上限额（万元），在研字段 | [optional] [default to undefined]
**laborCostLimit** | **number** | 人工支出上限额（万元），在研字段 | [optional] [default to undefined]
**indirectAllocationLimit** | **number** | 间接分摊支出上限额（万元），在研字段 | [optional] [default to undefined]
**targetProfit** | **number** | 目标利润（万元），在研字段 | [optional] [default to undefined]
**weeklyProgress** | [**Array&lt;ProjectWeeklyProgressDTO&gt;**](ProjectWeeklyProgressDTO.md) | 周进展列表，来源为模板动态列「本周工作进展（截至X月X日）」 | [optional] [default to undefined]

## Example

```typescript
import { ProjectImportRowVO } from './api';

const instance: ProjectImportRowVO = {
    rowNum,
    projectNumber,
    projectName,
    projectCategory,
    userName,
    projectLeaderName,
    projectLeaderId,
    responsibleDeptName,
    responsibleDeptId,
    userInitialDemand,
    projectType,
    contractAmount,
    signedContract,
    deliveryDate,
    directCostLimit,
    laborCostLimit,
    indirectAllocationLimit,
    targetProfit,
    weeklyProgress,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
