# SaveCustomDictDTO

自定义字典保存参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 字典ID，为空表示新增，不为空表示修改 | [optional] [default to undefined]
**name** | **string** | 字典名称，必填 | [default to undefined]
**label** | **string** | 字典标签，必填且全局唯一 | [default to undefined]
**value** | **string** | 字典值，必填；对象类型时必须是合法JSON | [default to undefined]
**type** | **string** | 字典值类型：1-文本类型 2-下拉列表 3-对象类 | [default to undefined]

## Example

```typescript
import { SaveCustomDictDTO } from './api';

const instance: SaveCustomDictDTO = {
    id,
    name,
    label,
    value,
    type,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
