# InstructionRuleControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-instruction*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**instructionRuleControllerCheck**](#instructionrulecontrollercheck) | **POST** /insRule/check | 规则校验|
|[**instructionRuleControllerPrintRuleInfo**](#instructionrulecontrollerprintruleinfo) | **POST** /insRule/printRuleInfo | 打印规则信息|

# **instructionRuleControllerCheck**
> CommonResponseObject instructionRuleControllerCheck()

对指定卫星的指令规则进行校验，包括通用前判、通用后判等

### Example

```typescript
import {
    InstructionRuleControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionRuleControllerApi(configuration);

let satelliteId: string; // (default to undefined)

const { status, data } = await apiInstance.instructionRuleControllerCheck(
    satelliteId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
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

# **instructionRuleControllerPrintRuleInfo**
> CommonResponseString instructionRuleControllerPrintRuleInfo()

根据卫星ID打印所有指令规则信息，用于调试和查看

### Example

```typescript
import {
    InstructionRuleControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionRuleControllerApi(configuration);

let satId: string; // (default to undefined)

const { status, data } = await apiInstance.instructionRuleControllerPrintRuleInfo(
    satId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satId** | [**string**] |  | defaults to undefined|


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

