# ContractControllerApi

All URIs are relative to *http://10.67.206.152:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**contractControllerCancelJoinDing**](#contractcontrollercanceljoinding) | **POST** /contract/node/cancelJoinDing | 合同节点取消关联钉钉实例|
|[**contractControllerCreateContract**](#contractcontrollercreatecontract) | **POST** /contract/save | 保存合同|
|[**contractControllerDeleteContract**](#contractcontrollerdeletecontract) | **POST** /contract/delete | 删除合同|
|[**contractControllerDeleteContractNode**](#contractcontrollerdeletecontractnode) | **POST** /contract/node/delete | 删除合同节点|
|[**contractControllerFundsResult**](#contractcontrollerfundsresult) | **POST** /contract/node/fundsResult | 拨款结果填写|
|[**contractControllerGetContractDetail**](#contractcontrollergetcontractdetail) | **POST** /contract/detail | 获取合同详情|
|[**contractControllerGetContractNodeDetail**](#contractcontrollergetcontractnodedetail) | **POST** /contract/node/detail | 获取合同节点详情|
|[**contractControllerGetContractPage**](#contractcontrollergetcontractpage) | **POST** /contract/page | 分页查询合同列表|
|[**contractControllerImportContracts**](#contractcontrollerimportcontracts) | **POST** /contract/import | 合同导入解析|
|[**contractControllerListNodeChangeRecord**](#contractcontrollerlistnodechangerecord) | **POST** /contract/node/changeRecord/list | 合同节点变更记录查询|
|[**contractControllerNodeJoinDing**](#contractcontrollernodejoinding) | **POST** /contract/node/joinDing | 合同节点关联钉钉实例|
|[**contractControllerPageNodeChangeRecord**](#contractcontrollerpagenodechangerecord) | **POST** /contract/node/changeRecord/page | 合同节点变更记录分页查询|
|[**contractControllerReceiveInvoice**](#contractcontrollerreceiveinvoice) | **POST** /contract/node/receiveInvoice | 已收到足额发票|
|[**contractControllerSaveContractNode**](#contractcontrollersavecontractnode) | **POST** /contract/node/save | 合同节点保存|
|[**contractControllerSelectList**](#contractcontrollerselectlist) | **GET** /contract/node/selectList | 合同节点下拉列表|
|[**contractControllerUpdateExpenditureContractNode**](#contractcontrollerupdateexpenditurecontractnode) | **POST** /contract/expenditureNode/update | 更新支出合同节点|
|[**contractControllerUpdateReceivableContractNode**](#contractcontrollerupdatereceivablecontractnode) | **POST** /contract/receivableNode/update | 更新收入合同节点|

# **contractControllerCancelJoinDing**
> CommonResponseBoolean contractControllerCancelJoinDing(contractNodeJoinDingDTO)

取消合同节点与钉钉审批流程实例的关联，并返回节点状态计算结果

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ContractNodeJoinDingDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractNodeJoinDingDTO: ContractNodeJoinDingDTO; //

const { status, data } = await apiInstance.contractControllerCancelJoinDing(
    contractNodeJoinDingDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractNodeJoinDingDTO** | **ContractNodeJoinDingDTO**|  | |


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

# **contractControllerCreateContract**
> CommonResponseLong contractControllerCreateContract(contractCreateDTO)

保存合同及其标的、节点信息，返回合同ID

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ContractCreateDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractCreateDTO: ContractCreateDTO; //

const { status, data } = await apiInstance.contractControllerCreateContract(
    contractCreateDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractCreateDTO** | **ContractCreateDTO**|  | |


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

# **contractControllerDeleteContract**
> CommonResponseBoolean contractControllerDeleteContract(contractDeleteDTO)

根据合同ID删除合同

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ContractDeleteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractDeleteDTO: ContractDeleteDTO; //

const { status, data } = await apiInstance.contractControllerDeleteContract(
    contractDeleteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractDeleteDTO** | **ContractDeleteDTO**|  | |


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

# **contractControllerDeleteContractNode**
> CommonResponseBoolean contractControllerDeleteContractNode(contractNodeDeleteDTO)

根据节点ID删除合同节点

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ContractNodeDeleteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractNodeDeleteDTO: ContractNodeDeleteDTO; //

const { status, data } = await apiInstance.contractControllerDeleteContractNode(
    contractNodeDeleteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractNodeDeleteDTO** | **ContractNodeDeleteDTO**|  | |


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

# **contractControllerFundsResult**
> CommonResponseBoolean contractControllerFundsResult(contractNodeFundsResultDTO)

填写合同节点的拨款结果（确认金额、收/支时间），并返回节点状态计算结果

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ContractNodeFundsResultDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractNodeFundsResultDTO: ContractNodeFundsResultDTO; //

const { status, data } = await apiInstance.contractControllerFundsResult(
    contractNodeFundsResultDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractNodeFundsResultDTO** | **ContractNodeFundsResultDTO**|  | |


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

# **contractControllerGetContractDetail**
> CommonResponseContractVO contractControllerGetContractDetail(contractDetailQueryDTO)

根据合同ID查询合同详情

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ContractDetailQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractDetailQueryDTO: ContractDetailQueryDTO; //

const { status, data } = await apiInstance.contractControllerGetContractDetail(
    contractDetailQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractDetailQueryDTO** | **ContractDetailQueryDTO**|  | |


### Return type

**CommonResponseContractVO**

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

# **contractControllerGetContractNodeDetail**
> CommonResponseContractSubjectNodeVO contractControllerGetContractNodeDetail(contractNodeDetailQueryDTO)

根据节点ID查询合同节点详情

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ContractNodeDetailQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractNodeDetailQueryDTO: ContractNodeDetailQueryDTO; //

const { status, data } = await apiInstance.contractControllerGetContractNodeDetail(
    contractNodeDetailQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractNodeDetailQueryDTO** | **ContractNodeDetailQueryDTO**|  | |


### Return type

**CommonResponseContractSubjectNodeVO**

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

# **contractControllerGetContractPage**
> CommonResponsePageContractVO contractControllerGetContractPage(contractPageQueryDTO)

按查询条件分页查询合同列表

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ContractPageQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractPageQueryDTO: ContractPageQueryDTO; //

const { status, data } = await apiInstance.contractControllerGetContractPage(
    contractPageQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractPageQueryDTO** | **ContractPageQueryDTO**|  | |


### Return type

**CommonResponsePageContractVO**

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

# **contractControllerImportContracts**
> CommonResponseListContractImportRowVO contractControllerImportContracts()

解析合同导入模板，按行返回驼峰字段数据，前端用于填充合同草稿；不落库。合同标的、合同标的节点不参与导入；合同经办人返回 Excel 填写的人名

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ContractControllerImportContractsRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractControllerImportContractsRequest: ContractControllerImportContractsRequest; // (optional)

const { status, data } = await apiInstance.contractControllerImportContracts(
    contractControllerImportContractsRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractControllerImportContractsRequest** | **ContractControllerImportContractsRequest**|  | |


### Return type

**CommonResponseListContractImportRowVO**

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

# **contractControllerListNodeChangeRecord**
> CommonResponseListContractNodeChangeRecordVO contractControllerListNodeChangeRecord()

按合同节点ID查询该节点的全部变更记录，按变更时间倒序

### Example

```typescript
import {
    ContractControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractNodeId: string; // (default to undefined)

const { status, data } = await apiInstance.contractControllerListNodeChangeRecord(
    contractNodeId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractNodeId** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseListContractNodeChangeRecordVO**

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

# **contractControllerNodeJoinDing**
> CommonResponseBoolean contractControllerNodeJoinDing(contractNodeJoinDingDTO)

将合同节点关联到钉钉审批流程实例，并返回节点状态计算结果

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ContractNodeJoinDingDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractNodeJoinDingDTO: ContractNodeJoinDingDTO; //

const { status, data } = await apiInstance.contractControllerNodeJoinDing(
    contractNodeJoinDingDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractNodeJoinDingDTO** | **ContractNodeJoinDingDTO**|  | |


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

# **contractControllerPageNodeChangeRecord**
> CommonResponsePageContractNodeChangeRecordVO contractControllerPageNodeChangeRecord(contractNodeChangeRecordPageQueryDTO)

按合同/节点/变更动作/变更时间等条件分页查询节点变更记录，含变更前后值、证明材料、审批意见

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ContractNodeChangeRecordPageQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractNodeChangeRecordPageQueryDTO: ContractNodeChangeRecordPageQueryDTO; //

const { status, data } = await apiInstance.contractControllerPageNodeChangeRecord(
    contractNodeChangeRecordPageQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractNodeChangeRecordPageQueryDTO** | **ContractNodeChangeRecordPageQueryDTO**|  | |


### Return type

**CommonResponsePageContractNodeChangeRecordVO**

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

# **contractControllerReceiveInvoice**
> CommonResponseBoolean contractControllerReceiveInvoice(contractNodeReceiveInvoiceDTO)

标记合同节点是否已收到足额发票，并返回节点状态计算结果

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ContractNodeReceiveInvoiceDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractNodeReceiveInvoiceDTO: ContractNodeReceiveInvoiceDTO; //

const { status, data } = await apiInstance.contractControllerReceiveInvoice(
    contractNodeReceiveInvoiceDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractNodeReceiveInvoiceDTO** | **ContractNodeReceiveInvoiceDTO**|  | |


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

# **contractControllerSaveContractNode**
> CommonResponseBoolean contractControllerSaveContractNode(contractSubjectNodeDTO)

新增或更新合同节点信息；更新时写入节点变更记录，变更计划时间须填写 changeReason，收款节点（项目收款合同）还须上传 proofFiles 证明材料

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ContractSubjectNodeDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let contractSubjectNodeDTO: ContractSubjectNodeDTO; //

const { status, data } = await apiInstance.contractControllerSaveContractNode(
    contractSubjectNodeDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **contractSubjectNodeDTO** | **ContractSubjectNodeDTO**|  | |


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

# **contractControllerSelectList**
> CommonResponseListVueSelectVO contractControllerSelectList()

返回项目、合同、合同节点三级联动的下拉列表数据

### Example

```typescript
import {
    ContractControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

const { status, data } = await apiInstance.contractControllerSelectList();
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

# **contractControllerUpdateExpenditureContractNode**
> CommonResponseBoolean contractControllerUpdateExpenditureContractNode(expenditureContractNodeUpdateDTO)

已废弃，节点更新统一走 /contract/node/save

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ExpenditureContractNodeUpdateDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let expenditureContractNodeUpdateDTO: ExpenditureContractNodeUpdateDTO; //

const { status, data } = await apiInstance.contractControllerUpdateExpenditureContractNode(
    expenditureContractNodeUpdateDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **expenditureContractNodeUpdateDTO** | **ExpenditureContractNodeUpdateDTO**|  | |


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

# **contractControllerUpdateReceivableContractNode**
> CommonResponseBoolean contractControllerUpdateReceivableContractNode(receivableContractNodeUpdateDTO)

已废弃，节点更新统一走 /contract/node/save

### Example

```typescript
import {
    ContractControllerApi,
    Configuration,
    ReceivableContractNodeUpdateDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ContractControllerApi(configuration);

let receivableContractNodeUpdateDTO: ReceivableContractNodeUpdateDTO; //

const { status, data } = await apiInstance.contractControllerUpdateReceivableContractNode(
    receivableContractNodeUpdateDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **receivableContractNodeUpdateDTO** | **ReceivableContractNodeUpdateDTO**|  | |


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

