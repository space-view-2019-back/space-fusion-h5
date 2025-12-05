# InstructionLogControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-instruction*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**instructionLogControllerQuery**](#instructionlogcontrollerquery) | **POST** /instructionLog/query | 查询指令日志|

# **instructionLogControllerQuery**
> CommonResponseListSTelemetryPlanInstructionLog instructionLogControllerQuery()

根据卫星ID和时间范围查询指令日志（指令日志中包含指令信息）

### Example

```typescript
import {
    InstructionLogControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionLogControllerApi(configuration);

let satelliteId: string; // (default to undefined)
let startTime: string; // (default to undefined)
let endTime: string; // (default to undefined)

const { status, data } = await apiInstance.instructionLogControllerQuery(
    satelliteId,
    startTime,
    endTime
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteId** | [**string**] |  | defaults to undefined|
| **startTime** | [**string**] |  | defaults to undefined|
| **endTime** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseListSTelemetryPlanInstructionLog**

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

