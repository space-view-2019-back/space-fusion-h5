# WatchRuleControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**watchRuleControllerAnalysisExp**](#watchrulecontrolleranalysisexp) | **POST** /watchRule/analysisExp | 解析表达式|
|[**watchRuleControllerApplyCenter**](#watchrulecontrollerapplycenter) | **POST** /watchRule/applyCenter | 查询申请中心|
|[**watchRuleControllerApplyTransfer**](#watchrulecontrollerapplytransfer) | **POST** /watchRule/applyTransfer | 转交规则申请|
|[**watchRuleControllerAutoAffWatchRule**](#watchrulecontrollerautoaffwatchrule) | **POST** /watchRule/autoAffWatchRule | 判读规则生成|
|[**watchRuleControllerCancelApply**](#watchrulecontrollercancelapply) | **POST** /watchRule/cancelApply | 撤销规则申请|
|[**watchRuleControllerChangeStatus**](#watchrulecontrollerchangestatus) | **POST** /watchRule/changeStatus | 变更规则状态|
|[**watchRuleControllerGenerateAnomalyResult**](#watchrulecontrollergenerateanomalyresult) | **POST** /watchRule/generateAnomalyResult | 异常结果规则生成|
|[**watchRuleControllerOperateRule**](#watchrulecontrolleroperaterule) | **POST** /watchRule/operateRule | 操作（审批/校验）规则|
|[**watchRuleControllerParamClassify**](#watchrulecontrollerparamclassify) | **POST** /watchRule/paramClassify | 参数分类|
|[**watchRuleControllerQueryApplyLog**](#watchrulecontrollerqueryapplylog) | **POST** /watchRule/queryApplyLog | 查询规则申请日志|
|[**watchRuleControllerQueryList**](#watchrulecontrollerquerylist) | **POST** /watchRule/queryList | 查询判读规则列表|
|[**watchRuleControllerQuerySatelliteParam**](#watchrulecontrollerquerysatelliteparam) | **POST** /watchRule/querySatelliteParam | 根据卫星ID获取配置的遥测参数集合|
|[**watchRuleControllerQuerySatelliteParam_0**](#watchrulecontrollerquerysatelliteparam_0) | **POST** /watchRule/queryByParam | 根据参数ID获取正确的阈值范围|
|[**watchRuleControllerRemove**](#watchrulecontrollerremove) | **POST** /watchRule/remove | 申请删除规则|
|[**watchRuleControllerRuleTypeList**](#watchrulecontrollerruletypelist) | **GET** /watchRule/ruleTypeList | 获取规则类型列表|
|[**watchRuleControllerSaveOrUpdateList**](#watchrulecontrollersaveorupdatelist) | **POST** /watchRule/saveOrUpdateList | 保存或更新规则配置|
|[**watchRuleControllerShowErrorInfo**](#watchrulecontrollershowerrorinfo) | **GET** /watchRule/showErrorInfo | 查询错误信息详情|
|[**watchRuleControllerTransToChineseExp**](#watchrulecontrollertranstochineseexp) | **POST** /watchRule/transToChineseExp | 规则表达式转中文|
|[**watchRuleControllerTransToExp**](#watchrulecontrollertranstoexp) | **POST** /watchRule/transToExp | 中文表达式转规则|
|[**watchRuleControllerUnHandleCount**](#watchrulecontrollerunhandlecount) | **POST** /watchRule/unHandleCount | 查询待办规则数量|
|[**watchRuleControllerUseAnomalyResult**](#watchrulecontrolleruseanomalyresult) | **POST** /watchRule/useAnomalyResult | 异常结果规则应用|

# **watchRuleControllerAnalysisExp**
> CommonResponseRuleCalcExpVo watchRuleControllerAnalysisExp(transExpDto)

解析给定的表达式，返回其结构化表示

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    TransExpDto
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let transExpDto: TransExpDto; //

const { status, data } = await apiInstance.watchRuleControllerAnalysisExp(
    transExpDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **transExpDto** | **TransExpDto**|  | |


### Return type

**CommonResponseRuleCalcExpVo**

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

# **watchRuleControllerApplyCenter**
> CommonResponsePageBWatchApplyCache watchRuleControllerApplyCenter(queryApplyCenterWatchDTO)

查询当前登录用户的申请中心（我的待办）列表

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    QueryApplyCenterWatchDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let queryApplyCenterWatchDTO: QueryApplyCenterWatchDTO; //

const { status, data } = await apiInstance.watchRuleControllerApplyCenter(
    queryApplyCenterWatchDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryApplyCenterWatchDTO** | **QueryApplyCenterWatchDTO**|  | |


### Return type

**CommonResponsePageBWatchApplyCache**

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

# **watchRuleControllerApplyTransfer**
> CommonResponseObject watchRuleControllerApplyTransfer(ruleApplyTransmitDTO)

将一个待处理的规则申请转交给其他用户

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    RuleApplyTransmitDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let ruleApplyTransmitDTO: RuleApplyTransmitDTO; //

const { status, data } = await apiInstance.watchRuleControllerApplyTransfer(
    ruleApplyTransmitDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **ruleApplyTransmitDTO** | **RuleApplyTransmitDTO**|  | |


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

# **watchRuleControllerAutoAffWatchRule**
> CommonResponseString watchRuleControllerAutoAffWatchRule(watchRuleAutoAddDTO)

根据参数代号文件批量生成判读规则

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    WatchRuleAutoAddDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let watchRuleAutoAddDTO: WatchRuleAutoAddDTO; //

const { status, data } = await apiInstance.watchRuleControllerAutoAffWatchRule(
    watchRuleAutoAddDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **watchRuleAutoAddDTO** | **WatchRuleAutoAddDTO**|  | |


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

# **watchRuleControllerCancelApply**
> CommonResponseObject watchRuleControllerCancelApply()

撤销一个处于待校验或待审批状态的规则申请

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let versionId: string; // (default to undefined)

const { status, data } = await apiInstance.watchRuleControllerCancelApply(
    versionId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **versionId** | [**string**] |  | defaults to undefined|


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

# **watchRuleControllerChangeStatus**
> CommonResponseObject watchRuleControllerChangeStatus(updateWatchRuleStatusDTO)

提交一个变更规则状态（启用/禁用）的申请

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    UpdateWatchRuleStatusDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let updateWatchRuleStatusDTO: UpdateWatchRuleStatusDTO; //

const { status, data } = await apiInstance.watchRuleControllerChangeStatus(
    updateWatchRuleStatusDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateWatchRuleStatusDTO** | **UpdateWatchRuleStatusDTO**|  | |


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

# **watchRuleControllerGenerateAnomalyResult**
> CommonResponseObject watchRuleControllerGenerateAnomalyResult(generateAnomalyAnalyzeTask)

异常结果规则生成

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    GenerateAnomalyAnalyzeTask
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let generateAnomalyAnalyzeTask: GenerateAnomalyAnalyzeTask; //

const { status, data } = await apiInstance.watchRuleControllerGenerateAnomalyResult(
    generateAnomalyAnalyzeTask
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **generateAnomalyAnalyzeTask** | **GenerateAnomalyAnalyzeTask**|  | |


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

# **watchRuleControllerOperateRule**
> CommonResponseObject watchRuleControllerOperateRule(operateRuleDTO)

对规则进行操作（审批/校验）

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    OperateRuleDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let operateRuleDTO: OperateRuleDTO; //

const { status, data } = await apiInstance.watchRuleControllerOperateRule(
    operateRuleDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **operateRuleDTO** | **OperateRuleDTO**|  | |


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

# **watchRuleControllerParamClassify**
> CommonResponseString watchRuleControllerParamClassify(querySatelliteDTO)

根据参数名称进行参数分类

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.watchRuleControllerParamClassify(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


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

# **watchRuleControllerQueryApplyLog**
> CommonResponseObject watchRuleControllerQueryApplyLog(queryApplyLogDTO)

根据版本ID查询规则的申请与操作日志

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    QueryApplyLogDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let queryApplyLogDTO: QueryApplyLogDTO; //

const { status, data } = await apiInstance.watchRuleControllerQueryApplyLog(
    queryApplyLogDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryApplyLogDTO** | **QueryApplyLogDTO**|  | |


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

# **watchRuleControllerQueryList**
> CommonResponseListQueryWatchGroupVo watchRuleControllerQueryList(queryJudeRuleDTO)

查询判读规则列表

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    QueryJudeRuleDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let queryJudeRuleDTO: QueryJudeRuleDTO; //

const { status, data } = await apiInstance.watchRuleControllerQueryList(
    queryJudeRuleDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryJudeRuleDTO** | **QueryJudeRuleDTO**|  | |


### Return type

**CommonResponseListQueryWatchGroupVo**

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

# **watchRuleControllerQuerySatelliteParam**
> CommonResponseMapLongListString watchRuleControllerQuerySatelliteParam(querySatelliteDTO)

根据卫星ID获取配置的遥测参数集合，并按参数类型ID进行分组

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.watchRuleControllerQuerySatelliteParam(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


### Return type

**CommonResponseMapLongListString**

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

# **watchRuleControllerQuerySatelliteParam_0**
> CommonResponseMapLongListRuleParamVo watchRuleControllerQuerySatelliteParam_0(queryParamWatchRuleDTO)

根据参数ID获取正确的阈值范围

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    QueryParamWatchRuleDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let queryParamWatchRuleDTO: QueryParamWatchRuleDTO; //

const { status, data } = await apiInstance.watchRuleControllerQuerySatelliteParam_0(
    queryParamWatchRuleDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryParamWatchRuleDTO** | **QueryParamWatchRuleDTO**|  | |


### Return type

**CommonResponseMapLongListRuleParamVo**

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

# **watchRuleControllerRemove**
> CommonResponseObject watchRuleControllerRemove()

提交一个删除判读规则的申请

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let versionId: string; // (default to undefined)

const { status, data } = await apiInstance.watchRuleControllerRemove(
    versionId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **versionId** | [**string**] |  | defaults to undefined|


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

# **watchRuleControllerRuleTypeList**
> CommonResponseObject watchRuleControllerRuleTypeList()

获取所有参数判读规则类型，并按类型分组

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

const { status, data } = await apiInstance.watchRuleControllerRuleTypeList();
```

### Parameters
This endpoint does not have any parameters.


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

# **watchRuleControllerSaveOrUpdateList**
> CommonResponseObject watchRuleControllerSaveOrUpdateList(batchSaveWatchRuleConfigDTO)

批量保存或更新判读规则配置

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    BatchSaveWatchRuleConfigDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let batchSaveWatchRuleConfigDTO: BatchSaveWatchRuleConfigDTO; //

const { status, data } = await apiInstance.watchRuleControllerSaveOrUpdateList(
    batchSaveWatchRuleConfigDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **batchSaveWatchRuleConfigDTO** | **BatchSaveWatchRuleConfigDTO**|  | |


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

# **watchRuleControllerShowErrorInfo**
> CommonResponseObject watchRuleControllerShowErrorInfo()

根据错误ID查询并显示错误的详细信息

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let errorId: string; // (default to undefined)

const { status, data } = await apiInstance.watchRuleControllerShowErrorInfo(
    errorId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **errorId** | [**string**] |  | defaults to undefined|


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

# **watchRuleControllerTransToChineseExp**
> CommonResponseString watchRuleControllerTransToChineseExp(ruleCalcExpVo)

将规则表达式转换为中文可读格式

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    RuleCalcExpVo
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let ruleCalcExpVo: RuleCalcExpVo; //

const { status, data } = await apiInstance.watchRuleControllerTransToChineseExp(
    ruleCalcExpVo
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **ruleCalcExpVo** | **RuleCalcExpVo**|  | |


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

# **watchRuleControllerTransToExp**
> CommonResponseString watchRuleControllerTransToExp(ruleCalcExpVo)

将中文可读的表达式转换为系统后台表达式

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    RuleCalcExpVo
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let ruleCalcExpVo: RuleCalcExpVo; //

const { status, data } = await apiInstance.watchRuleControllerTransToExp(
    ruleCalcExpVo
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **ruleCalcExpVo** | **RuleCalcExpVo**|  | |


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

# **watchRuleControllerUnHandleCount**
> CommonResponseObject watchRuleControllerUnHandleCount(queryJudeRuleDTO)

查询当前登录用户的待处理（待办）规则申请数量

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    QueryJudeRuleDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let queryJudeRuleDTO: QueryJudeRuleDTO; //

const { status, data } = await apiInstance.watchRuleControllerUnHandleCount(
    queryJudeRuleDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryJudeRuleDTO** | **QueryJudeRuleDTO**|  | |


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

# **watchRuleControllerUseAnomalyResult**
> CommonResponseObject watchRuleControllerUseAnomalyResult(useAnomalyResultDTO)

异常结果规则应用

### Example

```typescript
import {
    WatchRuleControllerApi,
    Configuration,
    UseAnomalyResultDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new WatchRuleControllerApi(configuration);

let useAnomalyResultDTO: UseAnomalyResultDTO; //

const { status, data } = await apiInstance.watchRuleControllerUseAnomalyResult(
    useAnomalyResultDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **useAnomalyResultDTO** | **UseAnomalyResultDTO**|  | |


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

