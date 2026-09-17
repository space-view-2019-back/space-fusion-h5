# TaskPlanDetailVO

任务计划明细请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**insType** | **string** | 指令类型 | [default to undefined]
**instructionSendType** | **string** | 指令发送类型 | [default to undefined]
**dataBlock** | [**TaskPlanCustomBlockVO**](TaskPlanCustomBlockVO.md) |  | [optional] [default to undefined]
**insId** | **string** | 需要添加的指令ID | [optional] [default to undefined]
**telemetryPlanInsId** | **string** | 圈次指令ID | [optional] [default to undefined]

## Example

```typescript
import { TaskPlanDetailVO } from './api';

const instance: TaskPlanDetailVO = {
    insType,
    instructionSendType,
    dataBlock,
    insId,
    telemetryPlanInsId,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
