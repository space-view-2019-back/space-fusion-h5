# BudgetExecutionControllerApi

All URIs are relative to *http://10.67.206.152:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**budgetExecutionControllerList**](#budgetexecutioncontrollerlist) | **POST** /budget-execution/list | 执行跟踪列表|

# **budgetExecutionControllerList**
> CommonResponseBudgetExecutionVO budgetExecutionControllerList()

按项目×年度汇总预算数/已执行/结余/完成率，并返回顶部汇总卡片数据；不分页

### Example

```typescript
import {
    BudgetExecutionControllerApi,
    Configuration,
    BudgetExecutionQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetExecutionControllerApi(configuration);

let budgetExecutionQueryDTO: BudgetExecutionQueryDTO; // (optional)

const { status, data } = await apiInstance.budgetExecutionControllerList(
    budgetExecutionQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **budgetExecutionQueryDTO** | **BudgetExecutionQueryDTO**|  | |


### Return type

**CommonResponseBudgetExecutionVO**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

