# QueryApplyCenterWatchDTO

申请中心判读规则查询参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**records** | [**Array&lt;BWatchRule&gt;**](BWatchRule.md) |  | [optional] [default to undefined]
**total** | **string** |  | [optional] [default to undefined]
**size** | **string** |  | [optional] [default to undefined]
**current** | **string** |  | [optional] [default to undefined]
**orders** | [**Array&lt;OrderItem&gt;**](OrderItem.md) |  | [optional] [default to undefined]
**optimizeCountSql** | [**PageBWatchRule**](PageBWatchRule.md) |  | [optional] [default to undefined]
**searchCount** | [**PageBWatchRule**](PageBWatchRule.md) |  | [optional] [default to undefined]
**optimizeJoinOfCountSql** | **boolean** |  | [optional] [default to undefined]
**maxLimit** | **string** |  | [optional] [default to undefined]
**countId** | **string** |  | [optional] [default to undefined]
**queryType** | **number** | 查询类型（1-待处理 2-已处理 3-已发起） | [optional] [default to undefined]
**pages** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { QueryApplyCenterWatchDTO } from './api';

const instance: QueryApplyCenterWatchDTO = {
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
    queryType,
    pages,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
