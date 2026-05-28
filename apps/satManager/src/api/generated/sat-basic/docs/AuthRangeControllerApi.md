# AuthRangeControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**authRangeControllerCopy**](#authrangecontrollercopy) | **POST** /authRange/copy | |
|[**authRangeControllerMoveAuth**](#authrangecontrollermoveauth) | **POST** /authRange/moveAuth | |
|[**authRangeControllerMoveRef**](#authrangecontrollermoveref) | **POST** /authRange/moveRef | |
|[**authRangeControllerQueryEditList**](#authrangecontrollerqueryeditlist) | **POST** /authRange/queryEditList | |
|[**authRangeControllerQueryList**](#authrangecontrollerquerylist) | **POST** /authRange/queryList | |
|[**authRangeControllerSave**](#authrangecontrollersave) | **POST** /authRange/save | |
|[**authRangeControllerSortChange**](#authrangecontrollersortchange) | **POST** /authRange/sortChange | |

# **authRangeControllerCopy**
> CommonResponseObject authRangeControllerCopy(authRangeCopyDto)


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

