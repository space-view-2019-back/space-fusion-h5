# ProjectControllerApi

All URIs are relative to *http://10.67.206.152:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**projectControllerApplyEstablished**](#projectcontrollerapplyestablished) | **POST** /project/applyEstablished | 开拓转签约转化申请|
|[**projectControllerBatchSave**](#projectcontrollerbatchsave) | **POST** /project/batchSave | 项目批量保存|
|[**projectControllerCloseProject**](#projectcontrollercloseproject) | **POST** /project/close | 项目关闭|
|[**projectControllerCreateProject**](#projectcontrollercreateproject) | **POST** /project/create | 创建项目|
|[**projectControllerDeleteProject**](#projectcontrollerdeleteproject) | **POST** /project/delete | 删除项目|
|[**projectControllerDetail**](#projectcontrollerdetail) | **POST** /project/detail | 查询项目详情|
|[**projectControllerGetPlanSelect**](#projectcontrollergetplanselect) | **POST** /project/getPlanSelect | 项目下拉列表（计划）|
|[**projectControllerImportProjects**](#projectcontrollerimportprojects) | **POST** /project/import | 项目导入解析|
|[**projectControllerListProgress**](#projectcontrollerlistprogress) | **POST** /project/progress/list | 查询项目进展填报历史|
|[**projectControllerPageQuery**](#projectcontrollerpagequery) | **POST** /project/pageQuery | 分页查询项目列表|
|[**projectControllerReportProgress**](#projectcontrollerreportprogress) | **POST** /project/progress/report | 填报项目进展|
|[**projectControllerSelectList**](#projectcontrollerselectlist) | **GET** /project/selectList | 项目下拉列表|
|[**projectControllerUpdateProject**](#projectcontrollerupdateproject) | **POST** /project/update | 更新项目|

# **projectControllerApplyEstablished**
> CommonResponseBoolean projectControllerApplyEstablished(projectDetailRequestDTO)

将开拓项目（projectType=1）转为签约转化项目（projectType=2，即在研项目）；当前未接入新审批流，提交即直接完成转换

### Example

```typescript
import {
    ProjectControllerApi,
    Configuration,
    ProjectDetailRequestDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ProjectControllerApi(configuration);

let projectDetailRequestDTO: ProjectDetailRequestDTO; //

const { status, data } = await apiInstance.projectControllerApplyEstablished(
    projectDetailRequestDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **projectDetailRequestDTO** | **ProjectDetailRequestDTO**|  | |


### Return type

**CommonResponseBoolean**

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

# **projectControllerBatchSave**
> CommonResponseListLong projectControllerBatchSave(projectBatchSaveRowDTO)

批量保存导入解析出的项目行；除用户初步诉求外全部必填，在研扩展字段在项目类型为2时必填，负责人与责任部门只接受ID；任一行校验不通过则整批不保存并返回全部错误

### Example

```typescript
import {
    ProjectControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ProjectControllerApi(configuration);

let projectBatchSaveRowDTO: Array<ProjectBatchSaveRowDTO>; //

const { status, data } = await apiInstance.projectControllerBatchSave(
    projectBatchSaveRowDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **projectBatchSaveRowDTO** | **Array<ProjectBatchSaveRowDTO>**|  | |


### Return type

**CommonResponseListLong**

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

# **projectControllerCloseProject**
> CommonResponseBoolean projectControllerCloseProject(projectCloseDTO)

将项目状态置为转订单（需传转订单金额）或关闭，仅推进中的项目可关闭

### Example

```typescript
import {
    ProjectControllerApi,
    Configuration,
    ProjectCloseDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ProjectControllerApi(configuration);

let projectCloseDTO: ProjectCloseDTO; //

const { status, data } = await apiInstance.projectControllerCloseProject(
    projectCloseDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **projectCloseDTO** | **ProjectCloseDTO**|  | |


### Return type

**CommonResponseBoolean**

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

# **projectControllerCreateProject**
> CommonResponseLong projectControllerCreateProject(projectCreateDTO)

根据项目创建信息新增项目；传入项目代号时：命中已有项目则复用该记录并转为在研（补写合同/成本字段），未命中则以该代号新建；不传代号则按编号规则自动生成

### Example

```typescript
import {
    ProjectControllerApi,
    Configuration,
    ProjectCreateDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ProjectControllerApi(configuration);

let projectCreateDTO: ProjectCreateDTO; //

const { status, data } = await apiInstance.projectControllerCreateProject(
    projectCreateDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **projectCreateDTO** | **ProjectCreateDTO**|  | |


### Return type

**CommonResponseLong**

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

# **projectControllerDeleteProject**
> CommonResponseBoolean projectControllerDeleteProject(removeProcessDTO)

根据项目删除请求删除项目（含审批信息）

### Example

```typescript
import {
    ProjectControllerApi,
    Configuration,
    RemoveProcessDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ProjectControllerApi(configuration);

let removeProcessDTO: RemoveProcessDTO; //

const { status, data } = await apiInstance.projectControllerDeleteProject(
    removeProcessDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **removeProcessDTO** | **RemoveProcessDTO**|  | |


### Return type

**CommonResponseBoolean**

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

# **projectControllerDetail**
> CommonResponseProjectVO projectControllerDetail(projectDetailRequestDTO)

根据项目ID查询项目详情；在研项目额外返回合同总额、是否签署合同、交付时间、支出上限额与目标利润

### Example

```typescript
import {
    ProjectControllerApi,
    Configuration,
    ProjectDetailRequestDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ProjectControllerApi(configuration);

let projectDetailRequestDTO: ProjectDetailRequestDTO; //

const { status, data } = await apiInstance.projectControllerDetail(
    projectDetailRequestDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **projectDetailRequestDTO** | **ProjectDetailRequestDTO**|  | |


### Return type

**CommonResponseProjectVO**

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

# **projectControllerGetPlanSelect**
> CommonResponseListVueSelectVO projectControllerGetPlanSelect()

查询项目下拉选项，local 为 true 时仅返回本地项目；projectType 传入时按项目类型过滤（1-开拓项目，2-签约转化），不传返回全部类型

### Example

```typescript
import {
    ProjectControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ProjectControllerApi(configuration);

let local: boolean; // (optional) (default to undefined)
let projectType: number; // (optional) (default to undefined)

const { status, data } = await apiInstance.projectControllerGetPlanSelect(
    local,
    projectType
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **local** | [**boolean**] |  | (optional) defaults to undefined|
| **projectType** | [**number**] |  | (optional) defaults to undefined|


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

# **projectControllerImportProjects**
> CommonResponseListProjectImportRowVO projectControllerImportProjects()

解析项目导入模板，按行返回驼峰字段数据（字段集与项目创建DTO一致：项目代号、名称、分类、用户、负责人、责任部门、诉求、项目类型及在研扩展字段），前端用于填充项目草稿；不落库

### Example

```typescript
import {
    ProjectControllerApi,
    Configuration,
    ProjectControllerImportProjectsRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new ProjectControllerApi(configuration);

let projectControllerImportProjectsRequest: ProjectControllerImportProjectsRequest; // (optional)

const { status, data } = await apiInstance.projectControllerImportProjects(
    projectControllerImportProjectsRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **projectControllerImportProjectsRequest** | **ProjectControllerImportProjectsRequest**|  | |


### Return type

**CommonResponseListProjectImportRowVO**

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

# **projectControllerListProgress**
> CommonResponseListProjectProgressVO projectControllerListProgress(projectDetailRequestDTO)

根据项目ID查询进展填报记录，按填报时间倒序

### Example

```typescript
import {
    ProjectControllerApi,
    Configuration,
    ProjectDetailRequestDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ProjectControllerApi(configuration);

let projectDetailRequestDTO: ProjectDetailRequestDTO; //

const { status, data } = await apiInstance.projectControllerListProgress(
    projectDetailRequestDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **projectDetailRequestDTO** | **ProjectDetailRequestDTO**|  | |


### Return type

**CommonResponseListProjectProgressVO**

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

# **projectControllerPageQuery**
> CommonResponsePageProjectPageVO projectControllerPageQuery(projectPageQueryDTO)

按查询条件分页查询项目列表；项目类型传 2（签约转化）即查询在研项目列表

### Example

```typescript
import {
    ProjectControllerApi,
    Configuration,
    ProjectPageQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ProjectControllerApi(configuration);

let projectPageQueryDTO: ProjectPageQueryDTO; //

const { status, data } = await apiInstance.projectControllerPageQuery(
    projectPageQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **projectPageQueryDTO** | **ProjectPageQueryDTO**|  | |


### Return type

**CommonResponsePageProjectPageVO**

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

# **projectControllerReportProgress**
> CommonResponseLong projectControllerReportProgress(projectProgressReportDTO)

项目状态为推进中且当前用户为项目负责人时可填报当期进展与下期计划，每次填报追加一条历史记录

### Example

```typescript
import {
    ProjectControllerApi,
    Configuration,
    ProjectProgressReportDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ProjectControllerApi(configuration);

let projectProgressReportDTO: ProjectProgressReportDTO; //

const { status, data } = await apiInstance.projectControllerReportProgress(
    projectProgressReportDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **projectProgressReportDTO** | **ProjectProgressReportDTO**|  | |


### Return type

**CommonResponseLong**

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

# **projectControllerSelectList**
> CommonResponseListVueSelectVO projectControllerSelectList()

查询项目下拉选项，返回项目名称、项目ID与项目代号

### Example

```typescript
import {
    ProjectControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ProjectControllerApi(configuration);

const { status, data } = await apiInstance.projectControllerSelectList();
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

# **projectControllerUpdateProject**
> CommonResponseBoolean projectControllerUpdateProject(projectUpdateDTO)

根据项目更新信息修改项目，项目代号保持不变

### Example

```typescript
import {
    ProjectControllerApi,
    Configuration,
    ProjectUpdateDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ProjectControllerApi(configuration);

let projectUpdateDTO: ProjectUpdateDTO; //

const { status, data } = await apiInstance.projectControllerUpdateProject(
    projectUpdateDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **projectUpdateDTO** | **ProjectUpdateDTO**|  | |


### Return type

**CommonResponseBoolean**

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

