# BudgetImportControllerApi

All URIs are relative to *http://10.67.206.152:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**budgetImportControllerBatches**](#budgetimportcontrollerbatches) | **POST** /budget-import/batches | 导入批次|
|[**budgetImportControllerImports**](#budgetimportcontrollerimports) | **POST** /budget-import/import | 执行导入|
|[**budgetImportControllerPreview**](#budgetimportcontrollerpreview) | **POST** /budget-import/preview | 导入预览|

# **budgetImportControllerBatches**
> CommonResponsePageBudgetImportBatchVO budgetImportControllerBatches(budgetImportBatchQueryDTO)

按年度查询导入历史，versionNo 为同年度版本号

### Example

```typescript
import {
    BudgetImportControllerApi,
    Configuration,
    BudgetImportBatchQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetImportControllerApi(configuration);

let budgetImportBatchQueryDTO: BudgetImportBatchQueryDTO; //

const { status, data } = await apiInstance.budgetImportControllerBatches(
    budgetImportBatchQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **budgetImportBatchQueryDTO** | **BudgetImportBatchQueryDTO**|  | |


### Return type

**CommonResponsePageBudgetImportBatchVO**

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

# **budgetImportControllerImports**
> CommonResponseBudgetImportResultVO budgetImportControllerImports()

同一年度重复导入会覆盖并生成新版本；未匹配项目跳过并在结果中返回

### Example

```typescript
import {
    BudgetImportControllerApi,
    Configuration,
    BudgetImportControllerPreviewRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetImportControllerApi(configuration);

let budgetYear: number; //预算年度，不传取表内年度 (optional) (default to undefined)
let importMode: number; //导入模式：1-整单覆盖，2-仅覆盖出现科目 (optional) (default to undefined)
let budgetImportControllerPreviewRequest: BudgetImportControllerPreviewRequest; // (optional)

const { status, data } = await apiInstance.budgetImportControllerImports(
    budgetYear,
    importMode,
    budgetImportControllerPreviewRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **budgetImportControllerPreviewRequest** | **BudgetImportControllerPreviewRequest**|  | |
| **budgetYear** | [**number**] | 预算年度，不传取表内年度 | (optional) defaults to undefined|
| **importMode** | [**number**] | 导入模式：1-整单覆盖，2-仅覆盖出现科目 | (optional) defaults to undefined|


### Return type

**CommonResponseBudgetImportResultVO**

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

# **budgetImportControllerPreview**
> CommonResponseBudgetImportPreviewVO budgetImportControllerPreview()

解析 Excel 并返回匹配结果、未匹配项目/科目、差异行数；不写库

### Example

```typescript
import {
    BudgetImportControllerApi,
    Configuration,
    BudgetImportControllerPreviewRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetImportControllerApi(configuration);

let budgetYear: number; //预算年度，不传取表内年度 (optional) (default to undefined)
let importMode: number; //导入模式：1-整单覆盖，2-仅覆盖出现科目 (optional) (default to undefined)
let budgetImportControllerPreviewRequest: BudgetImportControllerPreviewRequest; // (optional)

const { status, data } = await apiInstance.budgetImportControllerPreview(
    budgetYear,
    importMode,
    budgetImportControllerPreviewRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **budgetImportControllerPreviewRequest** | **BudgetImportControllerPreviewRequest**|  | |
| **budgetYear** | [**number**] | 预算年度，不传取表内年度 | (optional) defaults to undefined|
| **importMode** | [**number**] | 导入模式：1-整单覆盖，2-仅覆盖出现科目 | (optional) defaults to undefined|


### Return type

**CommonResponseBudgetImportPreviewVO**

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

