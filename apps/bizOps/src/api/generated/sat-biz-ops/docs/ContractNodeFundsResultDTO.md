# ContractNodeFundsResultDTO

合同节点拨款结果DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**nodeId** | **string** | 节点ID，必填 | [default to undefined]
**taxValidNodeAmount** | **number** | 确认节点金额（含税） | [optional] [default to undefined]
**paymentDate** | **string** | 节点收/支时间 | [optional] [default to undefined]

## Example

```typescript
import { ContractNodeFundsResultDTO } from './api';

const instance: ContractNodeFundsResultDTO = {
    nodeId,
    taxValidNodeAmount,
    paymentDate,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
