# BSatellite

## Properties

| Name                             | Type                                                      | Description | Notes                             |
| -------------------------------- | --------------------------------------------------------- | ----------- | --------------------------------- |
| **id**                           | **string**                                                |             | [optional] [default to undefined] |
| **cnName**                       | **string**                                                |             | [optional] [default to undefined] |
| **enName**                       | **string**                                                |             | [optional] [default to undefined] |
| **catalogNumber**                | **string**                                                |             | [optional] [default to undefined] |
| **stationCatalogNumber**         | **string**                                                |             | [optional] [default to undefined] |
| **labelName**                    | **string**                                                |             | [optional] [default to undefined] |
| **status**                       | **boolean**                                               |             | [optional] [default to undefined] |
| **launchTime**                   | **string**                                                |             | [optional] [default to undefined] |
| **avatar**                       | **string**                                                |             | [optional] [default to undefined] |
| **expInfo**                      | **string**                                                |             | [optional] [default to undefined] |
| **retireTime**                   | **string**                                                |             | [optional] [default to undefined] |
| **lifeTime**                     | **string**                                                |             | [optional] [default to undefined] |
| **payloadBootTimeLimit**         | **string**                                                |             | [optional] [default to undefined] |
| **dataTransmitBootTimeLimit**    | **string**                                                |             | [optional] [default to undefined] |
| **payloadTransmitIntervalLimit** | **string**                                                |             | [optional] [default to undefined] |
| **delayOffsetRange**             | **string**                                                |             | [optional] [default to undefined] |
| **constellationId**              | **string**                                                |             | [optional] [default to undefined] |
| **alias**                        | **string**                                                |             | [optional] [default to undefined] |
| **orbitDip**                     | **string**                                                |             | [optional] [default to undefined] |
| **orbitHeight**                  | **string**                                                |             | [optional] [default to undefined] |
| **healthDesc**                   | **string**                                                |             | [optional] [default to undefined] |
| **signCode**                     | **string**                                                |             | [optional] [default to undefined] |
| **instructionVirtualChannel**    | **string**                                                |             | [optional] [default to undefined] |
| **instructionSatelliteCode**     | **string**                                                |             | [optional] [default to undefined] |
| **instructionXorKey**            | **string**                                                |             | [optional] [default to undefined] |
| **instructionMethodCodeMap**     | **string**                                                |             | [optional] [default to undefined] |
| **handleDataConfig**             | **string**                                                |             | [optional] [default to undefined] |
| **codeRateConfig**               | **string**                                                |             | [optional] [default to undefined] |
| **baseTime**                     | **string**                                                |             | [optional] [default to undefined] |
| **periodNumOffset**              | **number**                                                |             | [optional] [default to undefined] |
| **systemConfig**                 | **string**                                                |             | [optional] [default to undefined] |
| **error**                        | **boolean**                                               |             | [optional] [default to undefined] |
| **datNotifyUrl**                 | **string**                                                |             | [optional] [default to undefined] |
| **dataTransmissionParseConfig**  | **string**                                                |             | [optional] [default to undefined] |
| **frameParseConfig**             | **string**                                                |             | [optional] [default to undefined] |
| **frameType**                    | **string**                                                |             | [optional] [default to undefined] |
| **sort**                         | **number**                                                |             | [optional] [default to undefined] |
| **chiefDesigner**                | **string**                                                |             | [optional] [default to undefined] |
| **operationsManager**            | **string**                                                |             | [optional] [default to undefined] |
| **fovConfig**                    | [**FovConfig**](FovConfig.md)                             |             | [optional] [default to undefined] |
| **aisConfig**                    | **string**                                                |             | [optional] [default to undefined] |
| **pushChannel**                  | **string**                                                |             | [optional] [default to undefined] |
| **manage**                       | **boolean**                                               |             | [optional] [default to undefined] |
| **constellation**                | **string**                                                |             | [optional] [default to undefined] |
| **paramList**                    | [**Array&lt;BParam&gt;**](BParam.md)                      |             | [optional] [default to undefined] |
| **paramName**                    | **string**                                                |             | [optional] [default to undefined] |
| **runTime**                      | **string**                                                |             | [optional] [default to undefined] |
| **stationCount**                 | **string**                                                |             | [optional] [default to undefined] |
| **robotCount**                   | **string**                                                |             | [optional] [default to undefined] |
| **stationIdList**                | **Array&lt;string&gt;**                                   |             | [optional] [default to undefined] |
| **robotList**                    | [**Array&lt;BDingTalkRobot&gt;**](BDingTalkRobot.md)      |             | [optional] [default to undefined] |
| **isParamErrorAlarm**            | **boolean**                                               |             | [optional] [default to undefined] |
| **isSatelliteInfoReminder**      | **boolean**                                               |             | [optional] [default to undefined] |
| **outAssistData**                | **boolean**                                               |             | [optional] [default to undefined] |
| **robotIds**                     | **Array&lt;string&gt;**                                   |             | [optional] [default to undefined] |
| **regularFrameParseConfig**      | [**RegularFrameParseConfig**](RegularFrameParseConfig.md) |             | [optional] [default to undefined] |
| **alnesFrameParseConfig**        | [**ALNESFrameParseConfig**](ALNESFrameParseConfig.md)     |             | [optional] [default to undefined] |
| **bsatelliteDetails**            | [**Array&lt;BSatellite&gt;**](BSatellite.md)              |             | [optional] [default to undefined] |

## Example

```typescript
import { BSatellite } from './api'

const instance: BSatellite = {
  id,
  cnName,
  enName,
  catalogNumber,
  stationCatalogNumber,
  labelName,
  status,
  launchTime,
  avatar,
  expInfo,
  retireTime,
  lifeTime,
  payloadBootTimeLimit,
  dataTransmitBootTimeLimit,
  payloadTransmitIntervalLimit,
  delayOffsetRange,
  constellationId,
  alias,
  orbitDip,
  orbitHeight,
  healthDesc,
  signCode,
  instructionVirtualChannel,
  instructionSatelliteCode,
  instructionXorKey,
  instructionMethodCodeMap,
  handleDataConfig,
  codeRateConfig,
  baseTime,
  periodNumOffset,
  systemConfig,
  error,
  datNotifyUrl,
  dataTransmissionParseConfig,
  frameParseConfig,
  frameType,
  sort,
  chiefDesigner,
  operationsManager,
  fovConfig,
  aisConfig,
  pushChannel,
  manage,
  constellation,
  paramList,
  paramName,
  runTime,
  stationCount,
  robotCount,
  stationIdList,
  robotList,
  isParamErrorAlarm,
  isSatelliteInfoReminder,
  outAssistData,
  robotIds,
  regularFrameParseConfig,
  alnesFrameParseConfig,
  bsatelliteDetails,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
