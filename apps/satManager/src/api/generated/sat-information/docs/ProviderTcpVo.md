# ProviderTcpVo

TCP服务视图对象

## Properties

| Name             | Type                                           | Description                        | Notes                             |
| ---------------- | ---------------------------------------------- | ---------------------------------- | --------------------------------- |
| **id**           | **string**                                     | 主键ID                             | [optional] [default to undefined] |
| **providerId**   | **string**                                     | 供应商ID                           | [optional] [default to undefined] |
| **providerName** | **string**                                     | 供应商名称                         | [optional] [default to undefined] |
| **host**         | **string**                                     | TCP域名或IP地址                    | [optional] [default to undefined] |
| **port**         | **number**                                     | TCP端口号                          | [optional] [default to undefined] |
| **enable**       | **boolean**                                    | 是否启用                           | [optional] [default to undefined] |
| **type**         | **string**                                     | TCP使用类型                        | [optional] [default to undefined] |
| **server**       | **boolean**                                    | TCP类型：true-服务端 false-客户端  | [optional] [default to undefined] |
| **dataType**     | **string**                                     | 数据协议类型                       | [optional] [default to undefined] |
| **dataHandle**   | **string**                                     | 数据协议处理配置                   | [optional] [default to undefined] |
| **connect**      | **boolean**                                    | 连接状态：true-已连接 false-未连接 | [optional] [default to undefined] |
| **tcpConfigs**   | [**Array&lt;TcpConfigVo&gt;**](TcpConfigVo.md) | TCP配置列表                        | [optional] [default to undefined] |

## Example

```typescript
import { ProviderTcpVo } from './api'

const instance: ProviderTcpVo = {
  id,
  providerId,
  providerName,
  host,
  port,
  enable,
  type,
  server,
  dataType,
  dataHandle,
  connect,
  tcpConfigs,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
