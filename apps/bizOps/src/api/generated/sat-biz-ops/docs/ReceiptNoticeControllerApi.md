# ReceiptNoticeControllerApi

All URIs are relative to *http://10.67.206.152:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**receiptNoticeControllerDelete**](#receiptnoticecontrollerdelete) | **POST** /receiptNotice/delete | 删除到款通知单|
|[**receiptNoticeControllerDetail**](#receiptnoticecontrollerdetail) | **POST** /receiptNotice/detail | 到款通知单详情|
|[**receiptNoticeControllerPage**](#receiptnoticecontrollerpage) | **POST** /receiptNotice/page | 分页查询到款通知单|
|[**receiptNoticeControllerSave**](#receiptnoticecontrollersave) | **POST** /receiptNotice/save | 保存到款通知单|

# **receiptNoticeControllerDelete**
> CommonResponseBoolean receiptNoticeControllerDelete()

根据ID逻辑删除到款通知单

### Example

```typescript
import {
    ReceiptNoticeControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ReceiptNoticeControllerApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.receiptNoticeControllerDelete(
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

# **receiptNoticeControllerDetail**
> CommonResponseReceiptNoticeVO receiptNoticeControllerDetail()

根据ID查询到款通知单详情

### Example

```typescript
import {
    ReceiptNoticeControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ReceiptNoticeControllerApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.receiptNoticeControllerDetail(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseReceiptNoticeVO**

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

# **receiptNoticeControllerPage**
> CommonResponsePageReceiptNoticeVO receiptNoticeControllerPage(receiptNoticePageQueryDTO)

按项目、合同、节点、付款单位、到款日期等条件分页查询

### Example

```typescript
import {
    ReceiptNoticeControllerApi,
    Configuration,
    ReceiptNoticePageQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ReceiptNoticeControllerApi(configuration);

let receiptNoticePageQueryDTO: ReceiptNoticePageQueryDTO; //

const { status, data } = await apiInstance.receiptNoticeControllerPage(
    receiptNoticePageQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **receiptNoticePageQueryDTO** | **ReceiptNoticePageQueryDTO**|  | |


### Return type

**CommonResponsePageReceiptNoticeVO**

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

# **receiptNoticeControllerSave**
> CommonResponseLong receiptNoticeControllerSave(receiptNoticeSaveDTO)

新增或修改到款通知单，返回到款通知单ID；合同必须为项目收款合同

### Example

```typescript
import {
    ReceiptNoticeControllerApi,
    Configuration,
    ReceiptNoticeSaveDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ReceiptNoticeControllerApi(configuration);

let receiptNoticeSaveDTO: ReceiptNoticeSaveDTO; //

const { status, data } = await apiInstance.receiptNoticeControllerSave(
    receiptNoticeSaveDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **receiptNoticeSaveDTO** | **ReceiptNoticeSaveDTO**|  | |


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

