# QueryTcpListDTO

TCP服务列表查询DTO

## Properties

| Name            | Type        | Description    | Notes                             |
| --------------- | ----------- | -------------- | --------------------------------- |
| **satelliteId** | **string**  |                | [default to undefined]            |
| **menuId**      | **string**  |                | [optional] [default to undefined] |
| **enable**      | **boolean** | 是否启用       | [optional] [default to undefined] |
| **providerId**  | **string**  | 供应商ID       | [optional] [default to undefined] |
| **hostInfo**    | **string**  | 端口信息       | [optional] [default to undefined] |
| **test**        | **boolean** | 是否为测试模式 | [optional] [default to undefined] |

## Example

```typescript
import { QueryTcpListDTO } from './api'

const instance: QueryTcpListDTO = {
  satelliteId,
  menuId,
  enable,
  providerId,
  hostInfo,
  test,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
