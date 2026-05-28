# InstructionControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**instructionControllerChangeStatus**](#instructioncontrollerchangestatus) | **POST** /instruction/changeStatus | |
|[**instructionControllerExcelBatchImport**](#instructioncontrollerexcelbatchimport) | **POST** /instruction/excelBatchImport | |
|[**instructionControllerExportExcel**](#instructioncontrollerexportexcel) | **POST** /instruction/exportExcel | 根据指令模板生成自定义指令|
|[**instructionControllerGetExcelTemplate**](#instructioncontrollergetexceltemplate) | **POST** /instruction/getExcelTemplate | |
|[**instructionControllerGetInsLogList**](#instructioncontrollergetinsloglist) | **POST** /instruction/getInsLogList | |
|[**instructionControllerGetList**](#instructioncontrollergetlist) | **POST** /instruction/getList | |
|[**instructionControllerGetManageCount**](#instructioncontrollergetmanagecount) | **POST** /instruction/getManageCount | |
|[**instructionControllerGetManageList**](#instructioncontrollergetmanagelist) | **POST** /instruction/getManageList | |
|[**instructionControllerGetOperateUser**](#instructioncontrollergetoperateuser) | **POST** /instruction/getOperateUser | |
|[**instructionControllerGetParamAssignInfo**](#instructioncontrollergetparamassigninfo) | **POST** /instruction/getAssignInfo | |
|[**instructionControllerInstructionAnalysis**](#instructioncontrollerinstructionanalysis) | **POST** /instruction/instructionAnalysis | |
|[**instructionControllerInstructionSeqAnalysis**](#instructioncontrollerinstructionseqanalysis) | **POST** /instruction/instructionSeqAnalysis | |
|[**instructionControllerJoinParam**](#instructioncontrollerjoinparam) | **POST** /instruction/joinParam | |
|[**instructionControllerMyApplyList**](#instructioncontrollermyapplylist) | **POST** /instruction/myApplyList | |
|[**instructionControllerOperateIns**](#instructioncontrolleroperateins) | **POST** /instruction/operateIns | |
|[**instructionControllerRemove**](#instructioncontrollerremove) | **POST** /instruction/remove | |
|[**instructionControllerSaveOrUpdate**](#instructioncontrollersaveorupdate) | **POST** /instruction/saveOrUpdate | 添加或更新指令|
|[**instructionControllerSendList**](#instructioncontrollersendlist) | **POST** /instruction/sendList | |
|[**instructionControllerSyncInstruction**](#instructioncontrollersyncinstruction) | **POST** /instruction/syncInstruction | |
|[**instructionControllerTelemetryList**](#instructioncontrollertelemetrylist) | **POST** /instruction/telemetryList | |
|[**instructionControllerYgUser**](#instructioncontrolleryguser) | **POST** /instruction/ygUser | |

# **instructionControllerChangeStatus**
> CommonResponseObject instructionControllerChangeStatus(updateInsUseStatusDTO)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    UpdateInsUseStatusDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let updateInsUseStatusDTO: UpdateInsUseStatusDTO; //

const { status, data } = await apiInstance.instructionControllerChangeStatus(
    updateInsUseStatusDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateInsUseStatusDTO** | **UpdateInsUseStatusDTO**|  | |


### Return type

**CommonResponseObject**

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

# **instructionControllerExcelBatchImport**
> CommonResponseObject instructionControllerExcelBatchImport(batchSaveInsDTO)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    BatchSaveInsDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let batchSaveInsDTO: BatchSaveInsDTO; //

const { status, data } = await apiInstance.instructionControllerExcelBatchImport(
    batchSaveInsDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **batchSaveInsDTO** | **BatchSaveInsDTO**|  | |


### Return type

**CommonResponseObject**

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

# **instructionControllerExportExcel**
> CommonResponseObject instructionControllerExportExcel()

通过Excel模板批量导入指令数据，生成自定义指令

### Example

```typescript
import {
    InstructionControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let file: File; // (default to undefined)
let satelliteId: string; // (default to undefined)

const { status, data } = await apiInstance.instructionControllerExportExcel(
    file,
    satelliteId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **file** | [**File**] |  | defaults to undefined|
| **satelliteId** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionControllerGetExcelTemplate**
> CommonResponseString instructionControllerGetExcelTemplate()


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

const { status, data } = await apiInstance.instructionControllerGetExcelTemplate();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseString**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionControllerGetInsLogList**
> CommonResponseListInstructionLogVo instructionControllerGetInsLogList()


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let insId: string; // (default to undefined)

const { status, data } = await apiInstance.instructionControllerGetInsLogList(
    insId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **insId** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseListInstructionLogVo**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionControllerGetList**
> CommonResponseListBInstruction instructionControllerGetList(queryInsDTO)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    QueryInsDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let queryInsDTO: QueryInsDTO; //

const { status, data } = await apiInstance.instructionControllerGetList(
    queryInsDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryInsDTO** | **QueryInsDTO**|  | |


### Return type

**CommonResponseListBInstruction**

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

# **instructionControllerGetManageCount**
> CommonResponseObject instructionControllerGetManageCount(queryApplyInsDTO)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    QueryApplyInsDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let queryApplyInsDTO: QueryApplyInsDTO; //

const { status, data } = await apiInstance.instructionControllerGetManageCount(
    queryApplyInsDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryApplyInsDTO** | **QueryApplyInsDTO**|  | |


### Return type

**CommonResponseObject**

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

# **instructionControllerGetManageList**
> CommonResponseObject instructionControllerGetManageList(queryApplyInsDTO)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    QueryApplyInsDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let queryApplyInsDTO: QueryApplyInsDTO; //

const { status, data } = await apiInstance.instructionControllerGetManageList(
    queryApplyInsDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryApplyInsDTO** | **QueryApplyInsDTO**|  | |


### Return type

**CommonResponseObject**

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

# **instructionControllerGetOperateUser**
> CommonResponseMapApplyStatusListVueSelectVO instructionControllerGetOperateUser(getOperateUser)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    GetOperateUser
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let getOperateUser: GetOperateUser; //

const { status, data } = await apiInstance.instructionControllerGetOperateUser(
    getOperateUser
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **getOperateUser** | **GetOperateUser**|  | |


### Return type

**CommonResponseMapApplyStatusListVueSelectVO**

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

# **instructionControllerGetParamAssignInfo**
> CommonResponseListVueBigSelectVO instructionControllerGetParamAssignInfo(querySatelliteDTO)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.instructionControllerGetParamAssignInfo(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


### Return type

**CommonResponseListVueBigSelectVO**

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

# **instructionControllerInstructionAnalysis**
> CommonResponseObject instructionControllerInstructionAnalysis()


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let file: File; // (default to undefined)

const { status, data } = await apiInstance.instructionControllerInstructionAnalysis(
    file
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **file** | [**File**] |  | defaults to undefined|


### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionControllerInstructionSeqAnalysis**
> CommonResponseBatchSaveInstructionSeqDTO instructionControllerInstructionSeqAnalysis()


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let file: File; // (default to undefined)
let satelliteId: string; // (default to undefined)

const { status, data } = await apiInstance.instructionControllerInstructionSeqAnalysis(
    file,
    satelliteId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **file** | [**File**] |  | defaults to undefined|
| **satelliteId** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseBatchSaveInstructionSeqDTO**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionControllerJoinParam**
> CommonResponseListInstructionJoinParamVo instructionControllerJoinParam(instructionJoinParamDTO)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    InstructionJoinParamDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let instructionJoinParamDTO: InstructionJoinParamDTO; //

const { status, data } = await apiInstance.instructionControllerJoinParam(
    instructionJoinParamDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **instructionJoinParamDTO** | **InstructionJoinParamDTO**|  | |


### Return type

**CommonResponseListInstructionJoinParamVo**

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

# **instructionControllerMyApplyList**
> CommonResponseObject instructionControllerMyApplyList(queryApplyCenterInsDTO)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    QueryApplyCenterInsDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let queryApplyCenterInsDTO: QueryApplyCenterInsDTO; //

const { status, data } = await apiInstance.instructionControllerMyApplyList(
    queryApplyCenterInsDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryApplyCenterInsDTO** | **QueryApplyCenterInsDTO**|  | |


### Return type

**CommonResponseObject**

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

# **instructionControllerOperateIns**
> CommonResponseObject instructionControllerOperateIns(operateInsDTO)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    OperateInsDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let operateInsDTO: OperateInsDTO; //

const { status, data } = await apiInstance.instructionControllerOperateIns(
    operateInsDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **operateInsDTO** | **OperateInsDTO**|  | |


### Return type

**CommonResponseObject**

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

# **instructionControllerRemove**
> CommonResponseObject instructionControllerRemove(batchRemoveInsDTO)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    BatchRemoveInsDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let batchRemoveInsDTO: BatchRemoveInsDTO; //

const { status, data } = await apiInstance.instructionControllerRemove(
    batchRemoveInsDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **batchRemoveInsDTO** | **BatchRemoveInsDTO**|  | |


### Return type

**CommonResponseObject**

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

# **instructionControllerSaveOrUpdate**
> CommonResponseObject instructionControllerSaveOrUpdate(saveInsDTO)

添加新指令或更新现有指令信息，包括指令的基本信息、审核流程等

### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    SaveInsDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let saveInsDTO: SaveInsDTO; //

const { status, data } = await apiInstance.instructionControllerSaveOrUpdate(
    saveInsDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveInsDTO** | **SaveInsDTO**|  | |


### Return type

**CommonResponseObject**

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

# **instructionControllerSendList**
> CommonResponsePageInstructionRecordVo instructionControllerSendList(queryInstructionRecordDTO)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    QueryInstructionRecordDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let queryInstructionRecordDTO: QueryInstructionRecordDTO; //

const { status, data } = await apiInstance.instructionControllerSendList(
    queryInstructionRecordDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryInstructionRecordDTO** | **QueryInstructionRecordDTO**|  | |


### Return type

**CommonResponsePageInstructionRecordVo**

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

# **instructionControllerSyncInstruction**
> CommonResponseObject instructionControllerSyncInstruction(syncSatelliteInsBo)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    SyncSatelliteInsBo
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let syncSatelliteInsBo: SyncSatelliteInsBo; //

const { status, data } = await apiInstance.instructionControllerSyncInstruction(
    syncSatelliteInsBo
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **syncSatelliteInsBo** | **SyncSatelliteInsBo**|  | |


### Return type

**CommonResponseObject**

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

# **instructionControllerTelemetryList**
> CommonResponseListTelemetryVO instructionControllerTelemetryList(queryTelemetryListDto)


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    QueryTelemetryListDto
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let queryTelemetryListDto: QueryTelemetryListDto; //

const { status, data } = await apiInstance.instructionControllerTelemetryList(
    queryTelemetryListDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryTelemetryListDto** | **QueryTelemetryListDto**|  | |


### Return type

**CommonResponseListTelemetryVO**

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

# **instructionControllerYgUser**
> CommonResponseListVueSelectVO instructionControllerYgUser()


### Example

```typescript
import {
    InstructionControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

const { status, data } = await apiInstance.instructionControllerYgUser();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseListVueSelectVO**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

