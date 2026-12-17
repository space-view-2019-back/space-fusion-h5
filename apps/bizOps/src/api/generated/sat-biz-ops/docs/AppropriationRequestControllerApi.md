# AppropriationRequestControllerApi

All URIs are relative to *http://10.67.206.152:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**appropriationRequestControllerDelete**](#appropriationrequestcontrollerdelete) | **POST** /appropriationRequest/delete | 删除合同经费拨款请示|
|[**appropriationRequestControllerDetail**](#appropriationrequestcontrollerdetail) | **POST** /appropriationRequest/detail | 合同经费拨款请示详情|
|[**appropriationRequestControllerPage**](#appropriationrequestcontrollerpage) | **POST** /appropriationRequest/page | 分页查询合同经费拨款请示|
|[**appropriationRequestControllerSave**](#appropriationrequestcontrollersave) | **POST** /appropriationRequest/save | 保存合同经费拨款请示|

# **appropriationRequestControllerDelete**
> CommonResponseBoolean appropriationRequestControllerDelete()

根据ID逻辑删除合同经费拨款请示

### Example

```typescript
import {
    AppropriationRequestControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new AppropriationRequestControllerApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.appropriationRequestControllerDelete(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] |  | defaults to undefined|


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

# **appropriationRequestControllerDetail**
> CommonResponseAppropriationRequestVO appropriationRequestControllerDetail()

根据ID查询合同经费拨款请示详情

### Example

```typescript
import {
    AppropriationRequestControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new AppropriationRequestControllerApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.appropriationRequestControllerDetail(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseAppropriationRequestVO**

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

# **appropriationRequestControllerPage**
> CommonResponsePageAppropriationRequestVO appropriationRequestControllerPage(appropriationRequestPageQueryDTO)

按项目、合同、节点、发票类型等条件分页查询

### Example

```typescript
import {
    AppropriationRequestControllerApi,
    Configuration,
    AppropriationRequestPageQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AppropriationRequestControllerApi(configuration);

let appropriationRequestPageQueryDTO: AppropriationRequestPageQueryDTO; //

const { status, data } = await apiInstance.appropriationRequestControllerPage(
    appropriationRequestPageQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **appropriationRequestPageQueryDTO** | **AppropriationRequestPageQueryDTO**|  | |


### Return type

**CommonResponsePageAppropriationRequestVO**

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

# **appropriationRequestControllerSave**
> CommonResponseLong appropriationRequestControllerSave(appropriationRequestSaveDTO)

新增或修改合同经费拨款请示，返回ID；合同必须为项目付款合同

### Example

```typescript
import {
    AppropriationRequestControllerApi,
    Configuration,
    AppropriationRequestSaveDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AppropriationRequestControllerApi(configuration);

let appropriationRequestSaveDTO: AppropriationRequestSaveDTO; //

const { status, data } = await apiInstance.appropriationRequestControllerSave(
    appropriationRequestSaveDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **appropriationRequestSaveDTO** | **AppropriationRequestSaveDTO**|  | |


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

