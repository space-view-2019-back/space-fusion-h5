# SaveBudgetConfigDTO


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 数据ID，新增时不传，修改时必填 | [optional] [default to undefined]
**parentId** | **string** |  | [optional] [default to undefined]
**name** | **string** |  | [default to undefined]
**budgetTemplateId** | **string** |  | [default to undefined]
**configType** | **string** |  | [default to undefined]
**code** | **string** |  | [optional] [default to undefined]
**allowDetail** | **number** |  | [optional] [default to undefined]
**matchAlias** | **string** |  | [optional] [default to undefined]
**add** | **boolean** |  | [optional] [default to undefined]

## Example

```typescript
import { SaveBudgetConfigDTO } from './api';

const instance: SaveBudgetConfigDTO = {
    id,
    parentId,
    name,
    budgetTemplateId,
    configType,
    code,
    allowDetail,
    matchAlias,
    add,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
