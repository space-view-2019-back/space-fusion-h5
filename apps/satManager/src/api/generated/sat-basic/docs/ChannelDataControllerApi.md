# ChannelDataControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                          | HTTP request                 | Description |
| --------------------------------------------------------------- | ---------------------------- | ----------- |
| [**channelDataControllerNotify**](#channeldatacontrollernotify) | **POST** /channelData/notify |             |

# **channelDataControllerNotify**

> CommonResponseObject channelDataControllerNotify(channelDataNotifyDto)

### Example

```typescript
import {
  ChannelDataControllerApi,
  ChannelDataNotifyDto,
  Configuration,
} from './api'

const configuration = new Configuration()
const apiInstance = new ChannelDataControllerApi(configuration)

let channelDataNotifyDto: ChannelDataNotifyDto //

const { status, data } =
  await apiInstance.channelDataControllerNotify(channelDataNotifyDto)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **channelDataNotifyDto** | **ChannelDataNotifyDto** |             |       |

### Return type

**CommonResponseObject**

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
