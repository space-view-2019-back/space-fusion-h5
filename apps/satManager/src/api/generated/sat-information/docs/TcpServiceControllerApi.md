# TcpServiceControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-information*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**tcpServiceControllerList**](#tcpservicecontrollerlist) | **POST** /tcpService/list | 获取TCP服务列表|
|[**tcpServiceControllerManualReceiveEndPlan**](#tcpservicecontrollermanualreceiveendplan) | **POST** /tcpService/manualReceiveEndPlan | 手动触发圈次出境|
|[**tcpServiceControllerOperateStatus**](#tcpservicecontrolleroperatestatus) | **POST** /tcpService/operateStatus | TCP状态变更|
|[**tcpServiceControllerReceiveFrame**](#tcpservicecontrollerreceiveframe) | **POST** /tcpService/receiveFrame | 接收遥测帧|
|[**tcpServiceControllerReceiveTempFrame**](#tcpservicecontrollerreceivetempframe) | **POST** /tcpService/receiveTempFrame | 接收临时测试帧|
|[**tcpServiceControllerReconnectServer**](#tcpservicecontrollerreconnectserver) | **POST** /tcpService/reconnectServer | 重连TCP服务|
|[**tcpServiceControllerRemove**](#tcpservicecontrollerremove) | **POST** /tcpService/remove | 删除TCP服务|
|[**tcpServiceControllerSaveOrUpdate**](#tcpservicecontrollersaveorupdate) | **POST** /tcpService/save | 保存TCP配置|
|[**tcpServiceControllerSendInstruction**](#tcpservicecontrollersendinstruction) | **POST** /tcpService/sendInstruction | 发送指令|
|[**tcpServiceControllerTest**](#tcpservicecontrollertest) | **POST** /tcpService/test | |

# **tcpServiceControllerList**
> CommonResponseListProviderTcpVo tcpServiceControllerList(queryTcpListDTO)

根据查询条件获取TCP服务列表，包含卫星信息、服务类型、接收状态、连接状态等详细信息

### Example

```typescript
import {
    TcpServiceControllerApi,
    Configuration,
    QueryTcpListDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TcpServiceControllerApi(configuration);

let queryTcpListDTO: QueryTcpListDTO; //

const { status, data } = await apiInstance.tcpServiceControllerList(
    queryTcpListDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryTcpListDTO** | **QueryTcpListDTO**|  | |


### Return type

**CommonResponseListProviderTcpVo**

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

# **tcpServiceControllerManualReceiveEndPlan**
> CommonResponseObject tcpServiceControllerManualReceiveEndPlan(manualReceiveEndSatelliteDTO)

根据卫星ID匹配接收中的遥测线程，手动触发接收结束（圈次出境）

### Example

```typescript
import {
    TcpServiceControllerApi,
    Configuration,
    ManualReceiveEndSatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TcpServiceControllerApi(configuration);

let manualReceiveEndSatelliteDTO: ManualReceiveEndSatelliteDTO; //

const { status, data } = await apiInstance.tcpServiceControllerManualReceiveEndPlan(
    manualReceiveEndSatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **manualReceiveEndSatelliteDTO** | **ManualReceiveEndSatelliteDTO**|  | |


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

# **tcpServiceControllerOperateStatus**
> CommonResponseObject tcpServiceControllerOperateStatus(operateTcpStatusDTO)

启用或禁用指定的TCP服务，会启动或停止对应的Netty服务

### Example

```typescript
import {
    TcpServiceControllerApi,
    Configuration,
    OperateTcpStatusDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TcpServiceControllerApi(configuration);

let operateTcpStatusDTO: OperateTcpStatusDTO; //

const { status, data } = await apiInstance.tcpServiceControllerOperateStatus(
    operateTcpStatusDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **operateTcpStatusDTO** | **OperateTcpStatusDTO**|  | |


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

# **tcpServiceControllerReceiveFrame**
> CommonResponseBoolean tcpServiceControllerReceiveFrame()

接收供应商推送的加密遥测帧数据，解密后进行处理

### Example

```typescript
import {
    TcpServiceControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new TcpServiceControllerApi(configuration);

let data: string; // (default to undefined)

const { status, data } = await apiInstance.tcpServiceControllerReceiveFrame(
    data
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **data** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseBoolean**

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

# **tcpServiceControllerReceiveTempFrame**
> CommonResponseBoolean tcpServiceControllerReceiveTempFrame(tempSatelliteFrameData)

接收临时测试用的遥测帧数据，用于测试场景

### Example

```typescript
import {
    TcpServiceControllerApi,
    Configuration,
    TempSatelliteFrameData
} from './api';

const configuration = new Configuration();
const apiInstance = new TcpServiceControllerApi(configuration);

let tempSatelliteFrameData: TempSatelliteFrameData; //

const { status, data } = await apiInstance.tcpServiceControllerReceiveTempFrame(
    tempSatelliteFrameData
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **tempSatelliteFrameData** | **TempSatelliteFrameData**|  | |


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

# **tcpServiceControllerReconnectServer**
> CommonResponseBoolean tcpServiceControllerReconnectServer(instructionQueueMessage)

重新连接指定供应商和卫星的指令发送TCP服务

### Example

```typescript
import {
    TcpServiceControllerApi,
    Configuration,
    InstructionQueueMessage
} from './api';

const configuration = new Configuration();
const apiInstance = new TcpServiceControllerApi(configuration);

let instructionQueueMessage: InstructionQueueMessage; //

const { status, data } = await apiInstance.tcpServiceControllerReconnectServer(
    instructionQueueMessage
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **instructionQueueMessage** | **InstructionQueueMessage**|  | |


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

# **tcpServiceControllerRemove**
> CommonResponseObject tcpServiceControllerRemove()

删除指定的TCP服务配置，会先停止服务再删除

### Example

```typescript
import {
    TcpServiceControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new TcpServiceControllerApi(configuration);

let tcpId: string; // (default to undefined)

const { status, data } = await apiInstance.tcpServiceControllerRemove(
    tcpId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **tcpId** | [**string**] |  | defaults to undefined|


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

# **tcpServiceControllerSaveOrUpdate**
> CommonResponseObject tcpServiceControllerSaveOrUpdate(providerTcpDTO)

新增或更新TCP服务配置，包括服务端/客户端配置、端口、协议类型等信息

### Example

```typescript
import {
    TcpServiceControllerApi,
    Configuration,
    ProviderTcpDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TcpServiceControllerApi(configuration);

let providerTcpDTO: ProviderTcpDTO; //

const { status, data } = await apiInstance.tcpServiceControllerSaveOrUpdate(
    providerTcpDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **providerTcpDTO** | **ProviderTcpDTO**|  | |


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

# **tcpServiceControllerSendInstruction**
> CommonResponseBoolean tcpServiceControllerSendInstruction(instructionTcpSendMessage)

通过TCP连接发送指令到指定卫星

### Example

```typescript
import {
    TcpServiceControllerApi,
    Configuration,
    InstructionTcpSendMessage
} from './api';

const configuration = new Configuration();
const apiInstance = new TcpServiceControllerApi(configuration);

let instructionTcpSendMessage: InstructionTcpSendMessage; //

const { status, data } = await apiInstance.tcpServiceControllerSendInstruction(
    instructionTcpSendMessage
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **instructionTcpSendMessage** | **InstructionTcpSendMessage**|  | |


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

# **tcpServiceControllerTest**
> CommonResponseBoolean tcpServiceControllerTest(testTcp)


### Example

```typescript
import {
    TcpServiceControllerApi,
    Configuration,
    TestTcp
} from './api';

const configuration = new Configuration();
const apiInstance = new TcpServiceControllerApi(configuration);

let testTcp: TestTcp; //

const { status, data } = await apiInstance.tcpServiceControllerTest(
    testTcp
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **testTcp** | **TestTcp**|  | |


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

