# ParamReportQueueDTO


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**satelliteId** | **string** |  | [default to undefined]
**paramReportDtls** | [**Array&lt;ParamReportDtlDTO&gt;**](ParamReportDtlDTO.md) |  | [default to undefined]
**timeRanges** | [**Array&lt;ReportParamTimeRangeDTO&gt;**](ReportParamTimeRangeDTO.md) |  | [default to undefined]
**timeRange** | [**ReportParamTimeRangeDTO**](ReportParamTimeRangeDTO.md) |  | [default to undefined]
**reportType** | **number** |  | [default to undefined]
**reportName** | **string** |  | [default to undefined]
**reportDesc** | **string** |  | [default to undefined]
**batchSatelliteIds** | **Set&lt;string&gt;** |  | [optional] [default to undefined]

## Example

```typescript
import { ParamReportQueueDTO } from './api';

const instance: ParamReportQueueDTO = {
    satelliteId,
    paramReportDtls,
    timeRanges,
    timeRange,
    reportType,
    reportName,
    reportDesc,
    batchSatelliteIds,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
