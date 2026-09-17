# ConstellationControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**constellationControllerQueryAllConstellation**](#constellationcontrollerqueryallconstellation) | **POST** /constellation/list | 获取星座列表|

# **constellationControllerQueryAllConstellation**
> CommonResponseListBConstellation constellationControllerQueryAllConstellation()

获取全部星座信息列表

### Example

```typescript
import {
    ConstellationControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ConstellationControllerApi(configuration);

const { status, data } = await apiInstance.constellationControllerQueryAllConstellation();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseListBConstellation**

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

