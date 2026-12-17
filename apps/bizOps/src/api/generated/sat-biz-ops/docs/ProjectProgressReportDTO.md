# ProjectProgressReportDTO

项目进展填报DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**projectId** | **string** | 项目ID，必填；待填报进展的项目唯一标识 | [default to undefined]
**currentProgress** | **string** | 当期进展，必填；本期的进展说明，最长2000字 | [default to undefined]
**nextPlan** | **string** | 下期计划，必填；下期的计划安排，最长2000字 | [default to undefined]

## Example

```typescript
import { ProjectProgressReportDTO } from './api';

const instance: ProjectProgressReportDTO = {
    projectId,
    currentProgress,
    nextPlan,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
