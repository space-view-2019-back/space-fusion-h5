# BudgetConfigControllerApi

All URIs are relative to *http://10.67.206.11:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**budgetConfigControllerPreview**](#budgetconfigcontrollerpreview) | **POST** /budgetConfig/preview | |
|[**budgetConfigControllerRemove**](#budgetconfigcontrollerremove) | **POST** /budgetConfig/remove | |
|[**budgetConfigControllerSave**](#budgetconfigcontrollersave) | **POST** /budgetConfig/save | |
|[**budgetConfigControllerShowConfig**](#budgetconfigcontrollershowconfig) | **POST** /budgetConfig/list | |
|[**budgetConfigControllerSwapWorkTypeSortValues**](#budgetconfigcontrollerswapworktypesortvalues) | **POST** /budgetConfig/sortSwap | |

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

