# DataTransmissionTaskEditVO

数传任务编辑请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteId** | **string** |  | [default to undefined]
**presetId** | **string** | 前端预设的雪花ID | [optional] [default to undefined]
**dataTransmissionTask** | [**BDataTransmissionTask**](BDataTransmissionTask.md) |  | [optional] [default to undefined]
**isNeedInstruction** | **boolean** | 是否需要生成数传指令 | [optional] [default to undefined]
**instructionTemplate** | [**BInstructionTemplate**](BInstructionTemplate.md) |  | [optional] [default to undefined]
**templateOptions** | **{ [key: string]: string; }** | 数传指令模板配置项 | [optional] [default to undefined]
**page** | [**PageBDataTransmissionTask**](PageBDataTransmissionTask.md) |  | [optional] [default to undefined]

## Example

```typescript
import { DataTransmissionTaskEditVO } from './api';

const instance: DataTransmissionTaskEditVO = {
    satelliteId,
    presetId,
    dataTransmissionTask,
    isNeedInstruction,
    instructionTemplate,
    templateOptions,
    page,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
