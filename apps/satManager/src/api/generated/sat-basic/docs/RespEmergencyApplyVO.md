# RespEmergencyApplyVO

寰宇应急使用申请响应

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**token** | **string** | 申请token | [optional] [default to undefined]
**satelliteCatlogNum** | **string** | 卫星两行根数代号 | [optional] [default to undefined]
**status** | **boolean** | 处理状态 | [optional] [default to undefined]
**description** | **string** | 申请描述 | [optional] [default to undefined]
**plans** | [**RespEmergencyApplyPlanVO**](RespEmergencyApplyPlanVO.md) |  | [optional] [default to undefined]

## Example

```typescript
import { RespEmergencyApplyVO } from './api';

const instance: RespEmergencyApplyVO = {
    token,
    satelliteCatlogNum,
    status,
    description,
    plans,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
