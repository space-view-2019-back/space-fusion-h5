# HyPlanAppNotifyDTO

寰宇资源申请通知DTO

## Properties

| Name              | Type        | Description                        | Notes                             |
| ----------------- | ----------- | ---------------------------------- | --------------------------------- |
| **provider**      | **string**  | 供应商名称                         | [optional] [default to undefined] |
| **applicationId** | **string**  | 资源申请ID                         | [default to undefined]            |
| **description**   | **string**  | 描述信息                           | [optional] [default to undefined] |
| **status**        | **boolean** | 资源申请状态：true-成功 false-失败 | [default to undefined]            |

## Example

```typescript
import { HyPlanAppNotifyDTO } from './api'

const instance: HyPlanAppNotifyDTO = {
  provider,
  applicationId,
  description,
  status,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
