# ProjectImportRowVO

项目导入解析行，字段与项目创建DTO一致

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**rowNum** | **number** | Excel 行号 | [optional] [default to undefined]
**projectName** | **string** | 项目名称 | [optional] [default to undefined]
**projectCategory** | **string** | 项目分类 | [optional] [default to undefined]
**userName** | **string** | 用户，委托方/客户单位名称 | [optional] [default to undefined]
**projectLeaderName** | **string** | 项目负责人姓名，模板填写的真实姓名原文 | [optional] [default to undefined]
**userInitialDemand** | **string** | 用户初步诉求 | [optional] [default to undefined]
**projectType** | **string** | 项目类型：1-开拓项目，2-立项项目 | [optional] [default to undefined]

## Example

```typescript
import { ProjectImportRowVO } from './api';

const instance: ProjectImportRowVO = {
    rowNum,
    projectName,
    projectCategory,
    userName,
    projectLeaderName,
    userInitialDemand,
    projectType,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
