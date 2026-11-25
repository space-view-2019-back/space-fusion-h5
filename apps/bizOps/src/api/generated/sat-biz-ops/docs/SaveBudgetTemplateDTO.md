# SaveBudgetTemplateDTO

项目预算模板保存参数

## Properties

| Name            | Type        | Description                          | Notes                             |
| --------------- | ----------- | ------------------------------------ | --------------------------------- |
| **id**          | **string**  | 数据ID，新增时不传，修改时必填       | [optional] [default to undefined] |
| **name**        | **string**  | 模板名称，必填且唯一，最长50字       | [default to undefined]            |
| **remark**      | **string**  | 模板说明，最长200字                  | [optional] [default to undefined] |
| **sort**        | **number**  | 排序，升序                           | [optional] [default to undefined] |
| **projectType** | **number**  | 适用项目类型：1-市场开拓，2-签约转化 | [optional] [default to undefined] |
| **add**         | **boolean** |                                      | [optional] [default to undefined] |

## Example

```typescript
import { SaveBudgetTemplateDTO } from './api'

const instance: SaveBudgetTemplateDTO = {
  id,
  name,
  remark,
  sort,
  projectType,
  add,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
