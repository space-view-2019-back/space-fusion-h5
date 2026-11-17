# ContractSubjectDTO

合同标的DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 数据ID，新增时不传，修改时必填 | [optional] [default to undefined]
**taxAmount** | **number** | 含税单价，必填 | [default to undefined]
**taxRate** | **number** | 合同税率，必填，不能小于0 | [default to undefined]
**subjectContent** | **string** | 标的内容，必填，最长100字 | [default to undefined]
**projectId** | **string** | 所属项目ID，必填 | [default to undefined]
**quantity** | **number** | 数量，必填，最小为1 | [default to undefined]
**subjectNodeList** | [**Array&lt;ContractSubjectNodeDTO&gt;**](ContractSubjectNodeDTO.md) | 合同节点列表，必填，至少一项 | [default to undefined]
**add** | **boolean** |  | [optional] [default to undefined]

## Example

```typescript
import { ContractSubjectDTO } from './api';

const instance: ContractSubjectDTO = {
    id,
    taxAmount,
    taxRate,
    subjectContent,
    projectId,
    quantity,
    subjectNodeList,
    add,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
