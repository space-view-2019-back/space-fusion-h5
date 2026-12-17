# BudgetConfigControllerApi

All URIs are relative to *http://10.67.206.152:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**budgetConfigControllerDetailOptions**](#budgetconfigcontrollerdetailoptions) | **POST** /budgetConfig/detailOptions | 常用明细下拉|
|[**budgetConfigControllerPreview**](#budgetconfigcontrollerpreview) | **POST** /budgetConfig/preview | |
|[**budgetConfigControllerRemove**](#budgetconfigcontrollerremove) | **POST** /budgetConfig/remove | |
|[**budgetConfigControllerSave**](#budgetconfigcontrollersave) | **POST** /budgetConfig/save | |
|[**budgetConfigControllerShowConfig**](#budgetconfigcontrollershowconfig) | **POST** /budgetConfig/list | |
|[**budgetConfigControllerSwapWorkTypeSortValues**](#budgetconfigcontrollerswapworktypesortvalues) | **POST** /budgetConfig/sortSwap | |

# **budgetConfigControllerDetailOptions**
> CommonResponseListVueSelectVO budgetConfigControllerDetailOptions()

按使用次数倒序返回该科目下已填写过的明细，用于下拉与自动补全

### Example

```typescript
import {
    BudgetConfigControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetConfigControllerApi(configuration);

let budgetTemplateId: string; //预算模板ID (default to undefined)
let configId: string; //一级科目ID (optional) (default to undefined)
let keyword: string; //关键字 (optional) (default to undefined)
let limit: number; //条数 (optional) (default to undefined)

const { status, data } = await apiInstance.budgetConfigControllerDetailOptions(
    budgetTemplateId,
    configId,
    keyword,
    limit
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **budgetTemplateId** | [**string**] | 预算模板ID | defaults to undefined|
| **configId** | [**string**] | 一级科目ID | (optional) defaults to undefined|
| **keyword** | [**string**] | 关键字 | (optional) defaults to undefined|
| **limit** | [**number**] | 条数 | (optional) defaults to undefined|


### Return type

**CommonResponseListVueSelectVO**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **budgetConfigControllerPreview**
> CommonResponseBudgetConfigPreviewVO budgetConfigControllerPreview(queryBudgetConfigDTO)


### Example

```typescript
import {
    BudgetConfigControllerApi,
    Configuration,
    QueryBudgetConfigDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetConfigControllerApi(configuration);

let queryBudgetConfigDTO: QueryBudgetConfigDTO; //

const { status, data } = await apiInstance.budgetConfigControllerPreview(
    queryBudgetConfigDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryBudgetConfigDTO** | **QueryBudgetConfigDTO**|  | |


### Return type

**CommonResponseBudgetConfigPreviewVO**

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

# **budgetConfigControllerRemove**
> CommonResponseObject budgetConfigControllerRemove()


### Example

```typescript
import {
    BudgetConfigControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetConfigControllerApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.budgetConfigControllerRemove(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **budgetConfigControllerSave**
> CommonResponseObject budgetConfigControllerSave(saveBudgetConfigDTO)


### Example

```typescript
import {
    BudgetConfigControllerApi,
    Configuration,
    SaveBudgetConfigDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetConfigControllerApi(configuration);

let saveBudgetConfigDTO: SaveBudgetConfigDTO; //

const { status, data } = await apiInstance.budgetConfigControllerSave(
    saveBudgetConfigDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveBudgetConfigDTO** | **SaveBudgetConfigDTO**|  | |


### Return type

**CommonResponseObject**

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

# **budgetConfigControllerShowConfig**
> CommonResponseListBudgetConfigVO budgetConfigControllerShowConfig(queryBudgetConfigDTO)


### Example

```typescript
import {
    BudgetConfigControllerApi,
    Configuration,
    QueryBudgetConfigDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetConfigControllerApi(configuration);

let queryBudgetConfigDTO: QueryBudgetConfigDTO; //

const { status, data } = await apiInstance.budgetConfigControllerShowConfig(
    queryBudgetConfigDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryBudgetConfigDTO** | **QueryBudgetConfigDTO**|  | |


### Return type

**CommonResponseListBudgetConfigVO**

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

# **budgetConfigControllerSwapWorkTypeSortValues**
> CommonResponseObject budgetConfigControllerSwapWorkTypeSortValues(swapBudgetConfigDTO)


### Example

```typescript
import {
    BudgetConfigControllerApi,
    Configuration,
    SwapBudgetConfigDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetConfigControllerApi(configuration);

let swapBudgetConfigDTO: SwapBudgetConfigDTO; //

const { status, data } = await apiInstance.budgetConfigControllerSwapWorkTypeSortValues(
    swapBudgetConfigDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **swapBudgetConfigDTO** | **SwapBudgetConfigDTO**|  | |


### Return type

**CommonResponseObject**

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

