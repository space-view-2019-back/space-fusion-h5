# ContractNodeChangeRecordVO

合同节点变更记录VO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 变更记录ID | [optional] [default to undefined]
**contractId** | **string** | 合同ID | [optional] [default to undefined]
**contractName** | **string** | 合同名称 | [optional] [default to undefined]
**contractNumber** | **string** | 合同编号 | [optional] [default to undefined]
**contractSubjectId** | **string** | 合同标的ID | [optional] [default to undefined]
**subjectContent** | **string** | 合同标的描述 | [optional] [default to undefined]
**contractNodeId** | **string** | 合同节点ID | [optional] [default to undefined]
**nodeName** | **string** | 节点名称 | [optional] [default to undefined]
**contractNature** | **string** | 项目合同类型：RECEIVABLE-收款合同，EXPENDITURE-付款合同 | [optional] [default to undefined]
**actionType** | **string** | 变更动作类型：CONFIRM-确认完成，ADJUST-节点调整 | [optional] [default to undefined]
**actionTypeDesc** | **string** | 变更动作类型描述 | [optional] [default to undefined]
**beforePlannedDate** | **string** | 变更前计划时间，格式 yyyy-MM-dd | [optional] [default to undefined]
**afterPlannedDate** | **string** | 变更后计划时间，格式 yyyy-MM-dd | [optional] [default to undefined]
**changeList** | [**Array&lt;NodeChangeFieldDiff&gt;**](NodeChangeFieldDiff.md) | 变更明细（变更前后值） | [optional] [default to undefined]
**changeReason** | **string** | 变更原因 | [optional] [default to undefined]
**proofFiles** | [**Array&lt;ProofFileDTO&gt;**](ProofFileDTO.md) | 证明材料（收款节点变更计划时间时必填） | [optional] [default to undefined]
**processSource** | **string** | 审批来源：NONE-无审批流程，OA-OA通用审批 | [optional] [default to undefined]
**processId** | **string** | 审批流程实例ID；本期为空 | [optional] [default to undefined]
**approvalStatus** | **string** | 审批状态：NOT_REQUIRED-无需审批，PENDING/APPROVED/REJECTED | [optional] [default to undefined]
**approvalOpinion** | **string** | 审批意见；本期为空 | [optional] [default to undefined]
**createdAt** | **string** | 变更时间 | [optional] [default to undefined]
**createdBy** | **string** | 变更人ID | [optional] [default to undefined]
**createdByName** | **string** | 变更人姓名 | [optional] [default to undefined]

## Example

```typescript
import { ContractNodeChangeRecordVO } from './api';

const instance: ContractNodeChangeRecordVO = {
    id,
    contractId,
    contractName,
    contractNumber,
    contractSubjectId,
    subjectContent,
    contractNodeId,
    nodeName,
    contractNature,
    actionType,
    actionTypeDesc,
    beforePlannedDate,
    afterPlannedDate,
    changeList,
    changeReason,
    proofFiles,
    processSource,
    processId,
    approvalStatus,
    approvalOpinion,
    createdAt,
    createdBy,
    createdByName,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
