# ProjectControllerApi

All URIs are relative to *http://10.67.206.11:32101/space-fusion-biz-ops*

| Method                                                                      | HTTP request                       | Description          |
| --------------------------------------------------------------------------- | ---------------------------------- | -------------------- |
| [**projectControllerApplyEstablished**](#projectcontrollerapplyestablished) | **POST** /project/applyEstablished | 开拓转立项申请       |
| [**projectControllerCreateProject**](#projectcontrollercreateproject)       | **POST** /project/create           | 创建项目             |
| [**projectControllerDeleteProject**](#projectcontrollerdeleteproject)       | **POST** /project/delete           | 删除项目             |
| [**projectControllerDetail**](#projectcontrollerdetail)                     | **POST** /project/detail           | 查询项目详情         |
| [**projectControllerGetPlanSelect**](#projectcontrollergetplanselect)       | **POST** /project/getPlanSelect    | 项目下拉列表（计划） |
| [**projectControllerImportProjects**](#projectcontrollerimportprojects)     | **POST** /project/import           | 项目导入解析         |
| [**projectControllerPageQuery**](#projectcontrollerpagequery)               | **POST** /project/pageQuery        | 分页查询项目列表     |
| [**projectControllerUpdateProject**](#projectcontrollerupdateproject)       | **POST** /project/update           | 更新项目             |

# **projectControllerApplyEstablished**

> CommonResponseBoolean projectControllerApplyEstablished(projectDetailRequestDTO)

将市场开拓（projectType=1）转为签约转化（projectType=2）；当前未接入新审批流，提交即直接完成转换

### Example

```typescript
import {
  Configuration,
  ProjectControllerApi,
  ProjectDetailRequestDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new ProjectControllerApi(configuration)

let projectDetailRequestDTO: ProjectDetailRequestDTO //

const { status, data } = await apiInstance.projectControllerApplyEstablished(
  projectDetailRequestDTO
)
```

### Parameters

| Name                        | Type                        | Description | Notes |
| --------------------------- | --------------------------- | ----------- | ----- |
| **projectDetailRequestDTO** | **ProjectDetailRequestDTO** |             |       |

### Return type

**CommonResponseBoolean**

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

# **projectControllerCreateProject**

> CommonResponseLong projectControllerCreateProject(projectCreateDTO)

根据项目创建信息新增项目

### Example

```typescript
import { Configuration, ProjectControllerApi, ProjectCreateDTO } from './api'

const configuration = new Configuration()
const apiInstance = new ProjectControllerApi(configuration)

let projectCreateDTO: ProjectCreateDTO //

const { status, data } =
  await apiInstance.projectControllerCreateProject(projectCreateDTO)
```

### Parameters

| Name                 | Type                 | Description | Notes |
| -------------------- | -------------------- | ----------- | ----- |
| **projectCreateDTO** | **ProjectCreateDTO** |             |       |

### Return type

**CommonResponseLong**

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

# **projectControllerDeleteProject**

> CommonResponseBoolean projectControllerDeleteProject(removeProcessDTO)

根据项目删除请求删除项目（含审批信息）

### Example

```typescript
import { Configuration, ProjectControllerApi, RemoveProcessDTO } from './api'

const configuration = new Configuration()
const apiInstance = new ProjectControllerApi(configuration)

let removeProcessDTO: RemoveProcessDTO //

const { status, data } =
  await apiInstance.projectControllerDeleteProject(removeProcessDTO)
```

### Parameters

| Name                 | Type                 | Description | Notes |
| -------------------- | -------------------- | ----------- | ----- |
| **removeProcessDTO** | **RemoveProcessDTO** |             |       |

### Return type

**CommonResponseBoolean**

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

# **projectControllerDetail**

> CommonResponseProjectVO projectControllerDetail(projectDetailRequestDTO)

根据项目ID查询项目详情

### Example

```typescript
import {
  Configuration,
  ProjectControllerApi,
  ProjectDetailRequestDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new ProjectControllerApi(configuration)

let projectDetailRequestDTO: ProjectDetailRequestDTO //

const { status, data } = await apiInstance.projectControllerDetail(
  projectDetailRequestDTO
)
```

### Parameters

| Name                        | Type                        | Description | Notes |
| --------------------------- | --------------------------- | ----------- | ----- |
| **projectDetailRequestDTO** | **ProjectDetailRequestDTO** |             |       |

### Return type

**CommonResponseProjectVO**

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

# **projectControllerGetPlanSelect**

> CommonResponseListVueSelectVO projectControllerGetPlanSelect()

查询项目下拉选项，local 为 true 时仅返回本地项目

### Example

```typescript
import { Configuration, ProjectControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new ProjectControllerApi(configuration)

let local: boolean // (optional) (default to undefined)

const { status, data } = await apiInstance.projectControllerGetPlanSelect(local)
```

### Parameters

| Name      | Type          | Description | Notes                            |
| --------- | ------------- | ----------- | -------------------------------- |
| **local** | [**boolean**] |             | (optional) defaults to undefined |

### Return type

**CommonResponseListVueSelectVO**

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

# **projectControllerImportProjects**

> CommonResponseListProjectImportRowVO projectControllerImportProjects()

解析项目导入模板，按行返回驼峰字段数据，前端用于填充项目草稿；不落库

### Example

```typescript
import {
  Configuration,
  ProjectControllerApi,
  ProjectControllerImportProjectsRequest,
} from './api'

const configuration = new Configuration()
const apiInstance = new ProjectControllerApi(configuration)

let projectControllerImportProjectsRequest: ProjectControllerImportProjectsRequest // (optional)

const { status, data } = await apiInstance.projectControllerImportProjects(
  projectControllerImportProjectsRequest
)
```

### Parameters

| Name                                       | Type                                       | Description | Notes |
| ------------------------------------------ | ------------------------------------------ | ----------- | ----- |
| **projectControllerImportProjectsRequest** | **ProjectControllerImportProjectsRequest** |             |       |

### Return type

**CommonResponseListProjectImportRowVO**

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

# **projectControllerPageQuery**

> CommonResponsePageProjectPageVO projectControllerPageQuery(projectPageQueryDTO)

按查询条件分页查询项目列表

### Example

```typescript
import { Configuration, ProjectControllerApi, ProjectPageQueryDTO } from './api'

const configuration = new Configuration()
const apiInstance = new ProjectControllerApi(configuration)

let projectPageQueryDTO: ProjectPageQueryDTO //

const { status, data } =
  await apiInstance.projectControllerPageQuery(projectPageQueryDTO)
```

### Parameters

| Name                    | Type                    | Description | Notes |
| ----------------------- | ----------------------- | ----------- | ----- |
| **projectPageQueryDTO** | **ProjectPageQueryDTO** |             |       |

### Return type

**CommonResponsePageProjectPageVO**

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

# **projectControllerUpdateProject**

> CommonResponseBoolean projectControllerUpdateProject(projectUpdateDTO)

根据项目更新信息修改项目

### Example

```typescript
import { Configuration, ProjectControllerApi, ProjectUpdateDTO } from './api'

const configuration = new Configuration()
const apiInstance = new ProjectControllerApi(configuration)

let projectUpdateDTO: ProjectUpdateDTO //

const { status, data } =
  await apiInstance.projectControllerUpdateProject(projectUpdateDTO)
```

### Parameters

| Name                 | Type                 | Description | Notes |
| -------------------- | -------------------- | ----------- | ----- |
| **projectUpdateDTO** | **ProjectUpdateDTO** |             |       |

### Return type

**CommonResponseBoolean**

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
