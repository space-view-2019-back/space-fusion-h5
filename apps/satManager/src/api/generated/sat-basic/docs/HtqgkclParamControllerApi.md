# HtqgkclParamControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                  | HTTP request                     | Description |
| ----------------------------------------------------------------------- | -------------------------------- | ----------- |
| [**htqgkclParamControllerListPage**](#htqgkclparamcontrollerlistpage)   | **POST** /htqgkclParam/listPage  |             |
| [**htqgkclParamControllerParseFile**](#htqgkclparamcontrollerparsefile) | **POST** /htqgkclParam/parseFile |             |

# **htqgkclParamControllerListPage**

> CommonResponsePageBHtqgkclParam htqgkclParamControllerListPage(queryHtqgkclParamDto)

### Example

```typescript
import {
  Configuration,
  HtqgkclParamControllerApi,
  QueryHtqgkclParamDto,
} from './api'

const configuration = new Configuration()
const apiInstance = new HtqgkclParamControllerApi(configuration)

let queryHtqgkclParamDto: QueryHtqgkclParamDto //

const { status, data } =
  await apiInstance.htqgkclParamControllerListPage(queryHtqgkclParamDto)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **queryHtqgkclParamDto** | **QueryHtqgkclParamDto** |             |       |

### Return type

**CommonResponsePageBHtqgkclParam**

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

# **htqgkclParamControllerParseFile**

> CommonResponseString htqgkclParamControllerParseFile()

### Example

```typescript
import { Configuration, HtqgkclParamControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new HtqgkclParamControllerApi(configuration)

let file: File // (default to undefined)

const { status, data } = await apiInstance.htqgkclParamControllerParseFile(file)
```

### Parameters

| Name     | Type       | Description | Notes                 |
| -------- | ---------- | ----------- | --------------------- |
| **file** | [**File**] |             | defaults to undefined |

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
