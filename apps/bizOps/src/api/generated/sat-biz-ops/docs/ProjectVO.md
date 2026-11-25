# ProjectVO

项目详情VO

## Properties

| Name                    | Type                                             | Description                                              | Notes                             |
| ----------------------- | ------------------------------------------------ | -------------------------------------------------------- | --------------------------------- |
| **id**                  | **string**                                       | 项目ID                                                   | [optional] [default to undefined] |
| **creationDate**        | **string**                                       | 日期，必填；单据或立项记录的填报日期                     | [optional] [default to undefined] |
| **projectName**         | **string**                                       | 项目名称，必填；项目全称，用于立项与合同对应             | [optional] [default to undefined] |
| **projectNumber**       | **string**                                       | 项目编号，必填；全系统唯一，作为财经侧项目对照键         | [optional] [default to undefined] |
| **businessType**        | **string**                                       | 业务类型，必填；字典值                                   | [optional] [default to undefined] |
| **projectTypeAttr**     | **string**                                       | 项目类型属性，必填；字典值                               | [optional] [default to undefined] |
| **establishmentBasis**  | **string**                                       | 立项依据，必填；项目立项所依据的合同、批复或任务书       | [optional] [default to undefined] |
| **taskSourceList**      | **Array&lt;string&gt;**                          | 任务来源，必填；委托方或需求提出方，可多个               | [optional] [default to undefined] |
| **undertakingUnit**     | **string**                                       | 承研单位，必填；实际承担研制任务的单位                   | [optional] [default to undefined] |
| **projectLeaderId**     | **string**                                       | 项目负责人人员ID，必填                                   | [optional] [default to undefined] |
| **projectLeaderName**   | **string**                                       | 项目负责人姓名                                           | [optional] [default to undefined] |
| **fundingChannel**      | **string**                                       | 经费渠道，必填；经费的出资方向或渠道                     | [optional] [default to undefined] |
| **budgetEstimate**      | **number**                                       | 经费概算（万元），必填；项目立项批准的预算总额           | [optional] [default to undefined] |
| **estimatedTotalCost**  | **number**                                       | 预计总成本（万元），必填；测算的项目总成本               | [optional] [default to undefined] |
| **reservedCost**        | **number**                                       | 预留费用（万元），必填；人工修正后的生效值               | [optional] [default to undefined] |
| **reservedCostCalc**    | **number**                                       | 预留费用（万元）系统计算值                               | [optional] [default to undefined] |
| **devStartDate**        | **string**                                       | 研制开始时间，必填；须 ≤ 研制结束时间                    | [optional] [default to undefined] |
| **devEndDate**          | **string**                                       | 研制结束时间，必填；须 ≥ 研制开始时间                    | [optional] [default to undefined] |
| **devDurationDays**     | **number**                                       | 时长（天），必填；人工修正后的生效值                     | [optional] [default to undefined] |
| **devDurationDaysCalc** | **number**                                       | 时长（天）系统计算值                                     | [optional] [default to undefined] |
| **deliverables**        | **string**                                       | 交付物，必填；需向委托方交付的成果或服务                 | [optional] [default to undefined] |
| **startTime**           | **string**                                       | 项目启动时间，非必填；默认取研制开始时间                 | [optional] [default to undefined] |
| **schedulePlan**        | **string**                                       | 进度安排，非必填；关键交付节点与质量保障约定             | [optional] [default to undefined] |
| **otherNotes**          | **string**                                       | 其他需要说明的事项，非必填；特殊约定、风险提示等补充说明 | [optional] [default to undefined] |
| **attachmentList**      | [**Array&lt;AttachmentVO&gt;**](AttachmentVO.md) | 附件明细，非必填；多附件，与项目编号关联留痕             | [optional] [default to undefined] |
| **projectType**         | **string**                                       | 项目类型，必填；枚举：1-市场开拓，2-签约转化             | [optional] [default to undefined] |
| **fromSync**            | **boolean**                                      | 是否来源于同步数据                                       | [optional] [default to undefined] |
| **createdAt**           | **string**                                       | 创建时间                                                 | [optional] [default to undefined] |
| **createdBy**           | **string**                                       | 创建人ID                                                 | [optional] [default to undefined] |
| **createdByName**       | **string**                                       | 创建人姓名                                               | [optional] [default to undefined] |
| **updatedAt**           | **string**                                       | 更新时间                                                 | [optional] [default to undefined] |
| **updatedBy**           | **string**                                       | 更新人ID                                                 | [optional] [default to undefined] |
| **updatedByName**       | **string**                                       | 更新人姓名                                               | [optional] [default to undefined] |

## Example

```typescript
import { ProjectVO } from './api'

const instance: ProjectVO = {
  id,
  creationDate,
  projectName,
  projectNumber,
  businessType,
  projectTypeAttr,
  establishmentBasis,
  taskSourceList,
  undertakingUnit,
  projectLeaderId,
  projectLeaderName,
  fundingChannel,
  budgetEstimate,
  estimatedTotalCost,
  reservedCost,
  reservedCostCalc,
  devStartDate,
  devEndDate,
  devDurationDays,
  devDurationDaysCalc,
  deliverables,
  startTime,
  schedulePlan,
  otherNotes,
  attachmentList,
  projectType,
  fromSync,
  createdAt,
  createdBy,
  createdByName,
  updatedAt,
  updatedBy,
  updatedByName,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
