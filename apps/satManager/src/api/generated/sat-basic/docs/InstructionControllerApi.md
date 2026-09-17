# InstructionControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**instructionControllerChangeStatus**](#instructioncontrollerchangestatus) | **POST** /instruction/changeStatus | 修改指令状态|
|[**instructionControllerExcelBatchImport**](#instructioncontrollerexcelbatchimport) | **POST** /instruction/excelBatchImport | 指令批量导入|
|[**instructionControllerExportExcel**](#instructioncontrollerexportexcel) | **POST** /instruction/exportExcel | 根据指令模板生成自定义指令|
|[**instructionControllerGetExcelTemplate**](#instructioncontrollergetexceltemplate) | **POST** /instruction/getExcelTemplate | 获取指令模板|
|[**instructionControllerGetInsLogList**](#instructioncontrollergetinsloglist) | **POST** /instruction/getInsLogList | 获取指令日志列表|
|[**instructionControllerGetList**](#instructioncontrollergetlist) | **POST** /instruction/getList | 获取指令列表|
|[**instructionControllerGetManageCount**](#instructioncontrollergetmanagecount) | **POST** /instruction/getManageCount | 待审批统计|
|[**instructionControllerGetManageList**](#instructioncontrollergetmanagelist) | **POST** /instruction/getManageList | 获取审批列表|
|[**instructionControllerGetOperateUser**](#instructioncontrollergetoperateuser) | **POST** /instruction/getOperateUser | 获取操作人员列表|
|[**instructionControllerGetParamAssignInfo**](#instructioncontrollergetparamassigninfo) | **POST** /instruction/getAssignInfo | 获取卫星授权指令信息|
|[**instructionControllerInstructionAnalysis**](#instructioncontrollerinstructionanalysis) | **POST** /instruction/instructionAnalysis | 指令表格解析|
|[**instructionControllerInstructionSeqAnalysis**](#instructioncontrollerinstructionseqanalysis) | **POST** /instruction/instructionSeqAnalysis | 指令序列模板解析|
|[**instructionControllerJoinParam**](#instructioncontrollerjoinparam) | **POST** /instruction/joinParam | 指令关联参数查询|
|[**instructionControllerMyApplyList**](#instructioncontrollermyapplylist) | **POST** /instruction/myApplyList | 我发起的流程|
|[**instructionControllerOperateIns**](#instructioncontrolleroperateins) | **POST** /instruction/operateIns | 指令审批|
|[**instructionControllerRemove**](#instructioncontrollerremove) | **POST** /instruction/remove | 批量删除指令|
|[**instructionControllerSaveOrUpdate**](#instructioncontrollersaveorupdate) | **POST** /instruction/saveOrUpdate | 添加或更新指令|
|[**instructionControllerSendList**](#instructioncontrollersendlist) | **POST** /instruction/sendList | 指令查询|
|[**instructionControllerSyncInstruction**](#instructioncontrollersyncinstruction) | **POST** /instruction/syncInstruction | 遥控指令同步|
|[**instructionControllerTelemetryList**](#instructioncontrollertelemetrylist) | **POST** /instruction/telemetryList | 获取指令圈次列表|
|[**instructionControllerYgUser**](#instructioncontrolleryguser) | **POST** /instruction/ygUser | 获取运管人员信息|

# **instructionControllerChangeStatus**
> CommonResponseObject instructionControllerChangeStatus(updateInsUseStatusDTO)

启用或禁用指令并提交审批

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

批量导入指令数据并保存指令与指令组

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

获取指令导入Excel模板地址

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

查询指定指令的更新日志列表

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

根据条件查询指令列表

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

统计当前用户待审批的指令数量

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

分页查询指令审批列表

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

根据操作类型获取指令审批/申请人员列表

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

获取当前用户对指定卫星的授权指令信息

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

解析指令Excel表格并保存指令数据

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

解析指令序列Excel模板并生成批量保存数据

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

查询指令关联的参数信息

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

查询当前用户发起的指令审批流程列表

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

对指令进行审批操作，更新指令状态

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

批量删除指令并提交删除审批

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

分页查询指令发送记录列表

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

接收外部系统同步的遥控指令与指令组数据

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

查询指令关联的遥测圈次列表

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

获取运管人员下拉选择项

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

