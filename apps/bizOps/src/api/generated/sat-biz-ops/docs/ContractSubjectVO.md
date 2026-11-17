# ContractSubjectVO

合同标的VO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 数据ID，新增时不传，修改时必填 | [optional] [default to undefined]
**taxAmount** | **number** | 含税单价 | [optional] [default to undefined]
**amount** | **number** | 含税总额 | [optional] [default to undefined]
**taxRate** | **number** | 合同税率 | [optional] [default to undefined]
**subjectContent** | **string** | 标的内容 | [optional] [default to undefined]
**projectId** | **string** | 所属项目ID | [optional] [default to undefined]
**projectName** | **string** | 所属项目名称 | [optional] [default to undefined]
**quantity** | **number** | 数量 | [optional] [default to undefined]
**updatedAt** | **string** | 更新时间 | [optional] [default to undefined]
**subjectNodeList** | [**Array&lt;ContractSubjectNodeVO&gt;**](ContractSubjectNodeVO.md) | 合同节点列表 | [optional] [default to undefined]
**taxValidNodeAmount** | **number** | 节点确认金额（含税） | [optional] [default to undefined]
**add** | **boolean** |  | [optional] [default to undefined]

## Example

```typescript
import { ContractSubjectVO } from './api';

const instance: ContractSubjectVO = {
    id,
    taxAmount,
    amount,
    taxRate,
    subjectContent,
    projectId,
    projectName,
    quantity,
    updatedAt,
    subjectNodeList,
    taxValidNodeAmount,
    add,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
