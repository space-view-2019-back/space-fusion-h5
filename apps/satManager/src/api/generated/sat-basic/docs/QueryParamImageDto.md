# QueryParamImageDto

参数成像图片查询请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**records** | [**Array&lt;BParamImage&gt;**](BParamImage.md) |  | [optional] [default to undefined]
**total** | **string** |  | [optional] [default to undefined]
**size** | **string** |  | [optional] [default to undefined]
**current** | **string** |  | [optional] [default to undefined]
**orders** | [**Array&lt;OrderItem&gt;**](OrderItem.md) |  | [optional] [default to undefined]
**optimizeCountSql** | [**PageBParamImage**](PageBParamImage.md) |  | [optional] [default to undefined]
**searchCount** | [**PageBParamImage**](PageBParamImage.md) |  | [optional] [default to undefined]
**optimizeJoinOfCountSql** | **boolean** |  | [optional] [default to undefined]
**maxLimit** | **string** |  | [optional] [default to undefined]
**countId** | **string** |  | [optional] [default to undefined]
**satelliteIds** | **Array&lt;string&gt;** | 卫星ID列表 | [default to undefined]
**imageId** | **number** |  | [optional] [default to undefined]
**startTime** | **string** | 查询开始时间 | [default to undefined]
**endTime** | **string** | 查询结束时间 | [default to undefined]
**complete** | **boolean** | 是否完整 true:完整 | [optional] [default to undefined]
**pages** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { QueryParamImageDto } from './api';

const instance: QueryParamImageDto = {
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
    satelliteIds,
    imageId,
    startTime,
    endTime,
    complete,
    pages,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
