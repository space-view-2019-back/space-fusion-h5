# InstructionTemplateControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-instruction*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**instructionTemplateControllerChangeOpenApiStatus**](#instructiontemplatecontrollerchangeopenapistatus) | **POST** /instructionTemplate/changeOpenApiStatus | 改变对外开放类型|
|[**instructionTemplateControllerGenerateCustomTemplateInstruction**](#instructiontemplatecontrollergeneratecustomtemplateinstruction) | **POST** /instructionTemplate/generateCustomTemplateInstruction | 根据指令模板生成自定义指令|
|[**instructionTemplateControllerGenerateTemplateInstruction**](#instructiontemplatecontrollergeneratetemplateinstruction) | **POST** /instructionTemplate/generateTemplateInstruction | 根据指令模板生成模板指令|
|[**instructionTemplateControllerGetAssignList**](#instructiontemplatecontrollergetassignlist) | **POST** /instructionTemplate/getAssignList | 获取分配列表|
|[**instructionTemplateControllerGetDataBlockContentTemplateDetails**](#instructiontemplatecontrollergetdatablockcontenttemplatedetails) | **POST** /instructionTemplate/getDataBlockContentTemplateDetails | 根据卫星ID获取数据块数据域模板及详情|
|[**instructionTemplateControllerGetDataBlockTemplateDetails**](#instructiontemplatecontrollergetdatablocktemplatedetails) | **POST** /instructionTemplate/getDataBlockTemplateDetails | 根据卫星ID获取数据块模板及详情|
|[**instructionTemplateControllerGetInstructionBlockTemplateDetails**](#instructiontemplatecontrollergetinstructionblocktemplatedetails) | **POST** /instructionTemplate/getInstructionBlockTemplateDetails | 根据卫星ID获取指令块模板及详情|
|[**instructionTemplateControllerGetInstructionTemplateDetails**](#instructiontemplatecontrollergetinstructiontemplatedetails) | **POST** /instructionTemplate/getInstructionTemplateDetails | 根据卫星ID获取指令模板及模板详情|
|[**instructionTemplateControllerRemove**](#instructiontemplatecontrollerremove) | **POST** /instructionTemplate/remove | 删除指令模板|
|[**instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate**](#instructiontemplatecontrollersaveorupdatedatablockcontenttemplate) | **POST** /instructionTemplate/saveOrUpdateDataBlockContentTemplate | 添加或更新数据块数据域模板|
|[**instructionTemplateControllerSaveOrUpdateDataBlockTemplate**](#instructiontemplatecontrollersaveorupdatedatablocktemplate) | **POST** /instructionTemplate/saveOrUpdateDataBlockTemplate | 添加或更新数据块模板|
|[**instructionTemplateControllerSaveOrUpdateInstructionBlockTemplate**](#instructiontemplatecontrollersaveorupdateinstructionblocktemplate) | **POST** /instructionTemplate/saveOrUpdateInstructionBlockTemplate | 添加或更新指令块模板|
|[**instructionTemplateControllerSaveOrUpdateInstructionTemplate**](#instructiontemplatecontrollersaveorupdateinstructiontemplate) | **POST** /instructionTemplate/saveOrUpdateInstructionTemplate | 添加或更新指令模板|

# **instructionTemplateControllerChangeOpenApiStatus**
> CommonResponseString instructionTemplateControllerChangeOpenApiStatus(changeTemplateOpenStatusDTO)

修改指令模板的对外开放状态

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

**CommonResponseString**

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
> CommonResponseListString instructionTemplateControllerGenerateCustomTemplateInstruction(generateTempCustomInstructionDTO)

根据自定义的指令模板参数生成指令列表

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

**CommonResponseListString**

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
> CommonResponseListString instructionTemplateControllerGenerateTemplateInstruction(generateTempInstructionDTO)

根据指令模板和参数生成指令列表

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

**CommonResponseListString**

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

根据条件查询对外开放的指令模板列表，用于外部系统调用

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
> CommonResponseListBDataBlockType instructionTemplateControllerGetDataBlockContentTemplateDetails(querySatelliteDTO)

根据卫星ID查询数据块数据域模板列表，包含数据域详情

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

**CommonResponseListBDataBlockType**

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
> CommonResponseListBBlockCategory instructionTemplateControllerGetDataBlockTemplateDetails(querySatelliteDTO)

根据卫星ID查询数据块模板列表，包含数据块类型详情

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

**CommonResponseListBBlockCategory**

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
> CommonResponseListBBlockCategory instructionTemplateControllerGetInstructionBlockTemplateDetails(querySatelliteDTO)

根据卫星ID查询指令块模板列表，包含指令块详情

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

**CommonResponseListBBlockCategory**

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
> CommonResponseListBInstructionTemplate instructionTemplateControllerGetInstructionTemplateDetails(queryTemplateDetailDTO)

根据卫星ID查询指令模板列表，包含指令模板块类详情、数据块类型详情等完整信息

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

**CommonResponseListBInstructionTemplate**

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
> CommonResponseString instructionTemplateControllerRemove(removeTemplateDTO)

删除指定类型的指令模板，支持删除指令模板、指令块模板、数据块模板、数据块数据域模板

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

**CommonResponseString**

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
> CommonResponseString instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate(saveDataBlockTypeDTO)

保存或更新数据块数据域模板，如果模板ID存在则更新，否则创建新模板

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

const { status, data } = await apiInstance.instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate(
    saveDataBlockTypeDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveDataBlockTypeDTO** | **SaveDataBlockTypeDTO**|  | |


### Return type

**CommonResponseString**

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

# **instructionTemplateControllerSaveOrUpdateDataBlockTemplate**
> CommonResponseString instructionTemplateControllerSaveOrUpdateDataBlockTemplate(saveDataBlockCategoryDTO)

保存或更新数据块模板，如果模板ID存在则更新，否则创建新模板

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

const { status, data } = await apiInstance.instructionTemplateControllerSaveOrUpdateDataBlockTemplate(
    saveDataBlockCategoryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveDataBlockCategoryDTO** | **SaveDataBlockCategoryDTO**|  | |


### Return type

**CommonResponseString**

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
> CommonResponseString instructionTemplateControllerSaveOrUpdateInstructionBlockTemplate(saveInstructionBlockCategoryDTO)

保存或更新指令块模板，如果模板ID存在则更新，否则创建新模板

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

**CommonResponseString**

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
> CommonResponseString instructionTemplateControllerSaveOrUpdateInstructionTemplate(saveInstructionTemplateDTO)

保存或更新指令模板，如果模板ID存在则更新，否则创建新模板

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

**CommonResponseString**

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

