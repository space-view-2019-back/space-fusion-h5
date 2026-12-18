# ProjectPageQueryDTO

项目分页查询DTO

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**records** | [**Array&lt;BProjects&gt;**](BProjects.md) |  | [optional] [default to undefined]
**total** | **string** |  | [optional] [default to undefined]
**size** | **string** |  | [optional] [default to undefined]
**current** | **string** |  | [optional] [default to undefined]
**orders** | [**Array&lt;OrderItem&gt;**](OrderItem.md) |  | [optional] [default to undefined]
**optimizeCountSql** | [**PageBProjects**](PageBProjects.md) |  | [optional] [default to undefined]
**searchCount** | [**PageBProjects**](PageBProjects.md) |  | [optional] [default to undefined]
**optimizeJoinOfCountSql** | **boolean** |  | [optional] [default to undefined]
**maxLimit** | **string** |  | [optional] [default to undefined]
**countId** | **string** |  | [optional] [default to undefined]
**projectQuery** | **string** | 关键字，非必填；按项目名称、项目代号模糊匹配 | [optional] [default to undefined]
**projectType** | **string** | 项目类型，非必填；枚举：1-开拓项目，2-立项项目 | [optional] [default to undefined]
**projectCategory** | **string** | 项目分类，非必填；枚举：1-型号 2-单机产品销售 3-协外 4-预先研究 5-自主研发 | [optional] [default to undefined]
**projectStatus** | **string** | 项目状态，非必填；枚举：1-推进中 2-转订单 3-关闭 | [optional] [default to undefined]
**projectLeaderId** | **string** | 项目负责人人员ID，非必填；精确匹配 | [optional] [default to undefined]
**signedContract** | **boolean** | 是否签署合同，非必填；在研字段，精确匹配，true-是，false-否 | [optional] [default to undefined]
**deliveryDateStart** | **string** | 交付时间开始日期，非必填；在研字段，范围过滤，含当天，格式 yyyy-MM-dd | [optional] [default to undefined]
**deliveryDateEnd** | **string** | 交付时间结束日期，非必填；在研字段，范围过滤，含当天，格式 yyyy-MM-dd | [optional] [default to undefined]
**pages** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { ProjectPageQueryDTO } from './api';

const instance: ProjectPageQueryDTO = {
    records,
    total,
    size,
    current,
    orders,
    optimizeCountSql,
    searchCount,
    optimizeJoinOfCountSql,
    maxLimit,
    countId,
    projectQuery,
    projectType,
    projectCategory,
    projectStatus,
    projectLeaderId,
    signedContract,
    deliveryDateStart,
    deliveryDateEnd,
    pages,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
