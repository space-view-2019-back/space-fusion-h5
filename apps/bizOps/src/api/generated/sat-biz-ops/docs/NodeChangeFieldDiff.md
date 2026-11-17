# NodeChangeFieldDiff

合同节点变更字段差异

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**field** | **string** | 字段名（实体属性名） | [optional] [default to undefined]
**label** | **string** | 字段中文名 | [optional] [default to undefined]
**before** | **object** | 变更前值 | [optional] [default to undefined]
**after** | **object** | 变更后值 | [optional] [default to undefined]

## Example

```typescript
import { NodeChangeFieldDiff } from './api';

const instance: NodeChangeFieldDiff = {
    field,
    label,
    before,
    after,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
