# RuleCalcExpVo

规则计算表达式

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**fakeId** | **string** | 前端临时ID | [optional] [default to undefined]
**type** | **string** | 表达式类型 | [default to undefined]
**form** | [**RuleParamVo**](RuleParamVo.md) |  | [optional] [default to undefined]
**logic** | **string** | 逻辑关系 | [optional] [default to undefined]
**children** | [**Array&lt;RuleCalcExpVo&gt;**](RuleCalcExpVo.md) | 子表达式列表 | [optional] [default to undefined]
**isLast** | **boolean** | 是否最后一级 | [optional] [default to undefined]

## Example

```typescript
import { RuleCalcExpVo } from './api';

const instance: RuleCalcExpVo = {
    fakeId,
    type,
    form,
    logic,
    children,
    isLast,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
