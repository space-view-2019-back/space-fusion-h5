# ReceiptNoticeVO

到款通知单VO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 到款通知单ID | [optional] [default to undefined]
**projectId** | **string** | 项目ID | [optional] [default to undefined]
**projectName** | **string** | 项目名称 | [optional] [default to undefined]
**projectNumber** | **string** | 项目编号 | [optional] [default to undefined]
**contractId** | **string** | 合同ID | [optional] [default to undefined]
**contractName** | **string** | 合同名称 | [optional] [default to undefined]
**contractNumber** | **string** | 合同编号 | [optional] [default to undefined]
**contractNature** | **string** | 项目合同类型（应为 RECEIVABLE 项目收款合同） | [optional] [default to undefined]
**contractSubjectId** | **string** | 合同标的ID | [optional] [default to undefined]
**subjectContent** | **string** | 合同标的描述 | [optional] [default to undefined]
**contractNodeId** | **string** | 合同节点ID | [optional] [default to undefined]
**nodeName** | **string** | 合同节点名称 | [optional] [default to undefined]
**plannedDate** | **string** | 节点计划时间，格式 yyyy-MM-dd | [optional] [default to undefined]
**taxNodeAmount** | **number** | 节点金额（含税，万元） | [optional] [default to undefined]
**nodeAccumulatedAmount** | **number** | 节点累计已到款金额（万元） | [optional] [default to undefined]
**nodeRemainingAmount** | **number** | 节点剩余可到款金额（万元） | [optional] [default to undefined]
**receiptAmount** | **number** | 到款金额（万元） | [optional] [default to undefined]
**receiptDate** | **string** | 到款日期，格式 yyyy-MM-dd | [optional] [default to undefined]
**payerUnit** | **string** | 付款单位 | [optional] [default to undefined]
**receiptDescription** | **string** | 到款描述 | [optional] [default to undefined]
**createdAt** | **string** | 创建时间 | [optional] [default to undefined]
**createdBy** | **string** | 创建人ID | [optional] [default to undefined]
**updatedAt** | **string** | 更新时间 | [optional] [default to undefined]
**updatedBy** | **string** | 更新人ID | [optional] [default to undefined]

## Example

```typescript
import { ReceiptNoticeVO } from './api';

const instance: ReceiptNoticeVO = {
    id,
    projectId,
    projectName,
    projectNumber,
    contractId,
    contractName,
    contractNumber,
    contractNature,
    contractSubjectId,
    subjectContent,
    contractNodeId,
    nodeName,
    plannedDate,
    taxNodeAmount,
    nodeAccumulatedAmount,
    nodeRemainingAmount,
    receiptAmount,
    receiptDate,
    payerUnit,
    receiptDescription,
    createdAt,
    createdBy,
    updatedAt,
    updatedBy,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
