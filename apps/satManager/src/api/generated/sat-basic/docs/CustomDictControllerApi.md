# CustomDictControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                            | HTTP request             | Description |
| ----------------------------------------------------------------- | ------------------------ | ----------- |
| [**customDictControllerGetValue**](#customdictcontrollergetvalue) | **POST** /customDict/get |             |

# **customDictControllerGetValue**

> CommonResponseString customDictControllerGetValue()

### Example

```typescript
import { Configuration, CustomDictControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new CustomDictControllerApi(configuration)

let label: string // (default to undefined)

const { status, data } = await apiInstance.customDictControllerGetValue(label)
```

### Parameters

| Name      | Type         | Description | Notes                 |
| --------- | ------------ | ----------- | --------------------- |
| **label** | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseString**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)
