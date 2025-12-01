# DingControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                      | HTTP request               | Description |
| ----------------------------------------------------------- | -------------------------- | ----------- |
| [**dingControllerMessageList**](#dingcontrollermessagelist) | **POST** /ding/messageList |             |

# **dingControllerMessageList**

> CommonResponseListSDingTalkLog dingControllerMessageList(queryAnySatelliteDTO)

### Example

```typescript
import { Configuration, DingControllerApi, QueryAnySatelliteDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DingControllerApi(configuration)

let queryAnySatelliteDTO: QueryAnySatelliteDTO //

const { status, data } =
  await apiInstance.dingControllerMessageList(queryAnySatelliteDTO)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **queryAnySatelliteDTO** | **QueryAnySatelliteDTO** |             |       |

### Return type

**CommonResponseListSDingTalkLog**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)
