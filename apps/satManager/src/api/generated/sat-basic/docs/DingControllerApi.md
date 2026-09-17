# DingControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**dingControllerMessageList**](#dingcontrollermessagelist) | **POST** /ding/messageList | 获取钉钉消息发送列表|

# **dingControllerMessageList**
> CommonResponseListSDingTalkLog dingControllerMessageList(querySatellitesDTO)

查询指定卫星近三天的钉钉消息发送记录

### Example

```typescript
import {
    DingControllerApi,
    Configuration,
    QuerySatellitesDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new DingControllerApi(configuration);

let querySatellitesDTO: QuerySatellitesDTO; //

const { status, data } = await apiInstance.dingControllerMessageList(
    querySatellitesDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatellitesDTO** | **QuerySatellitesDTO**|  | |


### Return type

**CommonResponseListSDingTalkLog**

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

