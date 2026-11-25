# ProjectUpdateDTO

项目更新DTO，字段集与项目创建DTO一致，额外携带项目ID

## Properties

| Name                   | Type                                               | Description                                                                       | Notes                             |
| ---------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------- |
| **creationDate**       | **string**                                         | 日期，非必填，不传默认当天；填报日期，用于检索与归集口径                          | [optional] [default to undefined] |
| **projectName**        | **string**                                         | 项目全称，必填，最长200字；项目全称，用于立项与合同对应                           | [default to undefined]            |
| **projectNumber**      | **string**                                         | 项目名称，必填，最长100字，全系统唯一                                             | [default to undefined]            |
| **businessType**       | **string**                                         | 业务类型，必填；按公司业务分类归口，传字典值                                      | [default to undefined]            |
| **projectTypeAttr**    | **string**                                         | 项目类型属性，必填；传字典值                                                      | [default to undefined]            |
| **establishmentBasis** | **string**                                         | 立项依据，必填，最长500字；项目立项所依据的合同、批复或任务书，可关联附件         | [default to undefined]            |
| **taskSourceList**     | **Array&lt;string&gt;**                            | 任务来源，必填，至少一项；委托方或需求提出方，可多个                              | [default to undefined]            |
| **undertakingUnit**    | **string**                                         | 承研单位，必填，最长200字；实际承担研制任务的单位                                 | [default to undefined]            |
| **projectLeaderId**    | **string**                                         | 项目负责人人员ID，必填；项目第一责任人，用于审批节点解析、看板与数据范围          | [default to undefined]            |
| **fundingChannel**     | **string**                                         | 经费渠道，必填，最长100字；经费的出资方向或渠道                                   | [default to undefined]            |
| **budgetEstimate**     | **number**                                         | 经费概算（万元），必填，≥0，最多2位小数；项目立项批准的预算总额                   | [default to undefined]            |
| **estimatedTotalCost** | **number**                                         | 预计总成本（万元），必填，≥0，最多2位小数；测算的项目总成本                       | [default to undefined]            |
| **reservedCost**       | **number**                                         | 预留费用（万元），非必填；不传时按「经费概算 − 预计总成本」自动计算，允许人工修正 | [optional] [default to undefined] |
| **devStartDate**       | **string**                                         | 研制开始时间，必填，须 ≤ 研制结束时间                                             | [default to undefined]            |
| **devEndDate**         | **string**                                         | 研制结束时间，必填，须 ≥ 研制开始时间                                             | [default to undefined]            |
| **devDurationDays**    | **number**                                         | 时长（天），非必填；不传时按「研制结束时间 − 研制开始时间」自动计算，允许人工修正 | [optional] [default to undefined] |
| **deliverables**       | **string**                                         | 交付物，必填，最长500字；需向委托方交付的成果或服务                               | [default to undefined]            |
| **startTime**          | **string**                                         | 项目启动时间，非必填，不传时默认取研制开始时间                                    | [optional] [default to undefined] |
| **schedulePlan**       | **string**                                         | 进度安排，非必填，最长1000字；关键交付节点与质量保障约定                          | [optional] [default to undefined] |
| **otherNotes**         | **string**                                         | 其他需要说明的事项，非必填，最长1000字；特殊约定、风险提示等补充说明              | [optional] [default to undefined] |
| **attachmentList**     | [**Array&lt;AttachmentDTO&gt;**](AttachmentDTO.md) | 附件明细，非必填；支持多附件上传，保存时与项目编号关联留痕                        | [optional] [default to undefined] |
| **projectType**        | **string**                                         | 项目类型，必填；枚举：1-市场开拓，2-签约转化                                      | [default to undefined]            |
| **id**                 | **string**                                         | 项目ID，必填；待更新项目的唯一标识                                                | [default to undefined]            |

## Example

```typescript
import { ProjectUpdateDTO } from './api'

const instance: ProjectUpdateDTO = {
  creationDate,
  projectName,
  projectNumber,
  businessType,
  projectTypeAttr,
  establishmentBasis,
  taskSourceList,
  undertakingUnit,
  projectLeaderId,
  fundingChannel,
  budgetEstimate,
  estimatedTotalCost,
  reservedCost,
  devStartDate,
  devEndDate,
  devDurationDays,
  deliverables,
  startTime,
  schedulePlan,
  otherNotes,
  attachmentList,
  projectType,
  id,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
