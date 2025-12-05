# QuerySatelliteDegConfigDTO

查询升交点赤经配置请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteIds** | **Array&lt;string&gt;** | 卫星ID集合 | [optional] [default to undefined]
**refSatelliteId** | **string** | 基准卫星ID | [optional] [default to undefined]
**refVirSatelliteId** | **string** | 虚拟基准卫星ID | [optional] [default to undefined]

## Example

```typescript
import { QuerySatelliteDegConfigDTO } from './api';

const instance: QuerySatelliteDegConfigDTO = {
    satelliteIds,
    refSatelliteId,
    refVirSatelliteId,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
