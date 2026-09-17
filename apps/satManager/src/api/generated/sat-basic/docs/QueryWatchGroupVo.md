# QueryWatchGroupVo

判读规则分组视图对象

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**paramType** | **string** | 参数类型 | [optional] [default to undefined]
**paramInfo** | **string** | 参数信息 | [optional] [default to undefined]
**paramId** | **string** | 参数ID | [optional] [default to undefined]
**watchRules** | [**Array&lt;QueryWatchV2Vo&gt;**](QueryWatchV2Vo.md) | 常规规则列表 | [optional] [default to undefined]
**aiWatchRules** | [**Array&lt;QueryWatchV2Vo&gt;**](QueryWatchV2Vo.md) | AI推荐规则列表 | [optional] [default to undefined]

## Example

```typescript
import { QueryWatchGroupVo } from './api';

const instance: QueryWatchGroupVo = {
    paramType,
    paramInfo,
    paramId,
    watchRules,
    aiWatchRules,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
