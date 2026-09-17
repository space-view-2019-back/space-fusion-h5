# AuthRangeVo

授权范围信息返回对象

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 授权范围ID | [optional] [default to undefined]
**authName** | **string** | 授权名称 | [optional] [default to undefined]
**groupName** | **string** | 分组名称 | [optional] [default to undefined]
**satelliteId** | **string** | 关联卫星ID | [optional] [default to undefined]
**authType** | **string** | 授权类型 | [optional] [default to undefined]
**authRange** | **string** | 授权范围（PUBLIC/PRIVATE） | [optional] [default to undefined]
**refIds** | **string** | 关联参数ID集合（JSON字符串） | [optional] [default to undefined]
**authDetail** | **string** | 授权详情 | [optional] [default to undefined]
**authIds** | **string** | 授权ID集合 | [optional] [default to undefined]
**edit** | **boolean** | 是否可编辑（F:否|T:是） | [optional] [default to undefined]
**createAt** | **string** | 创建人ID | [optional] [default to undefined]
**createUser** | **string** | 创建人名称 | [optional] [default to undefined]

## Example

```typescript
import { AuthRangeVo } from './api';

const instance: AuthRangeVo = {
    id,
    authName,
    groupName,
    satelliteId,
    authType,
    authRange,
    refIds,
    authDetail,
    authIds,
    edit,
    createAt,
    createUser,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
