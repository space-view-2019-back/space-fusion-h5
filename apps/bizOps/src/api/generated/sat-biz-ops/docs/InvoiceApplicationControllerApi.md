# InvoiceApplicationControllerApi

All URIs are relative to *http://10.67.206.152:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**invoiceApplicationControllerDelete**](#invoiceapplicationcontrollerdelete) | **POST** /invoiceApplication/delete | 删除发票开具申请单|
|[**invoiceApplicationControllerDetail**](#invoiceapplicationcontrollerdetail) | **POST** /invoiceApplication/detail | 发票开具申请单详情|
|[**invoiceApplicationControllerPage**](#invoiceapplicationcontrollerpage) | **POST** /invoiceApplication/page | 分页查询发票开具申请单|
|[**invoiceApplicationControllerSave**](#invoiceapplicationcontrollersave) | **POST** /invoiceApplication/save | 保存发票开具申请单|

# **invoiceApplicationControllerDelete**
> CommonResponseBoolean invoiceApplicationControllerDelete()

根据ID逻辑删除发票开具申请单

### Example

```typescript
import {
    InvoiceApplicationControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InvoiceApplicationControllerApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.invoiceApplicationControllerDelete(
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

# **invoiceApplicationControllerDetail**
> CommonResponseInvoiceApplicationVO invoiceApplicationControllerDetail()

根据ID查询发票开具申请单详情

### Example

```typescript
import {
    InvoiceApplicationControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InvoiceApplicationControllerApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.invoiceApplicationControllerDetail(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseInvoiceApplicationVO**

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

# **invoiceApplicationControllerPage**
> CommonResponsePageInvoiceApplicationVO invoiceApplicationControllerPage(invoiceApplicationPageQueryDTO)

按项目、合同、收款节点、发票种类等条件分页查询

### Example

```typescript
import {
    InvoiceApplicationControllerApi,
    Configuration,
    InvoiceApplicationPageQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InvoiceApplicationControllerApi(configuration);

let invoiceApplicationPageQueryDTO: InvoiceApplicationPageQueryDTO; //

const { status, data } = await apiInstance.invoiceApplicationControllerPage(
    invoiceApplicationPageQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **invoiceApplicationPageQueryDTO** | **InvoiceApplicationPageQueryDTO**|  | |


### Return type

**CommonResponsePageInvoiceApplicationVO**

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

# **invoiceApplicationControllerSave**
> CommonResponseLong invoiceApplicationControllerSave(invoiceApplicationSaveDTO)

新增或修改发票开具申请单，返回ID；合同必须为项目收款合同

### Example

```typescript
import {
    InvoiceApplicationControllerApi,
    Configuration,
    InvoiceApplicationSaveDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InvoiceApplicationControllerApi(configuration);

let invoiceApplicationSaveDTO: InvoiceApplicationSaveDTO; //

const { status, data } = await apiInstance.invoiceApplicationControllerSave(
    invoiceApplicationSaveDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **invoiceApplicationSaveDTO** | **InvoiceApplicationSaveDTO**|  | |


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

