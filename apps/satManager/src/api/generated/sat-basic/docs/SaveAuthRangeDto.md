# SaveAuthRangeDto

保存授权范围请求参数

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteId** | **string** |  | [default to undefined]
**id** | **string** | 授权范围ID，新增时为空，更新时必填 | [optional] [default to undefined]
**authName** | **string** | 授权名称 | [default to undefined]
**groupName** | **string** | 分组名称 | [optional] [default to undefined]
**authType** | **string** | 授权类型 | [default to undefined]
**authRange** | **string** | 授权范围（PUBLIC/PRIVATE），默认私有 | [default to undefined]
**refId** | **string** | 单个关联参数ID | [optional] [default to undefined]
**refIds** | **Array&lt;string&gt;** | 关联参数ID集合 | [optional] [default to undefined]
**authIds** | **Array&lt;string&gt;** | 授权ID集合 | [optional] [default to undefined]
**authDetail** | **string** | 授权详情 | [optional] [default to undefined]

## Example

```typescript
import { SaveAuthRangeDto } from './api';

const instance: SaveAuthRangeDto = {
    satelliteId,
    id,
    authName,
    groupName,
    authType,
    authRange,
    refId,
    refIds,
    authIds,
    authDetail,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
