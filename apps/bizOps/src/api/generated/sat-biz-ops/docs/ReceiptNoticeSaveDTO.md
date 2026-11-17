# ReceiptNoticeSaveDTO

到款通知单保存DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 数据ID，新增时不传，修改时必填 | [optional] [default to undefined]
**contractId** | **string** | 合同ID，必填，且必须为项目收款合同 | [default to undefined]
**contractNodeId** | **string** | 合同节点ID，必填，须属于所选合同 | [default to undefined]
**receiptAmount** | **number** | 到款金额（万元），必填 | [default to undefined]
**receiptDate** | **string** | 到款日期，必填，格式 yyyy-MM-dd | [default to undefined]
**payerUnit** | **string** | 付款单位，必填，默认带出合同对方单位，可修改 | [default to undefined]
**receiptDescription** | **string** | 到款描述，非必填，最长1000字 | [optional] [default to undefined]
**add** | **boolean** |  | [optional] [default to undefined]

## Example

```typescript
import { ReceiptNoticeSaveDTO } from './api';

const instance: ReceiptNoticeSaveDTO = {
    id,
    contractId,
    contractNodeId,
    receiptAmount,
    receiptDate,
    payerUnit,
    receiptDescription,
    add,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
