# ContractCreateDTO

合同创建DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 数据ID，新增时不传，修改时必填 | [optional] [default to undefined]
**contractName** | **string** | 合同名称，必填，最长200字 | [default to undefined]
**contractNumber** | **string** | 合同编号，必填，最长100字 | [default to undefined]
**counterpartyUnit** | **string** | 对方单位，必填，最长200字 | [default to undefined]
**contractNature** | **string** | 项目合同类型，必填，固定两类：项目收款合同、项目付款合同；决定创建时维护收款节点或付款节点 | [default to undefined]
**signingDate** | **string** | 签署时间，必填，格式 yyyy-MM-dd | [default to undefined]
**procurementMethod** | **string** | 采购方式，非必填，最长100字 | [optional] [default to undefined]
**contractHandlerId** | **string** | 合同经办人ID，必填 | [default to undefined]
**systemNode** | **boolean** | 是否为系统节点 | [optional] [default to undefined]
**subjectList** | [**Array&lt;ContractSubjectDTO&gt;**](ContractSubjectDTO.md) | 合同标的列表，必填，至少一项 | [default to undefined]
**add** | **boolean** |  | [optional] [default to undefined]

## Example

```typescript
import { ContractCreateDTO } from './api';

const instance: ContractCreateDTO = {
    id,
    contractName,
    contractNumber,
    counterpartyUnit,
    contractNature,
    signingDate,
    procurementMethod,
    contractHandlerId,
    systemNode,
    subjectList,
    add,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
