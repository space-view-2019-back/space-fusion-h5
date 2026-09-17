# ScreenProviderVo

大屏供应商信息

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 供应商ID | [optional] [default to undefined]
**name** | **string** | 供应商中文名称 | [optional] [default to undefined]
**stationList** | [**Array&lt;BStation&gt;**](BStation.md) | 关联地面站列表 | [optional] [default to undefined]

## Example

```typescript
import { ScreenProviderVo } from './api';

const instance: ScreenProviderVo = {
    id,
    name,
    stationList,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
