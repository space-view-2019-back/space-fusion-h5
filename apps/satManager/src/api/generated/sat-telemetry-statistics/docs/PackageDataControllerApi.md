# PackageDataControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-telemetry-statistics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**packageDataControllerListPage**](#packagedatacontrollerlistpage) | **POST** /packageData/listPage | |

# **packageDataControllerListPage**
> CommonResponsePageShowPackageVo packageDataControllerListPage(queryPackagePageDTO)


### Example

```typescript
import {
    PackageDataControllerApi,
    Configuration,
    QueryPackagePageDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new PackageDataControllerApi(configuration);

let queryPackagePageDTO: QueryPackagePageDTO; //

const { status, data } = await apiInstance.packageDataControllerListPage(
    queryPackagePageDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryPackagePageDTO** | **QueryPackagePageDTO**|  | |


### Return type

**CommonResponsePageShowPackageVo**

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

