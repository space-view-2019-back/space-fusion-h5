# CustomDictControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**customDictControllerGetValue**](#customdictcontrollergetvalue) | **POST** /customDict/get | 字典值获取|

# **customDictControllerGetValue**
> CommonResponseString customDictControllerGetValue()

根据字典标识获取自定义字典值

### Example

```typescript
import {
    CustomDictControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new CustomDictControllerApi(configuration);

let label: string; // (default to undefined)

const { status, data } = await apiInstance.customDictControllerGetValue(
    label
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **label** | [**string**] |  | defaults to undefined|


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

