# InvoiceApplicationVO

发票开具申请单VO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 发票开具申请单ID | [optional] [default to undefined]
**projectId** | **string** | 项目ID | [optional] [default to undefined]
**projectName** | **string** | 项目名称 | [optional] [default to undefined]
**projectNumber** | **string** | 项目编号 | [optional] [default to undefined]
**contractId** | **string** | 合同ID | [optional] [default to undefined]
**contractName** | **string** | 合同名称 | [optional] [default to undefined]
**contractNumber** | **string** | 合同编号 | [optional] [default to undefined]
**contractSubjectId** | **string** | 合同标的ID | [optional] [default to undefined]
**subjectContent** | **string** | 合同标的描述 | [optional] [default to undefined]
**contractNodeId** | **string** | 收款节点ID | [optional] [default to undefined]
**nodeName** | **string** | 收款节点名称 | [optional] [default to undefined]
**plannedDate** | **string** | 节点计划时间，格式 yyyy-MM-dd | [optional] [default to undefined]
**taxNodeAmount** | **number** | 节点金额（含税，万元） | [optional] [default to undefined]
**nodeInvoiceAmount** | **number** | 收款节点累计已开具金额（元） | [optional] [default to undefined]
**invoiceAmount** | **number** | 本次开具金额（元） | [optional] [default to undefined]
**invoiceType** | **string** | 发票种类 | [optional] [default to undefined]
**taxRate** | **number** | 发票税率（%） | [optional] [default to undefined]
**createdAt** | **string** | 创建时间 | [optional] [default to undefined]
**createdBy** | **string** | 创建人ID | [optional] [default to undefined]
**updatedAt** | **string** | 更新时间 | [optional] [default to undefined]
**updatedBy** | **string** | 更新人ID | [optional] [default to undefined]
**invoiceTypeDesc** | **string** | 发票种类描述 | [optional] [default to undefined]

## Example

```typescript
import { InvoiceApplicationVO } from './api';

const instance: InvoiceApplicationVO = {
    id,
    projectId,
    projectName,
    projectNumber,
    contractId,
    contractName,
    contractNumber,
    contractSubjectId,
    subjectContent,
    contractNodeId,
    nodeName,
    plannedDate,
    taxNodeAmount,
    nodeInvoiceAmount,
    invoiceAmount,
    invoiceType,
    taxRate,
    createdAt,
    createdBy,
    updatedAt,
    updatedBy,
    invoiceTypeDesc,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
