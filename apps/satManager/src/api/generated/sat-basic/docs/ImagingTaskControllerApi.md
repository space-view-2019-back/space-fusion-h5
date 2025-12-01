# ImagingTaskControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                  | HTTP request                     | Description |
| ----------------------------------------------------------------------- | -------------------------------- | ----------- |
| [**imagingTaskControllerDelete**](#imagingtaskcontrollerdelete)         | **POST** /imagingTask/delete     |             |
| [**imagingTaskControllerListPaging**](#imagingtaskcontrollerlistpaging) | **POST** /imagingTask/listPaging |             |
| [**imagingTaskControllerSaveBatch**](#imagingtaskcontrollersavebatch)   | **POST** /imagingTask/saveBatch  |             |
| [**imagingTaskControllerShowDetail**](#imagingtaskcontrollershowdetail) | **POST** /imagingTask/showDetail |             |
| [**imagingTaskControllerUpdate**](#imagingtaskcontrollerupdate)         | **POST** /imagingTask/update     |             |

# **imagingTaskControllerDelete**

> CommonResponseObject imagingTaskControllerDelete()

### Example

```typescript
import { Configuration, ImagingTaskControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new ImagingTaskControllerApi(configuration)

let taskId: string // (default to undefined)

const { status, data } = await apiInstance.imagingTaskControllerDelete(taskId)
```

### Parameters

| Name       | Type         | Description | Notes                 |
| ---------- | ------------ | ----------- | --------------------- |
| **taskId** | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseObject**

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

# **imagingTaskControllerListPaging**

> CommonResponseObject imagingTaskControllerListPaging(imagingTaskEditVO)

### Example

```typescript
import {
  Configuration,
  ImagingTaskControllerApi,
  ImagingTaskEditVO,
} from './api'

const configuration = new Configuration()
const apiInstance = new ImagingTaskControllerApi(configuration)

let imagingTaskEditVO: ImagingTaskEditVO //

const { status, data } =
  await apiInstance.imagingTaskControllerListPaging(imagingTaskEditVO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **imagingTaskEditVO** | **ImagingTaskEditVO** |             |       |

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

# **imagingTaskControllerSaveBatch**

> CommonResponseObject imagingTaskControllerSaveBatch(imagingTaskEditVO)

### Example

```typescript
import { Configuration, ImagingTaskControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new ImagingTaskControllerApi(configuration)

let imagingTaskEditVO: Array<ImagingTaskEditVO> //

const { status, data } =
  await apiInstance.imagingTaskControllerSaveBatch(imagingTaskEditVO)
```

### Parameters

| Name                  | Type                         | Description | Notes |
| --------------------- | ---------------------------- | ----------- | ----- |
| **imagingTaskEditVO** | **Array<ImagingTaskEditVO>** |             |       |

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

# **imagingTaskControllerShowDetail**

> CommonResponseObject imagingTaskControllerShowDetail()

### Example

```typescript
import { Configuration, ImagingTaskControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new ImagingTaskControllerApi(configuration)

let id: string // (default to undefined)

const { status, data } = await apiInstance.imagingTaskControllerShowDetail(id)
```

### Parameters

| Name   | Type         | Description | Notes                 |
| ------ | ------------ | ----------- | --------------------- |
| **id** | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseObject**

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

# **imagingTaskControllerUpdate**

> CommonResponseObject imagingTaskControllerUpdate(imagingTaskEditVO)

### Example

```typescript
import {
  Configuration,
  ImagingTaskControllerApi,
  ImagingTaskEditVO,
} from './api'

const configuration = new Configuration()
const apiInstance = new ImagingTaskControllerApi(configuration)

let imagingTaskEditVO: ImagingTaskEditVO //

const { status, data } =
  await apiInstance.imagingTaskControllerUpdate(imagingTaskEditVO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **imagingTaskEditVO** | **ImagingTaskEditVO** |             |       |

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
