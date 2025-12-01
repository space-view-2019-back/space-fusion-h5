# UserSequenceControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                        | HTTP request                        | Description |
| ----------------------------------------------------------------------------- | ----------------------------------- | ----------- |
| [**userSequenceControllerBatchSave**](#usersequencecontrollerbatchsave)       | **POST** /userSequence/batchSave    |             |
| [**userSequenceControllerList**](#usersequencecontrollerlist)                 | **POST** /userSequence/list         |             |
| [**userSequenceControllerRemove**](#usersequencecontrollerremove)             | **POST** /userSequence/remove       |             |
| [**userSequenceControllerSaveOrUpdate**](#usersequencecontrollersaveorupdate) | **POST** /userSequence/saveOrUpdate |             |

# **userSequenceControllerBatchSave**

> CommonResponseObject userSequenceControllerBatchSave(batchSaveInstructionSeqDTO)

### Example

```typescript
import {
  BatchSaveInstructionSeqDTO,
  Configuration,
  UserSequenceControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new UserSequenceControllerApi(configuration)

let batchSaveInstructionSeqDTO: BatchSaveInstructionSeqDTO //

const { status, data } = await apiInstance.userSequenceControllerBatchSave(
  batchSaveInstructionSeqDTO
)
```

### Parameters

| Name                           | Type                           | Description | Notes |
| ------------------------------ | ------------------------------ | ----------- | ----- |
| **batchSaveInstructionSeqDTO** | **BatchSaveInstructionSeqDTO** |             |       |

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

# **userSequenceControllerList**

> CommonResponseListBUserSequence userSequenceControllerList(querySatelliteDTO)

### Example

```typescript
import {
  Configuration,
  QuerySatelliteDTO,
  UserSequenceControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new UserSequenceControllerApi(configuration)

let querySatelliteDTO: QuerySatelliteDTO //

const { status, data } =
  await apiInstance.userSequenceControllerList(querySatelliteDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **querySatelliteDTO** | **QuerySatelliteDTO** |             |       |

### Return type

**CommonResponseListBUserSequence**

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

# **userSequenceControllerRemove**

> CommonResponseObject userSequenceControllerRemove(removeUserSeqDTO)

### Example

```typescript
import {
  Configuration,
  RemoveUserSeqDTO,
  UserSequenceControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new UserSequenceControllerApi(configuration)

let removeUserSeqDTO: RemoveUserSeqDTO //

const { status, data } =
  await apiInstance.userSequenceControllerRemove(removeUserSeqDTO)
```

### Parameters

| Name                 | Type                 | Description | Notes |
| -------------------- | -------------------- | ----------- | ----- |
| **removeUserSeqDTO** | **RemoveUserSeqDTO** |             |       |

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

# **userSequenceControllerSaveOrUpdate**

> CommonResponseObject userSequenceControllerSaveOrUpdate(saveUserSeqDTO)

### Example

```typescript
import { Configuration, SaveUserSeqDTO, UserSequenceControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new UserSequenceControllerApi(configuration)

let saveUserSeqDTO: SaveUserSeqDTO //

const { status, data } =
  await apiInstance.userSequenceControllerSaveOrUpdate(saveUserSeqDTO)
```

### Parameters

| Name               | Type               | Description | Notes |
| ------------------ | ------------------ | ----------- | ----- |
| **saveUserSeqDTO** | **SaveUserSeqDTO** |             |       |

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
