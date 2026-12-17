# ProjectProgressVO

项目进展填报记录VO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 记录ID | [optional] [default to undefined]
**projectId** | **string** | 项目ID | [optional] [default to undefined]
**projectNumber** | **string** | 项目代号 | [optional] [default to undefined]
**currentProgress** | **string** | 当期进展 | [optional] [default to undefined]
**nextPlan** | **string** | 下期计划 | [optional] [default to undefined]
**createdAt** | **string** | 填报时间 | [optional] [default to undefined]
**createdBy** | **string** | 填报人ID | [optional] [default to undefined]
**createdByName** | **string** | 填报人姓名 | [optional] [default to undefined]

## Example

```typescript
import { ProjectProgressVO } from './api';

const instance: ProjectProgressVO = {
    id,
    projectId,
    projectNumber,
    currentProgress,
    nextPlan,
    createdAt,
    createdBy,
    createdByName,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
