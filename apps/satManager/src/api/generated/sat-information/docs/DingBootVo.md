# DingBootVo

钉钉机器人视图对象

## Properties

| Name           | Type                                                   | Description       | Notes                             |
| -------------- | ------------------------------------------------------ | ----------------- | --------------------------------- |
| **id**         | **string**                                             | 主键ID            | [optional] [default to undefined] |
| **webhook**    | **string**                                             | 机器人webhook地址 | [optional] [default to undefined] |
| **signKey**    | **string**                                             | 机器人签名密钥    | [optional] [default to undefined] |
| **name**       | **string**                                             | 机器人名称        | [optional] [default to undefined] |
| **enable**     | **boolean**                                            | 是否启用          | [optional] [default to undefined] |
| **configList** | [**Array&lt;DingMsgConfigVo&gt;**](DingMsgConfigVo.md) | 卫星消息配置列表  | [optional] [default to undefined] |

## Example

```typescript
import { DingBootVo } from './api'

const instance: DingBootVo = {
  id,
  webhook,
  signKey,
  name,
  enable,
  configList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
