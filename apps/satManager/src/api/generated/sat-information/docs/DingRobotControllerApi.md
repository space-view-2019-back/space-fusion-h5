# DingRobotControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-information*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**dingRobotControllerList**](#dingrobotcontrollerlist) | **POST** /dingRobot/list | 查询钉钉机器人列表|
|[**dingRobotControllerMsgTypeList**](#dingrobotcontrollermsgtypelist) | **GET** /dingRobot/msgTypeList | 获取机器人消息类型列表|
|[**dingRobotControllerRemove**](#dingrobotcontrollerremove) | **POST** /dingRobot/remove | 删除钉钉机器人|
|[**dingRobotControllerSave**](#dingrobotcontrollersave) | **POST** /dingRobot/save | 保存钉钉机器人配置|
|[**dingRobotControllerTest**](#dingrobotcontrollertest) | **POST** /dingRobot/test | 机器人测试|

# **dingRobotControllerList**
> CommonResponseListDingBootVo dingRobotControllerList(queryDingBootDTO)

根据条件查询钉钉机器人配置列表

### Example

```typescript
import {
    DingRobotControllerApi,
    Configuration,
    QueryDingBootDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new DingRobotControllerApi(configuration);

let queryDingBootDTO: QueryDingBootDTO; //

const { status, data } = await apiInstance.dingRobotControllerList(
    queryDingBootDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryDingBootDTO** | **QueryDingBootDTO**|  | |


### Return type

**CommonResponseListDingBootVo**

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

# **dingRobotControllerMsgTypeList**
> CommonResponseListVueSelectVO dingRobotControllerMsgTypeList()

获取所有可用的钉钉机器人消息类型

### Example

```typescript
import {
    DingRobotControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DingRobotControllerApi(configuration);

const { status, data } = await apiInstance.dingRobotControllerMsgTypeList();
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

# **dingRobotControllerRemove**
> CommonResponseObject dingRobotControllerRemove()

删除指定的钉钉机器人配置及其关联的卫星配置

### Example

```typescript
import {
    DingRobotControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DingRobotControllerApi(configuration);

let dataId: string; // (default to undefined)

const { status, data } = await apiInstance.dingRobotControllerRemove(
    dataId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **dataId** | [**string**] |  | defaults to undefined|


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

# **dingRobotControllerSave**
> CommonResponseObject dingRobotControllerSave(saveDingBootDTO)

新增或更新钉钉机器人配置，包括webhook、签名密钥、名称和卫星消息配置

### Example

```typescript
import {
    DingRobotControllerApi,
    Configuration,
    SaveDingBootDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new DingRobotControllerApi(configuration);

let saveDingBootDTO: SaveDingBootDTO; //

const { status, data } = await apiInstance.dingRobotControllerSave(
    saveDingBootDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveDingBootDTO** | **SaveDingBootDTO**|  | |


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

# **dingRobotControllerTest**
> CommonResponseObject dingRobotControllerTest()

测试机器人配置是否正常

### Example

```typescript
import {
    DingRobotControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DingRobotControllerApi(configuration);

let dataId: string; // (default to undefined)

const { status, data } = await apiInstance.dingRobotControllerTest(
    dataId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **dataId** | [**string**] |  | defaults to undefined|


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

