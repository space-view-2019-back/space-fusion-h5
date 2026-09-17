# AuthRangeControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**authRangeControllerCopy**](#authrangecontrollercopy) | **POST** /authRange/copy | 复制授权信息|
|[**authRangeControllerMoveAuth**](#authrangecontrollermoveauth) | **POST** /authRange/moveAuth | 移除授权|
|[**authRangeControllerMoveRef**](#authrangecontrollermoveref) | **POST** /authRange/moveRef | 移除授权的某个参数|
|[**authRangeControllerQueryEditList**](#authrangecontrollerqueryeditlist) | **POST** /authRange/queryEditList | 查询可编辑授权列表|
|[**authRangeControllerQueryList**](#authrangecontrollerquerylist) | **POST** /authRange/queryList | 获取授权列表|
|[**authRangeControllerSave**](#authrangecontrollersave) | **POST** /authRange/save | 保存授权信息|
|[**authRangeControllerSortChange**](#authrangecontrollersortchange) | **POST** /authRange/sortChange | 授权参数顺序调整|

# **authRangeControllerCopy**
> CommonResponseObject authRangeControllerCopy(authRangeCopyDto)

将指定授权范围复制到其他卫星，依据参数编码映射关联参数

### Example

```typescript
import {
    AuthRangeControllerApi,
    Configuration,
    AuthRangeCopyDto
} from './api';

const configuration = new Configuration();
const apiInstance = new AuthRangeControllerApi(configuration);

let authRangeCopyDto: AuthRangeCopyDto; //

const { status, data } = await apiInstance.authRangeControllerCopy(
    authRangeCopyDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **authRangeCopyDto** | **AuthRangeCopyDto**|  | |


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

# **authRangeControllerMoveAuth**
> CommonResponseListVueSelectVO authRangeControllerMoveAuth(moveAuthRangeDto)

根据授权范围ID删除授权范围记录

### Example

```typescript
import {
    AuthRangeControllerApi,
    Configuration,
    MoveAuthRangeDto
} from './api';

const configuration = new Configuration();
const apiInstance = new AuthRangeControllerApi(configuration);

let moveAuthRangeDto: MoveAuthRangeDto; //

const { status, data } = await apiInstance.authRangeControllerMoveAuth(
    moveAuthRangeDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **moveAuthRangeDto** | **MoveAuthRangeDto**|  | |


### Return type

**CommonResponseListVueSelectVO**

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

# **authRangeControllerMoveRef**
> CommonResponseListVueSelectVO authRangeControllerMoveRef(cancelAuthRangeDto)

从授权范围中移除指定的关联参数，若参数为空则删除该授权

### Example

```typescript
import {
    AuthRangeControllerApi,
    Configuration,
    CancelAuthRangeDto
} from './api';

const configuration = new Configuration();
const apiInstance = new AuthRangeControllerApi(configuration);

let cancelAuthRangeDto: CancelAuthRangeDto; //

const { status, data } = await apiInstance.authRangeControllerMoveRef(
    cancelAuthRangeDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **cancelAuthRangeDto** | **CancelAuthRangeDto**|  | |


### Return type

**CommonResponseListVueSelectVO**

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

# **authRangeControllerQueryEditList**
> CommonResponseListVueSelectVO authRangeControllerQueryEditList(queryAuthRangeDto)

查询当前用户可编辑的授权范围列表

### Example

```typescript
import {
    AuthRangeControllerApi,
    Configuration,
    QueryAuthRangeDto
} from './api';

const configuration = new Configuration();
const apiInstance = new AuthRangeControllerApi(configuration);

let queryAuthRangeDto: QueryAuthRangeDto; //

const { status, data } = await apiInstance.authRangeControllerQueryEditList(
    queryAuthRangeDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryAuthRangeDto** | **QueryAuthRangeDto**|  | |


### Return type

**CommonResponseListVueSelectVO**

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

# **authRangeControllerQueryList**
> CommonResponseListAuthRangeVo authRangeControllerQueryList(queryAuthRangeDto)

根据查询条件获取授权范围列表

### Example

```typescript
import {
    AuthRangeControllerApi,
    Configuration,
    QueryAuthRangeDto
} from './api';

const configuration = new Configuration();
const apiInstance = new AuthRangeControllerApi(configuration);

let queryAuthRangeDto: QueryAuthRangeDto; //

const { status, data } = await apiInstance.authRangeControllerQueryList(
    queryAuthRangeDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryAuthRangeDto** | **QueryAuthRangeDto**|  | |


### Return type

**CommonResponseListAuthRangeVo**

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

# **authRangeControllerSave**
> CommonResponseListVueSelectVO authRangeControllerSave(saveAuthRangeDto)

新增或更新授权范围信息，需至少包含一个关联参数ID

### Example

```typescript
import {
    AuthRangeControllerApi,
    Configuration,
    SaveAuthRangeDto
} from './api';

const configuration = new Configuration();
const apiInstance = new AuthRangeControllerApi(configuration);

let saveAuthRangeDto: SaveAuthRangeDto; //

const { status, data } = await apiInstance.authRangeControllerSave(
    saveAuthRangeDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveAuthRangeDto** | **SaveAuthRangeDto**|  | |


### Return type

**CommonResponseListVueSelectVO**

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

# **authRangeControllerSortChange**
> CommonResponseListVueSelectVO authRangeControllerSortChange(authSortChangeDto)

根据传入的ID顺序更新授权范围中关联参数的排序

### Example

```typescript
import {
    AuthRangeControllerApi,
    Configuration,
    AuthSortChangeDto
} from './api';

const configuration = new Configuration();
const apiInstance = new AuthRangeControllerApi(configuration);

let authSortChangeDto: AuthSortChangeDto; //

const { status, data } = await apiInstance.authRangeControllerSortChange(
    authSortChangeDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **authSortChangeDto** | **AuthSortChangeDto**|  | |


### Return type

**CommonResponseListVueSelectVO**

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

