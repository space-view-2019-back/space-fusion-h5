# QueryDingBootDTO

钉钉机器人查询DTO

## Properties

| Name            | Type        | Description            | Notes                             |
| --------------- | ----------- | ---------------------- | --------------------------------- |
| **satelliteId** | **string**  | 卫星ID                 | [optional] [default to undefined] |
| **msgType**     | **string**  | 消息类型               | [optional] [default to undefined] |
| **queryInfo**   | **string**  | 匹配信息               | [optional] [default to undefined] |
| **enable**      | **boolean** | 是否启用               | [optional] [default to undefined] |
| **test**        | **boolean** | 是否为测试模式         | [optional] [default to undefined] |
| **sys**         | **boolean** | 是否显示内置钉钉机器人 | [optional] [default to undefined] |

## Example

```typescript
import { QueryDingBootDTO } from './api'

const instance: QueryDingBootDTO = {
  satelliteId,
  msgType,
  queryInfo,
  enable,
  test,
  sys,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
