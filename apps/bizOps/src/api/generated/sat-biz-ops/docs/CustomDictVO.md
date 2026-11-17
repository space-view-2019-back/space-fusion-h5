# CustomDictVO

自定义字典列表项

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 字典ID | [optional] [default to undefined]
**name** | **string** | 字典名称 | [optional] [default to undefined]
**label** | **string** | 字典标签，全局唯一 | [optional] [default to undefined]
**value** | **string** | 字典值 | [optional] [default to undefined]
**type** | **string** | 字典值类型：1-文本类型 2-下拉列表 3-对象类 | [optional] [default to undefined]

## Example

```typescript
import { CustomDictVO } from './api';

const instance: CustomDictVO = {
    id,
    name,
    label,
    value,
    type,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
