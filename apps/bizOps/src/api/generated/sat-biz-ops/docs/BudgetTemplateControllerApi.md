# BudgetTemplateControllerApi

All URIs are relative to *http://10.67.206.152:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**budgetTemplateControllerListPage**](#budgettemplatecontrollerlistpage) | **POST** /budget-template/listPage | 模板分页列表|
|[**budgetTemplateControllerOptions**](#budgettemplatecontrolleroptions) | **POST** /budget-template/options | 模板下拉选项|
|[**budgetTemplateControllerRemove**](#budgettemplatecontrollerremove) | **POST** /budget-template/remove | 删除模板|
|[**budgetTemplateControllerSave**](#budgettemplatecontrollersave) | **POST** /budget-template/save | 保存模板|

# **budgetTemplateControllerListPage**
> CommonResponsePageBudgetTemplateVO budgetTemplateControllerListPage(queryBudgetTemplateDTO)

分页查询项目预算模板，支持按模板名称模糊检索

### Example

```typescript
import {
    BudgetTemplateControllerApi,
    Configuration,
    QueryBudgetTemplateDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetTemplateControllerApi(configuration);

let queryBudgetTemplateDTO: QueryBudgetTemplateDTO; //

const { status, data } = await apiInstance.budgetTemplateControllerListPage(
    queryBudgetTemplateDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryBudgetTemplateDTO** | **QueryBudgetTemplateDTO**|  | |


### Return type

**CommonResponsePageBudgetTemplateVO**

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

# **budgetTemplateControllerOptions**
> CommonResponseListVueSelectVO budgetTemplateControllerOptions()

供预算科目配置、预算编制选择模板使用

### Example

```typescript
import {
    BudgetTemplateControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetTemplateControllerApi(configuration);

const { status, data } = await apiInstance.budgetTemplateControllerOptions();
```

### Parameters
This endpoint does not have any parameters.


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

# **budgetTemplateControllerRemove**
> CommonResponseBoolean budgetTemplateControllerRemove()

删除项目预算模板；模板下已配置科目或已被预算引用时不可删除

### Example

```typescript
import {
    BudgetTemplateControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetTemplateControllerApi(configuration);

let id: string; //模板ID (default to undefined)

const { status, data } = await apiInstance.budgetTemplateControllerRemove(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] | 模板ID | defaults to undefined|


### Return type

**CommonResponseBoolean**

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

# **budgetTemplateControllerSave**
> CommonResponseLong budgetTemplateControllerSave(saveBudgetTemplateDTO)

新增或修改项目预算模板，模板名称必填且唯一；id为空表示新增

### Example

```typescript
import {
    BudgetTemplateControllerApi,
    Configuration,
    SaveBudgetTemplateDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new BudgetTemplateControllerApi(configuration);

let saveBudgetTemplateDTO: SaveBudgetTemplateDTO; //

const { status, data } = await apiInstance.budgetTemplateControllerSave(
    saveBudgetTemplateDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveBudgetTemplateDTO** | **SaveBudgetTemplateDTO**|  | |


### Return type

**CommonResponseLong**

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

