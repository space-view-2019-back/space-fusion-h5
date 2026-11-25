# ProjectPageQueryDTO

项目分页查询DTO

## Properties

| Name                       | Type                                       | Description                                    | Notes                             |
| -------------------------- | ------------------------------------------ | ---------------------------------------------- | --------------------------------- |
| **records**                | [**Array&lt;BProjects&gt;**](BProjects.md) |                                                | [optional] [default to undefined] |
| **total**                  | **string**                                 |                                                | [optional] [default to undefined] |
| **size**                   | **string**                                 |                                                | [optional] [default to undefined] |
| **current**                | **string**                                 |                                                | [optional] [default to undefined] |
| **orders**                 | [**Array&lt;OrderItem&gt;**](OrderItem.md) |                                                | [optional] [default to undefined] |
| **optimizeCountSql**       | [**PageBProjects**](PageBProjects.md)      |                                                | [optional] [default to undefined] |
| **searchCount**            | [**PageBProjects**](PageBProjects.md)      |                                                | [optional] [default to undefined] |
| **optimizeJoinOfCountSql** | **boolean**                                |                                                | [optional] [default to undefined] |
| **maxLimit**               | **string**                                 |                                                | [optional] [default to undefined] |
| **countId**                | **string**                                 |                                                | [optional] [default to undefined] |
| **projectQuery**           | **string**                                 | 关键字，非必填；按项目名称、项目编号模糊匹配   | [optional] [default to undefined] |
| **projectType**            | **string**                                 | 项目类型，非必填；枚举：1-市场开拓，2-签约转化 | [optional] [default to undefined] |
| **businessType**           | **string**                                 | 业务类型，非必填；字典值，精确匹配             | [optional] [default to undefined] |
| **projectTypeAttr**        | **string**                                 | 项目类型属性，非必填；字典值，精确匹配         | [optional] [default to undefined] |
| **fundingChannel**         | **string**                                 | 经费渠道，非必填；精确匹配                     | [optional] [default to undefined] |
| **projectLeaderId**        | **string**                                 | 项目负责人人员ID，非必填；精确匹配             | [optional] [default to undefined] |
| **pages**                  | **string**                                 |                                                | [optional] [default to undefined] |

## Example

```typescript
import { ProjectPageQueryDTO } from './api'

const instance: ProjectPageQueryDTO = {
  records,
  total,
  size,
  current,
  orders,
  optimizeCountSql,
  searchCount,
  optimizeJoinOfCountSql,
  maxLimit,
  countId,
  projectQuery,
  projectType,
  businessType,
  projectTypeAttr,
  fundingChannel,
  projectLeaderId,
  pages,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
