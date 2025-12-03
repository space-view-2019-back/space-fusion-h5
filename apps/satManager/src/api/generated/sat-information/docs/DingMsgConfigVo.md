# DingMsgConfigVo

钉钉消息配置视图对象

## Properties

| Name            | Type                    | Description            | Notes                             |
| --------------- | ----------------------- | ---------------------- | --------------------------------- |
| **id**          | **string**              | 配置ID                 | [optional] [default to undefined] |
| **satelliteId** | **string**              | 卫星ID                 | [optional] [default to undefined] |
| **msgCfg**      | **string**              | 消息类型配置JSON字符串 | [optional] [default to undefined] |
| **msgTypes**    | **Array&lt;string&gt;** | 消息类型列表           | [optional] [default to undefined] |

## Example

```typescript
import { DingMsgConfigVo } from './api'

const instance: DingMsgConfigVo = {
  id,
  satelliteId,
  msgCfg,
  msgTypes,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
