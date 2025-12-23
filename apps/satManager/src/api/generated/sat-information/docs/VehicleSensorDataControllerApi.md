# VehicleSensorDataControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-information*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**vehicleSensorDataControllerGetVehicleSensorData**](#vehiclesensordatacontrollergetvehiclesensordata) | **POST** /vehicleSensorData/getVehicleSensorData | 获取车载传感器数据|
|[**vehicleSensorDataControllerLastVehicleSensorData**](#vehiclesensordatacontrollerlastvehiclesensordata) | **POST** /vehicleSensorData/lastVehicleSensorData | 获取最新的车载数据|
|[**vehicleSensorDataControllerVehicleList**](#vehiclesensordatacontrollervehiclelist) | **POST** /vehicleSensorData/vehicleList | 获取车辆列表|

# **vehicleSensorDataControllerGetVehicleSensorData**
> CommonResponseIPageBVehicleSensorData vehicleSensorDataControllerGetVehicleSensorData(queryVehicleSensorDataDTO)


### Example

```typescript
import {
    VehicleSensorDataControllerApi,
    Configuration,
    QueryVehicleSensorDataDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new VehicleSensorDataControllerApi(configuration);

let queryVehicleSensorDataDTO: QueryVehicleSensorDataDTO; //

const { status, data } = await apiInstance.vehicleSensorDataControllerGetVehicleSensorData(
    queryVehicleSensorDataDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryVehicleSensorDataDTO** | **QueryVehicleSensorDataDTO**|  | |


### Return type

**CommonResponseIPageBVehicleSensorData**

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

# **vehicleSensorDataControllerLastVehicleSensorData**
> CommonResponseListBVehicleSensorData vehicleSensorDataControllerLastVehicleSensorData()

获取最新的车载数据（包含所有车辆）

### Example

```typescript
import {
    VehicleSensorDataControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new VehicleSensorDataControllerApi(configuration);

const { status, data } = await apiInstance.vehicleSensorDataControllerLastVehicleSensorData();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseListBVehicleSensorData**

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

# **vehicleSensorDataControllerVehicleList**
> CommonResponseListBVehicle vehicleSensorDataControllerVehicleList()

获取车辆列表）

### Example

```typescript
import {
    VehicleSensorDataControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new VehicleSensorDataControllerApi(configuration);

const { status, data } = await apiInstance.vehicleSensorDataControllerVehicleList();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseListBVehicle**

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

