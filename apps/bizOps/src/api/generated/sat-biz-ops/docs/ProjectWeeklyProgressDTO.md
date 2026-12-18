# ProjectWeeklyProgressDTO

项目周进展DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**periodStartDate** | **string** | 周期起始日（含），非必填；不传则按截止日往前6天推算 | [optional] [default to undefined]
**periodEndDate** | **string** | 周期截止日（含），必填 | [default to undefined]
**content** | **string** | 周进展内容，最长2000字；为空则不落库 | [optional] [default to undefined]
**headerText** | **string** | 原始列名，仅导入解析回显用 | [optional] [default to undefined]

## Example

```typescript
import { ProjectWeeklyProgressDTO } from './api';

const instance: ProjectWeeklyProgressDTO = {
    periodStartDate,
    periodEndDate,
    content,
    headerText,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
