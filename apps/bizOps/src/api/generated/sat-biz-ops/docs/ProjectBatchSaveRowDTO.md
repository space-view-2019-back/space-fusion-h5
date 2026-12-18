# ProjectBatchSaveRowDTO

项目批量保存行，字段与项目创建DTO一致；负责人与部门只接受ID

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**rowNum** | **number** | Excel 行号，仅用于错误定位 | [optional] [default to undefined]
**projectNumber** | **string** | 项目代号，非必填；传入时命中已有项目则复用该记录并转为在研，不传则系统自动生成 | [optional] [default to undefined]
**projectName** | **string** | 项目名称，必填，最长200字 | [optional] [default to undefined]
**projectCategory** | **string** | 项目分类，必填；枚举：1-型号 2-单机产品销售 3-协外 4-预先研究 5-自主研发 | [optional] [default to undefined]
**userName** | **string** | 用户，必填；委托方/客户单位名称，最长200字 | [optional] [default to undefined]
**projectLeaderId** | **string** | 项目负责人人员ID，必填；只接受ID，不接受中文姓名 | [optional] [default to undefined]
**responsibleDeptId** | **string** | 责任部门ID，必填；只接受ID，不接受中文部门名 | [optional] [default to undefined]
**userInitialDemand** | **string** | 用户初步诉求，非必填，最长1000字 | [optional] [default to undefined]
**projectType** | **string** | 项目类型，必填；1-开拓项目，2-签约转化（在研） | [optional] [default to undefined]
**contractAmount** | **number** | 合同总额（万元），在研字段，项目类型为2时必填 | [optional] [default to undefined]
**signedContract** | **boolean** | 是否签署合同，在研字段，项目类型为2时必填 | [optional] [default to undefined]
**deliveryDate** | **string** | 交付时间，在研字段，项目类型为2时必填，格式 yyyy-MM-dd | [optional] [default to undefined]
**directCostLimit** | **number** | 直接成本支出上限额（万元），在研字段，项目类型为2时必填 | [optional] [default to undefined]
**laborCostLimit** | **number** | 人工支出上限额（万元），在研字段，项目类型为2时必填 | [optional] [default to undefined]
**indirectAllocationLimit** | **number** | 间接分摊支出上限额（万元），在研字段，项目类型为2时必填 | [optional] [default to undefined]
**targetProfit** | **number** | 目标利润（万元），在研字段，项目类型为2时必填 | [optional] [default to undefined]
**weeklyProgress** | [**Array&lt;ProjectWeeklyProgressDTO&gt;**](ProjectWeeklyProgressDTO.md) | 周进展列表，非必填；来源为导入模板动态列「本周工作进展（截至X月X日）」 | [optional] [default to undefined]

## Example

```typescript
import { ProjectBatchSaveRowDTO } from './api';

const instance: ProjectBatchSaveRowDTO = {
    rowNum,
    projectNumber,
    projectName,
    projectCategory,
    userName,
    projectLeaderId,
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
