# ProjectImportRowVO

项目导入解析行，字段与项目创建DTO一致

## Properties

| Name                   | Type                    | Description                              | Notes                             |
| ---------------------- | ----------------------- | ---------------------------------------- | --------------------------------- |
| **rowNum**             | **number**              | Excel 行号                               | [optional] [default to undefined] |
| **creationDate**       | **string**              | 日期                                     | [optional] [default to undefined] |
| **projectName**        | **string**              | 项目全称                                 | [optional] [default to undefined] |
| **projectNumber**      | **string**              | 项目名称，对应系统项目编号 projectNumber | [optional] [default to undefined] |
| **businessType**       | **string**              | 业务类型，中文原文                       | [optional] [default to undefined] |
| **projectTypeAttr**    | **string**              | 项目类型属性，中文原文                   | [optional] [default to undefined] |
| **establishmentBasis** | **string**              | 立项依据                                 | [optional] [default to undefined] |
| **taskSourceList**     | **Array&lt;string&gt;** | 任务来源                                 | [optional] [default to undefined] |
| **undertakingUnit**    | **string**              | 承研单位                                 | [optional] [default to undefined] |
| **projectLeaderName**  | **string**              | 项目负责人姓名，模板填写的真实姓名原文   | [optional] [default to undefined] |
| **fundingChannel**     | **string**              | 经费渠道                                 | [optional] [default to undefined] |
| **budgetEstimate**     | **number**              | 经费概算（万元）                         | [optional] [default to undefined] |
| **estimatedTotalCost** | **number**              | 预计总成本（万元）                       | [optional] [default to undefined] |
| **reservedCost**       | **number**              | 预留费用（万元）                         | [optional] [default to undefined] |
| **devStartDate**       | **string**              | 研制开始时间                             | [optional] [default to undefined] |
| **devEndDate**         | **string**              | 研制结束时间                             | [optional] [default to undefined] |
| **devDurationDays**    | **number**              | 时长（天）                               | [optional] [default to undefined] |
| **deliverables**       | **string**              | 交付物                                   | [optional] [default to undefined] |
| **startTime**          | **string**              | 项目启动时间                             | [optional] [default to undefined] |
| **schedulePlan**       | **string**              | 进度安排                                 | [optional] [default to undefined] |
| **otherNotes**         | **string**              | 其他需要说明的事项                       | [optional] [default to undefined] |
| **projectType**        | **string**              | 项目类型：1-市场开拓，2-签约转化         | [optional] [default to undefined] |

## Example

```typescript
import { ProjectImportRowVO } from './api'

const instance: ProjectImportRowVO = {
  rowNum,
  creationDate,
  projectName,
  projectNumber,
  businessType,
  projectTypeAttr,
  establishmentBasis,
  taskSourceList,
  undertakingUnit,
  projectLeaderName,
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
  projectType,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
