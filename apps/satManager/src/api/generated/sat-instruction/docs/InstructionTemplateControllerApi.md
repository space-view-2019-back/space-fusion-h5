# InstructionTemplateControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-instruction*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**instructionTemplateControllerChangeOpenApiStatus**](#instructiontemplatecontrollerchangeopenapistatus) | **POST** /instructionTemplate/changeOpenApiStatus | |
|[**instructionTemplateControllerGenerateCustomTemplateInstruction**](#instructiontemplatecontrollergeneratecustomtemplateinstruction) | **POST** /instructionTemplate/generateCustomTemplateInstruction | |
|[**instructionTemplateControllerGenerateTemplateInstruction**](#instructiontemplatecontrollergeneratetemplateinstruction) | **POST** /instructionTemplate/generateTemplateInstruction | |
|[**instructionTemplateControllerGetAssignList**](#instructiontemplatecontrollergetassignlist) | **POST** /instructionTemplate/getAssignList | |
|[**instructionTemplateControllerGetDataBlockContentTemplateDetails**](#instructiontemplatecontrollergetdatablockcontenttemplatedetails) | **POST** /instructionTemplate/getDataBlockContentTemplateDetails | |
|[**instructionTemplateControllerGetDataBlockTemplateDetails**](#instructiontemplatecontrollergetdatablocktemplatedetails) | **POST** /instructionTemplate/getDataBlockTemplateDetails | |
|[**instructionTemplateControllerGetInstructionBlockTemplateDetails**](#instructiontemplatecontrollergetinstructionblocktemplatedetails) | **POST** /instructionTemplate/getInstructionBlockTemplateDetails | |
|[**instructionTemplateControllerGetInstructionTemplateDetails**](#instructiontemplatecontrollergetinstructiontemplatedetails) | **POST** /instructionTemplate/getInstructionTemplateDetails | |
|[**instructionTemplateControllerRemove**](#instructiontemplatecontrollerremove) | **POST** /instructionTemplate/remove | |
|[**instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate**](#instructiontemplatecontrollersaveorupdatedatablockcontenttemplate) | **POST** /instructionTemplate/saveOrUpdateDataBlockTemplate | |
|[**instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate_0**](#instructiontemplatecontrollersaveorupdatedatablockcontenttemplate_0) | **POST** /instructionTemplate/saveOrUpdateDataBlockContentTemplate | |
|[**instructionTemplateControllerSaveOrUpdateInstructionBlockTemplate**](#instructiontemplatecontrollersaveorupdateinstructionblocktemplate) | **POST** /instructionTemplate/saveOrUpdateInstructionBlockTemplate | |
|[**instructionTemplateControllerSaveOrUpdateInstructionTemplate**](#instructiontemplatecontrollersaveorupdateinstructiontemplate) | **POST** /instructionTemplate/saveOrUpdateInstructionTemplate | |

# **instructionTemplateControllerChangeOpenApiStatus**
> CommonResponseObject instructionTemplateControllerChangeOpenApiStatus(changeTemplateOpenStatusDTO)


### Example

```typescript
import {
    InstructionTemplateControllerApi,
    Configuration,
    ChangeTemplateOpenStatusDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionTemplateControllerApi(configuration);

let changeTemplateOpenStatusDTO: ChangeTemplateOpenStatusDTO; //

const { status, data } = await apiInstance.instructionTemplateControllerChangeOpenApiStatus(
    changeTemplateOpenStatusDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **changeTemplateOpenStatusDTO** | **ChangeTemplateOpenStatusDTO**|  | |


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

# **instructionTemplateControllerGenerateCustomTemplateInstruction**
> CommonResponseObject instructionTemplateControllerGenerateCustomTemplateInstruction(generateTempCustomInstructionDTO)


### Example

```typescript
import {
    InstructionTemplateControllerApi,
    Configuration,
    GenerateTempCustomInstructionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionTemplateControllerApi(configuration);

let generateTempCustomInstructionDTO: GenerateTempCustomInstructionDTO; //

const { status, data } = await apiInstance.instructionTemplateControllerGenerateCustomTemplateInstruction(
    generateTempCustomInstructionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **generateTempCustomInstructionDTO** | **GenerateTempCustomInstructionDTO**|  | |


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

# **instructionTemplateControllerGenerateTemplateInstruction**
> CommonResponseObject instructionTemplateControllerGenerateTemplateInstruction(generateTempInstructionDTO)


### Example

```typescript
import {
    InstructionTemplateControllerApi,
    Configuration,
    GenerateTempInstructionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionTemplateControllerApi(configuration);

let generateTempInstructionDTO: GenerateTempInstructionDTO; //

const { status, data } = await apiInstance.instructionTemplateControllerGenerateTemplateInstruction(
    generateTempInstructionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **generateTempInstructionDTO** | **GenerateTempInstructionDTO**|  | |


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

# **instructionTemplateControllerGetAssignList**
> CommonResponseListEfInsTempVo instructionTemplateControllerGetAssignList(queryEfTemplateDetailDto)


### Example

```typescript
import {
    InstructionTemplateControllerApi,
    Configuration,
    QueryEfTemplateDetailDto
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionTemplateControllerApi(configuration);

let queryEfTemplateDetailDto: QueryEfTemplateDetailDto; //

const { status, data } = await apiInstance.instructionTemplateControllerGetAssignList(
    queryEfTemplateDetailDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryEfTemplateDetailDto** | **QueryEfTemplateDetailDto**|  | |


### Return type

**CommonResponseListEfInsTempVo**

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

# **instructionTemplateControllerGetDataBlockContentTemplateDetails**
> CommonResponseObject instructionTemplateControllerGetDataBlockContentTemplateDetails(querySatelliteDTO)


### Example

```typescript
import {
    InstructionTemplateControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionTemplateControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.instructionTemplateControllerGetDataBlockContentTemplateDetails(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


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

# **instructionTemplateControllerGetDataBlockTemplateDetails**
> CommonResponseObject instructionTemplateControllerGetDataBlockTemplateDetails(querySatelliteDTO)


### Example

```typescript
import {
    InstructionTemplateControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionTemplateControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.instructionTemplateControllerGetDataBlockTemplateDetails(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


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

# **instructionTemplateControllerGetInstructionBlockTemplateDetails**
> CommonResponseObject instructionTemplateControllerGetInstructionBlockTemplateDetails(querySatelliteDTO)


### Example

```typescript
import {
    InstructionTemplateControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionTemplateControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.instructionTemplateControllerGetInstructionBlockTemplateDetails(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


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

# **instructionTemplateControllerGetInstructionTemplateDetails**
> CommonResponseObject instructionTemplateControllerGetInstructionTemplateDetails(queryTemplateDetailDTO)


### Example

```typescript
import {
    InstructionTemplateControllerApi,
    Configuration,
    QueryTemplateDetailDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionTemplateControllerApi(configuration);

let queryTemplateDetailDTO: QueryTemplateDetailDTO; //

const { status, data } = await apiInstance.instructionTemplateControllerGetInstructionTemplateDetails(
    queryTemplateDetailDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryTemplateDetailDTO** | **QueryTemplateDetailDTO**|  | |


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

# **instructionTemplateControllerRemove**
> CommonResponseObject instructionTemplateControllerRemove(removeTemplateDTO)


### Example

```typescript
import {
    InstructionTemplateControllerApi,
    Configuration,
    RemoveTemplateDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionTemplateControllerApi(configuration);

let removeTemplateDTO: RemoveTemplateDTO; //

const { status, data } = await apiInstance.instructionTemplateControllerRemove(
    removeTemplateDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **removeTemplateDTO** | **RemoveTemplateDTO**|  | |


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

# **instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate**
> CommonResponseObject instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate(saveDataBlockCategoryDTO)


### Example

```typescript
import {
    InstructionTemplateControllerApi,
    Configuration,
    SaveDataBlockCategoryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionTemplateControllerApi(configuration);

let saveDataBlockCategoryDTO: SaveDataBlockCategoryDTO; //

const { status, data } = await apiInstance.instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate(
    saveDataBlockCategoryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveDataBlockCategoryDTO** | **SaveDataBlockCategoryDTO**|  | |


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

# **instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate_0**
> CommonResponseObject instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate_0(saveDataBlockTypeDTO)


### Example

```typescript
import {
    InstructionTemplateControllerApi,
    Configuration,
    SaveDataBlockTypeDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionTemplateControllerApi(configuration);

let saveDataBlockTypeDTO: SaveDataBlockTypeDTO; //

const { status, data } = await apiInstance.instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate_0(
    saveDataBlockTypeDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveDataBlockTypeDTO** | **SaveDataBlockTypeDTO**|  | |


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

# **instructionTemplateControllerSaveOrUpdateInstructionBlockTemplate**
> CommonResponseObject instructionTemplateControllerSaveOrUpdateInstructionBlockTemplate(saveInstructionBlockCategoryDTO)


### Example

```typescript
import {
    InstructionTemplateControllerApi,
    Configuration,
    SaveInstructionBlockCategoryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionTemplateControllerApi(configuration);

let saveInstructionBlockCategoryDTO: SaveInstructionBlockCategoryDTO; //

const { status, data } = await apiInstance.instructionTemplateControllerSaveOrUpdateInstructionBlockTemplate(
    saveInstructionBlockCategoryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveInstructionBlockCategoryDTO** | **SaveInstructionBlockCategoryDTO**|  | |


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

# **instructionTemplateControllerSaveOrUpdateInstructionTemplate**
> CommonResponseObject instructionTemplateControllerSaveOrUpdateInstructionTemplate(saveInstructionTemplateDTO)


### Example

```typescript
import {
    InstructionTemplateControllerApi,
    Configuration,
    SaveInstructionTemplateDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionTemplateControllerApi(configuration);

let saveInstructionTemplateDTO: SaveInstructionTemplateDTO; //

const { status, data } = await apiInstance.instructionTemplateControllerSaveOrUpdateInstructionTemplate(
    saveInstructionTemplateDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveInstructionTemplateDTO** | **SaveInstructionTemplateDTO**|  | |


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

