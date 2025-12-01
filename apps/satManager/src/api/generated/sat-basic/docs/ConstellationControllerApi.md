# ConstellationControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                                            | HTTP request                 | Description |
| ------------------------------------------------------------------------------------------------- | ---------------------------- | ----------- |
| [**constellationControllerQueryAllConstellation**](#constellationcontrollerqueryallconstellation) | **POST** /constellation/list |             |

# **constellationControllerQueryAllConstellation**

> CommonResponseListBConstellation constellationControllerQueryAllConstellation()

### Example

```typescript
import { Configuration, ConstellationControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new ConstellationControllerApi(configuration)

const { status, data } =
  await apiInstance.constellationControllerQueryAllConstellation()
```

### Parameters

This endpoint does not have any parameters.

### Return type

**CommonResponseListBConstellation**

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
