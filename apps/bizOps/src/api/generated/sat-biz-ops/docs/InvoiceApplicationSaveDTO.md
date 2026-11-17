# InvoiceApplicationSaveDTO

发票开具申请单保存DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 数据ID，新增时不传，修改时必填 | [optional] [default to undefined]
**contractId** | **string** | 合同ID，必填，且必须为项目收款合同 | [default to undefined]
**contractNodeId** | **string** | 收款节点ID，必填，须属于所选合同 | [default to undefined]
**invoiceAmount** | **number** | 本次开具金额（元），必填 | [default to undefined]
**invoiceType** | **string** | 发票种类，必填，取值范围：SERVICE-服务业、CONSTRUCTION-建筑业、VAT_SPECIAL-增值税专用发票、VAT_ORDINARY-增值税普通发票 | [default to undefined]
**taxRate** | **number** | 发票税率（%），必填 | [default to undefined]
**add** | **boolean** |  | [optional] [default to undefined]

## Example

```typescript
import { InvoiceApplicationSaveDTO } from './api';

const instance: InvoiceApplicationSaveDTO = {
    id,
    contractId,
    contractNodeId,
    invoiceAmount,
    invoiceType,
    taxRate,
    add,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
