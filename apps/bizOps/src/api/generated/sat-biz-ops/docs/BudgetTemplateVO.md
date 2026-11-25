# BudgetTemplateVO

项目预算模板列表项

## Properties

| Name                | Type       | Description                                   | Notes                             |
| ------------------- | ---------- | --------------------------------------------- | --------------------------------- |
| **id**              | **string** | 模板ID                                        | [optional] [default to undefined] |
| **name**            | **string** | 模板名称，唯一                                | [optional] [default to undefined] |
| **remark**          | **string** | 模板说明                                      | [optional] [default to undefined] |
| **sort**            | **number** | 排序                                          | [optional] [default to undefined] |
| **projectType**     | **number** | 适用项目类型：1-市场开拓，2-签约转化，空-通用 | [optional] [default to undefined] |
| **projectTypeName** | **string** | 适用项目类型名称                              | [optional] [default to undefined] |
| **createdAt**       | **string** | 添加时间                                      | [optional] [default to undefined] |
| **createdBy**       | **string** | 添加人ID                                      | [optional] [default to undefined] |
| **updatedAt**       | **string** | 修改时间                                      | [optional] [default to undefined] |
| **updatedBy**       | **string** | 修改人ID                                      | [optional] [default to undefined] |

## Example

```typescript
import { BudgetTemplateVO } from './api'

const instance: BudgetTemplateVO = {
  id,
  name,
  remark,
  sort,
  projectType,
  projectTypeName,
  createdAt,
  createdBy,
  updatedAt,
  updatedBy,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
