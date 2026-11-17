# AppropriationRequestVO

合同经费拨款请示VO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 拨款请示ID | [optional] [default to undefined]
**projectId** | **string** | 项目ID | [optional] [default to undefined]
**projectName** | **string** | 项目名称 | [optional] [default to undefined]
**projectNumber** | **string** | 项目编号 | [optional] [default to undefined]
**contractId** | **string** | 合同ID | [optional] [default to undefined]
**contractName** | **string** | 合同名称 | [optional] [default to undefined]
**contractNumber** | **string** | 合同编号 | [optional] [default to undefined]
**contractNature** | **string** | 项目合同类型（应为 EXPENDITURE 项目付款合同） | [optional] [default to undefined]
**contractSubjectId** | **string** | 合同标的ID | [optional] [default to undefined]
**subjectContent** | **string** | 合同标的描述 | [optional] [default to undefined]
**contractNodeId** | **string** | 合同节点ID | [optional] [default to undefined]
**nodeName** | **string** | 合同节点名称 | [optional] [default to undefined]
**plannedDate** | **string** | 节点计划时间，格式 yyyy-MM-dd | [optional] [default to undefined]
**taxNodeAmount** | **number** | 节点金额（含税，万元） | [optional] [default to undefined]
**nodeAccumulatedAmount** | **number** | 节点累计已拨款金额（万元） | [optional] [default to undefined]
**nodeRemainingAmount** | **number** | 节点剩余可拨款金额（万元） | [optional] [default to undefined]
**appropriationAmount** | **number** | 本次拨款金额（万元） | [optional] [default to undefined]
**invoiceType** | **string** | 发票类型 | [optional] [default to undefined]
**taxRate** | **number** | 税率（%） | [optional] [default to undefined]
**appropriationDescription** | **string** | 拨款描述 | [optional] [default to undefined]
**createdAt** | **string** | 创建时间 | [optional] [default to undefined]
**createdBy** | **string** | 创建人ID | [optional] [default to undefined]
**updatedAt** | **string** | 更新时间 | [optional] [default to undefined]
**updatedBy** | **string** | 更新人ID | [optional] [default to undefined]

## Example

```typescript
import { AppropriationRequestVO } from './api';

const instance: AppropriationRequestVO = {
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
    appropriationAmount,
    invoiceType,
    taxRate,
    appropriationDescription,
    createdAt,
    createdBy,
    updatedAt,
    updatedBy,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
