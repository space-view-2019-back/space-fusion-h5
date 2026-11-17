# QueryCustomDictDTO

自定义字典分页查询参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**records** | [**Array&lt;DCustomDict&gt;**](DCustomDict.md) |  | [optional] [default to undefined]
**total** | **string** |  | [optional] [default to undefined]
**size** | **string** |  | [optional] [default to undefined]
**current** | **string** |  | [optional] [default to undefined]
**orders** | [**Array&lt;OrderItem&gt;**](OrderItem.md) |  | [optional] [default to undefined]
**optimizeCountSql** | [**PageDCustomDict**](PageDCustomDict.md) |  | [optional] [default to undefined]
**searchCount** | [**PageDCustomDict**](PageDCustomDict.md) |  | [optional] [default to undefined]
**optimizeJoinOfCountSql** | **boolean** |  | [optional] [default to undefined]
**maxLimit** | **string** |  | [optional] [default to undefined]
**countId** | **string** |  | [optional] [default to undefined]
**name** | **string** | 字典名称，模糊查询 | [optional] [default to undefined]
**label** | **string** | 字典标签，模糊查询 | [optional] [default to undefined]
**value** | **string** | 字典值，模糊查询 | [optional] [default to undefined]
**type** | **string** | 字典值类型：1-文本类型 2-下拉列表 3-对象类 | [optional] [default to undefined]
**pages** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { QueryCustomDictDTO } from './api';

const instance: QueryCustomDictDTO = {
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
    name,
    label,
    value,
    type,
    pages,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
