# ContractVO

合同信息VO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 数据ID，新增时不传，修改时必填 | [optional] [default to undefined]
**contractName** | **string** | 合同名称 | [optional] [default to undefined]
**contractNumber** | **string** | 合同编号 | [optional] [default to undefined]
**counterpartyUnit** | **string** | 对方单位 | [optional] [default to undefined]
**contractNature** | **string** | 项目合同类型：项目收款合同、项目付款合同 | [optional] [default to undefined]
**signingDate** | **string** | 签署时间，格式 yyyy-MM-dd | [optional] [default to undefined]
**procurementMethod** | **string** | 采购方式 | [optional] [default to undefined]
**contractHandlerId** | **string** | 合同经办人ID | [optional] [default to undefined]
**systemNode** | **boolean** | 是否为系统节点 | [optional] [default to undefined]
**taxTotalAmount** | **number** | 总金额（含税） | [optional] [default to undefined]
**totalAmount** | **number** | 总金额（未税） | [optional] [default to undefined]
**taxRates** | **Set&lt;number&gt;** | 合同税率集合 | [optional] [default to undefined]
**projectNames** | **Set&lt;string&gt;** | 合同项目名称集合 | [optional] [default to undefined]
**accumulatedRatio** | **number** | 完成率 | [optional] [default to undefined]
**updatedAt** | **string** | 更新时间 | [optional] [default to undefined]
**subjectList** | [**Array&lt;ContractSubjectVO&gt;**](ContractSubjectVO.md) | 合同标的列表 | [optional] [default to undefined]
**taxValidNodeAmount** | **number** | 节点确认金额（含税） | [optional] [default to undefined]
**add** | **boolean** |  | [optional] [default to undefined]

## Example

```typescript
import { ContractVO } from './api';

const instance: ContractVO = {
    id,
    contractName,
    contractNumber,
    counterpartyUnit,
    contractNature,
    signingDate,
    procurementMethod,
    contractHandlerId,
    systemNode,
    taxTotalAmount,
    totalAmount,
    taxRates,
    projectNames,
    accumulatedRatio,
    updatedAt,
    subjectList,
    taxValidNodeAmount,
    add,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
