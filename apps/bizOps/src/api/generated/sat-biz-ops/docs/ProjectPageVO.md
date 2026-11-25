# ProjectPageVO

项目分页查询VO

## Properties

| Name                   | Type                    | Description                                    | Notes                             |
| ---------------------- | ----------------------- | ---------------------------------------------- | --------------------------------- |
| **id**                 | **string**              | 项目ID                                         | [optional] [default to undefined] |
| **creationDate**       | **string**              | 日期，必填；填报日期                           | [optional] [default to undefined] |
| **projectName**        | **string**              | 项目名称，必填；项目全称                       | [optional] [default to undefined] |
| **projectNumber**      | **string**              | 项目编号，必填；全系统唯一                     | [optional] [default to undefined] |
| **businessType**       | **string**              | 业务类型，必填；字典值                         | [optional] [default to undefined] |
| **projectTypeAttr**    | **string**              | 项目类型属性，必填；字典值                     | [optional] [default to undefined] |
| **taskSourceList**     | **Array&lt;string&gt;** | 任务来源，必填；委托方或需求提出方，可多个     | [optional] [default to undefined] |
| **undertakingUnit**    | **string**              | 承研单位，必填；实际承担研制任务的单位         | [optional] [default to undefined] |
| **projectLeaderId**    | **string**              | 项目负责人人员ID，必填                         | [optional] [default to undefined] |
| **projectLeaderName**  | **string**              | 项目负责人姓名                                 | [optional] [default to undefined] |
| **fundingChannel**     | **string**              | 经费渠道，必填；经费的出资方向或渠道           | [optional] [default to undefined] |
| **budgetEstimate**     | **number**              | 经费概算（万元），必填；项目立项批准的预算总额 | [optional] [default to undefined] |
| **estimatedTotalCost** | **number**              | 预计总成本（万元），必填；测算的项目总成本     | [optional] [default to undefined] |
| **devStartDate**       | **string**              | 研制开始时间，必填；须 ≤ 研制结束时间          | [optional] [default to undefined] |
| **devEndDate**         | **string**              | 研制结束时间，必填；须 ≥ 研制开始时间          | [optional] [default to undefined] |
| **devDurationDays**    | **number**              | 时长（天），必填；研制周期自然天数             | [optional] [default to undefined] |
| **startTime**          | **string**              | 项目启动时间，非必填；默认取研制开始时间       | [optional] [default to undefined] |
| **projectType**        | **string**              | 项目类型，必填；枚举：1-市场开拓，2-签约转化   | [optional] [default to undefined] |
| **createdAt**          | **string**              | 创建时间                                       | [optional] [default to undefined] |
| **updatedAt**          | **string**              | 更新时间                                       | [optional] [default to undefined] |
| **fromSync**           | **boolean**             | 是否来源于同步数据                             | [optional] [default to undefined] |
| **processId**          | **string**              | 流程ID                                         | [optional] [default to undefined] |
| **versionId**          | **string**              | 版本ID                                         | [optional] [default to undefined] |
| **processStatus**      | **string**              | 审批状态                                       | [optional] [default to undefined] |
| **processLock**        | **boolean**             | 流程锁定                                       | [optional] [default to undefined] |

## Example

```typescript
import { ProjectPageVO } from './api'

const instance: ProjectPageVO = {
  id,
  creationDate,
  projectName,
  projectNumber,
  businessType,
  projectTypeAttr,
  taskSourceList,
  undertakingUnit,
  projectLeaderId,
  projectLeaderName,
  fundingChannel,
  budgetEstimate,
  estimatedTotalCost,
  devStartDate,
  devEndDate,
  devDurationDays,
  startTime,
  projectType,
  createdAt,
  updatedAt,
  fromSync,
  processId,
  versionId,
  processStatus,
  processLock,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
