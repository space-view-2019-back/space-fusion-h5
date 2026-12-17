# ProjectUpdateDTO

项目更新DTO，字段集与项目创建DTO一致，额外携带项目ID

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**projectName** | **string** | 项目名称，必填，最长200字，全系统唯一 | [default to undefined]
**projectCategory** | **string** | 项目分类，必填；枚举：1-型号 2-单机产品销售 3-协外 4-预先研究 5-自主研发；决定项目代号生成规则 | [default to undefined]
**userName** | **string** | 用户，必填；委托方/客户单位名称，最长200字 | [default to undefined]
**projectLeaderId** | **string** | 项目负责人人员ID，必填；项目第一责任人 | [default to undefined]
**responsibleDeptId** | **string** | 责任部门ID，必填；部门主数据ID | [default to undefined]
**userInitialDemand** | **string** | 用户初步诉求，非必填；客户提出的原始需求描述，最长1000字 | [optional] [default to undefined]
**projectType** | **string** | 项目类型，必填；枚举：1-开拓项目，2-立项项目 | [default to undefined]
**id** | **string** | 项目ID，必填；待更新项目的唯一标识 | [default to undefined]

## Example

```typescript
import { ProjectUpdateDTO } from './api';

const instance: ProjectUpdateDTO = {
    projectName,
    projectCategory,
    userName,
    projectLeaderId,
    responsibleDeptId,
    userInitialDemand,
    projectType,
    id,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
