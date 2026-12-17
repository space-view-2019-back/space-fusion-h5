# ContractFavoriteControllerApi

All URIs are relative to *http://10.67.206.152:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**contractFavoriteControllerCancel**](#contractfavoritecontrollercancel) | **POST** /contract/favorite/cancel | 取消收藏合同|
|[**contractFavoriteControllerCollect**](#contractfavoritecontrollercollect) | **POST** /contract/favorite/collect | 收藏合同|
|[**contractFavoriteControllerPage**](#contractfavoritecontrollerpage) | **POST** /contract/favorite/page | 分页查询我的合同收藏列表|

# **contractFavoriteControllerCancel**
> CommonResponseBoolean contractFavoriteControllerCancel(contractFavoriteDTO)

当前登录用户取消收藏指定合同，未收藏时同样返回成功

### Example

```typescript
import {
    ContractFavoriteControllerApi,
    Configuration,
    ContractFavoriteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractFavoriteControllerApi(configuration);

let contractFavoriteDTO: ContractFavoriteDTO; //

const { status, data } = await apiInstance.contractFavoriteControllerCancel(
    contractFavoriteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractFavoriteDTO** | **ContractFavoriteDTO**|  | |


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

# **contractFavoriteControllerCollect**
> CommonResponseBoolean contractFavoriteControllerCollect(contractFavoriteDTO)

当前登录用户收藏指定合同，重复收藏返回成功

### Example

```typescript
import {
    ContractFavoriteControllerApi,
    Configuration,
    ContractFavoriteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractFavoriteControllerApi(configuration);

let contractFavoriteDTO: ContractFavoriteDTO; //

const { status, data } = await apiInstance.contractFavoriteControllerCollect(
    contractFavoriteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractFavoriteDTO** | **ContractFavoriteDTO**|  | |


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

# **contractFavoriteControllerPage**
> CommonResponsePageContractFavoriteVO contractFavoriteControllerPage(contractFavoritePageQueryDTO)

分页查询当前登录用户的合同收藏，仅返回未删除的合同；按收藏时间倒序

### Example

```typescript
import {
    ContractFavoriteControllerApi,
    Configuration,
    ContractFavoritePageQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractFavoriteControllerApi(configuration);

let contractFavoritePageQueryDTO: ContractFavoritePageQueryDTO; //

const { status, data } = await apiInstance.contractFavoriteControllerPage(
    contractFavoritePageQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractFavoritePageQueryDTO** | **ContractFavoritePageQueryDTO**|  | |


### Return type

**CommonResponsePageContractFavoriteVO**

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

