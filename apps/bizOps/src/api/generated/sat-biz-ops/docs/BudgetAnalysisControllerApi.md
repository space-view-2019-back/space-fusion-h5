# BudgetAnalysisControllerApi

All URIs are relative to *http://10.67.206.152:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**budgetAnalysisControllerTable**](#budgetanalysiscontrollertable) | **POST** /budget-analysis/table | 完成分析表|

# **budgetAnalysisControllerTable**
> CommonResponseBudgetAnalysisVO budgetAnalysisControllerTable(budgetAnalysisQueryDTO)

按年度输出预算/完成/差额/完成率，上年数据取 year-1

### Example

```typescript
import {
    BudgetAnalysisControllerApi,
    Configuration,
    BudgetAnalysisQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetAnalysisControllerApi(configuration);

let budgetAnalysisQueryDTO: BudgetAnalysisQueryDTO; //

const { status, data } = await apiInstance.budgetAnalysisControllerTable(
    budgetAnalysisQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **budgetAnalysisQueryDTO** | **BudgetAnalysisQueryDTO**|  | |


### Return type

**CommonResponseBudgetAnalysisVO**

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

