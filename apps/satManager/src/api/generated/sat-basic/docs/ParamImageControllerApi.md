# ParamImageControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**paramImageControllerList**](#paramimagecontrollerlist) | **POST** /paramImage/list | 获取图片列表数据|

# **paramImageControllerList**
> CommonResponsePageBParamImage paramImageControllerList(queryParamImageDto)

根据卫星及时间范围分页查询参数成像图片列表

### Example

```typescript
import {
    ParamImageControllerApi,
    Configuration,
    QueryParamImageDto
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamImageControllerApi(configuration);

let queryParamImageDto: QueryParamImageDto; //

const { status, data } = await apiInstance.paramImageControllerList(
    queryParamImageDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryParamImageDto** | **QueryParamImageDto**|  | |


### Return type

**CommonResponsePageBParamImage**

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

