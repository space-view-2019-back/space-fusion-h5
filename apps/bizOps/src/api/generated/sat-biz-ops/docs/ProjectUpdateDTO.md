# ProjectUpdateDTO

项目更新DTO，字段集与项目创建DTO一致，额外携带项目ID

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**projectNumber** | **string** | 项目代号，非必填；传入时命中已有项目则复用该记录并转为在研，未命中则以该代号新建；不传则系统自动生成 | [optional] [default to undefined]
**projectName** | **string** | 项目名称，新建时必填，最长200字，全系统唯一 | [optional] [default to undefined]
**projectCategory** | **string** | 项目分类，新建时必填；枚举：1-型号 2-单机产品销售 3-协外 4-预先研究 5-自主研发；决定项目代号生成规则 | [optional] [default to undefined]
**userName** | **string** | 用户，新建时必填；委托方/客户单位名称，最长200字 | [optional] [default to undefined]
**projectLeaderId** | **string** | 项目负责人人员ID，新建时必填；项目第一责任人 | [optional] [default to undefined]
**responsibleDeptId** | **string** | 责任部门ID，新建时必填；部门主数据ID | [optional] [default to undefined]
**userInitialDemand** | **string** | 用户初步诉求，非必填；客户提出的原始需求描述，最长1000字 | [optional] [default to undefined]
**projectType** | **string** | 项目类型，新建时必填；枚举：1-开拓项目 2-立项项目（签约转化，即在研）；命中已有项目代号时强制置为签约转化 | [optional] [default to undefined]
**contractAmount** | **number** | 合同总额（万元），在研字段，非必填；最多两位小数 | [optional] [default to undefined]
**signedContract** | **boolean** | 是否签署合同，在研字段，非必填；true-是，false-否 | [optional] [default to undefined]
**deliveryDate** | **string** | 交付时间，在研字段，非必填，格式 yyyy-MM-dd | [optional] [default to undefined]
**directCostLimit** | **number** | 直接成本支出上限额（万元），在研字段，非必填；为空表示不设上限 | [optional] [default to undefined]
**laborCostLimit** | **number** | 人工支出上限额（万元），在研字段，非必填；为空表示不设上限 | [optional] [default to undefined]
**indirectAllocationLimit** | **number** | 间接分摊支出上限额（万元），在研字段，非必填；为空表示不设上限 | [optional] [default to undefined]
**targetProfit** | **number** | 目标利润（万元），在研字段，非必填 | [optional] [default to undefined]
**weeklyProgress** | [**Array&lt;ProjectWeeklyProgressDTO&gt;**](ProjectWeeklyProgressDTO.md) | 周进展列表，非必填；来源为导入模板动态列「本周工作进展（截至X月X日）」 | [optional] [default to undefined]
**id** | **string** | 项目ID，必填；待更新项目的唯一标识 | [default to undefined]

## Example

```typescript
import { ProjectUpdateDTO } from './api';

const instance: ProjectUpdateDTO = {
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
    id,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
