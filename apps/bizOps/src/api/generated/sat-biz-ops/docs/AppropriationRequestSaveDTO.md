# AppropriationRequestSaveDTO

合同经费拨款请示保存DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 数据ID，新增时不传，修改时必填 | [optional] [default to undefined]
**contractId** | **string** | 合同ID，必填，且必须为项目付款合同 | [default to undefined]
**contractNodeId** | **string** | 合同节点ID，必填，须属于所选合同 | [default to undefined]
**appropriationAmount** | **number** | 本次拨款金额（万元），必填 | [default to undefined]
**invoiceType** | **string** | 发票类型，必填，由字典维护 | [default to undefined]
**taxRate** | **number** | 税率（%），必填，默认取发票类型对应税率 | [default to undefined]
**appropriationDescription** | **string** | 拨款描述，非必填，最长1000字 | [optional] [default to undefined]
**add** | **boolean** |  | [optional] [default to undefined]

## Example

```typescript
import { AppropriationRequestSaveDTO } from './api';

const instance: AppropriationRequestSaveDTO = {
    id,
    contractId,
    contractNodeId,
    appropriationAmount,
    invoiceType,
    taxRate,
    appropriationDescription,
    add,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
