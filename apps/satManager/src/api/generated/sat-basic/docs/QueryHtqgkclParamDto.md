# QueryHtqgkclParamDto

天气参数查询请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**records** | [**Array&lt;BHtqgkclParam&gt;**](BHtqgkclParam.md) |  | [optional] [default to undefined]
**total** | **string** |  | [optional] [default to undefined]
**size** | **string** |  | [optional] [default to undefined]
**current** | **string** |  | [optional] [default to undefined]
**orders** | [**Array&lt;OrderItem&gt;**](OrderItem.md) |  | [optional] [default to undefined]
**optimizeCountSql** | [**PageBHtqgkclParam**](PageBHtqgkclParam.md) |  | [optional] [default to undefined]
**searchCount** | [**PageBHtqgkclParam**](PageBHtqgkclParam.md) |  | [optional] [default to undefined]
**optimizeJoinOfCountSql** | **boolean** |  | [optional] [default to undefined]
**maxLimit** | **string** |  | [optional] [default to undefined]
**countId** | **string** |  | [optional] [default to undefined]
**satelliteId** | **string** | 卫星ID | [optional] [default to undefined]
**fileName** | **string** | 文件名 | [optional] [default to undefined]
**startTime** | **string** | 查询时间段-开始 | [optional] [default to undefined]
**endTime** | **string** | 查询时间段-结束 | [optional] [default to undefined]
**pages** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { QueryHtqgkclParamDto } from './api';

const instance: QueryHtqgkclParamDto = {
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
    satelliteId,
    fileName,
    startTime,
    endTime,
    pages,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
