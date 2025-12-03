# SaveDingBootDTO

保存钉钉机器人配置DTO

## Properties

| Name           | Type                                                     | Description              | Notes                             |
| -------------- | -------------------------------------------------------- | ------------------------ | --------------------------------- |
| **id**         | **string**                                               | 主键ID，新增时为空       | [optional] [default to undefined] |
| **webhook**    | **string**                                               | 机器人webhook地址        | [default to undefined]            |
| **signKey**    | **string**                                               | 机器人签名密钥           | [default to undefined]            |
| **name**       | **string**                                               | 机器人名称，长度2-30字符 | [default to undefined]            |
| **configList** | [**Array&lt;DingMsgConfigDTO&gt;**](DingMsgConfigDTO.md) | 卫星消息配置列表         | [optional] [default to undefined] |

## Example

```typescript
import { SaveDingBootDTO } from './api'

const instance: SaveDingBootDTO = {
  id,
  webhook,
  signKey,
  name,
  configList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
