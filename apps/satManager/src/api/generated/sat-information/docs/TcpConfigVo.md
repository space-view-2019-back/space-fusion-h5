# TcpConfigVo

TCP配置视图对象

## Properties

| Name              | Type        | Description                        | Notes                             |
| ----------------- | ----------- | ---------------------------------- | --------------------------------- |
| **id**            | **string**  | 配置ID                             | [optional] [default to undefined] |
| **tcpId**         | **string**  | TCP服务ID                          | [optional] [default to undefined] |
| **satelliteId**   | **string**  | 卫星ID                             | [optional] [default to undefined] |
| **satelliteName** | **string**  | 卫星名称                           | [optional] [default to undefined] |
| **satelliteCode** | **string**  | 卫星标识(16进制)                   | [optional] [default to undefined] |
| **receive**       | **boolean** | 接收状态：true-已接收 false-未接收 | [optional] [default to undefined] |

## Example

```typescript
import { TcpConfigVo } from './api'

const instance: TcpConfigVo = {
  id,
  tcpId,
  satelliteId,
  satelliteName,
  satelliteCode,
  receive,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
