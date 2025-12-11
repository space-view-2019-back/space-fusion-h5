# QueryMeanOrbitDTO

查询平根轨道列表请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteIds** | **Array&lt;string&gt;** | 卫星ID集合 | [default to undefined]
**startTime** | **string** | 开始时间 | [optional] [default to undefined]
**endTime** | **string** | 结束时间 | [optional] [default to undefined]

## Example

```typescript
import { QueryMeanOrbitDTO } from './api';

const instance: QueryMeanOrbitDTO = {
    satelliteIds,
    startTime,
    endTime,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
