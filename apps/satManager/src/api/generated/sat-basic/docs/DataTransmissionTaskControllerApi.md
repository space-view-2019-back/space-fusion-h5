# DataTransmissionTaskControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                                                                | HTTP request                                            | Description |
| --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ----------- |
| [**dataTransmissionTaskControllerDelete**](#datatransmissiontaskcontrollerdelete)                                     | **POST** /dataTransmissionTask/delete                   |             |
| [**dataTransmissionTaskControllerGetVirtualChannelQuality**](#datatransmissiontaskcontrollergetvirtualchannelquality) | **POST** /dataTransmissionTask/getVirtualChannelQuality |             |
| [**dataTransmissionTaskControllerListPageByYjz**](#datatransmissiontaskcontrollerlistpagebyyjz)                       | **POST** /dataTransmissionTask/listPageByYjz            |             |
| [**dataTransmissionTaskControllerListPaging**](#datatransmissiontaskcontrollerlistpaging)                             | **POST** /dataTransmissionTask/listPaging               |             |
| [**dataTransmissionTaskControllerSaveBatch**](#datatransmissiontaskcontrollersavebatch)                               | **POST** /dataTransmissionTask/saveBatch                |             |
| [**dataTransmissionTaskControllerUpdate**](#datatransmissiontaskcontrollerupdate)                                     | **POST** /dataTransmissionTask/update                   |             |

# **dataTransmissionTaskControllerDelete**

> CommonResponseObject dataTransmissionTaskControllerDelete()

### Example

```typescript
import { Configuration, DataTransmissionTaskControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new DataTransmissionTaskControllerApi(configuration)

let taskId: string // (default to undefined)

const { status, data } =
  await apiInstance.dataTransmissionTaskControllerDelete(taskId)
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

# **dataTransmissionTaskControllerGetVirtualChannelQuality**

> CommonResponseObject dataTransmissionTaskControllerGetVirtualChannelQuality()

### Example

```typescript
import { Configuration, DataTransmissionTaskControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new DataTransmissionTaskControllerApi(configuration)

let taskId: string // (default to undefined)

const { status, data } =
  await apiInstance.dataTransmissionTaskControllerGetVirtualChannelQuality(
    taskId
  )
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

# **dataTransmissionTaskControllerListPageByYjz**

> CommonResponsePageBDataTransmissionTask dataTransmissionTaskControllerListPageByYjz(queryDataTransDto)

### Example

```typescript
import {
  Configuration,
  DataTransmissionTaskControllerApi,
  QueryDataTransDto,
} from './api'

const configuration = new Configuration()
const apiInstance = new DataTransmissionTaskControllerApi(configuration)

let queryDataTransDto: QueryDataTransDto //

const { status, data } =
  await apiInstance.dataTransmissionTaskControllerListPageByYjz(
    queryDataTransDto
  )
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **queryDataTransDto** | **QueryDataTransDto** |             |       |

### Return type

**CommonResponsePageBDataTransmissionTask**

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

# **dataTransmissionTaskControllerListPaging**

> CommonResponseObject dataTransmissionTaskControllerListPaging(dataTransmissionTaskEditVO)

### Example

```typescript
import {
  Configuration,
  DataTransmissionTaskControllerApi,
  DataTransmissionTaskEditVO,
} from './api'

const configuration = new Configuration()
const apiInstance = new DataTransmissionTaskControllerApi(configuration)

let dataTransmissionTaskEditVO: DataTransmissionTaskEditVO //

const { status, data } =
  await apiInstance.dataTransmissionTaskControllerListPaging(
    dataTransmissionTaskEditVO
  )
```

### Parameters

| Name                           | Type                           | Description | Notes |
| ------------------------------ | ------------------------------ | ----------- | ----- |
| **dataTransmissionTaskEditVO** | **DataTransmissionTaskEditVO** |             |       |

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

# **dataTransmissionTaskControllerSaveBatch**

> CommonResponseObject dataTransmissionTaskControllerSaveBatch(dataTransmissionTaskEditVO)

### Example

```typescript
import { Configuration, DataTransmissionTaskControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new DataTransmissionTaskControllerApi(configuration)

let dataTransmissionTaskEditVO: Array<DataTransmissionTaskEditVO> //

const { status, data } =
  await apiInstance.dataTransmissionTaskControllerSaveBatch(
    dataTransmissionTaskEditVO
  )
```

### Parameters

| Name                           | Type                                  | Description | Notes |
| ------------------------------ | ------------------------------------- | ----------- | ----- |
| **dataTransmissionTaskEditVO** | **Array<DataTransmissionTaskEditVO>** |             |       |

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

# **dataTransmissionTaskControllerUpdate**

> CommonResponseObject dataTransmissionTaskControllerUpdate(dataTransmissionTaskEditVO)

### Example

```typescript
import {
  Configuration,
  DataTransmissionTaskControllerApi,
  DataTransmissionTaskEditVO,
} from './api'

const configuration = new Configuration()
const apiInstance = new DataTransmissionTaskControllerApi(configuration)

let dataTransmissionTaskEditVO: DataTransmissionTaskEditVO //

const { status, data } = await apiInstance.dataTransmissionTaskControllerUpdate(
  dataTransmissionTaskEditVO
)
```

### Parameters

| Name                           | Type                           | Description | Notes |
| ------------------------------ | ------------------------------ | ----------- | ----- |
| **dataTransmissionTaskEditVO** | **DataTransmissionTaskEditVO** |             |       |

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
