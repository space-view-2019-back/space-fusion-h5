# UpdateTelemetryDutyLogDto

更新遥测值班日志请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteId** | **string** |  | [default to undefined]
**id** | **string** | 值班日志ID | [default to undefined]
**dutyLog** | **string** | 值班日志内容 | [optional] [default to undefined]
**errorLog** | **string** | 异常日志内容 | [optional] [default to undefined]

## Example

```typescript
import { UpdateTelemetryDutyLogDto } from './api';

const instance: UpdateTelemetryDutyLogDto = {
    satelliteId,
    id,
    dutyLog,
    errorLog,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
