# DefaultApi

All URIs are relative to *http://10.67.206.150:32101/sat-information*

| Method                                                                                        | HTTP request                                  | Description                  |
| --------------------------------------------------------------------------------------------- | --------------------------------------------- | ---------------------------- |
| [**dingRobotControllerList**](#dingrobotcontrollerlist)                                       | **POST** /dingRobot/list                      | 查询钉钉机器人列表           |
| [**dingRobotControllerMsgTypeList**](#dingrobotcontrollermsgtypelist)                         | **GET** /dingRobot/msgTypeList                | 获取机器人消息类型列表       |
| [**dingRobotControllerRemove**](#dingrobotcontrollerremove)                                   | **POST** /dingRobot/remove                    | 删除钉钉机器人               |
| [**dingRobotControllerSave**](#dingrobotcontrollersave)                                       | **POST** /dingRobot/save                      | 保存钉钉机器人配置           |
| [**memoryControllerRefreshDingTalk**](#memorycontrollerrefreshdingtalk)                       | **POST** /memory/refreshDingTalk              | 刷新钉钉机器人缓存           |
| [**memoryControllerRefreshParam**](#memorycontrollerrefreshparam)                             | **POST** /memory/refreshParam                 | 刷新参数缓存                 |
| [**memoryControllerRefreshProvider**](#memorycontrollerrefreshprovider)                       | **POST** /memory/refreshProvider              | 刷新供应商缓存               |
| [**memoryControllerRefreshSatellite**](#memorycontrollerrefreshsatellite)                     | **POST** /memory/refreshSatellite             | 刷新卫星缓存                 |
| [**providerControllerCombineTasks**](#providercontrollercombinetasks)                         | **POST** /provider/combineTasks               | 合并任务                     |
| [**providerControllerConfirmApplication**](#providercontrollerconfirmapplication)             | **POST** /provider/confirmApplication         | 资源申请确认通知             |
| [**providerControllerFilePushNotify**](#providercontrollerfilepushnotify)                     | **POST** /provider/filePush/notify            | 文件推送到达通知             |
| [**providerControllerInfoFilePushNotify**](#providercontrollerinfofilepushnotify)             | **POST** /provider/info/filePush/notify       | 文件推送通知（推送至供应商） |
| [**providerControllerNotifyTasks**](#providercontrollernotifytasks)                           | **POST** /provider/notifyTasks                | 任务通知                     |
| [**providerControllerNotifyTelemetryPlanStart**](#providercontrollernotifytelemetryplanstart) | **POST** /provider/notify/telemetryPlan/start | 通知圈次开始                 |
| [**providerControllerSecretKeyChangeNotify**](#providercontrollersecretkeychangenotify)       | **POST** /provider/secretKeyChange/notify     | 密钥更换通知                 |
| [**providerControllerSeparateTasks**](#providercontrollerseparatetasks)                       | **POST** /provider/separateTasks              | 拆分任务                     |

# **dingRobotControllerList**

> CommonResponseListDingBootVo dingRobotControllerList(queryDingBootDTO)

根据条件查询钉钉机器人配置列表

### Example

```typescript
import { Configuration, DefaultApi, QueryDingBootDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let queryDingBootDTO: QueryDingBootDTO //

const { status, data } =
  await apiInstance.dingRobotControllerList(queryDingBootDTO)
```

### Parameters

| Name                 | Type                 | Description | Notes |
| -------------------- | -------------------- | ----------- | ----- |
| **queryDingBootDTO** | **QueryDingBootDTO** |             |       |

### Return type

**CommonResponseListDingBootVo**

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

# **dingRobotControllerMsgTypeList**

> CommonResponseListVueSelectVO dingRobotControllerMsgTypeList()

获取所有可用的钉钉机器人消息类型

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

const { status, data } = await apiInstance.dingRobotControllerMsgTypeList()
```

### Parameters

This endpoint does not have any parameters.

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

# **dingRobotControllerRemove**

> CommonResponseObject dingRobotControllerRemove()

删除指定的钉钉机器人配置及其关联的卫星配置

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let dataId: string // (default to undefined)

const { status, data } = await apiInstance.dingRobotControllerRemove(dataId)
```

### Parameters

| Name       | Type         | Description | Notes                 |
| ---------- | ------------ | ----------- | --------------------- |
| **dataId** | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseObject**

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

# **dingRobotControllerSave**

> CommonResponseObject dingRobotControllerSave(saveDingBootDTO)

新增或更新钉钉机器人配置，包括webhook、签名密钥、名称和卫星消息配置

### Example

```typescript
import { Configuration, DefaultApi, SaveDingBootDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let saveDingBootDTO: SaveDingBootDTO //

const { status, data } =
  await apiInstance.dingRobotControllerSave(saveDingBootDTO)
```

### Parameters

| Name                | Type                | Description | Notes |
| ------------------- | ------------------- | ----------- | ----- |
| **saveDingBootDTO** | **SaveDingBootDTO** |             |       |

### Return type

**CommonResponseObject**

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

# **memoryControllerRefreshDingTalk**

> CommonResponseObject memoryControllerRefreshDingTalk()

重新加载所有启用的钉钉机器人配置到内存缓存，包括内置机器人和自定义机器人

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

const { status, data } = await apiInstance.memoryControllerRefreshDingTalk()
```

### Parameters

This endpoint does not have any parameters.

### Return type

**CommonResponseObject**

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

# **memoryControllerRefreshParam**

> CommonResponseObject memoryControllerRefreshParam()

刷新遥测参数和遥测包的关联关系缓存

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let satelliteId: string // (default to undefined)

const { status, data } =
  await apiInstance.memoryControllerRefreshParam(satelliteId)
```

### Parameters

| Name            | Type         | Description | Notes                 |
| --------------- | ------------ | ----------- | --------------------- |
| **satelliteId** | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseObject**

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

# **memoryControllerRefreshProvider**

> CommonResponseObject memoryControllerRefreshProvider()

重新加载所有供应商信息到内存缓存

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

const { status, data } = await apiInstance.memoryControllerRefreshProvider()
```

### Parameters

This endpoint does not have any parameters.

### Return type

**CommonResponseObject**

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

# **memoryControllerRefreshSatellite**

> CommonResponseObject memoryControllerRefreshSatellite()

重新加载所有卫星信息到内存缓存

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

const { status, data } = await apiInstance.memoryControllerRefreshSatellite()
```

### Parameters

This endpoint does not have any parameters.

### Return type

**CommonResponseObject**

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

# **providerControllerCombineTasks**

> CommonResponseObject providerControllerCombineTasks(combineTasks)

将多个测控圈次任务合并为一个任务

### Example

```typescript
import { CombineTasks, Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let combineTasks: CombineTasks //

const { status, data } =
  await apiInstance.providerControllerCombineTasks(combineTasks)
```

### Parameters

| Name             | Type             | Description | Notes |
| ---------------- | ---------------- | ----------- | ----- |
| **combineTasks** | **CombineTasks** |             |       |

### Return type

**CommonResponseObject**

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

# **providerControllerConfirmApplication**

> CommonResponseObject providerControllerConfirmApplication(hyPlanAppNotifyDTO)

接收供应商的资源申请结果通知，更新测控任务或数传任务状态，并推送钉钉通知

### Example

```typescript
import { Configuration, DefaultApi, HyPlanAppNotifyDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let hyPlanAppNotifyDTO: HyPlanAppNotifyDTO //

const { status, data } =
  await apiInstance.providerControllerConfirmApplication(hyPlanAppNotifyDTO)
```

### Parameters

| Name                   | Type                   | Description | Notes |
| ---------------------- | ---------------------- | ----------- | ----- |
| **hyPlanAppNotifyDTO** | **HyPlanAppNotifyDTO** |             |       |

### Return type

**CommonResponseObject**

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

# **providerControllerFilePushNotify**

> CommonResponseBoolean providerControllerFilePushNotify()

供应商调用此接口通知文件推送到达，触发FTP文件扫描

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let satelliteCatlogNum: string // (default to undefined)
let fileName: string // (default to undefined)
let fileSize: string // (default to undefined)
let filePath: string // (default to undefined)
let md5: string // (default to undefined)

const { status, data } = await apiInstance.providerControllerFilePushNotify(
  satelliteCatlogNum,
  fileName,
  fileSize,
  filePath,
  md5
)
```

### Parameters

| Name                   | Type         | Description | Notes                 |
| ---------------------- | ------------ | ----------- | --------------------- |
| **satelliteCatlogNum** | [**string**] |             | defaults to undefined |
| **fileName**           | [**string**] |             | defaults to undefined |
| **fileSize**           | [**string**] |             | defaults to undefined |
| **filePath**           | [**string**] |             | defaults to undefined |
| **md5**                | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseBoolean**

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

# **providerControllerInfoFilePushNotify**

> CommonResponseBoolean providerControllerInfoFilePushNotify(reqFilePush)

向供应商推送文件到达通知

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let reqFilePush: Array<ReqFilePush> //

const { status, data } =
  await apiInstance.providerControllerInfoFilePushNotify(reqFilePush)
```

### Parameters

| Name            | Type                   | Description | Notes |
| --------------- | ---------------------- | ----------- | ----- |
| **reqFilePush** | **Array<ReqFilePush>** |             |       |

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

# **providerControllerNotifyTasks**

> CommonResponseBoolean providerControllerNotifyTasks(notifyTasks)

接收供应商的任务通知，支持添加、更新、取消测控任务和数传任务

### Example

```typescript
import { Configuration, DefaultApi, NotifyTasks } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let notifyTasks: NotifyTasks //

const { status, data } =
  await apiInstance.providerControllerNotifyTasks(notifyTasks)
```

### Parameters

| Name            | Type            | Description | Notes |
| --------------- | --------------- | ----------- | ----- |
| **notifyTasks** | **NotifyTasks** |             |       |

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

# **providerControllerNotifyTelemetryPlanStart**

> CommonResponseObject providerControllerNotifyTelemetryPlanStart()

接收23所通知，查找并启动指定卫星的圈次指令队列

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let satelliteId: string // (default to undefined)

const { status, data } =
  await apiInstance.providerControllerNotifyTelemetryPlanStart(satelliteId)
```

### Parameters

| Name            | Type         | Description | Notes                 |
| --------------- | ------------ | ----------- | --------------------- |
| **satelliteId** | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseObject**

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

# **providerControllerSecretKeyChangeNotify**

> CommonResponseObject providerControllerSecretKeyChangeNotify()

供应商通知密钥更换，系统会根据日期查找对应的密钥并更新到Redis

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let dateTime: string // (default to undefined)

const { status, data } =
  await apiInstance.providerControllerSecretKeyChangeNotify(dateTime)
```

### Parameters

| Name         | Type         | Description | Notes                 |
| ------------ | ------------ | ----------- | --------------------- |
| **dateTime** | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseObject**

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

# **providerControllerSeparateTasks**

> CommonResponseObject providerControllerSeparateTasks(separateTasks)

将合并的测控圈次任务拆分为多个独立任务

### Example

```typescript
import { Configuration, DefaultApi, SeparateTasks } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let separateTasks: SeparateTasks //

const { status, data } =
  await apiInstance.providerControllerSeparateTasks(separateTasks)
```

### Parameters

| Name              | Type              | Description | Notes |
| ----------------- | ----------------- | ----------- | ----- |
| **separateTasks** | **SeparateTasks** |             |       |

### Return type

**CommonResponseObject**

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
