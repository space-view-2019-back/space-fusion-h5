# CustomDictControllerApi

All URIs are relative to *http://10.67.206.152:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**customDictControllerDelete**](#customdictcontrollerdelete) | **POST** /customDict/delete | 删除字典|
|[**customDictControllerListByLabel**](#customdictcontrollerlistbylabel) | **POST** /customDict/listByLabel | 按标签查询字典|
|[**customDictControllerListByLabelList**](#customdictcontrollerlistbylabellist) | **POST** /customDict/listByLabelList | 按标签批量查询字典|
|[**customDictControllerListPage**](#customdictcontrollerlistpage) | **POST** /customDict/listPage | 字典分页列表|
|[**customDictControllerSave**](#customdictcontrollersave) | **POST** /customDict/save | 保存字典|

# **customDictControllerDelete**
> CommonResponseBoolean customDictControllerDelete(removeCustomDictDTO)

根据字典ID删除自定义字典，返回是否删除成功

### Example

```typescript
import {
    CustomDictControllerApi,
    Configuration,
    RemoveCustomDictDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new CustomDictControllerApi(configuration);

let removeCustomDictDTO: RemoveCustomDictDTO; //

const { status, data } = await apiInstance.customDictControllerDelete(
    removeCustomDictDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **removeCustomDictDTO** | **RemoveCustomDictDTO**|  | |


### Return type

**CommonResponseBoolean**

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

# **customDictControllerListByLabel**
> CommonResponseString customDictControllerListByLabel()

根据字典标签查询字典值，字典标签全局唯一，最多返回一条；不存在时返回null

### Example

```typescript
import {
    CustomDictControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new CustomDictControllerApi(configuration);

let label: string; //字典标签，全局唯一 (default to undefined)

const { status, data } = await apiInstance.customDictControllerListByLabel(
    label
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **label** | [**string**] | 字典标签，全局唯一 | defaults to undefined|


### Return type

**CommonResponseString**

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

# **customDictControllerListByLabelList**
> CommonResponseMapStringCustomDictVO customDictControllerListByLabelList(queryCustomDictByLabelDTO)

根据字典标签集合批量查询字典项，返回以字典标签为key、字典项为value的Map；不存在的标签不会出现在结果中

### Example

```typescript
import {
    CustomDictControllerApi,
    Configuration,
    QueryCustomDictByLabelDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new CustomDictControllerApi(configuration);

let queryCustomDictByLabelDTO: QueryCustomDictByLabelDTO; //

const { status, data } = await apiInstance.customDictControllerListByLabelList(
    queryCustomDictByLabelDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryCustomDictByLabelDTO** | **QueryCustomDictByLabelDTO**|  | |


### Return type

**CommonResponseMapStringCustomDictVO**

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

# **customDictControllerListPage**
> CommonResponsePageCustomDictVO customDictControllerListPage(queryCustomDictDTO)

分页查询自定义字典，支持按字典名称、标签、值及类型模糊检索

### Example

```typescript
import {
    CustomDictControllerApi,
    Configuration,
    QueryCustomDictDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new CustomDictControllerApi(configuration);

let queryCustomDictDTO: QueryCustomDictDTO; //

const { status, data } = await apiInstance.customDictControllerListPage(
    queryCustomDictDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryCustomDictDTO** | **QueryCustomDictDTO**|  | |


### Return type

**CommonResponsePageCustomDictVO**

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

# **customDictControllerSave**
> CommonResponseLong customDictControllerSave(saveCustomDictDTO)

新增或修改自定义字典，字典ID为空表示新增，否则为修改；字典标签全局唯一，对象类型的字典值必须是合法JSON

### Example

```typescript
import {
    CustomDictControllerApi,
    Configuration,
    SaveCustomDictDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new CustomDictControllerApi(configuration);

let saveCustomDictDTO: SaveCustomDictDTO; //

const { status, data } = await apiInstance.customDictControllerSave(
    saveCustomDictDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveCustomDictDTO** | **SaveCustomDictDTO**|  | |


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

