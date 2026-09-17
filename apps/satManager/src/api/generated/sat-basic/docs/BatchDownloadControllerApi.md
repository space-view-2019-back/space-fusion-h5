# BatchDownloadControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**batchDownloadControllerGetBatchDownloadPathList**](#batchdownloadcontrollergetbatchdownloadpathlist) | **POST** /batchDownload/getBatchDownloadPathList | 获取下载路径列表|

# **batchDownloadControllerGetBatchDownloadPathList**
> CommonResponseListBatchDownloadPathDTO batchDownloadControllerGetBatchDownloadPathList()

获取批量下载路径配置列表

### Example

```typescript
import {
    BatchDownloadControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new BatchDownloadControllerApi(configuration);

const { status, data } = await apiInstance.batchDownloadControllerGetBatchDownloadPathList();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseListBatchDownloadPathDTO**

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

