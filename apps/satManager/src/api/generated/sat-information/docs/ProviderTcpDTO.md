# ProviderTcpDTO

TCP服务配置DTO

## Properties

| Name           | Type                                             | Description                                                       | Notes                             |
| -------------- | ------------------------------------------------ | ----------------------------------------------------------------- | --------------------------------- |
| **id**         | **string**                                       | 主键ID，新增时为空                                                | [optional] [default to undefined] |
| **providerId** | **string**                                       | 供应商ID                                                          | [default to undefined]            |
| **host**       | **string**                                       | TCP域名或IP地址                                                   | [default to undefined]            |
| **port**       | **number**                                       | TCP端口号                                                         | [default to undefined]            |
| **type**       | **string**                                       | TCP使用类型：1-遥测帧接收 2-指令发送 3-实时数传接收               | [default to undefined]            |
| **server**     | **boolean**                                      | TCP类型：true-服务端 false-客户端                                 | [optional] [default to undefined] |
| **dataType**   | **string**                                       | 数据协议类型：1-直连 2-直连(加密) 3-运营商协议 4-运营商协议(加密) | [default to undefined]            |
| **dataHandle** | **string**                                       | 数据协议处理配置                                                  | [optional] [default to undefined] |
| **tcpConfigs** | [**Array&lt;TcpConfigDTO&gt;**](TcpConfigDTO.md) | TCP配置列表，包含卫星ID和卫星代码                                 | [default to undefined]            |

## Example

```typescript
import { ProviderTcpDTO } from './api'

const instance: ProviderTcpDTO = {
  id,
  providerId,
  host,
  port,
  type,
  server,
  dataType,
  dataHandle,
  tcpConfigs,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
