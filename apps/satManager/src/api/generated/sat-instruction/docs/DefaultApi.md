# DefaultApi

All URIs are relative to *http://10.67.206.150:32101/sat-instruction*

| Method                                                                                                                                          | HTTP request                                                       | Description                          |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------ |
| [**instructionApplicationControllerAcceptResult**](#instructionapplicationcontrolleracceptresult)                                               | **GET** /instructionApplication/acceptResult                       | 获取指令申请审批结果                 |
| [**instructionApplicationControllerListPage**](#instructionapplicationcontrollerlistpage)                                                       | **POST** /instructionApplication/listPage                          | 分页查询指令申请                     |
| [**instructionApplicationControllerReject**](#instructionapplicationcontrollerreject)                                                           | **POST** /instructionApplication/reject                            | 拒绝指令申请                         |
| [**instructionApplicationControllerSendAcceptResult**](#instructionapplicationcontrollersendacceptresult)                                       | **GET** /instructionApplication/sendAcceptResult                   |                                      |
| [**instructionApplicationControllerSendResult**](#instructionapplicationcontrollersendresult)                                                   | **GET** /instructionApplication/sendResult                         |                                      |
| [**instructionApplicationControllerSubmit**](#instructionapplicationcontrollersubmit)                                                           | **POST** /instructionApplication/submit                            | 提交指令上注申请                     |
| [**instructionApplicationControllerUnHandleCount**](#instructionapplicationcontrollerunhandlecount)                                             | **GET** /instructionApplication/unHandleCount                      | 获取待处理申请数量                   |
| [**instructionControllerBlockRegexp**](#instructioncontrollerblockregexp)                                                                       | **POST** /instruction/syncInstruction                              | 指令同步                             |
| [**instructionControllerBlockRegexp_0**](#instructioncontrollerblockregexp_0)                                                                   | **POST** /instruction/blockRegexp                                  | 获取卫星的指令块正则表达式           |
| [**instructionControllerGenerateInstruction**](#instructioncontrollergenerateinstruction)                                                       | **POST** /instruction/generateInstruction                          | 根据卫星ID包装指令内容               |
| [**instructionControllerGenerateInstructionBlock**](#instructioncontrollergenerateinstructionblock)                                             | **POST** /instruction/generateInstructionBlock                     | 遥控注入数据生成                     |
| [**instructionControllerGetIndirectInstruction**](#instructioncontrollergetindirectinstruction)                                                 | **POST** /instruction/getIndirectInstruction                       | 获取卫星间接指令                     |
| [**instructionControllerQueryInstructionGroupBySatelliteId**](#instructioncontrollerqueryinstructiongroupbysatelliteid)                         | **POST** /instruction/queryInstructionGroupBySatelliteId           | 获取指令分组                         |
| [**instructionControllerShowInsContent**](#instructioncontrollershowinscontent)                                                                 | **POST** /instruction/showInsContent                               | 显示指令包装内容                     |
| [**instructionLogControllerQuery**](#instructionlogcontrollerquery)                                                                             | **POST** /instructionLog/query                                     | 查询指令日志                         |
| [**instructionQueueControllerGetInsList**](#instructionqueuecontrollergetinslist)                                                               | **POST** /instructionQueue/getSendList                             | 获取指令发送队列                     |
| [**instructionQueueControllerInsertBlindIns**](#instructionqueuecontrollerinsertblindins)                                                       | **POST** /instructionQueue/insertBlindIns                          | 插入盲发指令                         |
| [**instructionQueueControllerInsertQueueInstruction**](#instructionqueuecontrollerinsertqueueinstruction)                                       | **POST** /instructionQueue/insertIns                               | 插入指令至指令队列                   |
| [**instructionQueueControllerRemoveIns**](#instructionqueuecontrollerremoveins)                                                                 | **POST** /instructionQueue/removeIns                               | 移除指令队列中的指令                 |
| [**instructionQueueControllerResumeInsSending**](#instructionqueuecontrollerresumeinssending)                                                   | **POST** /instructionQueue/resumeInsSending                        | 继续指令队列                         |
| [**instructionQueueControllerSkipJudge**](#instructionqueuecontrollerskipjudge)                                                                 | **POST** /instructionQueue/skipJudge                               | 跳过当前指令                         |
| [**instructionQueueControllerStopInsSending**](#instructionqueuecontrollerstopinssending)                                                       | **POST** /instructionQueue/stopInsSending                          | 终止指令队列                         |
| [**instructionQueueControllerSuspendInsSending**](#instructionqueuecontrollersuspendinssending)                                                 | **POST** /instructionQueue/suspendInsSending                       | 暂停指令队列                         |
| [**instructionRuleControllerCheck**](#instructionrulecontrollercheck)                                                                           | **POST** /insRule/check                                            | 规则校验                             |
| [**instructionRuleControllerPrintRuleInfo**](#instructionrulecontrollerprintruleinfo)                                                           | **POST** /insRule/printRuleInfo                                    | 打印规则信息                         |
| [**instructionTemplateControllerChangeOpenApiStatus**](#instructiontemplatecontrollerchangeopenapistatus)                                       | **POST** /instructionTemplate/changeOpenApiStatus                  | 改变对外开放类型                     |
| [**instructionTemplateControllerGenerateCustomTemplateInstruction**](#instructiontemplatecontrollergeneratecustomtemplateinstruction)           | **POST** /instructionTemplate/generateCustomTemplateInstruction    | 根据指令模板生成自定义指令           |
| [**instructionTemplateControllerGenerateTemplateInstruction**](#instructiontemplatecontrollergeneratetemplateinstruction)                       | **POST** /instructionTemplate/generateTemplateInstruction          | 根据指令模板生成模板指令             |
| [**instructionTemplateControllerGetAssignList**](#instructiontemplatecontrollergetassignlist)                                                   | **POST** /instructionTemplate/getAssignList                        | 获取分配列表                         |
| [**instructionTemplateControllerGetDataBlockContentTemplateDetails**](#instructiontemplatecontrollergetdatablockcontenttemplatedetails)         | **POST** /instructionTemplate/getDataBlockContentTemplateDetails   | 根据卫星ID获取数据块数据域模板及详情 |
| [**instructionTemplateControllerGetDataBlockTemplateDetails**](#instructiontemplatecontrollergetdatablocktemplatedetails)                       | **POST** /instructionTemplate/getDataBlockTemplateDetails          | 根据卫星ID获取数据块模板及详情       |
| [**instructionTemplateControllerGetInstructionBlockTemplateDetails**](#instructiontemplatecontrollergetinstructionblocktemplatedetails)         | **POST** /instructionTemplate/getInstructionBlockTemplateDetails   | 根据卫星ID获取指令块模板及详情       |
| [**instructionTemplateControllerGetInstructionTemplateDetails**](#instructiontemplatecontrollergetinstructiontemplatedetails)                   | **POST** /instructionTemplate/getInstructionTemplateDetails        | 根据卫星ID获取指令模板及模板详情     |
| [**instructionTemplateControllerRemove**](#instructiontemplatecontrollerremove)                                                                 | **POST** /instructionTemplate/remove                               | 删除指令模板                         |
| [**instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate**](#instructiontemplatecontrollersaveorupdatedatablockcontenttemplate)     | **POST** /instructionTemplate/saveOrUpdateDataBlockTemplate        | 添加或更新数据块模板                 |
| [**instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate_0**](#instructiontemplatecontrollersaveorupdatedatablockcontenttemplate_0) | **POST** /instructionTemplate/saveOrUpdateDataBlockContentTemplate | 添加或更新数据块数据域模板           |
| [**instructionTemplateControllerSaveOrUpdateInstructionBlockTemplate**](#instructiontemplatecontrollersaveorupdateinstructionblocktemplate)     | **POST** /instructionTemplate/saveOrUpdateInstructionBlockTemplate | 添加或更新指令块模板                 |
| [**instructionTemplateControllerSaveOrUpdateInstructionTemplate**](#instructiontemplatecontrollersaveorupdateinstructiontemplate)               | **POST** /instructionTemplate/saveOrUpdateInstructionTemplate      | 添加或更新指令模板                   |

# **instructionApplicationControllerAcceptResult**

> CommonResponseAppAcceptResultVo instructionApplicationControllerAcceptResult()

根据申请ID获取指令上注申请的审批结果

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let applicationId: string // (default to undefined)
let notifyEf: boolean // (default to undefined)

const { status, data } =
  await apiInstance.instructionApplicationControllerAcceptResult(
    applicationId,
    notifyEf
  )
```

### Parameters

| Name              | Type          | Description | Notes                 |
| ----------------- | ------------- | ----------- | --------------------- |
| **applicationId** | [**string**]  |             | defaults to undefined |
| **notifyEf**      | [**boolean**] |             | defaults to undefined |

### Return type

**CommonResponseAppAcceptResultVo**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: _/_

### HTTP response details

| Status code | Description    | Response headers |
| ----------- | -------------- | ---------------- |
| **400**     | 未匹配到申请ID | -                |
| **200**     | 查询成功       | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionApplicationControllerListPage**

> CommonResponsePageBInstructionApplication instructionApplicationControllerListPage(queryInsAppDto)

分页查询指令上注申请列表

### Example

```typescript
import { Configuration, DefaultApi, QueryInsAppDto } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let queryInsAppDto: QueryInsAppDto //

const { status, data } =
  await apiInstance.instructionApplicationControllerListPage(queryInsAppDto)
```

### Parameters

| Name               | Type               | Description | Notes |
| ------------------ | ------------------ | ----------- | ----- |
| **queryInsAppDto** | **QueryInsAppDto** |             |       |

### Return type

**CommonResponsePageBInstructionApplication**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | 查询成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionApplicationControllerReject**

> CommonResponseObject instructionApplicationControllerReject(insAppRejectDto)

拒绝指令上注申请，并清除相关指令

### Example

```typescript
import { Configuration, DefaultApi, InsAppRejectDto } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let insAppRejectDto: InsAppRejectDto //

const { status, data } =
  await apiInstance.instructionApplicationControllerReject(insAppRejectDto)
```

### Parameters

| Name                | Type                | Description | Notes |
| ------------------- | ------------------- | ----------- | ----- |
| **insAppRejectDto** | **InsAppRejectDto** |             |       |

### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description                  | Response headers |
| ----------- | ---------------------------- | ---------------- |
| **400**     | 当前ID不允许拒绝，请检查状态 | -                |
| **200**     | 拒绝成功                     | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionApplicationControllerSendAcceptResult**

> CommonResponseString instructionApplicationControllerSendAcceptResult()

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let dataId: string // (default to undefined)

const { status, data } =
  await apiInstance.instructionApplicationControllerSendAcceptResult(dataId)
```

### Parameters

| Name       | Type         | Description | Notes                 |
| ---------- | ------------ | ----------- | --------------------- |
| **dataId** | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseString**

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

# **instructionApplicationControllerSendResult**

> CommonResponseAppSendResultVo instructionApplicationControllerSendResult()

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let applicationId: string // (default to undefined)
let notifyEf: boolean // (default to undefined)

const { status, data } =
  await apiInstance.instructionApplicationControllerSendResult(
    applicationId,
    notifyEf
  )
```

### Parameters

| Name              | Type          | Description | Notes                 |
| ----------------- | ------------- | ----------- | --------------------- |
| **applicationId** | [**string**]  |             | defaults to undefined |
| **notifyEf**      | [**boolean**] |             | defaults to undefined |

### Return type

**CommonResponseAppSendResultVo**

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

# **instructionApplicationControllerSubmit**

> CommonResponseAppSendResultVo instructionApplicationControllerSubmit(sendEfTemplateRequestDto)

提交指令上注申请，支持通过指令模板生成指令并提交申请

### Example

```typescript
import { Configuration, DefaultApi, SendEfTemplateRequestDto } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let sendEfTemplateRequestDto: SendEfTemplateRequestDto //

const { status, data } =
  await apiInstance.instructionApplicationControllerSubmit(
    sendEfTemplateRequestDto
  )
```

### Parameters

| Name                         | Type                         | Description | Notes |
| ---------------------------- | ---------------------------- | ----------- | ----- |
| **sendEfTemplateRequestDto** | **SendEfTemplateRequestDto** |             |       |

### Return type

**CommonResponseAppSendResultVo**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description                | Response headers |
| ----------- | -------------------------- | ---------------- |
| **400**     | 参数校验失败或申请ID已存在 | -                |
| **200**     | 提交成功                   | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionApplicationControllerUnHandleCount**

> string instructionApplicationControllerUnHandleCount()

查询未处理的指令上注申请数量

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

const { status, data } =
  await apiInstance.instructionApplicationControllerUnHandleCount()
```

### Parameters

This endpoint does not have any parameters.

### Return type

**string**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | 查询成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionControllerBlockRegexp**

> CommonResponseString instructionControllerBlockRegexp(syncInstructionDTO)

同步指令信息，更新指令缓存映射

### Example

```typescript
import { Configuration, DefaultApi, SyncInstructionDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let syncInstructionDTO: SyncInstructionDTO //

const { status, data } =
  await apiInstance.instructionControllerBlockRegexp(syncInstructionDTO)
```

### Parameters

| Name                   | Type                   | Description | Notes |
| ---------------------- | ---------------------- | ----------- | ----- |
| **syncInstructionDTO** | **SyncInstructionDTO** |             |       |

### Return type

**CommonResponseString**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | 同步成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionControllerBlockRegexp_0**

> string instructionControllerBlockRegexp_0(querySatelliteDTO)

根据卫星ID生成基于该卫星指令码的正则表达式，用于验证指令块格式

### Example

```typescript
import { Configuration, DefaultApi, QuerySatelliteDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let querySatelliteDTO: QuerySatelliteDTO //

const { status, data } =
  await apiInstance.instructionControllerBlockRegexp_0(querySatelliteDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **querySatelliteDTO** | **QuerySatelliteDTO** |             |       |

### Return type

**string**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | 生成成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionControllerGenerateInstruction**

> string instructionControllerGenerateInstruction()

根据传入的卫星ID、指令内容和指令类型，生成包装后的指令内容

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let satelliteId: string // (default to undefined)
let content: string // (default to undefined)
let insType: number // (default to undefined)

const { status, data } =
  await apiInstance.instructionControllerGenerateInstruction(
    satelliteId,
    content,
    insType
  )
```

### Parameters

| Name            | Type         | Description | Notes                 |
| --------------- | ------------ | ----------- | --------------------- |
| **satelliteId** | [**string**] |             | defaults to undefined |
| **content**     | [**string**] |             | defaults to undefined |
| **insType**     | [**number**] |             | defaults to undefined |

### Return type

**string**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | 生成成功    | -                |
| **400**     | 参数错误    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionControllerGenerateInstructionBlock**

> CommonResponseObject instructionControllerGenerateInstructionBlock()

将遥控注入数据中的数据域包装为遥控注入数据

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let satelliteId: string; // (default to undefined)
let channel: string; // (default to undefined)
let data: string; // (default to undefined)

const { status, data } = await apiInstance.instructionControllerGenerateInstructionBlock(
    satelliteId,
    channel,
    data
);
```

### Parameters

| Name            | Type         | Description | Notes                 |
| --------------- | ------------ | ----------- | --------------------- |
| **satelliteId** | [**string**] |             | defaults to undefined |
| **channel**     | [**string**] |             | defaults to undefined |
| **data**        | [**string**] |             | defaults to undefined |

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
| **200**     | 生成成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionControllerGetIndirectInstruction**

> InstructionListVo instructionControllerGetIndirectInstruction(querySatelliteDTO)

根据卫星ID获取该卫星的所有间接指令列表

### Example

```typescript
import { Configuration, DefaultApi, QuerySatelliteDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let querySatelliteDTO: QuerySatelliteDTO //

const { status, data } =
  await apiInstance.instructionControllerGetIndirectInstruction(
    querySatelliteDTO
  )
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **querySatelliteDTO** | **QuerySatelliteDTO** |             |       |

### Return type

**InstructionListVo**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | 查询成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionControllerQueryInstructionGroupBySatelliteId**

> CommonResponseMapStringListBInstruction instructionControllerQueryInstructionGroupBySatelliteId()

根据卫星ID查询可用的指令分组，返回按指令类型分组的指令列表

### Example

```typescript
import { Configuration, DefaultApi, QuerySatelliteDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let satelliteDTO: QuerySatelliteDTO // (default to undefined)

const { status, data } =
  await apiInstance.instructionControllerQueryInstructionGroupBySatelliteId(
    satelliteDTO
  )
```

### Parameters

| Name             | Type                  | Description | Notes                 |
| ---------------- | --------------------- | ----------- | --------------------- |
| **satelliteDTO** | **QuerySatelliteDTO** |             | defaults to undefined |

### Return type

**CommonResponseMapStringListBInstruction**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | 查询成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionControllerShowInsContent**

> BInstruction instructionControllerShowInsContent(showInstructionContentDTO)

根据传入的指令ID列表，查询数据库中的指令记录，并生成指令内容的包装块

### Example

```typescript
import { Configuration, DefaultApi, ShowInstructionContentDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let showInstructionContentDTO: ShowInstructionContentDTO //

const { status, data } = await apiInstance.instructionControllerShowInsContent(
  showInstructionContentDTO
)
```

### Parameters

| Name                          | Type                          | Description | Notes |
| ----------------------------- | ----------------------------- | ----------- | ----- |
| **showInstructionContentDTO** | **ShowInstructionContentDTO** |             |       |

### Return type

**BInstruction**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | 查询成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionLogControllerQuery**

> STelemetryPlanInstructionLog instructionLogControllerQuery()

根据卫星ID和时间范围查询指令日志（指令日志中包含指令信息）

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let satelliteId: string // (default to undefined)
let startTime: string // (default to undefined)
let endTime: string // (default to undefined)

const { status, data } = await apiInstance.instructionLogControllerQuery(
  satelliteId,
  startTime,
  endTime
)
```

### Parameters

| Name            | Type         | Description | Notes                 |
| --------------- | ------------ | ----------- | --------------------- |
| **satelliteId** | [**string**] |             | defaults to undefined |
| **startTime**   | [**string**] |             | defaults to undefined |
| **endTime**     | [**string**] |             | defaults to undefined |

### Return type

**STelemetryPlanInstructionLog**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | 查询成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionQueueControllerGetInsList**

> CommonResponseObject instructionQueueControllerGetInsList(operationQueueDTO)

根据遥测计划ID获取指令发送队列，并推送队列信息到WebSocket

### Example

```typescript
import { Configuration, DefaultApi, OperationQueueDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let operationQueueDTO: OperationQueueDTO //

const { status, data } =
  await apiInstance.instructionQueueControllerGetInsList(operationQueueDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **operationQueueDTO** | **OperationQueueDTO** |             |       |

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
| **200**     | 获取成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionQueueControllerInsertBlindIns**

> BTelemetryPlan instructionQueueControllerInsertBlindIns(insertQueueBlindInstructionDTO)

插入盲发指令到指令队列，如果不存在正在过境的遥测计划则创建新的

### Example

```typescript
import {
  Configuration,
  DefaultApi,
  InsertQueueBlindInstructionDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let insertQueueBlindInstructionDTO: InsertQueueBlindInstructionDTO //

const { status, data } =
  await apiInstance.instructionQueueControllerInsertBlindIns(
    insertQueueBlindInstructionDTO
  )
```

### Parameters

| Name                               | Type                               | Description | Notes |
| ---------------------------------- | ---------------------------------- | ----------- | ----- |
| **insertQueueBlindInstructionDTO** | **InsertQueueBlindInstructionDTO** |             |       |

### Return type

**BTelemetryPlan**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description  | Response headers |
| ----------- | ------------ | ---------------- |
| **400**     | 参数验证失败 | -                |
| **200**     | 插入成功     | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionQueueControllerInsertQueueInstruction**

> CommonResponseObject instructionQueueControllerInsertQueueInstruction(insertQueueInstructionDTO)

将指定的指令插入到指令队列中，支持在队首或队尾插入

### Example

```typescript
import { Configuration, DefaultApi, InsertQueueInstructionDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let insertQueueInstructionDTO: InsertQueueInstructionDTO //

const { status, data } =
  await apiInstance.instructionQueueControllerInsertQueueInstruction(
    insertQueueInstructionDTO
  )
```

### Parameters

| Name                          | Type                          | Description | Notes |
| ----------------------------- | ----------------------------- | ----------- | ----- |
| **insertQueueInstructionDTO** | **InsertQueueInstructionDTO** |             |       |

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
| **200**     | 插入成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionQueueControllerRemoveIns**

> CommonResponseObject instructionQueueControllerRemoveIns(removeQueueInstructionDTO)

从指令队列中移除指定的指令，只有在暂停状态下才允许移除

### Example

```typescript
import { Configuration, DefaultApi, RemoveQueueInstructionDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let removeQueueInstructionDTO: RemoveQueueInstructionDTO //

const { status, data } = await apiInstance.instructionQueueControllerRemoveIns(
  removeQueueInstructionDTO
)
```

### Parameters

| Name                          | Type                          | Description | Notes |
| ----------------------------- | ----------------------------- | ----------- | ----- |
| **removeQueueInstructionDTO** | **RemoveQueueInstructionDTO** |             |       |

### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description    | Response headers |
| ----------- | -------------- | ---------------- |
| **200**     | 移除成功       | -                |
| **400**     | 圈次指令ID错误 | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionQueueControllerResumeInsSending**

> CommonResponseObject instructionQueueControllerResumeInsSending(operationQueueDTO)

继续指定遥测计划的指令队列发送

### Example

```typescript
import { Configuration, DefaultApi, OperationQueueDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let operationQueueDTO: OperationQueueDTO //

const { status, data } =
  await apiInstance.instructionQueueControllerResumeInsSending(
    operationQueueDTO
  )
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **operationQueueDTO** | **OperationQueueDTO** |             |       |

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
| **200**     | 继续成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionQueueControllerSkipJudge**

> CommonResponseObject instructionQueueControllerSkipJudge(operationQueueDTO)

跳过当前指令的判断，直接继续执行下一个指令

### Example

```typescript
import { Configuration, DefaultApi, OperationQueueDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let operationQueueDTO: OperationQueueDTO //

const { status, data } =
  await apiInstance.instructionQueueControllerSkipJudge(operationQueueDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **operationQueueDTO** | **OperationQueueDTO** |             |       |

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
| **200**     | 跳过成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionQueueControllerStopInsSending**

> CommonResponseObject instructionQueueControllerStopInsSending(operationQueueDTO)

手动终止指定遥测计划的指令队列发送

### Example

```typescript
import { Configuration, DefaultApi, OperationQueueDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let operationQueueDTO: OperationQueueDTO //

const { status, data } =
  await apiInstance.instructionQueueControllerStopInsSending(operationQueueDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **operationQueueDTO** | **OperationQueueDTO** |             |       |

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
| **200**     | 终止成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionQueueControllerSuspendInsSending**

> CommonResponseObject instructionQueueControllerSuspendInsSending(operationQueueDTO)

暂停指定遥测计划的指令队列发送

### Example

```typescript
import { Configuration, DefaultApi, OperationQueueDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let operationQueueDTO: OperationQueueDTO //

const { status, data } =
  await apiInstance.instructionQueueControllerSuspendInsSending(
    operationQueueDTO
  )
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **operationQueueDTO** | **OperationQueueDTO** |             |       |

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
| **200**     | 暂停成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionRuleControllerCheck**

> CommonResponseObject instructionRuleControllerCheck()

对指定卫星的指令规则进行校验，包括通用前判、通用后判等

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let satelliteId: string // (default to undefined)

const { status, data } =
  await apiInstance.instructionRuleControllerCheck(satelliteId)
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
| **200**     | 校验成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionRuleControllerPrintRuleInfo**

> CommonResponseString instructionRuleControllerPrintRuleInfo()

根据卫星ID打印所有指令规则信息，用于调试和查看

### Example

```typescript
import { Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let satId: string // (default to undefined)

const { status, data } =
  await apiInstance.instructionRuleControllerPrintRuleInfo(satId)
```

### Parameters

| Name      | Type         | Description | Notes                 |
| --------- | ------------ | ----------- | --------------------- |
| **satId** | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseString**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | 打印成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionTemplateControllerChangeOpenApiStatus**

> CommonResponseObject instructionTemplateControllerChangeOpenApiStatus(changeTemplateOpenStatusDTO)

修改指令模板的对外开放状态

### Example

```typescript
import { ChangeTemplateOpenStatusDTO, Configuration, DefaultApi } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let changeTemplateOpenStatusDTO: ChangeTemplateOpenStatusDTO //

const { status, data } =
  await apiInstance.instructionTemplateControllerChangeOpenApiStatus(
    changeTemplateOpenStatusDTO
  )
```

### Parameters

| Name                            | Type                            | Description | Notes |
| ------------------------------- | ------------------------------- | ----------- | ----- |
| **changeTemplateOpenStatusDTO** | **ChangeTemplateOpenStatusDTO** |             |       |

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
| **400**     | ID错误      | -                |
| **200**     | 修改成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionTemplateControllerGenerateCustomTemplateInstruction**

> string instructionTemplateControllerGenerateCustomTemplateInstruction(generateTempCustomInstructionDTO)

根据自定义的指令模板参数生成指令列表

### Example

```typescript
import {
  Configuration,
  DefaultApi,
  GenerateTempCustomInstructionDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let generateTempCustomInstructionDTO: GenerateTempCustomInstructionDTO //

const { status, data } =
  await apiInstance.instructionTemplateControllerGenerateCustomTemplateInstruction(
    generateTempCustomInstructionDTO
  )
```

### Parameters

| Name                                 | Type                                 | Description | Notes |
| ------------------------------------ | ------------------------------------ | ----------- | ----- |
| **generateTempCustomInstructionDTO** | **GenerateTempCustomInstructionDTO** |             |       |

### Return type

**string**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | 生成成功    | -                |
| **400**     | 生成失败    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionTemplateControllerGenerateTemplateInstruction**

> string instructionTemplateControllerGenerateTemplateInstruction(generateTempInstructionDTO)

根据指令模板和参数生成指令列表

### Example

```typescript
import { Configuration, DefaultApi, GenerateTempInstructionDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let generateTempInstructionDTO: GenerateTempInstructionDTO //

const { status, data } =
  await apiInstance.instructionTemplateControllerGenerateTemplateInstruction(
    generateTempInstructionDTO
  )
```

### Parameters

| Name                           | Type                           | Description | Notes |
| ------------------------------ | ------------------------------ | ----------- | ----- |
| **generateTempInstructionDTO** | **GenerateTempInstructionDTO** |             |       |

### Return type

**string**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | 生成成功    | -                |
| **400**     | 生成失败    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionTemplateControllerGetAssignList**

> EfInsTempVo instructionTemplateControllerGetAssignList(queryEfTemplateDetailDto)

根据条件查询对外开放的指令模板列表，用于外部系统调用

### Example

```typescript
import { Configuration, DefaultApi, QueryEfTemplateDetailDto } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let queryEfTemplateDetailDto: QueryEfTemplateDetailDto //

const { status, data } =
  await apiInstance.instructionTemplateControllerGetAssignList(
    queryEfTemplateDetailDto
  )
```

### Parameters

| Name                         | Type                         | Description | Notes |
| ---------------------------- | ---------------------------- | ----------- | ----- |
| **queryEfTemplateDetailDto** | **QueryEfTemplateDetailDto** |             |       |

### Return type

**EfInsTempVo**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | 查询成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionTemplateControllerGetDataBlockContentTemplateDetails**

> CommonResponseObject instructionTemplateControllerGetDataBlockContentTemplateDetails(querySatelliteDTO)

根据卫星ID查询数据块数据域模板列表，包含数据域详情

### Example

```typescript
import { Configuration, DefaultApi, QuerySatelliteDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let querySatelliteDTO: QuerySatelliteDTO //

const { status, data } =
  await apiInstance.instructionTemplateControllerGetDataBlockContentTemplateDetails(
    querySatelliteDTO
  )
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **querySatelliteDTO** | **QuerySatelliteDTO** |             |       |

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
| **200**     | 查询成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionTemplateControllerGetDataBlockTemplateDetails**

> CommonResponseObject instructionTemplateControllerGetDataBlockTemplateDetails(querySatelliteDTO)

根据卫星ID查询数据块模板列表，包含数据块类型详情

### Example

```typescript
import { Configuration, DefaultApi, QuerySatelliteDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let querySatelliteDTO: QuerySatelliteDTO //

const { status, data } =
  await apiInstance.instructionTemplateControllerGetDataBlockTemplateDetails(
    querySatelliteDTO
  )
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **querySatelliteDTO** | **QuerySatelliteDTO** |             |       |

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
| **200**     | 查询成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionTemplateControllerGetInstructionBlockTemplateDetails**

> CommonResponseObject instructionTemplateControllerGetInstructionBlockTemplateDetails(querySatelliteDTO)

根据卫星ID查询指令块模板列表，包含指令块详情

### Example

```typescript
import { Configuration, DefaultApi, QuerySatelliteDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let querySatelliteDTO: QuerySatelliteDTO //

const { status, data } =
  await apiInstance.instructionTemplateControllerGetInstructionBlockTemplateDetails(
    querySatelliteDTO
  )
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **querySatelliteDTO** | **QuerySatelliteDTO** |             |       |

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
| **200**     | 查询成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionTemplateControllerGetInstructionTemplateDetails**

> CommonResponseObject instructionTemplateControllerGetInstructionTemplateDetails(queryTemplateDetailDTO)

根据卫星ID查询指令模板列表，包含指令模板块类详情、数据块类型详情等完整信息

### Example

```typescript
import { Configuration, DefaultApi, QueryTemplateDetailDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let queryTemplateDetailDTO: QueryTemplateDetailDTO //

const { status, data } =
  await apiInstance.instructionTemplateControllerGetInstructionTemplateDetails(
    queryTemplateDetailDTO
  )
```

### Parameters

| Name                       | Type                       | Description | Notes |
| -------------------------- | -------------------------- | ----------- | ----- |
| **queryTemplateDetailDTO** | **QueryTemplateDetailDTO** |             |       |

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
| **200**     | 查询成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionTemplateControllerRemove**

> CommonResponseObject instructionTemplateControllerRemove(removeTemplateDTO)

删除指定类型的指令模板，支持删除指令模板、指令块模板、数据块模板、数据块数据域模板

### Example

```typescript
import { Configuration, DefaultApi, RemoveTemplateDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let removeTemplateDTO: RemoveTemplateDTO //

const { status, data } =
  await apiInstance.instructionTemplateControllerRemove(removeTemplateDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **removeTemplateDTO** | **RemoveTemplateDTO** |             |       |

### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description                            | Response headers |
| ----------- | -------------------------------------- | ---------------- |
| **400**     | 删除失败，模板正在被使用或传入type错误 | -                |
| **200**     | 删除成功                               | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate**

> CommonResponseObject instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate(saveDataBlockCategoryDTO)

保存或更新数据块模板，如果模板ID存在则更新，否则创建新模板

### Example

```typescript
import { Configuration, DefaultApi, SaveDataBlockCategoryDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let saveDataBlockCategoryDTO: SaveDataBlockCategoryDTO //

const { status, data } =
  await apiInstance.instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate(
    saveDataBlockCategoryDTO
  )
```

### Parameters

| Name                         | Type                         | Description | Notes |
| ---------------------------- | ---------------------------- | ----------- | ----- |
| **saveDataBlockCategoryDTO** | **SaveDataBlockCategoryDTO** |             |       |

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
| **200**     | 操作成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate_0**

> CommonResponseObject instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate_0(saveDataBlockTypeDTO)

保存或更新数据块数据域模板，如果模板ID存在则更新，否则创建新模板

### Example

```typescript
import { Configuration, DefaultApi, SaveDataBlockTypeDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let saveDataBlockTypeDTO: SaveDataBlockTypeDTO //

const { status, data } =
  await apiInstance.instructionTemplateControllerSaveOrUpdateDataBlockContentTemplate_0(
    saveDataBlockTypeDTO
  )
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **saveDataBlockTypeDTO** | **SaveDataBlockTypeDTO** |             |       |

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
| **200**     | 操作成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionTemplateControllerSaveOrUpdateInstructionBlockTemplate**

> CommonResponseObject instructionTemplateControllerSaveOrUpdateInstructionBlockTemplate(saveInstructionBlockCategoryDTO)

保存或更新指令块模板，如果模板ID存在则更新，否则创建新模板

### Example

```typescript
import {
  Configuration,
  DefaultApi,
  SaveInstructionBlockCategoryDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let saveInstructionBlockCategoryDTO: SaveInstructionBlockCategoryDTO //

const { status, data } =
  await apiInstance.instructionTemplateControllerSaveOrUpdateInstructionBlockTemplate(
    saveInstructionBlockCategoryDTO
  )
```

### Parameters

| Name                                | Type                                | Description | Notes |
| ----------------------------------- | ----------------------------------- | ----------- | ----- |
| **saveInstructionBlockCategoryDTO** | **SaveInstructionBlockCategoryDTO** |             |       |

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
| **200**     | 操作成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **instructionTemplateControllerSaveOrUpdateInstructionTemplate**

> CommonResponseObject instructionTemplateControllerSaveOrUpdateInstructionTemplate(saveInstructionTemplateDTO)

保存或更新指令模板，如果模板ID存在则更新，否则创建新模板

### Example

```typescript
import { Configuration, DefaultApi, SaveInstructionTemplateDTO } from './api'

const configuration = new Configuration()
const apiInstance = new DefaultApi(configuration)

let saveInstructionTemplateDTO: SaveInstructionTemplateDTO //

const { status, data } =
  await apiInstance.instructionTemplateControllerSaveOrUpdateInstructionTemplate(
    saveInstructionTemplateDTO
  )
```

### Parameters

| Name                           | Type                           | Description | Notes |
| ------------------------------ | ------------------------------ | ----------- | ----- |
| **saveInstructionTemplateDTO** | **SaveInstructionTemplateDTO** |             |       |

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
| **200**     | 操作成功    | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)
